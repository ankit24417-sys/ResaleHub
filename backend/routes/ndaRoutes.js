import express from 'express';
import {
  signNda,
  checkNdaStatus,
  downloadNdaPdf,
} from '../controllers/ndaController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { ndaLimiter, pdfLimiter } from '../middlewares/securityMiddleware.js';

const router = express.Router();

router.post('/sign', protect, ndaLimiter, signNda);
router.get('/status/:listingId', protect, checkNdaStatus);
router.get('/download/:listingId', protect, pdfLimiter, downloadNdaPdf);

export default router;
