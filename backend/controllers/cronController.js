import crypto from 'crypto';
import { generateDailyAcquisitionReport } from '../services/dailyReportService.js';

function verifyCronSecret(req) {
  const expected = (process.env.CRON_SECRET || '').trim();
  if (!expected || expected.length < 16) {
    return { valid: false, reason: 'CRON_SECRET not configured.' };
  }

  const authHeader = String(req.headers.authorization || '');
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const altHeader = String(req.headers['x-cron-secret'] || '').trim();
  const provided = bearerToken || altHeader;

  if (!provided) {
    return { valid: false, reason: 'Missing cron authorization header.' };
  }

  // Hash both values to fixed-length 32-byte SHA-256 buffers prior to timingSafeEqual
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  const providedDigest = crypto.createHash('sha256').update(provided).digest();
  if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
    return { valid: false, reason: 'Invalid cron authorization secret.' };
  }

  return { valid: true };
}

export const runDailyReportCron = async (req, res) => {
  const auth = verifyCronSecret(req);
  if (!auth.valid) {
    return res.status(401).json({
      success: false,
      message: auth.reason,
    });
  }

  try {
    const requestedDate =
      typeof req.query?.date === 'string' ? req.query.date.trim() : undefined;
    const report = await generateDailyAcquisitionReport({ reportDate: requestedDate });
    return res.json({
      success: true,
      reportDate: report.reportDate,
      metrics: report.metrics,
      webhookDelivered: report.webhookDelivered,
      webhookStatus: report.webhookStatus,
    });
  } catch (error) {
    console.error('Cron daily report error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate daily acquisition report.',
    });
  }
};
