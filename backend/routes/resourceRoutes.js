import express from 'express';
import { downloadResourceGuide } from '../controllers/resourceController.js';
import { pdfLimiter } from '../middlewares/securityMiddleware.js';

const router = express.Router();

router.get('/download/:guideId', pdfLimiter, downloadResourceGuide);

export default router;
