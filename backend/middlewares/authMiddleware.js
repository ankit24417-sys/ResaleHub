import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const MIN_SECRET_LENGTH = 32;

export function getJWT_SECRET() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < MIN_SECRET_LENGTH) {
    throw new Error(
      `FATAL: JWT_SECRET environment variable must be set and at least ${MIN_SECRET_LENGTH} characters long.`
    );
  }
  return secret;
}

export function extractTokenFromRequest(req) {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    return req.headers.authorization.slice(7).trim();
  }
  if (req.cookies && typeof req.cookies.token === 'string' && req.cookies.token) {
    return req.cookies.token;
  }
  return null;
}

export async function verifyRequestSession(req) {
  const token = extractTokenFromRequest(req);
  if (!token) return null;

  const decoded = jwt.verify(token, getJWT_SECRET(), {
    algorithms: ['HS256'],
  });
  if (!decoded?.id) return null;

  const user = await User.findById(decoded.id).select('-password');
  if (!user) return null;

  const tokenVersion = Number.isInteger(decoded.tv) ? decoded.tv : 0;
  if (tokenVersion !== (user.tokenVersion || 0)) {
    return null;
  }

  return user;
}

export const protect = async (req, res, next) => {
  const token = extractTokenFromRequest(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Please sign in.',
    });
  }

  try {
    const user = await verifyRequestSession(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication session. Please sign in again.',
      });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication session. Please sign in again.',
    });
  }
};

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Insufficient permissions for this resource.',
      });
    }
    next();
  };
};

export const requireVerifiedAccount = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Please sign in.',
    });
  }
  if (req.user.role === 'admin' || req.user.isVerified === true) {
    return next();
  }
  return res.status(403).json({
    success: false,
    requiresVerification: true,
    message:
      'Account verification is required before using this workspace. An administrator will verify your credentials.',
  });
};
