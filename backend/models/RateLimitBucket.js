import mongoose from 'mongoose';

const rateLimitBucketSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      maxlength: 256,
    },
    totalHits: {
      type: Number,
      required: true,
      default: 1,
    },
    resetTime: {
      type: Date,
      required: true,
    },
  },
  { versionKey: false }
);

rateLimitBucketSchema.index({ resetTime: 1 }, { expireAfterSeconds: 0 });

const RateLimitBucket =
  mongoose.models.RateLimitBucket ||
  mongoose.model('RateLimitBucket', rateLimitBucketSchema);

export default RateLimitBucket;
