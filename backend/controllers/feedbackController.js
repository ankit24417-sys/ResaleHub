import Feedback from '../models/Feedback.js';
import { verifyRequestSession } from '../middlewares/authMiddleware.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import { recordAnalyticsEvent } from '../services/analyticsService.js';
import {
  feedbackCreateSchema,
  formatZodError,
  sanitizeRelativePath,
} from '../utils/validation.js';

export const submitFeedback = async (req, res) => {
  try {
    const parsed = feedbackCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const sessionUser = await verifyRequestSession(req).catch(() => null);
    const { rating, category, comment, pagePath } = parsed.data;
    const client = req.headers['x-client-type'] === 'mobile' ? 'mobile' : 'web';
    const safePath = sanitizeRelativePath(pagePath);

    const feedback = await Feedback.create({
      rating,
      category,
      comment,
      pagePath: safePath,
      client,
      userId: sessionUser?._id || null,
      userRole: sessionUser?.role || 'guest',
    });

    await Promise.all([
      recordAnalyticsEvent({
        req,
        eventType: 'feedback_submitted',
        path: safePath,
        role: sessionUser?.role || 'guest',
      }),
      recordAuditEvent({
        req,
        actor: sessionUser,
        action: 'feedback.submitted',
        targetType: 'feedback',
        targetId: feedback._id,
        metadata: { rating, category, client },
      }),
    ]);

    return res.status(201).json({
      success: true,
      message: 'Thank you — your feedback has been recorded for our product team.',
      feedbackId: feedback._id,
    });
  } catch (error) {
    console.error('Feedback submit error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit customer feedback.',
    });
  }
};
