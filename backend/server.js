import './config/env.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { getJWT_SECRET } from './middlewares/authMiddleware.js';
import {
  getAllowedOrigins,
  csrfOriginCheck,
  healthLimiter,
} from './middlewares/securityMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import listingRoutes from './routes/listingRoutes.js';
import ndaRoutes from './routes/ndaRoutes.js';
import offerRoutes from './routes/offerRoutes.js';
import transferRoutes from './routes/transferRoutes.js';
import inquiryRoutes from './routes/inquiryRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import monitoringRoutes from './routes/monitoringRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import cronRoutes from './routes/cronRoutes.js';
import { recordSystemError } from './services/analyticsService.js';

// Fail fast at startup if JWT_SECRET is missing or weak
getJWT_SECRET();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');
app.set('query parser', 'simple');
if (process.env.TRUST_PROXY === '1' || process.env.VERCEL) {
  app.set('trust proxy', 1);
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      const allowedOrigins = getAllowedOrigins();
      if (allowedOrigins.includes(origin.replace(/\/+$/, ''))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-nda-access-token', 'x-client-type'],
  })
);

app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));
app.use(cookieParser());

// Expose local brand & listing photography so mobile clients resolve /assets/images/* safely
app.use(
  '/assets/images',
  express.static(path.resolve(__dirname, '../frontend/assets/images'), {
    maxAge: process.env.NODE_ENV === 'production' ? '7d' : '0',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

// Minimal service status probe (no route inventory disclosure)
app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ResaleHub API',
  });
});

// Rate-limited read-only health check (no reconnect amplification or internal error leak)
app.get('/api/health', healthLimiter, (_req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'ok' : 'degraded',
    service: 'ResaleHub API',
    database: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Enforce CSRF Origin / Fetch-Site validation on cookie-authenticated mutations
app.use('/api', csrfOriginCheck);

// Ensure MongoDB is connected prior to handling DB-backed API routes
const ensureDbMiddleware = async (_req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection middleware error:', err.message);
    return res.status(503).json({
      success: false,
      message: 'Service temporarily unavailable. Please try again shortly.',
    });
  }
};

// Mount modular API routes
app.use('/api/auth', ensureDbMiddleware, authRoutes);
app.use('/api/listings', ensureDbMiddleware, listingRoutes);
app.use('/api/nda', ensureDbMiddleware, ndaRoutes);
app.use('/api/offers', ensureDbMiddleware, offerRoutes);
app.use('/api/transfers', ensureDbMiddleware, transferRoutes);
app.use('/api/inquiries', ensureDbMiddleware, inquiryRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/admin', ensureDbMiddleware, adminRoutes);
app.use('/api/monitoring', ensureDbMiddleware, monitoringRoutes);
app.use('/api/feedback', ensureDbMiddleware, feedbackRoutes);
app.use('/api/cron', ensureDbMiddleware, cronRoutes);

// Global 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.method} ${req.path}`,
  });
});

// Global error handler (sanitized response in production + SystemError capture)
app.use((err, req, res, _next) => {
  const status = Number(err.status || err.statusCode) || 500;
  console.error('Unhandled Server Error:', err);
  if (status >= 500) {
    recordSystemError({
      source: 'backend',
      route: req.originalUrl || req.path || '/',
      method: req.method,
      statusCode: status,
      message: err?.message || 'Internal server error',
      stack: err?.stack || '',
    }).catch(() => {});
  }
  return res.status(status).json({
    success: false,
    message:
      status >= 500 && process.env.NODE_ENV === 'production'
        ? 'Internal server error occurred.'
        : err.message || 'Internal server error occurred.',
  });
});

// Start local HTTP listener only when NOT running in Vercel Serverless environment or unit tests
if (
  !process.env.VERCEL &&
  process.env.NODE_ENV !== 'test' &&
  process.env.SKIP_SERVER_LISTEN !== 'true'
) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`=======================================================`);
        console.log(` ResaleHub M&A Brokerage Backend running on port ${PORT}`);
        console.log(` REST API Base: http://localhost:${PORT}/api`);
        console.log(`=======================================================`);
      });
    })
    .catch((err) => {
      console.error('Failed to initialize local server:', err.message);
      process.exit(1);
    });
}

export default app;
