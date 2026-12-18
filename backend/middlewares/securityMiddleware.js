import rateLimit from 'express-rate-limit';

export function getAllowedOrigins() {
  const envOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter((u) => {
      if (!u) return false;
      try {
        const parsed = new URL(u);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    });

  if (process.env.NODE_ENV !== 'production') {
    for (const devOrigin of ['http://localhost:3000', 'http://127.0.0.1:3000']) {
      if (!envOrigins.includes(devOrigin)) {
        envOrigins.push(devOrigin);
      }
    }
  }

  return envOrigins;
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Mitigates CSRF on cookie-authenticated state-changing endpoints by enforcing
 * same-origin / allowlisted Origin + Sec-Fetch-Site checks when Bearer auth is not used.
 */
export function csrfOriginCheck(req, res, next) {
  if (!MUTATING_METHODS.has(req.method)) {
    return next();
  }

  // Native mobile / programmatic clients using explicit Authorization Bearer headers
  // (not automatically attached by browsers) do not carry cookie CSRF risk.
  const hasBearer =
    req.headers.authorization && req.headers.authorization.startsWith('Bearer ');
  const hasCookieToken = Boolean(req.cookies && req.cookies.token);

  if (hasBearer && !hasCookieToken) {
    return next();
  }

  if (hasCookieToken) {
    const fetchSite = req.headers['sec-fetch-site'];
    if (fetchSite && !['same-origin', 'same-site', 'none'].includes(fetchSite)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Cross-site request blocked.',
      });
    }

    const allowedOrigins = getAllowedOrigins();
    const requestOrigin = req.headers.origin;
    const referer = req.headers.referer;

    if (requestOrigin) {
      if (!allowedOrigins.includes(requestOrigin.replace(/\/+$/, ''))) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Untrusted request origin.',
        });
      }
      return next();
    }

    if (referer) {
      try {
        const refOrigin = new URL(referer).origin;
        if (allowedOrigins.includes(refOrigin)) {
          return next();
        }
      } catch {
        // reject below
      }
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Untrusted referer origin.',
      });
    }

    // If neither Origin nor Referer is present with a browser cookie session in production, block
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Missing origin validation header.',
      });
    }
  }

  return next();
}

const makeLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

export const authLimiter = makeLimiter(
  15 * 60 * 1000,
  20,
  'Too many authentication attempts. Please try again in 15 minutes.'
);

export const publicFormLimiter = makeLimiter(
  60 * 60 * 1000,
  15,
  'Too many inquiry submissions from this IP. Please try again later.'
);

export const searchLimiter = makeLimiter(
  60 * 1000,
  90,
  'Search rate limit exceeded. Please wait briefly before retrying.'
);

export const ndaLimiter = makeLimiter(
  15 * 60 * 1000,
  30,
  'NDA operation rate limit exceeded. Please try again shortly.'
);

export const pdfLimiter = makeLimiter(
  5 * 60 * 1000,
  40,
  'Document download rate limit exceeded. Please try again shortly.'
);

export const healthLimiter = makeLimiter(
  60 * 1000,
  60,
  'Health check rate limit exceeded.'
);
