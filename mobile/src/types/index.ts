export type UserRole = 'buyer' | 'seller' | 'franchisor' | 'consultant' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company?: string;
  phone?: string;
  netWorth?: number;
  liquidCapital?: number;
  isVerified?: boolean;
  emailVerified?: boolean;
}

export interface ListingDocument {
  title: string;
  type: string;
  fileUrl: string;
  fileSize?: string;
}

export interface PnlBreakdown {
  annualGrossRevenue: number;
  costOfGoodsSold: number;
  grossProfit: number;
  operatingExpenses: number;
  payroll: number;
  royalties: number;
  marketingFund: number;
  rentAndLease: number;
  ebitda: number;
  netDiscretionaryEarnings: number;
}

export interface FranchisorApprovalDetails {
  franchiseFee: number;
  transferFee: number;
  minimumNetWorthRequirement: number;
  minimumLiquidCapitalRequirement: number;
  trainingDurationWeeks: number;
  transferApprovalStages?: string[];
}

export interface LeaseDetails {
  monthlyRent: number;
  squareFootage: number;
  expirationDate: string;
  renewalOptions: string;
}

export interface PrivateData {
  brandName: string;
  legalEntity: string;
  exactAddress: string;
  city: string;
  zipCode: string;
  pnlBreakdown: PnlBreakdown;
  franchisorApprovalDetails: FranchisorApprovalDetails;
  leaseDetails: LeaseDetails;
  documents: ListingDocument[];
}

export interface Listing {
  _id: string;
  publicTitle: string;
  category: string;
  region: string;
  state: string;
  askingPrice: number | null;
  cashFlow: number | null;
  grossRevenue: number | null;
  establishedYear?: number;
  employeeCount?: number;
  status?: string;
  teaserSummary: string;
  imageUrl?: string;
  highlights?: string[];
  territory?: {
    type: 'Polygon';
    coordinates: number[][][];
  };
  privateData?: PrivateData;
  isGated?: boolean;
}

export interface QualificationCheck {
  requiredLiquidCapital?: number | null;
  userLiquidCapital: number;
  isQualifiedBuyer: boolean;
  isAccountVerified?: boolean;
  isEmailVerified?: boolean;
  canExecuteNda?: boolean;
  qualificationCode?: string | null;
  qualificationMessage?: string | null;
  thresholdPercentage: number;
  ndaGated?: boolean;
}

export interface NdaAgreementInfo {
  signedAt: string;
  expiresAt?: string;
  accessToken?: string;
  termsVersion?: string;
  downloadUrl?: string;
}

export interface Offer {
  _id: string;
  buyerName: string;
  buyerEmail: string;
  company?: string;
  listing: string;
  listingTitle: string;
  offerAmount: number;
  cashDownPayment: number;
  financingType: string;
  closingTimelineDays: number;
  status: 'submitted' | 'under_review' | 'accepted' | 'countered' | 'rejected';
  notes?: string;
  createdAt: string;
}

export interface TransferApplication {
  _id: string;
  candidateName: string;
  company: string;
  storeUnit: string;
  brand: string;
  region: string;
  liquidCapital: number;
  netWorth: number;
  creditScore: string;
  backgroundCheckStatus: 'Clear' | 'In Review' | 'Flagged';
  fddAcknowledgedDate: string;
  stage: number;
  status: 'In Review' | 'Approved' | 'Action Needed';
  listing?: {
    grossRevenue?: number;
    privateData?: {
      franchisorApprovalDetails?: {
        transferFee?: number;
      };
    };
  };
}

export interface Inquiry {
  _id: string;
  type: 'franchisor_demo' | 'advisor_registration';
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  category?: string;
  experienceYears?: string;
  message?: string;
  status: 'new' | 'in_review' | 'contacted';
  createdAt: string;
}
