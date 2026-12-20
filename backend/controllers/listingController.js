import mongoose from 'mongoose';
import PDFDocument from 'pdfkit';
import Listing from '../models/Listing.js';
import NdaAgreement from '../models/NdaAgreement.js';
import { verifyRequestSession } from '../middlewares/authMiddleware.js';
import { findValidNda } from '../utils/ndaService.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import { evaluateBuyerQualification } from '../utils/buyerQualification.js';
import { recordAnalyticsEvent } from '../services/analyticsService.js';
import {
  ALLOWED_LISTING_CATEGORIES,
  escapeRegex,
  normalizeScalarQuery,
  validateSafeImageUrl,
  listingCreateSchema,
  formatZodError,
} from '../utils/validation.js';

const BROKEN_LISTING_IMAGE_URL = 'photo-1486006920555-c77dce18193b';
const DEFAULT_GENERIC_RESTAURANT_URLS = new Set([
  '/assets/images/hero-buyers-qsr.jpg',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
]);

const LEGACY_UNSPLASH_TO_LOCAL = {
  'photo-1555396273-367ea4eb4db5': '/assets/images/hero-buyers-qsr.jpg',
  'photo-1534438327276-14e5300c3a48': '/assets/images/listing-fitness.jpg',
  'photo-1487754180451-c456f719a1fc': '/assets/images/listing-automotive.jpg',
  'photo-1581578731548-c64695cc6952': '/assets/images/listing-cleaning.jpg',
  'photo-1576765608535-5f04d1e3f289': '/assets/images/listing-senior-care.jpg',
  'photo-1497366216548-37526070297c': '/assets/images/hero-boardroom-default.jpg',
  'photo-1497366811353-6870744d04b2': '/assets/images/hero-landing.jpg',
  'photo-1486406146926-c627a92ad1ab': '/assets/images/hero-corporate-towers.jpg',
};

const DEFAULT_CATEGORY_IMAGES = {
  'Food & Beverage': '/assets/images/hero-buyers-qsr.jpg',
  'Fitness & Wellness': '/assets/images/listing-fitness.jpg',
  'Automotive Services': '/assets/images/listing-automotive.jpg',
  'Commercial & Home Services': '/assets/images/listing-cleaning.jpg',
  'Health & Medical': '/assets/images/listing-senior-care.jpg',
  'B2B Services': '/assets/images/hero-boardroom-default.jpg',
  'Retail & Specialized': '/assets/images/hero-landing.jpg',
};

const MAX_LISTINGS_PER_NON_ADMIN = 20;

const resolveListingImageUrl = (rawUrl, category) => {
  const categoryFallback =
    DEFAULT_CATEGORY_IMAGES[category] || '/assets/images/hero-boardroom-default.jpg';

  if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.includes(BROKEN_LISTING_IMAGE_URL)) {
    return categoryFallback;
  }
  if (DEFAULT_GENERIC_RESTAURANT_URLS.has(rawUrl) && category && category !== 'Food & Beverage') {
    return categoryFallback;
  }
  for (const [unsplashId, localPath] of Object.entries(LEGACY_UNSPLASH_TO_LOCAL)) {
    if (rawUrl.includes(unsplashId)) {
      return localPath;
    }
  }
  const safe = validateSafeImageUrl(rawUrl);
  return safe || categoryFallback;
};

const getUserFromRequest = async (req) => {
  try {
    return await verifyRequestSession(req);
  } catch {
    return null;
  }
};

export const getPublicTeasers = async (req, res) => {
  try {
    const category = normalizeScalarQuery(req.query.category, 64);
    const state = normalizeScalarQuery(req.query.state, 16);
    const search = normalizeScalarQuery(req.query.search, 64);
    const brand = normalizeScalarQuery(req.query.brand, 64);
    const rawMinPrice = normalizeScalarQuery(req.query.minPrice, 20);
    const rawMaxPrice = normalizeScalarQuery(req.query.maxPrice, 20);

    const currentUser = await getUserFromRequest(req);
    const isAuthenticated = Boolean(currentUser);

    const filter = { status: 'active' };
    const andConditions = [];

    if (category && category !== 'All Categories') {
      if (!ALLOWED_LISTING_CATEGORIES.includes(category)) {
        return res.json({
          success: true,
          isAuthenticated,
          count: 0,
          listings: [],
        });
      }
      filter.category = category;
    }

    // Never query confidential privateData.brandName without NDA (prevents brand-name oracle)
    if (brand && brand !== 'All Brands') {
      const safeBrandRegex = new RegExp(escapeRegex(brand), 'i');
      andConditions.push({
        $or: [
          { publicTitle: safeBrandRegex },
          { category: safeBrandRegex },
          { highlights: safeBrandRegex },
        ],
      });
    }

    if (state && state !== 'All States') {
      if (!/^[A-Za-z]{2,16}$/.test(state)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid state filter format.',
        });
      }
      filter.state = state.toUpperCase();
    }

    if (search) {
      const safeSearchRegex = new RegExp(escapeRegex(search), 'i');
      andConditions.push({
        $or: [
          { publicTitle: safeSearchRegex },
          { region: safeSearchRegex },
          { teaserSummary: safeSearchRegex },
        ],
      });
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    const listings = await Listing.find(filter)
      .select('-privateData -territory')
      .sort({ createdAt: -1 })
      .limit(100);

    const clearedListingIds = new Set();
    if (currentUser && currentUser.role !== 'admin') {
      const now = new Date();
      const activeNdas = await NdaAgreement.find({
        buyer: currentUser._id,
        status: 'active',
        $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
      }).select('listing');

      for (const item of activeNdas) {
        if (item.listing) {
          clearedListingIds.add(item.listing.toString());
        }
      }
    }

    const minPrice = rawMinPrice ? Number(rawMinPrice) : null;
    const maxPrice = rawMaxPrice ? Number(rawMaxPrice) : null;
    const hasPriceFilter =
      (minPrice !== null && Number.isFinite(minPrice)) ||
      (maxPrice !== null && Number.isFinite(maxPrice));

    const formattedTeasers = [];
    for (const l of listings) {
      const listingObj = l.toObject();
      const idStr = listingObj._id.toString();
      const isOwner =
        Boolean(currentUser) &&
        Boolean(listingObj.seller) &&
        listingObj.seller.toString() === currentUser._id.toString();
      const ndaActiveForBuyer = clearedListingIds.has(idStr);
      const buyerQual =
        currentUser && !isOwner && currentUser.role !== 'admin' && ndaActiveForBuyer
          ? evaluateBuyerQualification({
              user: currentUser,
              listing: listingObj,
              allowedStatuses: ['active', 'under_contract'],
            })
          : { qualified: false };
      const hasClearance =
        Boolean(currentUser) &&
        (currentUser.role === 'admin' ||
          isOwner ||
          (ndaActiveForBuyer && buyerQual.qualified));

      if (hasPriceFilter) {
        if (!hasClearance) continue;
        if (minPrice !== null && Number.isFinite(minPrice) && listingObj.askingPrice < minPrice) {
          continue;
        }
        if (maxPrice !== null && Number.isFinite(maxPrice) && listingObj.askingPrice > maxPrice) {
          continue;
        }
      }

      const safeImageUrl = resolveListingImageUrl(listingObj.imageUrl, listingObj.category);

      if (!hasClearance) {
        formattedTeasers.push({
          _id: listingObj._id,
          publicTitle: listingObj.publicTitle,
          category: listingObj.category,
          region: listingObj.region,
          state: listingObj.state,
          establishedYear: listingObj.establishedYear,
          employeeCount: listingObj.employeeCount,
          status: listingObj.status,
          teaserSummary: listingObj.teaserSummary,
          imageUrl: safeImageUrl,
          highlights: listingObj.highlights,
          isGated: true,
          askingPrice: null,
          cashFlow: null,
          grossRevenue: null,
        });
      } else {
        formattedTeasers.push({
          _id: listingObj._id,
          publicTitle: listingObj.publicTitle,
          category: listingObj.category,
          region: listingObj.region,
          state: listingObj.state,
          establishedYear: listingObj.establishedYear,
          employeeCount: listingObj.employeeCount,
          status: listingObj.status,
          teaserSummary: listingObj.teaserSummary,
          imageUrl: safeImageUrl,
          highlights: listingObj.highlights,
          askingPrice: listingObj.askingPrice,
          cashFlow: listingObj.cashFlow,
          grossRevenue: listingObj.grossRevenue,
          isGated: false,
        });
      }
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.json({
      success: true,
      isAuthenticated,
      count: formattedTeasers.length,
      listings: formattedTeasers,
    });
  } catch (error) {
    if (error.status === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error('Error fetching teasers:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve listings from database.',
    });
  }
};

export const getListingById = async (req, res) => {
  try {
    res.setHeader('Cache-Control', 'no-store');
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Franchise listing not found.',
      });
    }

    const currentUser = req.user || (await getUserFromRequest(req));
    const isAuthenticated = Boolean(currentUser);

    const listing = await Listing.findById(id).populate('seller', 'name email company');
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Franchise listing not found.',
      });
    }

    const listingObj = listing.toObject();
    const isOwner =
      Boolean(currentUser) &&
      Boolean(listingObj.seller) &&
      (listingObj.seller._id?.toString() === currentUser._id.toString() ||
        listingObj.seller.toString() === currentUser._id.toString());

    if (
      listingObj.status === 'pending_review' &&
      !isOwner &&
      currentUser?.role !== 'admin'
    ) {
      return res.status(404).json({
        success: false,
        message: 'Franchise listing not found.',
      });
    }

    listingObj.imageUrl = resolveListingImageUrl(listingObj.imageUrl, listingObj.category);

    let ndaSigned = false;
    let ndaAgreement = null;
    let ndaStatusReason = 'not_signed';

    const qual = evaluateBuyerQualification({
      user: currentUser,
      listing: listingObj,
      allowedStatuses: ['active', 'under_contract'],
    });
    const signQual = evaluateBuyerQualification({
      user: currentUser,
      listing: listingObj,
      allowedStatuses: ['active'],
    });

    if (currentUser) {
      if (qual.isOwnerOrAdmin) {
        ndaSigned = true;
        ndaStatusReason = currentUser.role === 'admin' ? 'admin' : 'owner';
      } else {
        const ndaCheck = await findValidNda({ buyerId: currentUser._id, listingId: id });
        ndaAgreement = ndaCheck.agreement;
        if (ndaCheck.valid && qual.qualified) {
          ndaSigned = true;
          ndaStatusReason = 'active';
        } else if (ndaCheck.valid && !qual.qualified) {
          ndaSigned = false;
          ndaStatusReason = qual.code || 'suspended_qualification';
        } else {
          ndaSigned = false;
          ndaStatusReason = ndaCheck.reason;
        }
      }
    }

    const askingPrice = listingObj.askingPrice || 0;
    const requiredLiquidCapital = Math.round(0.3 * askingPrice);
    const userLiquidCapital = currentUser?.liquidCapital || 0;
    const isVerifiedBuyer = Boolean(currentUser?.isVerified && currentUser?.emailVerified);
    const isQualifiedBuyer = Boolean(
      qual.isOwnerOrAdmin || (isVerifiedBuyer && userLiquidCapital >= requiredLiquidCapital)
    );

    if (!ndaSigned) {
      delete listingObj.privateData;
      delete listingObj.seller;
      delete listingObj.territory;

      // Never return askingPrice, cashFlow, grossRevenue, seller PII, or exact 30% dollar threshold before NDA
      return res.json({
        success: true,
        isAuthenticated,
        ndaSigned: false,
        ndaStatus: ndaStatusReason,
        qualification: {
          thresholdPercentage: 30,
          userLiquidCapital,
          isQualifiedBuyer,
          isAccountVerified: Boolean(currentUser?.isVerified),
          isEmailVerified: Boolean(currentUser?.emailVerified),
          canExecuteNda: Boolean(signQual.qualified),
          qualificationCode: signQual.code || null,
          qualificationMessage: signQual.qualified ? null : signQual.message,
          ndaGated: true,
        },
        listing: {
          _id: listingObj._id,
          publicTitle: listingObj.publicTitle,
          category: listingObj.category,
          region: listingObj.region,
          state: listingObj.state,
          establishedYear: listingObj.establishedYear,
          employeeCount: listingObj.employeeCount,
          status: listingObj.status,
          teaserSummary: listingObj.teaserSummary,
          imageUrl: listingObj.imageUrl,
          highlights: listingObj.highlights,
          askingPrice: null,
          cashFlow: null,
          grossRevenue: null,
          inventory: null,
          isGated: true,
        },
      });
    }

    return res.json({
      success: true,
      isAuthenticated: true,
      ndaSigned: true,
      ndaStatus: ndaStatusReason,
      qualification: {
        requiredLiquidCapital,
        userLiquidCapital,
        isQualifiedBuyer,
        isAccountVerified: Boolean(currentUser?.isVerified),
        isEmailVerified: Boolean(currentUser?.emailVerified),
        thresholdPercentage: 30,
        ndaGated: false,
      },
      ndaAgreement: ndaAgreement
        ? {
            signedAt: ndaAgreement.signedAt,
            expiresAt: ndaAgreement.expiresAt,
            termsVersion: ndaAgreement.termsVersion,
          }
        : null,
      listing: {
        ...listingObj,
        isGated: false,
      },
    });
  } catch (error) {
    console.error('Error fetching listing details:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve listing details from database.',
    });
  }
};

export const createListing = async (req, res) => {
  try {
    const parsed = listingCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    if (req.user.role !== 'admin') {
      const existingCount = await Listing.countDocuments({ seller: req.user._id });
      if (existingCount >= MAX_LISTINGS_PER_NON_ADMIN) {
        return res.status(400).json({
          success: false,
          message: `Account listing limit reached (${MAX_LISTINGS_PER_NON_ADMIN} max). Contact an administrator.`,
        });
      }
    }

    const data = parsed.data;
    const numericGrossRevenue = data.grossRevenue ?? Math.round(data.askingPrice * 1.5);
    const territory = data.territoryCoordinates
      ? {
          type: 'Polygon',
          coordinates: data.territoryCoordinates,
        }
      : undefined;

    const initialStatus =
      req.user.role === 'admin' || req.user.isVerified ? 'active' : 'pending_review';

    const pd = data.privateData || {};
    const listingPayload = {
      publicTitle: data.publicTitle,
      category: data.category,
      region: data.region,
      state: data.state,
      askingPrice: data.askingPrice,
      cashFlow: data.cashFlow,
      grossRevenue: numericGrossRevenue,
      inventory: data.inventory,
      establishedYear: data.establishedYear || new Date().getFullYear(),
      employeeCount: data.employeeCount,
      status: initialStatus,
      teaserSummary: data.teaserSummary,
      imageUrl: resolveListingImageUrl(data.imageUrl, data.category),
      highlights:
        data.highlights.length > 0
          ? data.highlights
          : ['High-traffic commercial location', 'Turnkey management team'],
      territory,
      privateData: {
        brandName: pd.brandName || data.publicTitle,
        legalEntity: pd.legalEntity || 'Commercial Operating Co. LLC',
        exactAddress: pd.exactAddress || '100 Business Parkway',
        city: pd.city || data.region.split(',')[0] || 'Metro',
        zipCode: pd.zipCode || '10001',
        pnlBreakdown: pd.pnlBreakdown || {
          annualGrossRevenue: numericGrossRevenue,
          costOfGoodsSold: Math.round(numericGrossRevenue * 0.3),
          grossProfit: Math.round(numericGrossRevenue * 0.7),
          operatingExpenses: Math.round(data.cashFlow * 0.8),
          payroll: Math.round(data.cashFlow * 0.9),
          royalties: Math.round(numericGrossRevenue * 0.06),
          marketingFund: Math.round(numericGrossRevenue * 0.02),
          rentAndLease: 60000,
          ebitda: data.cashFlow,
          netDiscretionaryEarnings: data.cashFlow,
        },
        franchisorApprovalDetails: pd.franchisorApprovalDetails || {
          franchiseFee: 40000,
          transferFee: 10000,
          minimumNetWorthRequirement: 400000,
          minimumLiquidCapitalRequirement: 120000,
          trainingDurationWeeks: 3,
        },
        leaseDetails: pd.leaseDetails || undefined,
      },
      seller: req.user._id,
    };

    const newListing = await Listing.create(listingPayload);

    await Promise.all([
      recordAuditEvent({
        req,
        action: 'listing.created',
        targetType: 'listing',
        targetId: newListing._id,
        metadata: { status: initialStatus, category: newListing.category },
      }),
      recordAnalyticsEvent({
        req,
        eventType: 'listing_created',
        path: '/seller/create',
        role: req.user.role,
        listingCategory: newListing.category,
        listingId: newListing._id.toString(),
      }),
    ]);

    return res.status(201).json({
      success: true,
      message:
        initialStatus === 'active'
          ? 'Resale listing published successfully to marketplace.'
          : 'Resale listing submitted for administrator moderation before public listing.',
      listing: newListing,
    });
  } catch (error) {
    console.error('Error creating listing:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create listing in database.',
    });
  }
};

export const downloadListingDossier = async (req, res) => {
  try {
    const { id, docIndex } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    const listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    const isOwnerOrAdmin =
      req.user.role === 'admin' ||
      (listing.seller && listing.seller.toString() === req.user._id.toString());

    let agreement = req.ndaAgreement || null;
    if (!isOwnerOrAdmin) {
      const qual = evaluateBuyerQualification({
        user: req.user,
        listing,
        allowedStatuses: ['active', 'under_contract'],
      });
      if (!qual.qualified) {
        return res.status(qual.statusCode || 403).json({
          success: false,
          code: qual.code,
          message: qual.message,
        });
      }
      const ndaCheck = await findValidNda({
        buyerId: req.user._id,
        listingId: id,
        includeHash: true,
      });
      if (!ndaCheck.valid) {
        return res.status(403).json({
          success: false,
          message:
            'Active, non-expired NDA execution is required before downloading Virtual Data Room dossiers.',
        });
      }
      agreement = ndaCheck.agreement;
    }

    const docs = listing.privateData?.documents || [];
    const idx = Number(docIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= docs.length) {
      return res.status(404).json({ success: false, message: 'Requested VDR document not found.' });
    }

    const selectedDoc = docs[idx];
    const fmt = (val) =>
      new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(Number(val) || 0);

    const pnl = listing.privateData?.pnlBreakdown || {};
    const lease = listing.privateData?.leaseDetails || {};
    const approval = listing.privateData?.franchisorApprovalDetails || {};

    await Promise.all([
      recordAuditEvent({
        req,
        action: 'vdr.document_downloaded',
        targetType: 'listing',
        targetId: id,
        metadata: { docIndex: idx, docType: selectedDoc.type },
      }),
      recordAnalyticsEvent({
        req,
        eventType: 'vdr_download',
        path: `/listings/${id}`,
        role: req.user.role,
        listingCategory: listing.category,
        listingId: id,
      }),
    ]);

    const doc = new PDFDocument({ margin: 45, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=ResaleHub-VDR-Dossier-${idx + 1}-${id.slice(-6)}.pdf`
    );
    doc.pipe(res);

    doc
      .fillColor('#064e3b')
      .fontSize(15)
      .font('Helvetica-Bold')
      .text('RESALEHUB VIRTUAL DATA ROOM', 45, 45)
      .fontSize(8.5)
      .fillColor('#059669')
      .text(`CONFIDENTIAL VDR DOSSIER • WATERMARKED FOR ${req.user.email.toUpperCase()}`, 45, 65);

    doc.moveTo(45, 80).lineTo(550, 80).strokeColor('#cbd5e1').stroke();

    doc
      .moveDown(1.5)
      .fillColor('#0f172a')
      .fontSize(14)
      .font('Helvetica-Bold')
      .text(selectedDoc.title)
      .fontSize(9.5)
      .font('Helvetica')
      .fillColor('#475569')
      .text(
        `${selectedDoc.type} • ${listing.privateData?.brandName || listing.publicTitle} (${listing.state})`
      )
      .moveDown(1);

    doc
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .fillColor('#0f172a')
      .text('Store Identification & Lease Summary')
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#334155')
      .text(
        `Brand: ${listing.privateData?.brandName || 'Verified Franchise'} | Entity: ${
          listing.privateData?.legalEntity || 'Operating LLC'
        }`
      )
      .text(
        `Location: ${listing.privateData?.exactAddress || 'Protected Corridor'}, ${
          listing.privateData?.city || listing.region
        }, ${listing.state} ${listing.privateData?.zipCode || ''}`
      )
      .text(
        `Monthly Rent (NNN): ${fmt(lease.monthlyRent)} | Sq Ft: ${(
          lease.squareFootage || 0
        ).toLocaleString()} | Expiration: ${lease.expirationDate || 'N/A'}`
      )
      .moveDown(1);

    doc
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .fillColor('#0f172a')
      .text('Reconciled Annual Financial Summary')
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#334155')
      .text(`Asking Price: ${fmt(listing.askingPrice)} | Cash Flow (SDE): ${fmt(listing.cashFlow)}`)
      .text(
        `Annual Gross Revenue: ${fmt(pnl.annualGrossRevenue || listing.grossRevenue)} | COGS: ${fmt(
          pnl.costOfGoodsSold
        )} | Gross Profit: ${fmt(pnl.grossProfit)}`
      )
      .text(
        `Payroll: ${fmt(pnl.payroll)} | Royalties: ${fmt(pnl.royalties)} | Marketing Fund: ${fmt(
          pnl.marketingFund
        )} | Rent & Lease: ${fmt(pnl.rentAndLease)}`
      )
      .text(`Verified Net SDE: ${fmt(pnl.netDiscretionaryEarnings || listing.cashFlow)}`)
      .moveDown(1);

    doc
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .fillColor('#0f172a')
      .text('Franchisor Transfer Requirements')
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#334155')
      .text(
        `Transfer Fee: ${fmt(approval.transferFee)} | Min Liquid Capital: ${fmt(
          approval.minimumLiquidCapitalRequirement
        )} | Min Net Worth: ${fmt(approval.minimumNetWorthRequirement)} | Training: ${
          approval.trainingDurationWeeks || 3
        } Weeks`
      )
      .moveDown(1.5);

    const auditRef = agreement?.accessTokenHash
      ? agreement.accessTokenHash.slice(0, 12).toUpperCase()
      : 'OWNER_OR_ADMIN';

    doc
      .fontSize(8)
      .fillColor('#64748b')
      .text(
        `NDA Audit Ref: ${auditRef} • Downloaded ${new Date().toUTCString()} • Unauthorized redistribution strictly prohibited.`
      );

    doc.end();
  } catch (error) {
    console.error('Error generating VDR dossier PDF:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate VDR dossier PDF.',
    });
  }
};
