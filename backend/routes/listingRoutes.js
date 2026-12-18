import express from 'express';
import {
  getPublicTeasers,
  getListingById,
  createListing,
  downloadListingDossier,
} from '../controllers/listingController.js';
import { protect, requireRole } from '../middlewares/authMiddleware.js';
import { dataRoomGatekeeper } from '../middlewares/dataRoomGatekeeper.js';
import { searchLimiter, pdfLimiter } from '../middlewares/securityMiddleware.js';

const router = express.Router();

router.get('/', searchLimiter, getPublicTeasers);
router.get('/:id', getListingById);
router.get(
  '/:id/documents/:docIndex/download',
  protect,
  pdfLimiter,
  dataRoomGatekeeper,
  downloadListingDossier
);
router.post('/', protect, requireRole('seller', 'admin', 'consultant'), createListing);

export default router;
