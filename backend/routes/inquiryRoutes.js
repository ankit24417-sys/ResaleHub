import express from 'express';
import {
  submitFranchisorDemo,
  submitAdvisorRegistration,
  getInquiries,
  updateInquiryStatus,
} from '../controllers/inquiryController.js';
import {
  protect,
  requireRole,
  requireVerifiedAccount,
} from '../middlewares/authMiddleware.js';
import { publicFormLimiter } from '../middlewares/securityMiddleware.js';

const router = express.Router();

router.post('/demo', publicFormLimiter, submitFranchisorDemo);
router.post('/advisor', publicFormLimiter, submitAdvisorRegistration);
router.get('/', protect, requireRole('consultant', 'admin'), requireVerifiedAccount, getInquiries);
router.patch(
  '/:id/status',
  protect,
  requireRole('consultant', 'admin'),
  requireVerifiedAccount,
  updateInquiryStatus
);

export default router;
