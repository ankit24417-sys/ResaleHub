import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateBuyerQualification } from '../utils/buyerQualification.js';
import {
  ndaSignSchema,
  liquiditySchema,
  registerSchema,
  feedbackCreateSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../utils/validation.js';
import { getJWT_SECRET } from '../middlewares/authMiddleware.js';
import AnalyticsEvent, { ANALYTICS_EVENT_TYPES } from '../models/AnalyticsEvent.js';
import { isBotUserAgent, redactSensitiveTelemetryText } from '../services/analyticsService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');

// 1. Fail-closed JWT_SECRET checks
const prevSecret = process.env.JWT_SECRET;
process.env.JWT_SECRET = 'short_secret';
assert.throws(() => getJWT_SECRET(), /JWT_SECRET/);
process.env.JWT_SECRET = 'a'.repeat(32);
assert.equal(getJWT_SECRET().length, 32);
if (prevSecret === undefined) delete process.env.JWT_SECRET;
else process.env.JWT_SECRET = prevSecret;

// 2. Mandatory buyer qualification & 30% liquidity checks for NDA/VDR/LOI (P2-01)
const activeListing = { _id: 'l1', status: 'active', askingPrice: 1_000_000, seller: 's1' };
assert.equal(evaluateBuyerQualification({ user: null, listing: activeListing }).qualified, false);
assert.equal(
  evaluateBuyerQualification({
    user: { _id: 'b1', role: 'buyer', isVerified: true, emailVerified: false, liquidCapital: 500_000 },
    listing: activeListing,
  }).code,
  'EMAIL_NOT_VERIFIED'
);
assert.equal(
  evaluateBuyerQualification({
    user: { _id: 'b1', role: 'buyer', isVerified: false, emailVerified: true, liquidCapital: 500_000 },
    listing: activeListing,
  }).code,
  'ACCOUNT_NOT_VERIFIED'
);
assert.equal(
  evaluateBuyerQualification({
    user: { _id: 'b1', role: 'buyer', isVerified: true, emailVerified: true, liquidCapital: 299_999 },
    listing: activeListing,
  }).code,
  'INSUFFICIENT_LIQUIDITY'
);
assert.equal(
  evaluateBuyerQualification({
    user: { _id: 'b1', role: 'buyer', isVerified: true, emailVerified: true, liquidCapital: 300_000 },
    listing: activeListing,
  }).qualified,
  true
);
assert.equal(
  evaluateBuyerQualification({
    user: { _id: 'b1', role: 'buyer', isVerified: true, emailVerified: true, liquidCapital: 900_000 },
    listing: { ...activeListing, status: 'sold' },
    allowedStatuses: ['active'],
  }).code,
  'LISTING_UNAVAILABLE'
);

// 3. Mandatory step-up confirmation in NDA schema (P3-01) & strict register/liquidity schemas
assert.equal(
  ndaSignSchema.safeParse({
    listingId: '507f1f77bcf86cd799439011',
    signature: '/s/ Buyer',
    fullName: 'Buyer Name',
  }).success,
  false
);
assert.equal(
  ndaSignSchema.safeParse({
    listingId: '507f1f77bcf86cd799439011',
    signature: '/s/ Buyer',
    fullName: 'Buyer Name',
    confirmPassword: 'SomePassword!123',
  }).success,
  true
);
assert.equal(
  registerSchema.safeParse({
    name: 'Test',
    email: 'test@example.com',
    password: 'StrongPassword!123',
    role: 'admin',
  }).success,
  false
);
assert.equal(liquiditySchema.safeParse({ liquidCapital: '1e999' }).success, false);
assert.equal(
  resetPasswordSchema.safeParse({
    email: 'buyer@example.com',
    otp: '123456',
    password: 'StrongPassword!123',
  }).success,
  true
);
assert.equal(
  resetPasswordSchema.safeParse({
    email: 'buyer@example.com',
    otp: '1234',
    password: 'StrongPassword!123',
  }).success,
  false
);
assert.equal(
  verifyEmailSchema.safeParse({
    email: 'buyer@example.com',
    otp: '654321',
  }).success,
  true
);

// 4. Android config, optional prebuild manifest, & stale APK hygiene assertions (P4-01, P4-05)
const mobileAppJsonPath = path.join(repoRoot, 'mobile/app.json');
const mobileAppJson = JSON.parse(fs.readFileSync(mobileAppJsonPath, 'utf8'));
const androidConfig = mobileAppJson?.expo?.android || {};
assert.equal(androidConfig.allowBackup, false, 'Expo Android config must disable allowBackup');
const blockedPerms = new Set(androidConfig.blockedPermissions || []);
for (const forbiddenPerm of [
  'android.permission.SYSTEM_ALERT_WINDOW',
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.WRITE_EXTERNAL_STORAGE',
]) {
  assert.ok(blockedPerms.has(forbiddenPerm), `Expo Android blockedPermissions must include ${forbiddenPerm}`);
}

const manifestPath = path.join(repoRoot, 'mobile/android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  const manifest = fs.readFileSync(manifestPath, 'utf8');
  assert.ok(!manifest.includes('SYSTEM_ALERT_WINDOW'), 'Release manifest must not declare SYSTEM_ALERT_WINDOW');
  assert.ok(!manifest.includes('READ_EXTERNAL_STORAGE'), 'Release manifest must not declare READ_EXTERNAL_STORAGE');
  assert.ok(!manifest.includes('WRITE_EXTERNAL_STORAGE'), 'Release manifest must not declare WRITE_EXTERNAL_STORAGE');
  assert.ok(manifest.includes('android:allowBackup="false"'), 'Release manifest must disable allowBackup');
}

const staleApkPath = path.join(repoRoot, 'mobile/android/app/build/outputs/apk/release/app-release.apk');
assert.ok(!fs.existsSync(staleApkPath), 'Stale local release APK must not exist');

// 5. Telemetry enums, TTL index, bot filter, redaction, and feedback validation
assert.ok(ANALYTICS_EVENT_TYPES.includes('admin_verified'), 'AnalyticsEvent enum must include admin_verified');
assert.ok(ANALYTICS_EVENT_TYPES.includes('listing_sold'), 'AnalyticsEvent enum must include listing_sold');
const hasTtlIndex = AnalyticsEvent.schema
  .indexes()
  .some(([, opts]) => typeof opts?.expireAfterSeconds === 'number' && opts.expireAfterSeconds > 0);
assert.ok(hasTtlIndex, 'AnalyticsEvent schema must declare a positive TTL index');
assert.equal(isBotUserAgent('Googlebot/2.1 (+http://www.google.com/bot.html)'), true);
assert.equal(isBotUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'), false);
assert.ok(
  redactSensitiveTelemetryText('Failed with Bearer secret.jwt.token and mongodb+srv://user:pass@host/db').includes('[REDACTED]')
);
assert.equal(
  feedbackCreateSchema.safeParse({ rating: 5, category: 'deal_room', comment: 'Great encrypted VDR flow.' }).success,
  true
);
assert.equal(
  feedbackCreateSchema.safeParse({ rating: 6, category: 'deal_room', comment: 'Invalid star count' }).success,
  false
);

console.log('All offline security regression checks passed.');
