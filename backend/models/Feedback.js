import mongoose from 'mongoose';

export const FEEDBACK_CATEGORIES = [
  'ux',
  'deal_room',
  'verification',
  'bug',
  'feature_request',
];

const feedbackSchema = new mongoose.Schema(
  {
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    category: {
      type: String,
      enum: FEEDBACK_CATEGORIES,
      default: 'ux',
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 1500,
    },
    pagePath: {
      type: String,
      default: '/',
      trim: true,
      maxlength: 200,
    },
    client: {
      type: String,
      enum: ['web', 'mobile'],
      default: 'web',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    userRole: {
      type: String,
      default: 'guest',
      trim: true,
      maxlength: 32,
    },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'resolved'],
      default: 'new',
    },
    adminNotes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

feedbackSchema.index({ status: 1, createdAt: -1 });

const Feedback =
  mongoose.models.Feedback || mongoose.model('Feedback', feedbackSchema);

export default Feedback;
