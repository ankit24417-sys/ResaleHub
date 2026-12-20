import AnalyticsEvent from '../models/AnalyticsEvent.js';
import DailyReport from '../models/DailyReport.js';
import Feedback from '../models/Feedback.js';
import Inquiry from '../models/Inquiry.js';
import Listing from '../models/Listing.js';
import NdaAgreement from '../models/NdaAgreement.js';
import Offer from '../models/Offer.js';
import SystemError from '../models/SystemError.js';
import User from '../models/User.js';

function resolveUtcDayWindow(targetDateStr) {
  let baseDate;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    baseDate = new Date(`${targetDateStr}T00:00:00.000Z`);
  } else {
    // Default automated daily digest summarizes the previous complete UTC calendar day
    const now = new Date();
    baseDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1));
  }

  const windowStart = new Date(
    Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate(), 0, 0, 0, 0)
  );
  const windowEnd = new Date(windowStart.getTime() + 24 * 60 * 60 * 1000 - 1);
  const reportDate = windowStart.toISOString().slice(0, 10);
  return { reportDate, windowStart, windowEnd };
}

async function dispatchOptionalWebhook(report) {
  const rawWebhook = (process.env.ALERT_WEBHOOK_URL || '').trim();
  if (!rawWebhook) {
    return { delivered: false, status: 'not_configured' };
  }

  let parsed;
  try {
    parsed = new URL(rawWebhook);
    if (parsed.protocol !== 'https:') {
      return { delivered: false, status: 'invalid_non_https_webhook' };
    }
  } catch {
    return { delivered: false, status: 'invalid_webhook_url' };
  }

  const m = report.metrics;
  const summaryText = [
    `ResaleHub Daily Acquisition Report (${report.reportDate})`,
    `Signups: ${m.newUsersTotal} (Buyers: ${m.newBuyers}, Sellers: ${m.newSellers})`,
    `Verified: ${m.emailVerificationsCompleted} email / ${m.adminVerificationsApproved} admin`,
    `Conversions: ${m.ndasExecuted} NDAs, ${m.vdrDownloads} VDR docs, ${m.loisSubmitted} LOIs, ${m.inquiriesReceived} leads`,
    `Traffic: ${m.pageViews} pageviews | Feedback: ${m.feedbackCount} (${m.avgFeedbackRating}/5) | Errors: ${m.systemErrorsCount}`,
  ].join('\n');

  try {
    const res = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: summaryText,
        content: summaryText,
        reportDate: report.reportDate,
        metrics: report.metrics,
      }),
      signal: AbortSignal.timeout(5000),
    });
    return {
      delivered: res.ok,
      status: res.ok ? `sent_${res.status}` : `http_${res.status}`,
    };
  } catch (err) {
    return { delivered: false, status: `error_${err.message.slice(0, 60)}` };
  }
}

export async function generateDailyAcquisitionReport({ reportDate: requestedDate } = {}) {
  const { reportDate, windowStart, windowEnd } = resolveUtcDayWindow(requestedDate);
  const createdRange = { $gte: windowStart, $lte: windowEnd };

  const [
    pageViews,
    newUsersTotal,
    newBuyers,
    newSellers,
    emailVerificationsCompleted,
    adminVerificationsApproved,
    ndasExecuted,
    vdrDownloads,
    loisSubmitted,
    listingsCreated,
    listingsSold,
    inquiriesReceived,
    feedbackAgg,
    systemErrorsCount,
    topReferrersAgg,
    topUtmAgg,
    topPathsAgg,
  ] = await Promise.all([
    AnalyticsEvent.countDocuments({ eventType: 'page_view', createdAt: createdRange }),
    User.countDocuments({ createdAt: createdRange }),
    User.countDocuments({ role: 'buyer', createdAt: createdRange }),
    User.countDocuments({ role: 'seller', createdAt: createdRange }),
    AnalyticsEvent.countDocuments({ eventType: 'email_verified', createdAt: createdRange }),
    AnalyticsEvent.countDocuments({ eventType: 'admin_verified', createdAt: createdRange }),
    NdaAgreement.countDocuments({ createdAt: createdRange }),
    AnalyticsEvent.countDocuments({ eventType: 'vdr_download', createdAt: createdRange }),
    Offer.countDocuments({ createdAt: createdRange }),
    Listing.countDocuments({ createdAt: createdRange }),
    AnalyticsEvent.countDocuments({ eventType: 'listing_sold', createdAt: createdRange }),
    Inquiry.countDocuments({ createdAt: createdRange }),
    Feedback.aggregate([
      { $match: { createdAt: createdRange } },
      { $group: { _id: null, count: { $sum: 1 }, avgRating: { $avg: '$rating' } } },
    ]),
    SystemError.countDocuments({ lastSeenAt: createdRange }),
    AnalyticsEvent.aggregate([
      { $match: { eventType: 'page_view', createdAt: createdRange } },
      { $group: { _id: '$referrerDomain', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    User.aggregate([
      { $match: { createdAt: createdRange } },
      { $group: { _id: { $ifNull: ['$attribution.utmSource', ''] }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { eventType: 'page_view', createdAt: createdRange } },
      { $group: { _id: '$path', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
  ]);

  const fbRow = feedbackAgg[0] || { count: 0, avgRating: 0 };

  const reportPayload = {
    reportDate,
    windowStart,
    windowEnd,
    metrics: {
      pageViews,
      newUsersTotal,
      newBuyers,
      newSellers,
      emailVerificationsCompleted,
      adminVerificationsApproved,
      ndasExecuted,
      vdrDownloads,
      loisSubmitted,
      listingsCreated,
      listingsSold,
      inquiriesReceived,
      feedbackCount: fbRow.count || 0,
      avgFeedbackRating: Number((fbRow.avgRating || 0).toFixed(2)),
      systemErrorsCount,
    },
    topReferrers: topReferrersAgg.map((r) => ({ domain: r._id || 'direct', count: r.count })),
    topUtmSources: topUtmAgg.map((r) => ({ source: r._id || 'direct', count: r.count })),
    topPaths: topPathsAgg.map((r) => ({ path: r._id || '/', count: r.count })),
  };

  const webhookResult = await dispatchOptionalWebhook(reportPayload);

  return await DailyReport.findOneAndUpdate(
    { reportDate },
    {
      $set: {
        ...reportPayload,
        webhookDelivered: webhookResult.delivered,
        webhookStatus: webhookResult.status,
      },
    },
    { upsert: true, returnDocument: 'after' }
  );
}
