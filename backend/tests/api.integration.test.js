import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import zlib from 'zlib';
import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

// Ensure deterministic test JWT_SECRET before loading server modules
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  process.env.JWT_SECRET = 'integration_test_jwt_secret_key_0123456789abcdef';
}
process.env.NODE_ENV = 'test';
process.env.SKIP_SERVER_LISTEN = 'true';

const { default: app } = await import('../server.js');
const { protect, requireRole, getJWT_SECRET } = await import('../middlewares/authMiddleware.js');
const { csrfOriginCheck } = await import('../middlewares/securityMiddleware.js');
const { registerUser, resetPassword, verifyEmail } = await import('../controllers/authController.js');
const { runDailyReportCron } = await import('../controllers/cronController.js');
const { submitFeedback } = await import('../controllers/feedbackController.js');
const { reportClientError } = await import('../controllers/monitoringController.js');
const { getMailerStatus } = await import('../utils/mailer.js');
const { verifyDatabaseBackup } = await import('../services/backupService.js');

function startEphemeralServer(expressApp) {
  return new Promise((resolve, reject) => {
    const server = expressApp.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${addr.port}`,
      });
    });
    server.on('error', reject);
  });
}

function closeServer(server) {
  return new Promise((resolve) => server.close(() => resolve()));
}

test('Real Express server security headers, root probe, CSRF, and 404 checks', async (t) => {
  const { server, baseUrl } = await startEphemeralServer(app);
  t.after(() => closeServer(server));

  const rootRes = await fetch(`${baseUrl}/`);
  assert.equal(rootRes.status, 200);
  const rootJson = await rootRes.json();
  assert.deepEqual(rootJson, { status: 'ok', service: 'ResaleHub API' });
  assert.equal(rootRes.headers.get('x-powered-by'), null);
  assert.equal(rootRes.headers.get('x-content-type-options'), 'nosniff');
  assert.match(rootRes.headers.get('content-security-policy') || '', /frame-ancestors 'none'/);

  // Read-only PDF guide endpoint runs cleanly without DB dependency
  const resourcesRes = await fetch(`${baseUrl}/api/resources/download/valuation-report`);
  assert.equal(resourcesRes.status, 200);
  assert.match(resourcesRes.headers.get('content-type') || '', /application\/pdf/);

  // Missing guide slug returns 404
  const badGuideRes = await fetch(`${baseUrl}/api/resources/download/missing-guide-slug`);
  assert.equal(badGuideRes.status, 404);

  // Cross-origin CSRF mutation rejection on cookie-authenticated session before route controller
  const csrfRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://evil-attacker.example',
      Cookie: 'token=session.cookie.placeholder',
    },
    body: JSON.stringify({ email: 'buyer@example.com', password: 'Password123!' }),
  });
  assert.equal(csrfRes.status, 403);
  const csrfJson = await csrfRes.json();
  assert.equal(csrfJson.success, false);

  // Unknown route 404 handler
  const notFoundRes = await fetch(`${baseUrl}/api/non-existent-route-check`);
  assert.equal(notFoundRes.status, 404);
});

test('HTTP validation, cron secret auth, and RBAC enforcement without external DB', async (t) => {
  const prevCronSecret = process.env.CRON_SECRET;
  process.env.CRON_SECRET = 'super_secret_cron_value_32_characters_ok';
  t.after(() => {
    if (prevCronSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevCronSecret;
  });

  const harness = express();
  harness.use(express.json({ limit: '50kb' }));
  harness.use(cookieParser());
  harness.use('/api', csrfOriginCheck);

  harness.post('/api/auth/register', registerUser);
  harness.post('/api/auth/reset-password', resetPassword);
  harness.post('/api/auth/verify-email', verifyEmail);
  harness.post('/api/cron/daily-report', runDailyReportCron);
  harness.post('/api/feedback', submitFeedback);
  harness.post('/api/monitoring/client-error', reportClientError);

  harness.get('/api/admin/protected-probe', protect, requireRole('admin'), (_req, res) => {
    res.json({ success: true });
  });
  harness.get(
    '/api/admin/role-probe',
    (req, _res, next) => {
      req.user = { _id: 'u1', role: req.headers['x-test-role'] || 'buyer' };
      next();
    },
    requireRole('admin'),
    (_req, res) => res.json({ success: true })
  );

  const { server, baseUrl } = await startEphemeralServer(harness);
  t.after(() => closeServer(server));

  // Role privilege escalation blocked by validation
  const badRoleRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Privileged Probe',
      email: 'probe@example.com',
      password: 'StrongPassword!123',
      role: 'admin',
    }),
  });
  assert.equal(badRoleRes.status, 400);

  // Reset password validates OTP format
  const badOtpResetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'buyer@example.com',
      otp: '123',
      password: 'StrongPassword!123',
    }),
  });
  assert.equal(badOtpResetRes.status, 400);

  // Verify email rejects invalid 4-digit OTP
  const badVerifyOtpRes = await fetch(`${baseUrl}/api/auth/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'buyer@example.com', otp: '1234' }),
  });
  assert.equal(badVerifyOtpRes.status, 400);

  // Unauthenticated admin route rejected with 401
  const unauthAdminRes = await fetch(`${baseUrl}/api/admin/protected-probe`);
  assert.equal(unauthAdminRes.status, 401);

  // Invalid JWT rejected cleanly with 401 without waiting on DB lookup
  const badJwtRes = await fetch(`${baseUrl}/api/admin/protected-probe`, {
    headers: { Authorization: 'Bearer invalid.jwt.token' },
  });
  assert.equal(badJwtRes.status, 401);

  // RBAC role middleware enforces 403 for non-admin roles and 200 for admin
  const nonAdminRes = await fetch(`${baseUrl}/api/admin/role-probe`, {
    headers: { 'x-test-role': 'buyer' },
  });
  assert.equal(nonAdminRes.status, 403);
  const adminRoleRes = await fetch(`${baseUrl}/api/admin/role-probe`, {
    headers: { 'x-test-role': 'admin' },
  });
  assert.equal(adminRoleRes.status, 200);

  // Cron endpoint rejects mismatched secret
  const badCronRes = await fetch(`${baseUrl}/api/cron/daily-report`, {
    method: 'POST',
    headers: { 'x-cron-secret': 'wrong-secret' },
  });
  assert.equal(badCronRes.status, 401);

  // Feedback validation rejects out-of-range rating
  const badFeedbackRes = await fetch(`${baseUrl}/api/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rating: 9, category: 'ux', comment: 'Out of bounds score' }),
  });
  assert.equal(badFeedbackRes.status, 400);

  // Client error monitor validates empty payload
  const badErrRes = await fetch(`${baseUrl}/api/monitoring/client-error`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: '' }),
  });
  assert.equal(badErrRes.status, 400);
});

test('Mailer provider selection & backup SHA-256 tamper detection', async (t) => {
  const prevResend = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  const fallbackStatus = getMailerStatus();
  assert.equal(fallbackStatus.configured, false);
  assert.equal(fallbackStatus.provider, 'console-dev');

  process.env.RESEND_API_KEY = 're_test_key_placeholder';
  const resendStatus = getMailerStatus();
  assert.equal(resendStatus.configured, true);
  assert.equal(resendStatus.provider, 'resend');
  if (prevResend === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = prevResend;

  // Verify backup SHA-256 verification rejects tampered snapshot files
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'rh-backup-test-'));
  const prevBackupDir = process.env.BACKUP_DIR;
  process.env.BACKUP_DIR = tmpDir;
  t.after(async () => {
    if (prevBackupDir === undefined) delete process.env.BACKUP_DIR;
    else process.env.BACKUP_DIR = prevBackupDir;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  const snapshotId = 'snapshot-2026-12-23T00-00-00-abc123';
  const snapDir = path.join(tmpDir, snapshotId);
  await fs.mkdir(snapDir, { recursive: true });

  const compressed = zlib.gzipSync(Buffer.from('[]', 'utf8'));
  const realHash = crypto.createHash('sha256').update(compressed).digest('hex');
  await fs.writeFile(path.join(snapDir, 'users.ejson.gz'), compressed);
  await fs.writeFile(
    path.join(snapDir, 'manifest.json'),
    JSON.stringify({
      id: snapshotId,
      collections: [
        { name: 'users', fileName: 'users.ejson.gz', documents: 0, sha256: realHash },
      ],
    })
  );

  const verified = await verifyDatabaseBackup(snapshotId);
  assert.equal(verified.manifest.id, snapshotId);

  // Corrupt the gzipped file and confirm SHA-256 rejection
  await fs.writeFile(path.join(snapDir, 'users.ejson.gz'), zlib.gzipSync(Buffer.from('[{}]', 'utf8')));
  await assert.rejects(() => verifyDatabaseBackup(snapshotId), /Checksum mismatch/);
});

const hasLiveDb = Boolean(process.env.MONGO_URI?.trim());
test(
  'Live MongoDB HTTP integration: /api/health, blind teaser redaction, forgot-password, and RBAC',
  { skip: !hasLiveDb },
  async (t) => {
    const { connectDB } = await import('../config/db.js');
    await connectDB();

    const { server, baseUrl } = await startEphemeralServer(app);
    t.after(async () => {
      await closeServer(server);
      await mongoose.disconnect();
    });

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.database, 'connected');

    // Public blind listings endpoint redacts privateData / askingPrice when unauthenticated
    const listingsRes = await fetch(`${baseUrl}/api/listings`);
    assert.equal(listingsRes.status, 200);
    const listingsJson = await listingsRes.json();
    assert.equal(listingsJson.success, true);
    assert.ok(Array.isArray(listingsJson.listings));
    if (listingsJson.listings.length > 0) {
      assert.equal(listingsJson.listings[0].askingPrice, null);
      assert.equal(listingsJson.listings[0].isGated, true);
    }

    // Forgot-password always returns generic non-enumerating 200
    const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nonexistent_probe_12345@example.com' }),
    });
    assert.equal(forgotRes.status, 200);
    const forgotJson = await forgotRes.json();
    assert.equal(forgotJson.success, true);

    // Unauthenticated admin backup creation blocked
    const unauthBackupRes = await fetch(`${baseUrl}/api/admin/backups/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    assert.equal(unauthBackupRes.status, 401);
  }
);
