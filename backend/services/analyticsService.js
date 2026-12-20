import crypto from 'crypto';
import mongoose from 'mongoose';
import AnalyticsEvent from '../models/AnalyticsEvent.js';
import SystemError from '../models/SystemError.js';
import User from '../models/User.js';
import NdaAgreement from '../models/NdaAgreement.js';
import Offer from '../models/Offer.js';
import Listing from '../models/Listing.js';
import Inquiry from '../models/Inquiry.js';
import Feedback from '../models/Feedback.js';
import DailyReport from '../models/DailyReport.js';
import { sanitizeRelativePath } from '../utils/validation.js';

const BOT_USER_AGENT_RE =
  /bot|crawl|spider|slurp|headlesschrome|lighthouse|uptime|pingdom|statuscake|datadog|curl|wget|python-requests|go-http-client|postmanruntime/i;

export function isBotUserAgent(ua = '') {
  if (!ua || typeof ua !== 'string') return false;
  return BOT_USER_AGENT_RE.test(ua);
}

export function sanitizeReferrerDomain(raw) {
  if (!raw || typeof raw !== 'string') return 'direct';
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === 'direct') return 'direct';
  try {
    const withProto = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
    const host = new URL(withProto).hostname;
    return (host || 'direct').slice(0, 160);
  } catch {
    return 'direct';
  }
}

export function redactSensitiveTelemetryText(raw, maxLen = 400) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/mongodb(\+srv)?:\/\/[^\s'"]+/gi, 'mongodb://[REDACTED]')
    .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[JWT_REDACTED]')
    .replace(/(cookie|authorization|password|token)=[^\s;&]+/gi, '$1=[REDACTED]')
    .slice(0, maxLen)
    .trim();
}

export async function recordAnalyticsEvent({
  req = null,
  eventType,
  path = '/',
  referrerDomain = 'direct',
  utmSource = '',
  utmMedium = '',
  utmCampaign = '',
  role = 'guest',
  listingCategory = '',
  listingId = '',
}) {
  try {
    if (mongoose.connection.readyState !== 1) return;
    const client =
      req?.headers?.['x-client-type'] === 'mobile' ? 'mobile' : 'web';

    await AnalyticsEvent.create({
      eventType,
      path: sanitizeRelativePath(path),
      referrerDomain: sanitizeReferrerDomain(referrerDomain),
      utmSource: String(utmSource || '').trim().slice(0, 120),
      utmMedium: String(utmMedium || '').trim().slice(0, 120),
      utmCampaign: String(utmCampaign || '').trim().slice(0, 120),
      client,
      role: String(role || 'guest').slice(0, 32),
      listingCategory: String(listingCategory || '').slice(0, 80),
      listingId: String(listingId || '').slice(0, 64),
    });
  } catch (err) {
    console.error('[Analytics] Event write skipped:', err.message);
  }
}

export async function recordSystemError({
  source = 'backend',
  route = '/',
  method = 'GET',
  statusCode = 500,
  message = 'Unexpected error',
  stack = '',
}) {
  const safeRoute = sanitizeRelativePath(route);
  const safeMessage = redactSensitiveTelemetryText(message || 'Unexpected error', 400);
  const safeStack = redactSensitiveTelemetryText(stack || '', 600);
  const fingerprint = crypto
    .createHash('sha256')
    .update(`${source}|${safeRoute}|${safeMessage.slice(0, 140)}`)
    .digest('hex');

  if (mongoose.connection.readyState !== 1) {
    console.error(`[SystemError][${source}] ${safeRoute}: ${safeMessage}`);
    return null;
  }

  try {
    return await SystemError.findOneAndUpdate(
      { fingerprint },
      {
        $set: {
          source,
          route: safeRoute,
          method: String(method || 'GET').toUpperCase().slice(0, 16),
          statusCode: Number(statusCode) || 500,
          message: safeMessage,
          stackPreview: safeStack,
          lastSeenAt: new Date(),
          resolved: false,
        },
        $inc: { count: 1 },
      },
      { upsert: true, returnDocument: 'after' }
    );
  } catch (err) {
    console.error('[SystemError] DB persist failed:', err.message);
    return null;
  }
}

export async function getAdminAnalyticsReport(daysInput = 30) {
  const days = Math.min(Math.max(Number(daysInput) || 30, 1), 90);
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    buyersCount,
    sellersCount,
    emailVerifiedCount,
    adminVerifiedCount,
    totalNdaCount,
    activeNdaCount,
    totalOffersCount,
    acceptedOffersCount,
    activeListingsCount,
    soldListingsCount,
    inquiriesCount,
    totalPageViews,
    periodPageViews,
    periodVdrDownloads,
    topPathsAgg,
    topReferrersAgg,
    userUtmAgg,
    userReferrerAgg,
    dailyUsersAgg,
    dailyNdasAgg,
    dailyOffersAgg,
    dailyViewsAgg,
    dailyInquiriesAgg,
    unresolvedErrorsCount,
    errors24hCount,
    recentErrors,
    feedbackStatsAgg,
    feedbackByCatAgg,
    dailyReports,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ role: 'buyer' }),
    User.countDocuments({ role: 'seller' }),
    User.countDocuments({ emailVerified: true }),
    User.countDocuments({ isVerified: true }),
    NdaAgreement.countDocuments({}),
    NdaAgreement.countDocuments({ status: 'active' }),
    Offer.countDocuments({}),
    Offer.countDocuments({ status: 'accepted' }),
    Listing.countDocuments({ status: 'active' }),
    Listing.countDocuments({ status: 'sold' }),
    Inquiry.countDocuments({}),
    AnalyticsEvent.countDocuments({ eventType: 'page_view' }),
    AnalyticsEvent.countDocuments({ eventType: 'page_view', createdAt: { $gte: since } }),
    AnalyticsEvent.countDocuments({ eventType: 'vdr_download', createdAt: { $gte: since } }),
    AnalyticsEvent.aggregate([
      { $match: { eventType: 'page_view', createdAt: { $gte: since } } },
      { $group: { _id: '$path', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { eventType: 'page_view', createdAt: { $gte: since } } },
      { $group: { _id: '$referrerDomain', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    User.aggregate([
      { $group: { _id: { $ifNull: ['$attribution.utmSource', ''] }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    User.aggregate([
      { $group: { _id: { $ifNull: ['$attribution.referrerDomain', 'direct'] }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    User.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]),
    NdaAgreement.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]),
    Offer.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { eventType: 'page_view', createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]),
    Inquiry.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]),
    SystemError.countDocuments({ resolved: false }),
    SystemError.countDocuments({ lastSeenAt: { $gte: last24h } }),
    SystemError.find({}).sort({ resolved: 1, lastSeenAt: -1 }).limit(25).lean(),
    Feedback.aggregate([
      {
        $group: {
          _id: null,
          totalCount: { $sum: 1 },
          avgRating: { $avg: '$rating' },
          newCount: {
            $sum: { $cond: [{ $eq: ['$status', 'new'] }, 1, 0] },
          },
        },
      },
    ]),
    Feedback.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, avgRating: { $avg: '$rating' } } },
      { $sort: { count: -1 } },
    ]),
    DailyReport.find({}).sort({ reportDate: -1 }).limit(14).lean(),
  ]);

  const mapByDate = (arr) => new Map(arr.map((row) => [row._id, row.count]));
  const usersMap = mapByDate(dailyUsersAgg);
  const ndasMap = mapByDate(dailyNdasAgg);
  const offersMap = mapByDate(dailyOffersAgg);
  const viewsMap = mapByDate(dailyViewsAgg);
  const inqMap = mapByDate(dailyInquiriesAgg);

  const dailySeries = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const d = new Date(Date.now() - offset * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    dailySeries.push({
      date: key,
      pageViews: viewsMap.get(key) || 0,
      registrations: usersMap.get(key) || 0,
      ndas: ndasMap.get(key) || 0,
      lois: offersMap.get(key) || 0,
      inquiries: inqMap.get(key) || 0,
    });
  }

  const pct = (num, den) => (den > 0 ? Number(((num / den) * 100).toFixed(1)) : 0);
  const fbSummary = feedbackStatsAgg[0] || { totalCount: 0, avgRating: 0, newCount: 0 };

  return {
    days,
    integrations: {
      cronConfigured: Boolean(process.env.CRON_SECRET?.trim()),
      webhookConfigured: Boolean(process.env.ALERT_WEBHOOK_URL?.trim()),
    },
    funnel: {
      totalUsers,
      buyersCount,
      sellersCount,
      emailVerifiedCount,
      adminVerifiedCount,
      totalNdaCount,
      activeNdaCount,
      totalOffersCount,
      acceptedOffersCount,
      activeListingsCount,
      soldListingsCount,
      inquiriesCount,
      periodVdrDownloads,
      conversionRates: {
        emailVerificationPct: pct(emailVerifiedCount, totalUsers),
        adminApprovalPct: pct(adminVerifiedCount, totalUsers),
        buyerToNdaPct: pct(totalNdaCount, buyersCount || totalUsers),
        ndaToOfferPct: pct(totalOffersCount, totalNdaCount),
      },
    },
    traffic: {
      totalPageViews,
      periodPageViews,
      topPaths: topPathsAgg.map((r) => ({ path: r._id || '/', count: r.count })),
      topReferrers: topReferrersAgg.map((r) => ({ domain: r._id || 'direct', count: r.count })),
      userUtmSources: userUtmAgg.map((r) => ({ source: r._id || 'organic/none', count: r.count })),
      userReferrers: userReferrerAgg.map((r) => ({ domain: r._id || 'direct', count: r.count })),
      dailySeries,
    },
    systemHealth: {
      dbConnected: mongoose.connection.readyState === 1,
      unresolvedErrorsCount,
      errors24hCount,
      recentErrors,
    },
    feedbackSummary: {
      totalCount: fbSummary.totalCount || 0,
      newCount: fbSummary.newCount || 0,
      avgRating: Number((fbSummary.avgRating || 0).toFixed(2)),
      byCategory: feedbackByCatAgg.map((r) => ({
        category: r._id,
        count: r.count,
        avgRating: Number((r.avgRating || 0).toFixed(2)),
      })),
    },
    dailyReports,
  };
}
