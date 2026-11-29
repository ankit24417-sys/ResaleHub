import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import PDFDocument from 'pdfkit';
import Listing from '../models/Listing.js';
import NdaAgreement from '../models/NdaAgreement.js';
import User from '../models/User.js';
import { JWT_SECRET } from '../middlewares/authMiddleware.js';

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

const resolveListingImageUrl = (rawUrl, category) => {
  const categoryFallback =
    DEFAULT_CATEGORY_IMAGES[category] || '/assets/images/hero-boardroom-default.jpg';

  if (!rawUrl || rawUrl.includes(BROKEN_LISTING_IMAGE_URL)) {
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
  return rawUrl;
};

// Helper to resolve authenticated user from token against MongoDB
const getUserFromRequest = async (req) => {
  try {
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }
    if (!token) return null;
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    return user || null;
  } catch {
    return null;
  }
};

export const getPublicTeasers = async (req, res) => {
  try {
    const { category, state, minPrice, maxPrice, search, brand } = req.query;
    const currentUser = await getUserFromRequest(req);
    const isAuthenticated = !!currentUser;

    const filter = { status: 'active' };
    const andConditions = [];

    if (category && category !== 'All Categories') {
      filter.category = category;
    }
    if (brand && brand !== 'All Brands') {
      if (isAuthenticated) {
        andConditions.push({
          $or: [
            { 'privateData.brandName': { $regex: brand, $options: 'i' } },
            { publicTitle: { $regex: brand, $options: 'i' } },
          ],
        });
      } else {
        // Prevent unauthenticated visitors from deanonymizing confidential brandName via filter
        andConditions.push({ publicTitle: { $regex: brand, $options: 'i' } });
      }
    }
    if (state && state !== 'All States') {
      filter.state = state.toUpperCase();
    }
    if (isAuthenticated && (minPrice || maxPrice)) {
      filter.askingPrice = {};
      if (minPrice) filter.askingPrice.$gte = Number(minPrice);
      if (maxPrice) filter.askingPrice.$lte = Number(maxPrice);
    }
    if (search) {
      andConditions.push({
        $or: [
          { publicTitle: { $regex: search, $options: 'i' } },
          { region: { $regex: search, $options: 'i' } },
          { teaserSummary: { $regex: search, $options: 'i' } },
        ],
      });
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    const listings = await Listing.find(filter)
      .select('-privateData')
      .sort({ createdAt: -1 });

    // Format teasers based on authentication tier
    const formattedTeasers = listings.map((l) => {
      const listingObj = l.toObject();
      delete listingObj.privateData;
      const safeImageUrl = resolveListingImageUrl(listingObj.imageUrl, listingObj.category);

      if (!isAuthenticated) {
        return {
          _id: listingObj._id,
          publicTitle: listingObj.publicTitle,
          category: listingObj.category,
          region: listingObj.region,
          state: listingObj.state,
          establishedYear: listingObj.establishedYear,
          employeeCount: listingObj.employeeCount,
          teaserSummary: listingObj.teaserSummary,
          imageUrl: safeImageUrl,
          highlights: listingObj.highlights,
          isGated: true,
          askingPrice: null,
          cashFlow: null,
          grossRevenue: null,
        };
      }

      return {
        ...listingObj,
        imageUrl: safeImageUrl,
        isGated: false,
      };
    });

    res.setHeader('Cache-Control', 'no-store');
    return res.json({
      success: true,
      isAuthenticated,
      count: formattedTeasers.length,
      listings: formattedTeasers,
    });
  } catch (error) {
    console.error('Error fetching teasers:', error);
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
    const isAuthenticated = !!currentUser;

    const listing = await Listing.findById(id).populate('seller', 'name email company');

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Franchise listing not found.',
      });
    }

    const listingObj = listing.toObject();
    listingObj.imageUrl = resolveListingImageUrl(listingObj.imageUrl, listingObj.category);

    // Check if user has executed NDA in MongoDB
    let ndaSigned = false;
    let ndaAgreement = null;

    if (currentUser) {
      if (currentUser.role === 'admin') {
        ndaSigned = true;
      } else if (
        listingObj.seller &&
        (listingObj.seller._id?.toString() === currentUser._id.toString() ||
          listingObj.seller.toString() === currentUser._id.toString())
      ) {
        ndaSigned = true;
      } else {
        ndaAgreement = await NdaAgreement.findOne({
          buyer: currentUser._id,
          listing: id,
          status: 'active',
        });
        ndaSigned = !!ndaAgreement;
      }
    }

    // 30% Liquid Capital Financial Vetting Rule (FR-BUY-01)
    const askingPrice = listingObj.askingPrice || 0;
    const requiredLiquidCapital = Math.round(0.3 * askingPrice);
    const userLiquidCapital = currentUser?.liquidCapital || 0;
    const isQualifiedBuyer = userLiquidCapital >= requiredLiquidCapital;
    const qualification = {
      requiredLiquidCapital,
      userLiquidCapital,
      isQualifiedBuyer,
      thresholdPercentage: 30,
    };

    if (!ndaSigned) {
      delete listingObj.privateData;

      return res.json({
        success: true,
        isAuthenticated,
        ndaSigned: false,
        qualification,
        listing: {
          ...listingObj,
          askingPrice: isAuthenticated ? listingObj.askingPrice : null,
          cashFlow: isAuthenticated ? listingObj.cashFlow : null,
          grossRevenue: isAuthenticated ? listingObj.grossRevenue : null,
          isGated: !isAuthenticated,
        },
      });
    }

    return res.json({
      success: true,
      isAuthenticated: true,
      ndaSigned: true,
      qualification,
      ndaAgreement: ndaAgreement
        ? {
            signedAt: ndaAgreement.signedAt,
            accessToken: ndaAgreement.accessToken,
            termsVersion: ndaAgreement.termsVersion,
          }
        : null,
      listing: listingObj,
    });
  } catch (error) {
    console.error('Error fetching listing details:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve listing details from database.',
    });
  }
};

export const createListing = async (req, res) => {
  try {
    const {
      publicTitle,
      category,
      region,
      state,
      askingPrice,
      cashFlow,
      grossRevenue,
      inventory = 0,
      establishedYear = new Date().getFullYear(),
      employeeCount = 5,
      teaserSummary,
      imageUrl,
      highlights = [],
      territoryCoordinates,
      privateData,
    } = req.body;

    if (!publicTitle || !category || !region || !state || !askingPrice || !cashFlow || !teaserSummary) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all required listing fields.',
      });
    }

    const numericAskingPrice = Number(askingPrice);
    const numericCashFlow = Number(cashFlow);
    if (!Number.isFinite(numericAskingPrice) || numericAskingPrice <= 0 || !Number.isFinite(numericCashFlow) || numericCashFlow < 0) {
      return res.status(400).json({
        success: false,
        message: 'Asking price and cash flow must be valid positive numbers.',
      });
    }

    const territory = territoryCoordinates
      ? {
          type: 'Polygon',
          coordinates: territoryCoordinates,
        }
      : undefined;

    const listingPayload = {
      publicTitle,
      category,
      region,
      state: state.toUpperCase(),
      askingPrice: numericAskingPrice,
      cashFlow: numericCashFlow,
      grossRevenue: Number(grossRevenue || numericAskingPrice * 1.5),
      inventory: Number(inventory),
      establishedYear: Number(establishedYear),
      employeeCount: Number(employeeCount),
      status: 'active',
      teaserSummary,
      imageUrl: resolveListingImageUrl(imageUrl, category),
      highlights: highlights.length > 0 ? highlights : ['High-traffic commercial location', 'Turnkey management team'],
      territory,
      privateData: privateData || {
        brandName: publicTitle,
        legalEntity: 'Commercial Operating Co. LLC',
        exactAddress: '100 Business Parkway',
        city: region.split(',')[0] || 'Metro',
        zipCode: '10001',
        pnlBreakdown: {
          annualGrossRevenue: Number(grossRevenue || askingPrice * 1.5),
          costOfGoodsSold: Number(grossRevenue * 0.3 || 200000),
          grossProfit: Number(grossRevenue * 0.7 || 500000),
          operatingExpenses: Number(cashFlow * 0.8 || 150000),
          payroll: Number(cashFlow * 0.9 || 180000),
          royalties: Number(grossRevenue * 0.06 || 45000),
          marketingFund: Number(grossRevenue * 0.02 || 15000),
          rentAndLease: 60000,
          ebitda: Number(cashFlow),
          netDiscretionaryEarnings: Number(cashFlow),
        },
        franchisorApprovalDetails: {
          franchiseFee: 40000,
          transferFee: 10000,
          minimumNetWorthRequirement: 400000,
          minimumLiquidCapitalRequirement: 120000,
          trainingDurationWeeks: 3,
        },
      },
      seller: req.user._id,
    };

    const newListing = await Listing.create(listingPayload);
    return res.status(201).json({
      success: true,
      message: 'Resale listing published successfully to MongoDB.',
      listing: newListing,
    });
  } catch (error) {
    console.error('Error creating listing:', error);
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

    let agreement = null;
    if (!isOwnerOrAdmin) {
      agreement = await NdaAgreement.findOne({
        buyer: req.user._id,
        listing: id,
        status: 'active',
      });
      if (!agreement) {
        return res.status(403).json({
          success: false,
          message: 'Active NDA execution is required before downloading Virtual Data Room dossiers.',
        });
      }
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
      .text(`${selectedDoc.type} • ${listing.privateData?.brandName || listing.publicTitle} (${listing.state})`)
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
        `Monthly Rent (NNN): ${fmt(lease.monthlyRent)} | Sq Ft: ${(lease.squareFootage || 0).toLocaleString()} | Expiration: ${
          lease.expirationDate || 'N/A'
        }`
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

    doc
      .fontSize(8)
      .fillColor('#64748b')
      .text(
        `NDA Audit Ref: ${
          agreement ? agreement.accessToken.slice(0, 20) : 'OWNER_OR_ADMIN'
        } • Downloaded ${new Date().toUTCString()} • Unauthorized redistribution strictly prohibited.`
      );

    doc.end();
  } catch (error) {
    console.error('Error generating VDR dossier PDF:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate VDR dossier PDF.',
    });
  }
};
