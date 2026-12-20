import mongoose from 'mongoose';
import Offer from '../models/Offer.js';
import Listing from '../models/Listing.js';
import { offerCreateSchema, formatZodError } from '../utils/validation.js';
import { findValidNda } from '../utils/ndaService.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import { evaluateBuyerQualification } from '../utils/buyerQualification.js';
import { recordAnalyticsEvent } from '../services/analyticsService.js';

const MAX_ACTIVE_OFFERS_PER_LISTING = 3;

export const createOffer = async (req, res) => {
  try {
    const parsed = offerCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const {
      listingId,
      offerAmount,
      cashDownPayment,
      financingType,
      closingTimelineDays,
      contingencies,
      notes,
    } = parsed.data;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(404).json({
        success: false,
        message: 'Franchise listing not found.',
      });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Franchise listing not found.',
      });
    }

    if (listing.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: `Offers can only be submitted on active listings (current status: ${listing.status.replace('_', ' ')}).`,
      });
    }

    if (listing.seller && listing.seller.toString() === userId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Listing owners cannot submit purchase offers on their own listing.',
      });
    }

    const isAdmin = req.user.role === 'admin';
    if (!isAdmin) {
      const qual = evaluateBuyerQualification({
        user: req.user,
        listing,
        allowedStatuses: ['active'],
      });
      if (!qual.qualified) {
        return res.status(qual.statusCode || 403).json({
          success: false,
          code: qual.code,
          requiresVerification: Boolean(qual.requiresVerification),
          requiresEmailVerification: Boolean(qual.requiresEmailVerification),
          insufficientLiquidity: Boolean(qual.insufficientLiquidity),
          message: qual.message,
        });
      }

      const ndaCheck = await findValidNda({ buyerId: userId, listingId });
      if (!ndaCheck.valid) {
        return res.status(403).json({
          success: false,
          requiresNda: true,
          message:
            'An active, non-expired Non-Disclosure Agreement (NDA) is required before submitting a purchase offer.',
        });
      }

      const openCount = await Offer.countDocuments({
        buyer: userId,
        listing: listingId,
        status: { $in: ['submitted', 'under_review', 'countered'] },
      });
      if (openCount >= MAX_ACTIVE_OFFERS_PER_LISTING) {
        return res.status(400).json({
          success: false,
          message: 'Maximum open offer limit reached for this listing.',
        });
      }
    }

    const newOffer = await Offer.create({
      buyer: userId,
      buyerName: req.user.name,
      buyerEmail: req.user.email,
      company: req.user.company || 'Private Investor',
      listing: listingId,
      listingTitle: listing.publicTitle || 'Confidential Franchise Resale',
      offerAmount,
      cashDownPayment,
      financingType,
      closingTimelineDays,
      contingencies: contingencies || [
        'Franchisor Transfer & Brand Approval',
        'Commercial Lease Assignment Consent',
        'Final 30-Day Financial & Tax Audit',
      ],
      status: 'submitted',
      notes,
    });

    await Promise.all([
      recordAuditEvent({
        req,
        action: 'offer.submitted',
        targetType: 'offer',
        targetId: newOffer._id,
        metadata: { listingId, offerAmount, financingType },
      }),
      recordAnalyticsEvent({
        req,
        eventType: 'loi_submitted',
        path: `/listings/${listingId}`,
        role: req.user.role,
        listingCategory: listing.category,
        listingId,
      }),
    ]);

    return res.status(201).json({
      success: true,
      message: 'Purchase Offer (LOI) submitted to seller and advisory desk.',
      offer: newOffer,
    });
  } catch (err) {
    console.error('Error submitting offer:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit purchase offer.',
    });
  }
};

export const getOffersByListing = async (req, res) => {
  try {
    const { listingId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    const listing = await Listing.findById(listingId).select('seller');
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    const isOwnerOrAdmin =
      req.user.role === 'admin' ||
      (listing.seller && listing.seller.toString() === req.user._id.toString());

    const query = isOwnerOrAdmin
      ? { listing: listingId }
      : { listing: listingId, buyer: req.user._id };

    const offers = await Offer.find(query).sort({ createdAt: -1 }).limit(100);
    return res.json({ success: true, count: offers.length, offers });
  } catch (err) {
    console.error('Error fetching listing offers:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to load offers.' });
  }
};

export const getSellerOffers = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role !== 'admin') {
      const sellerListings = await Listing.find({ seller: req.user._id }).select('_id');
      const listingIds = sellerListings.map((l) => l._id);
      filter = { listing: { $in: listingIds } };
    }

    const offers = await Offer.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json({ success: true, count: offers.length, offers });
  } catch (err) {
    console.error('Error fetching seller offers:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to load seller offers.' });
  }
};

export const getMyOffers = async (req, res) => {
  try {
    const offers = await Offer.find({ buyer: req.user._id }).sort({ createdAt: -1 }).limit(100);
    return res.json({ success: true, count: offers.length, offers });
  } catch (err) {
    console.error('Error fetching user offers:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to load offers.' });
  }
};

export const updateOfferStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Offer not found.' });
    }

    if (!['submitted', 'under_review', 'accepted', 'countered', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid offer status.' });
    }

    const offer = await Offer.findById(id);
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found.' });
    }

    if (req.user.role !== 'admin') {
      const listing = await Listing.findById(offer.listing).select('seller');
      if (!listing || listing.seller?.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Only the listing owner can update offers on this listing.',
        });
      }
    }

    if (status === 'accepted') {
      const transitioned = await Listing.findOneAndUpdate(
        { _id: offer.listing, status: 'active' },
        { $set: { status: 'under_contract' } },
        { returnDocument: 'after' }
      );
      if (!transitioned) {
        return res.status(400).json({
          success: false,
          message: 'Cannot accept LOI because this listing is no longer active.',
        });
      }
      // Close competing pending offers automatically
      await Offer.updateMany(
        {
          listing: offer.listing,
          _id: { $ne: offer._id },
          status: { $in: ['submitted', 'under_review', 'countered'] },
        },
        { $set: { status: 'rejected' } }
      );
    }

    offer.status = status;
    await offer.save();

    await recordAuditEvent({
      req,
      action: 'offer.status_updated',
      targetType: 'offer',
      targetId: offer._id,
      metadata: { status, listingId: offer.listing?.toString() },
    });

    return res.json({ success: true, message: `Offer marked as ${status}.`, offer });
  } catch (err) {
    console.error('Error updating offer:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to update offer.' });
  }
};
