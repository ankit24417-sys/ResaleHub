import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import {
  getJWT_SECRET,
  verifyRequestSession,
} from '../middlewares/authMiddleware.js';
import {
  registerSchema,
  loginSchema,
  liquiditySchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  formatZodError,
} from '../utils/validation.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import { recordAnalyticsEvent, sanitizeReferrerDomain } from '../services/analyticsService.js';
import { sendPasswordResetEmail, sendVerificationEmail } from '../utils/mailer.js';

const TOKEN_TTL = '12h';
const COOKIE_MAX_AGE_MS = 12 * 60 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const MAX_OTP_ATTEMPTS = 5;
const LOCK_WINDOW_MS = 15 * 60 * 1000;

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      tv: user.tokenVersion || 0,
    },
    getJWT_SECRET(),
    {
      algorithm: 'HS256',
      expiresIn: TOKEN_TTL,
    }
  );
};

function isHttpsRequest(req) {
  return (
    process.env.NODE_ENV === 'production' ||
    process.env.FORCE_SECURE_COOKIE === 'true' ||
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https'
  );
}

function setSessionCookie(req, res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE_MS,
    path: '/',
  });
}

function isMobileClientRequest(req) {
  return req.headers['x-client-type'] === 'mobile';
}

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  company: user.company,
  phone: user.phone,
  netWorth: user.netWorth,
  liquidCapital: user.liquidCapital,
  isVerified: Boolean(user.isVerified),
  emailVerified: Boolean(user.emailVerified),
});

function hashSecretValue(raw) {
  return crypto.createHash('sha256').update(String(raw)).digest('hex');
}

function safeHashEquals(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function resolveFrontendBaseUrl(req) {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || process.env.FRONTEND_URL || '').trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const origin = req?.headers?.origin;
  if (origin && /^https?:\/\//i.test(origin)) {
    return origin.replace(/\/+$/, '');
  }
  return 'http://localhost:3000';
}

function issueEmailVerificationToken() {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const otp = crypto.randomInt(100000, 1000000).toString();
  return {
    rawToken,
    tokenHash: hashSecretValue(rawToken),
    otp,
    otpHash: hashSecretValue(otp),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  };
}

export const registerUser = async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const {
      name,
      email,
      password,
      role,
      company,
      phone,
      netWorth,
      liquidCapital,
      utmSource,
      utmMedium,
      utmCampaign,
      referrerDomain,
      landingPath,
    } = parsed.data;

    const userExists = await User.exists({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const emailToken = issueEmailVerificationToken();
    const safeReferrer = sanitizeReferrerDomain(referrerDomain);

    // Never auto-verify public self-registrations or permit privileged roles via signup
    const user = await User.create({
      name,
      email,
      password,
      role,
      company,
      phone,
      netWorth,
      liquidCapital,
      isVerified: false,
      emailVerified: false,
      emailVerificationTokenHash: emailToken.tokenHash,
      emailVerificationOtpHash: emailToken.otpHash,
      emailVerificationOtpAttempts: 0,
      emailVerificationExpiresAt: emailToken.expiresAt,
      tokenVersion: 0,
      attribution: {
        utmSource,
        utmMedium,
        utmCampaign,
        referrerDomain: safeReferrer,
        landingPath,
        client: isMobileClientRequest(req) ? 'mobile' : 'web',
      },
    });

    const verifyLink = `${resolveFrontendBaseUrl(req)}/verify-email?token=${emailToken.rawToken}`;
    await sendVerificationEmail({
      to: email,
      name,
      link: verifyLink,
      otp: emailToken.otp,
    }).catch((mailErr) => {
      console.error('Verification email delivery notice:', mailErr.message);
    });

    const token = generateToken(user);
    setSessionCookie(req, res, token);

    await Promise.all([
      recordAuditEvent({
        req,
        actor: user,
        action: 'auth.register',
        targetType: 'user',
        targetId: user._id,
        metadata: { role: user.role, utmSource, referrerDomain: safeReferrer },
      }),
      recordAnalyticsEvent({
        req,
        eventType: 'registration',
        path: landingPath || '/signup',
        referrerDomain: safeReferrer,
        utmSource,
        utmMedium,
        utmCampaign,
        role: user.role,
      }),
    ]);

    return res.status(201).json({
      success: true,
      message: 'Account registered cleanly. Identity verification is pending review.',
      ...(isMobileClientRequest(req) ? { token } : {}),
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to complete registration.',
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { email, password } = parsed.data;
    const user = await User.findOne({ email }).select('+password');

    if (user && user.lockUntil && user.lockUntil.getTime() > Date.now()) {
      return res.status(429).json({
        success: false,
        message: 'Account temporarily locked due to repeated failed attempts. Try again later.',
      });
    }

    if (!user || !(await user.matchPassword(password))) {
      if (user) {
        const attempts = (user.failedLoginAttempts || 0) + 1;
        const updates = { failedLoginAttempts: attempts };
        if (attempts >= MAX_FAILED_ATTEMPTS) {
          updates.lockUntil = new Date(Date.now() + LOCK_WINDOW_MS);
        }
        await User.updateOne({ _id: user._id }, { $set: updates });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email and password.',
      });
    }

    if (user.failedLoginAttempts > 0 || user.lockUntil) {
      await User.updateOne(
        { _id: user._id },
        { $set: { failedLoginAttempts: 0, lockUntil: null } }
      );
    }

    const token = generateToken(user);
    setSessionCookie(req, res, token);

    await recordAuditEvent({
      req,
      actor: user,
      action: 'auth.login',
      targetType: 'user',
      targetId: user._id,
      metadata: { client: isMobileClientRequest(req) ? 'mobile' : 'web' },
    });

    return res.json({
      success: true,
      message: 'Logged in successfully.',
      ...(isMobileClientRequest(req) ? { token } : {}),
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to authenticate right now.',
    });
  }
};

export const getMe = async (req, res) => {
  return res.json({
    success: true,
    user: formatUserResponse(req.user),
  });
};

export const getSession = async (req, res) => {
  try {
    const user = await verifyRequestSession(req);
    return res.json({
      success: true,
      isAuthenticated: Boolean(user),
      user: user ? formatUserResponse(user) : null,
    });
  } catch {
    return res.json({
      success: true,
      isAuthenticated: false,
      user: null,
    });
  }
};

export const updateLiquidity = async (req, res) => {
  try {
    const parsed = liquiditySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { liquidCapital } = parsed.data;
    const isAdmin = req.user.role === 'admin';

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          liquidCapital,
          ...(isAdmin ? {} : { isVerified: false }),
        },
      },
      { returnDocument: 'after' }
    ).select('-password');

    await recordAuditEvent({
      req,
      actor: req.user,
      action: 'auth.liquidity_declared',
      targetType: 'user',
      targetId: req.user._id,
      metadata: { liquidCapital },
    });

    return res.json({
      success: true,
      message: isAdmin
        ? 'Liquid capital updated.'
        : 'Self-reported liquid capital saved and queued for proof-of-funds verification.',
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error('Error updating liquidity:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update declared liquid capital.',
    });
  }
};

export const logoutUser = async (req, res) => {
  try {
    const user = await verifyRequestSession(req).catch(() => null);
    if (user) {
      await User.updateOne({ _id: user._id }, { $inc: { tokenVersion: 1 } });
      await recordAuditEvent({
        req,
        actor: user,
        action: 'auth.logout',
        targetType: 'user',
        targetId: user._id,
      });
    }
  } catch {
    // Always clear cookie even if session invalid
  }

  res.clearCookie('token', {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: 'lax',
    path: '/',
  });
  return res.json({
    success: true,
    message: 'Signed out and session invalidated.',
  });
};

export const requestPasswordReset = async (req, res) => {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { email } = parsed.data;
    const user = await User.findOne({ email });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashSecretValue(rawToken);
      const otp = crypto.randomInt(100000, 1000000).toString();
      const otpHash = hashSecretValue(otp);

      await User.updateOne(
        { _id: user._id },
        {
          $set: {
            resetPasswordTokenHash: tokenHash,
            resetPasswordOtpHash: otpHash,
            resetPasswordOtpAttempts: 0,
            resetPasswordExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
          },
        }
      );

      await recordAuditEvent({
        req,
        actor: user,
        action: 'auth.password_reset_requested',
        targetType: 'user',
        targetId: user._id,
      });

      const resetLink = `${resolveFrontendBaseUrl(req)}/reset-password?token=${rawToken}`;
      await sendPasswordResetEmail({
        to: email,
        name: user.name,
        link: resetLink,
        otp,
      }).catch((mailErr) => {
        console.error('Password reset email delivery notice:', mailErr.message);
      });
    }

    return res.json({
      success: true,
      message:
        'If an account matches that email, password reset instructions have been issued.',
    });
  } catch (error) {
    console.error('Password reset request error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to process password reset request.',
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { token, email, otp, password } = parsed.data;
    let user = null;

    if (token) {
      const tokenHash = hashSecretValue(token);
      user = await User.findOne({
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpiresAt: { $gt: new Date() },
      }).select(
        '+password +resetPasswordTokenHash +resetPasswordOtpHash +resetPasswordOtpAttempts +resetPasswordExpiresAt'
      );
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired password reset token.',
        });
      }
    } else {
      user = await User.findOne({
        email,
        resetPasswordExpiresAt: { $gt: new Date() },
      }).select(
        '+password +resetPasswordTokenHash +resetPasswordOtpHash +resetPasswordOtpAttempts +resetPasswordExpiresAt'
      );

      if (!user || !user.resetPasswordOtpHash) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired password reset OTP.',
        });
      }

      if ((user.resetPasswordOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
        await User.updateOne(
          { _id: user._id },
          { $set: { resetPasswordOtpHash: null, resetPasswordTokenHash: null } }
        );
        return res.status(400).json({
          success: false,
          message: 'Too many invalid OTP attempts. Request a new password reset.',
        });
      }

      const providedOtpHash = hashSecretValue(otp);
      if (!safeHashEquals(user.resetPasswordOtpHash, providedOtpHash)) {
        const nextAttempts = (user.resetPasswordOtpAttempts || 0) + 1;
        await User.updateOne(
          { _id: user._id },
          {
            $set: {
              resetPasswordOtpAttempts: nextAttempts,
              ...(nextAttempts >= MAX_OTP_ATTEMPTS
                ? { resetPasswordOtpHash: null, resetPasswordTokenHash: null }
                : {}),
            },
          }
        );
        return res.status(400).json({
          success: false,
          message: 'Invalid 6-digit reset OTP code.',
        });
      }
    }

    user.password = password;
    user.resetPasswordTokenHash = null;
    user.resetPasswordOtpHash = null;
    user.resetPasswordOtpAttempts = 0;
    user.resetPasswordExpiresAt = null;
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    await recordAuditEvent({
      req,
      actor: user,
      action: 'auth.password_reset_completed',
      targetType: 'user',
      targetId: user._id,
    });

    return res.json({
      success: true,
      message: 'Password updated cleanly. Please log in with your new credentials.',
    });
  } catch (error) {
    console.error('Password reset error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to reset password.',
    });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const parsed = verifyEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { token, email, otp } = parsed.data;
    let user = null;

    if (token) {
      const tokenHash = hashSecretValue(token);
      user = await User.findOne({
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: { $gt: new Date() },
      }).select(
        '+emailVerificationTokenHash +emailVerificationOtpHash +emailVerificationOtpAttempts +emailVerificationExpiresAt'
      );
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired email verification token.',
        });
      }
    } else {
      user = await User.findOne({
        email,
        emailVerificationExpiresAt: { $gt: new Date() },
      }).select(
        '+emailVerificationTokenHash +emailVerificationOtpHash +emailVerificationOtpAttempts +emailVerificationExpiresAt'
      );

      if (!user || !user.emailVerificationOtpHash) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired verification OTP code.',
        });
      }

      if ((user.emailVerificationOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
        await User.updateOne(
          { _id: user._id },
          { $set: { emailVerificationOtpHash: null, emailVerificationTokenHash: null } }
        );
        return res.status(400).json({
          success: false,
          message: 'Too many invalid OTP attempts. Request a new verification code.',
        });
      }

      const providedOtpHash = hashSecretValue(otp);
      if (!safeHashEquals(user.emailVerificationOtpHash, providedOtpHash)) {
        const nextAttempts = (user.emailVerificationOtpAttempts || 0) + 1;
        await User.updateOne(
          { _id: user._id },
          {
            $set: {
              emailVerificationOtpAttempts: nextAttempts,
              ...(nextAttempts >= MAX_OTP_ATTEMPTS
                ? { emailVerificationOtpHash: null, emailVerificationTokenHash: null }
                : {}),
            },
          }
        );
        return res.status(400).json({
          success: false,
          message: 'Invalid 6-digit verification OTP code.',
        });
      }
    }

    user.emailVerified = true;
    user.emailVerificationTokenHash = null;
    user.emailVerificationOtpHash = null;
    user.emailVerificationOtpAttempts = 0;
    user.emailVerificationExpiresAt = null;
    await user.save();

    await Promise.all([
      recordAuditEvent({
        req,
        actor: user,
        action: 'auth.email_verified',
        targetType: 'user',
        targetId: user._id,
      }),
      recordAnalyticsEvent({
        req,
        eventType: 'email_verified',
        path: '/verify-email',
        role: user.role,
      }),
    ]);

    return res.json({
      success: true,
      message: 'Email ownership verified cleanly.',
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error('Email verification error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to verify email address.',
    });
  }
};

export const resendVerificationEmail = async (req, res) => {
  try {
    const parsed = resendVerificationSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const sessionUser = await verifyRequestSession(req).catch(() => null);
    const targetEmail = parsed.data.email || sessionUser?.email;

    if (targetEmail) {
      const user = await User.findOne({ email: targetEmail.toLowerCase() });
      if (user && !user.emailVerified) {
        const emailToken = issueEmailVerificationToken();
        await User.updateOne(
          { _id: user._id },
          {
            $set: {
              emailVerificationTokenHash: emailToken.tokenHash,
              emailVerificationOtpHash: emailToken.otpHash,
              emailVerificationOtpAttempts: 0,
              emailVerificationExpiresAt: emailToken.expiresAt,
            },
          }
        );

        await recordAuditEvent({
          req,
          actor: user,
          action: 'auth.email_verification_sent',
          targetType: 'user',
          targetId: user._id,
        });

        const verifyLink = `${resolveFrontendBaseUrl(req)}/verify-email?token=${emailToken.rawToken}`;
        await sendVerificationEmail({
          to: user.email,
          name: user.name,
          link: verifyLink,
          otp: emailToken.otp,
        }).catch((mailErr) => {
          console.error('Resend verification email notice:', mailErr.message);
        });
      }
    }

    return res.json({
      success: true,
      message:
        'If an unverified account matches that email, verification instructions have been issued.',
    });
  } catch (error) {
    console.error('Resend verification error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to issue email verification instructions.',
    });
  }
};
