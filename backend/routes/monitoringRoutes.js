import express from 'express';
import {
  trackPageView,
  reportClientError,
} from '../controllers/monitoringController.js';
import { publicFormLimiter, searchLimiter } from '../middlewares/securityMiddleware.js';

const router = express.Router();

router.post('/pageview', searchLimiter, trackPageView);
router.post('/client-error', publicFormLimiter, reportClientError);

export default router;
