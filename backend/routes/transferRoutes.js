import express from 'express';
import { getTransfers, advanceTransferStage } from '../controllers/transferController.js';
import {
  protect,
  requireRole,
  requireVerifiedAccount,
} from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', protect, requireRole('franchisor', 'admin'), requireVerifiedAccount, getTransfers);
router.patch(
  '/:id/advance',
  protect,
  requireRole('franchisor', 'admin'),
  requireVerifiedAccount,
  advanceTransferStage
);

export default router;
