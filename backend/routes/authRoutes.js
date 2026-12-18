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
} from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authLimiter } from '../middlewares/securityMiddleware.js';

const router = express.Router();

router.post('/register', authLimiter, registerUser);
router.post('/login', authLimiter, loginUser);
router.post('/forgot-password', authLimiter, requestPasswordReset);
router.post('/reset-password', authLimiter, resetPassword);
router.get('/session', getSession);
router.get('/me', protect, getMe);
router.patch('/liquidity', protect, updateLiquidity);
router.post('/logout', logoutUser);

export default router;
