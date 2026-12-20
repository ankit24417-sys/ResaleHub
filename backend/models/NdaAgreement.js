import mongoose from 'mongoose';

const ndaAgreementSchema = new mongoose.Schema(
  {
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    buyerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    buyerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    buyerPhone: {
      type: String,
      default: '',
      maxlength: 40,
    },
    company: {
      type: String,
      default: '',
      maxlength: 160,
    },
    signature: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    ipAddress: {
      type: String,
      default: '127.0.0.1',
      maxlength: 64,
    },
    userAgent: {
      type: String,
      default: '',
      maxlength: 512,
    },
    accountLegalName: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    stepUpMethod: {
      type: String,
      enum: ['password_reauth'],
      required: true,
      default: 'password_reauth',
    },
    stepUpVerifiedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    signedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'revoked', 'expired'],
      default: 'active',
    },
    accessTokenHash: {
      type: String,
      select: false,
      default: '',
    },
    termsVersion: {
      type: String,
      default: 'v2.4-standard-brokerage',
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.accessToken;
        delete ret.accessTokenHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

ndaAgreementSchema.index({ buyer: 1, listing: 1 }, { unique: true });

const NdaAgreement =
  mongoose.models.NdaAgreement || mongoose.model('NdaAgreement', ndaAgreementSchema);

export default NdaAgreement;
