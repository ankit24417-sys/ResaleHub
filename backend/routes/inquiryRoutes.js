import express from 'express';
import {
  submitFranchisorDemo,
  submitAdvisorRegistration,
  getInquiries,
  updateInquiryStatus,
} from '../controllers/inquiryController.js';
import { protect, requireRole } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/demo', submitFranchisorDemo);
router.post('/advisor', submitAdvisorRegistration);
router.get('/', protect, requireRole('consultant', 'admin'), getInquiries);
router.patch('/:id/status', protect, requireRole('consultant', 'admin'), updateInquiryStatus);

export default router;
