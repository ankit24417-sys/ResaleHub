import express from 'express';
import { runDailyReportCron } from '../controllers/cronController.js';

const router = express.Router();

router.get('/daily-report', runDailyReportCron);
router.post('/daily-report', runDailyReportCron);

export default router;
