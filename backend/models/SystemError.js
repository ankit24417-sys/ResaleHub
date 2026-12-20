import mongoose from 'mongoose';

const systemErrorSchema = new mongoose.Schema(
  {
    fingerprint: {
      type: String,
      required: true,
      unique: true,
      maxlength: 128,
    },
    source: {
      type: String,
      enum: ['backend', 'frontend', 'mobile'],
      required: true,
    },
    route: {
      type: String,
      default: '/',
      trim: true,
      maxlength: 200,
    },
    method: {
      type: String,
      default: 'GET',
      trim: true,
      maxlength: 16,
    },
    statusCode: {
      type: Number,
      default: 500,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    stackPreview: {
      type: String,
      default: '',
      trim: true,
      maxlength: 600,
    },
    count: {
      type: Number,
      default: 1,
      min: 1,
    },
    lastSeenAt: {
      type: Date,
      default: Date.now,
    },
    resolved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Automatically expire historical error buckets after 90 days
systemErrorSchema.index({ lastSeenAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
systemErrorSchema.index({ resolved: 1, lastSeenAt: -1 });

const SystemError =
  mongoose.models.SystemError || mongoose.model('SystemError', systemErrorSchema);

export default SystemError;
