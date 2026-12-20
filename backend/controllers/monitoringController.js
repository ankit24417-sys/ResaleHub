import {
  isBotUserAgent,
  recordAnalyticsEvent,
  recordSystemError,
  sanitizeReferrerDomain,
} from '../services/analyticsService.js';
import {
  clientErrorSchema,
  formatZodError,
  pageViewSchema,
  sanitizeRelativePath,
} from '../utils/validation.js';

export const trackPageView = async (req, res) => {
  try {
    const userAgent = String(req.headers['user-agent'] || '');
    if (isBotUserAgent(userAgent)) {
      return res.status(202).json({ success: true, ignored: 'bot' });
    }

    const parsed = pageViewSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { path, referrerDomain, utmSource, utmMedium, utmCampaign } = parsed.data;
    await recordAnalyticsEvent({
      req,
      eventType: 'page_view',
      path: sanitizeRelativePath(path),
      referrerDomain: sanitizeReferrerDomain(referrerDomain),
      utmSource,
      utmMedium,
      utmCampaign,
      role: 'visitor',
    });

    return res.status(202).json({ success: true });
  } catch (err) {
    console.error('Pageview logging error:', err.message);
    return res.status(202).json({ success: true });
  }
};

export const reportClientError = async (req, res) => {
  try {
    const parsed = clientErrorSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { route, message, stackPreview, source } = parsed.data;
    await recordSystemError({
      source,
      route: sanitizeRelativePath(route),
      method: 'CLIENT',
      statusCode: 500,
      message,
      stack: stackPreview,
    });

    return res.status(202).json({ success: true });
  } catch (err) {
    console.error('Client error capture failure:', err.message);
    return res.status(202).json({ success: true });
  }
};
