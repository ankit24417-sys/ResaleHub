import express from 'express';
import { submitFeedback } from '../controllers/feedbackController.js';
import { publicFormLimiter } from '../middlewares/securityMiddleware.js';

const router = express.Router();

router.post('/', publicFormLimiter, submitFeedback);

export default router;
