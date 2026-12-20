import mongoose from 'mongoose';

export const ANALYTICS_EVENT_TYPES = [
  'page_view',
  'registration',
  'email_verified',
  'admin_verified',
  'nda_signed',
  'vdr_download',
  'loi_submitted',
  'listing_created',
  'listing_sold',
  'inquiry_submitted',
  'feedback_submitted',
];

const analyticsEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: ANALYTICS_EVENT_TYPES,
      required: true,
    },
    path: {
      type: String,
      default: '/',
      trim: true,
      maxlength: 200,
    },
    referrerDomain: {
      type: String,
      default: 'direct',
      trim: true,
      maxlength: 160,
    },
    utmSource: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    utmMedium: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    utmCampaign: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    client: {
      type: String,
      enum: ['web', 'mobile', 'api'],
      default: 'web',
    },
    role: {
      type: String,
      default: 'guest',
      trim: true,
      maxlength: 32,
    },
    listingCategory: {
      type: String,
      default: '',
      trim: true,
      maxlength: 80,
    },
    listingId: {
      type: String,
      default: '',
      trim: true,
      maxlength: 64,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false }
);

// Required 180-day TTL index to bound first-party telemetry storage automatically
analyticsEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 180 * 24 * 60 * 60 });
analyticsEventSchema.index({ eventType: 1, createdAt: -1 });
analyticsEventSchema.index({ path: 1, createdAt: -1 });

const AnalyticsEvent =
  mongoose.models.AnalyticsEvent ||
  mongoose.model('AnalyticsEvent', analyticsEventSchema);

export default AnalyticsEvent;
