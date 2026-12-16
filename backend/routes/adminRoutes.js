import express from 'express';
import { protect, requireRole } from '../middlewares/authMiddleware.js';
import {
  getAdminOverview,
  updateListingStatusAdmin,
  deleteListingAdmin,
  updateUserAdmin,
  revokeNdaAdmin,
} from '../controllers/adminController.js';

const router = express.Router();

// Enforce strict JWT + Admin Role access on every admin endpoint
router.use(protect, requireRole('admin'));

router.get('/overview', getAdminOverview);
router.patch('/listings/:id/status', updateListingStatusAdmin);
router.delete('/listings/:id', deleteListingAdmin);
router.patch('/users/:id', updateUserAdmin);
router.patch('/ndas/:id/status', revokeNdaAdmin);

export default router;
