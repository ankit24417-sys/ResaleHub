import express from 'express';
import {
  registerUser,
  loginUser,
  getMe,
  getSession,
  updateLiquidity,
  logoutUser,
  requestPasswordReset,
  resetPassword,
  verifyEmail,
  resendVerificationEmail,
} from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authLimiter, authAccountLimiter } from '../middlewares/securityMiddleware.js';

const router = express.Router();

router.post('/register', authLimiter, authAccountLimiter, registerUser);
router.post('/login', authLimiter, authAccountLimiter, loginUser);
router.post('/forgot-password', authLimiter, authAccountLimiter, requestPasswordReset);
router.post('/reset-password', authLimiter, resetPassword);
router.post('/verify-email', authLimiter, verifyEmail);
router.post('/resend-verification', authLimiter, authAccountLimiter, resendVerificationEmail);
router.get('/session', getSession);
router.get('/me', protect, getMe);
router.patch('/liquidity', protect, updateLiquidity);
router.post('/logout', logoutUser);

export default router;
