import mongoose from 'mongoose';

const dailyReportSchema = new mongoose.Schema(
  {
    reportDate: {
      type: String,
      required: true,
      unique: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    windowStart: {
      type: Date,
      required: true,
    },
    windowEnd: {
      type: Date,
      required: true,
    },
    metrics: {
      pageViews: { type: Number, default: 0 },
      newUsersTotal: { type: Number, default: 0 },
      newBuyers: { type: Number, default: 0 },
      newSellers: { type: Number, default: 0 },
      emailVerificationsCompleted: { type: Number, default: 0 },
      adminVerificationsApproved: { type: Number, default: 0 },
      ndasExecuted: { type: Number, default: 0 },
      vdrDownloads: { type: Number, default: 0 },
      loisSubmitted: { type: Number, default: 0 },
      listingsCreated: { type: Number, default: 0 },
      listingsSold: { type: Number, default: 0 },
      inquiriesReceived: { type: Number, default: 0 },
      feedbackCount: { type: Number, default: 0 },
      avgFeedbackRating: { type: Number, default: 0 },
      systemErrorsCount: { type: Number, default: 0 },
    },
    topReferrers: {
      type: [
        {
          _id: false,
          domain: { type: String, maxlength: 160 },
          count: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    topUtmSources: {
      type: [
        {
          _id: false,
          source: { type: String, maxlength: 120 },
          count: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    topPaths: {
      type: [
        {
          _id: false,
          path: { type: String, maxlength: 200 },
          count: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    webhookDelivered: {
      type: Boolean,
      default: false,
    },
    webhookStatus: {
      type: String,
      default: 'not_configured',
      maxlength: 120,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

dailyReportSchema.index({ reportDate: -1 });

const DailyReport =
  mongoose.models.DailyReport || mongoose.model('DailyReport', dailyReportSchema);

export default DailyReport;
