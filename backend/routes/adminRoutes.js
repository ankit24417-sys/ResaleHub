import express from 'express';
import { protect, requireRole } from '../middlewares/authMiddleware.js';
import {
  getAdminOverview,
  updateListingStatusAdmin,
  deleteListingAdmin,
  updateUserAdmin,
  revokeNdaAdmin,
  getAdminReports,
  triggerDailyReportAdmin,
  getAdminFeedback,
  updateFeedbackStatusAdmin,
  resolveSystemErrorAdmin,
  getAdminBackups,
  createAdminBackup,
} from '../controllers/adminController.js';

const router = express.Router();

// Enforce strict JWT + Admin Role access on every admin endpoint
router.use(protect, requireRole('admin'));

router.get('/overview', getAdminOverview);
router.get('/reports', getAdminReports);
router.post('/reports/daily/generate', triggerDailyReportAdmin);
router.get('/feedback', getAdminFeedback);
router.patch('/feedback/:id', updateFeedbackStatusAdmin);
router.patch('/errors/:id/resolve', resolveSystemErrorAdmin);
router.get('/backups', getAdminBackups);
router.post('/backups/create', createAdminBackup);
router.patch('/listings/:id/status', updateListingStatusAdmin);
router.delete('/listings/:id', deleteListingAdmin);
router.patch('/users/:id', updateUserAdmin);
router.patch('/ndas/:id/status', revokeNdaAdmin);

export default router;
