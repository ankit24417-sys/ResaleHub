import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['buyer', 'seller', 'franchisor', 'consultant', 'admin'],
      default: 'buyer',
    },
    company: {
      type: String,
      default: '',
      trim: true,
      maxlength: 160,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
      maxlength: 40,
    },
    netWorth: {
      type: Number,
      default: 0,
      min: 0,
      max: 1_000_000_000,
    },
    liquidCapital: {
      type: Number,
      default: 0,
      min: 0,
      max: 1_000_000_000,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    emailVerificationOtpHash: {
      type: String,
      default: null,
      select: false,
    },
    emailVerificationOtpAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    emailVerificationExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
    attribution: {
      utmSource: { type: String, default: '', trim: true, maxlength: 120 },
      utmMedium: { type: String, default: '', trim: true, maxlength: 120 },
      utmCampaign: { type: String, default: '', trim: true, maxlength: 120 },
      referrerDomain: { type: String, default: 'direct', trim: true, maxlength: 160 },
      landingPath: { type: String, default: '/', trim: true, maxlength: 200 },
      client: { type: String, enum: ['web', 'mobile', 'unknown'], default: 'web' },
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
    resetPasswordTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    resetPasswordOtpHash: {
      type: String,
      default: null,
      select: false,
    },
    resetPasswordOtpAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    resetPasswordExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.resetPasswordTokenHash;
        delete ret.resetPasswordOtpHash;
        delete ret.resetPasswordOtpAttempts;
        delete ret.resetPasswordExpiresAt;
        delete ret.emailVerificationTokenHash;
        delete ret.emailVerificationOtpHash;
        delete ret.emailVerificationOtpAttempts;
        delete ret.emailVerificationExpiresAt;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.resetPasswordTokenHash;
        delete ret.resetPasswordOtpHash;
        delete ret.resetPasswordOtpAttempts;
        delete ret.resetPasswordExpiresAt;
        delete ret.emailVerificationTokenHash;
        delete ret.emailVerificationOtpHash;
        delete ret.emailVerificationOtpAttempts;
        delete ret.emailVerificationExpiresAt;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Hash password prior to saving (Mongoose 9 async middleware — resolve without next callback)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password || typeof enteredPassword !== 'string') return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;
