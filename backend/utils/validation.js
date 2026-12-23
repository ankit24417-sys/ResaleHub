import { z } from 'zod';

export const ALLOWED_LISTING_CATEGORIES = [
  'Food & Beverage',
  'Fitness & Wellness',
  'Automotive Services',
  'Commercial & Home Services',
  'Health & Medical',
  'B2B Services',
  'Retail & Specialized',
];

export const STRONG_PASSWORD_RE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,128}$/;

export const PASSWORD_POLICY_MESSAGE =
  'Password must be 12–128 characters and include uppercase, lowercase, number, and symbol.';

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function normalizeScalarQuery(value, maxLen = 64) {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string') {
    const err = new Error('Query parameter must be a scalar string.');
    err.status = 400;
    throw err;
  }
  return value.trim().slice(0, maxLen);
}

const ALLOWED_LOCAL_IMAGE_RE = /^\/assets\/images\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp|avif)$/i;
const ALLOWED_EXTERNAL_IMAGE_HOSTS = new Set(['images.unsplash.com']);

export function validateSafeImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (ALLOWED_LOCAL_IMAGE_RE.test(trimmed)) return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' && ALLOWED_EXTERNAL_IMAGE_HOSTS.has(parsed.hostname)) {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export const sanitizeRelativePath = (raw) => {
  if (!raw || typeof raw !== 'string') return '/';
  const cleaned = raw.split('?')[0].split('#')[0].trim();
  if (!cleaned.startsWith('/') || cleaned.startsWith('//')) return '/';
  return cleaned.slice(0, 200) || '/';
};

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160).transform((v) => v.toLowerCase()),
  password: z.string().regex(STRONG_PASSWORD_RE, PASSWORD_POLICY_MESSAGE),
  role: z.enum(['buyer', 'seller']).default('buyer'),
  company: z.string().trim().max(160).optional().default(''),
  phone: z.string().trim().max(40).optional().default(''),
  netWorth: z.coerce.number().finite().min(0).max(1_000_000_000).optional().default(0),
  liquidCapital: z.coerce.number().finite().min(0).max(1_000_000_000).optional().default(0),
  utmSource: z.string().trim().max(120).optional().default(''),
  utmMedium: z.string().trim().max(120).optional().default(''),
  utmCampaign: z.string().trim().max(120).optional().default(''),
  referrerDomain: z.string().trim().max(160).optional().default('direct'),
  landingPath: z.string().trim().max(200).optional().default('/'),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(160).transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(128),
});

export const liquiditySchema = z.object({
  liquidCapital: z.coerce.number().finite().min(0).max(1_000_000_000),
});

export const OTP_CODE_RE = /^\d{6}$/;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(160).transform((v) => v.toLowerCase()),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(32).max(128).optional(),
    email: z
      .string()
      .trim()
      .email()
      .max(160)
      .transform((v) => v.toLowerCase())
      .optional(),
    otp: z.string().trim().regex(OTP_CODE_RE, 'OTP must be a 6-digit numeric code.').optional(),
    password: z.string().regex(STRONG_PASSWORD_RE, PASSWORD_POLICY_MESSAGE),
  })
  .refine((d) => Boolean(d.token) || (Boolean(d.email) && Boolean(d.otp)), {
    message: 'Provide a reset token or both account email and 6-digit OTP code.',
  });

const coordinatePairSchema = z.tuple([
  z.coerce.number().finite().min(-180).max(180),
  z.coerce.number().finite().min(-90).max(90),
]);

const polygonRingsSchema = z
  .array(z.array(coordinatePairSchema).min(4).max(100))
  .min(1)
  .max(4);

const privateDataSchema = z
  .object({
    brandName: z.string().trim().min(2).max(160),
    legalEntity: z.string().trim().max(160).optional().default('Commercial Operating Co. LLC'),
    exactAddress: z.string().trim().min(2).max(240),
    city: z.string().trim().min(1).max(100),
    zipCode: z.string().trim().min(2).max(20),
    pnlBreakdown: z
      .object({
        annualGrossRevenue: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
        costOfGoodsSold: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
        grossProfit: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
        operatingExpenses: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
        payroll: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
        royalties: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
        marketingFund: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
        rentAndLease: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
        ebitda: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
        netDiscretionaryEarnings: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
      })
      .optional(),
    franchisorApprovalDetails: z
      .object({
        franchiseFee: z.coerce.number().finite().min(0).max(10_000_000).optional(),
        transferFee: z.coerce.number().finite().min(0).max(10_000_000).optional(),
        minimumNetWorthRequirement: z.coerce.number().finite().min(0).max(100_000_000).optional(),
        minimumLiquidCapitalRequirement: z.coerce.number().finite().min(0).max(100_000_000).optional(),
        trainingDurationWeeks: z.coerce.number().finite().min(0).max(52).optional(),
      })
      .optional(),
    leaseDetails: z
      .object({
        monthlyRent: z.coerce.number().finite().min(0).max(5_000_000).optional(),
        squareFootage: z.coerce.number().finite().min(0).max(1_000_000).optional(),
        expirationDate: z.string().trim().max(40).optional(),
        renewalOptions: z.string().trim().max(160).optional(),
      })
      .optional(),
  })
  .optional();

export const listingCreateSchema = z.object({
  publicTitle: z.string().trim().min(4).max(160),
  category: z.enum(ALLOWED_LISTING_CATEGORIES),
  region: z.string().trim().min(2).max(120),
  state: z.string().trim().min(2).max(16).transform((s) => s.toUpperCase()),
  askingPrice: z.coerce.number().finite().gt(0).max(500_000_000),
  cashFlow: z.coerce.number().finite().min(0).max(200_000_000),
  grossRevenue: z.coerce.number().finite().min(0).max(500_000_000).optional(),
  inventory: z.coerce.number().finite().min(0).max(100_000_000).optional().default(0),
  establishedYear: z.coerce.number().int().min(1900).max(new Date().getFullYear() + 1).optional(),
  employeeCount: z.coerce.number().int().min(0).max(50_000).optional().default(5),
  teaserSummary: z.string().trim().min(10).max(2000),
  imageUrl: z.string().trim().max(500).optional(),
  highlights: z.array(z.string().trim().min(1).max(200)).max(12).optional().default([]),
  territoryCoordinates: polygonRingsSchema.optional(),
  privateData: privateDataSchema,
});

export const ndaSignSchema = z.object({
  listingId: z.string().trim().min(1).max(64),
  signature: z.string().trim().min(2).max(120),
  fullName: z.string().trim().min(2).max(120),
  company: z.string().trim().max(160).optional().default(''),
  phone: z.string().trim().max(40).optional().default(''),
  confirmPassword: z
    .string({ required_error: 'Account password confirmation is required to execute a legal NDA.' })
    .min(1, 'Account password confirmation is required to execute a legal NDA.')
    .max(128),
});

export const verifyEmailSchema = z
  .object({
    token: z.string().trim().min(16, 'Invalid verification token.').max(256).optional(),
    email: z
      .string()
      .trim()
      .email()
      .max(160)
      .transform((v) => v.toLowerCase())
      .optional(),
    otp: z.string().trim().regex(OTP_CODE_RE, 'OTP must be a 6-digit numeric code.').optional(),
  })
  .refine((d) => Boolean(d.token) || (Boolean(d.email) && Boolean(d.otp)), {
    message: 'Provide a verification token or both account email and 6-digit OTP code.',
  });

export const resendVerificationSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(160)
    .transform((v) => v.toLowerCase())
    .optional(),
});

export const offerCreateSchema = z
  .object({
    listingId: z.string().trim().min(1).max(64),
    offerAmount: z.coerce.number().finite().gt(0).max(500_000_000),
    cashDownPayment: z.coerce.number().finite().min(0).max(500_000_000),
    financingType: z
      .enum(['SBA 7(a) Loan', 'All Cash', 'Seller Financing', 'Conventional Bank'])
      .default('SBA 7(a) Loan'),
    closingTimelineDays: z.coerce.number().int().min(14).max(365).default(60),
    contingencies: z.array(z.string().trim().min(2).max(200)).max(10).optional(),
    notes: z.string().trim().max(2000).optional().default(''),
  })
  .refine((data) => data.cashDownPayment <= data.offerAmount, {
    message: 'Cash down payment cannot exceed total offer amount.',
    path: ['cashDownPayment'],
  });

export const inquiryDemoSchema = z.object({
  name: z.string().trim().min(2).max(120),
  corporateEmail: z.string().trim().email().max(160).transform((v) => v.toLowerCase()),
  franchiseBrand: z.string().trim().min(2).max(160),
  unitCount: z.string().trim().max(80).optional().default(''),
  phone: z.string().trim().max(40).optional().default(''),
  notes: z.string().trim().max(2000).optional().default(''),
});

export const inquiryAdvisorSchema = z.object({
  name: z.string().trim().min(2).max(120),
  firm: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(160).transform((v) => v.toLowerCase()),
  phone: z.string().trim().min(5).max(40),
  experienceYears: z.string().trim().max(80).optional().default(''),
  specialty: z.string().trim().max(120).optional().default(''),
});

export const pageViewSchema = z.object({
  path: z.string().trim().min(1).max(200),
  referrerDomain: z.string().trim().max(160).optional().default('direct'),
  utmSource: z.string().trim().max(120).optional().default(''),
  utmMedium: z.string().trim().max(120).optional().default(''),
  utmCampaign: z.string().trim().max(120).optional().default(''),
});

export const clientErrorSchema = z.object({
  route: z.string().trim().max(200).optional().default('/'),
  message: z.string().trim().min(1).max(400),
  stackPreview: z.string().trim().max(600).optional().default(''),
  source: z.enum(['frontend', 'mobile']).optional().default('frontend'),
});

export const feedbackCreateSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  category: z.enum(['ux', 'deal_room', 'verification', 'bug', 'feature_request']).default('ux'),
  comment: z.string().trim().min(5, 'Please include at least 5 characters of feedback.').max(1500),
  pagePath: z.string().trim().max(200).optional().default('/'),
});

export const feedbackStatusSchema = z.object({
  status: z.enum(['new', 'reviewed', 'resolved']),
  adminNotes: z.string().trim().max(500).optional(),
});

export function formatZodError(err) {
  if (!err?.issues?.length) return 'Invalid input payload.';
  const first = err.issues[0];
  return first.message || 'Invalid input field.';
}
