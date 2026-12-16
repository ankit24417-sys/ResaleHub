import mongoose from 'mongoose';
import Offer from '../models/Offer.js';
import Listing from '../models/Listing.js';
import NdaAgreement from '../models/NdaAgreement.js';

export const createOffer = async (req, res) => {
  try {
    const {
      listingId,
      offerAmount,
      cashDownPayment,
      financingType = 'SBA 7(a) Loan',
      closingTimelineDays = 60,
      contingencies,
      notes = '',
    } = req.body;

    const userId = req.user._id;

    if (!listingId || !offerAmount || cashDownPayment === undefined || cashDownPayment === null) {
      return res.status(400).json({
        success: false,
        message: 'Listing ID, Offer Amount, and Cash Down Payment are required.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(404).json({
        success: false,
        message: 'Franchise listing not found.',
      });
    }

    const numericOfferAmount = Number(offerAmount);
    const numericCashDown = Number(cashDownPayment);
    if (!Number.isFinite(numericOfferAmount) || numericOfferAmount <= 0 || !Number.isFinite(numericCashDown) || numericCashDown < 0) {
      return res.status(400).json({
        success: false,
        message: 'Offer Amount and Cash Down Payment must be valid positive amounts.',
      });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Franchise listing not found.',
      });
    }

    // Verify buyer has signed NDA for this listing in MongoDB
    const agreement = await NdaAgreement.findOne({
      buyer: userId,
      listing: listingId,
      status: 'active',
    });
    const ndaSigned = !!agreement || req.user.role === 'admin';

    if (!ndaSigned) {
      return res.status(403).json({
        success: false,
        message: 'A signed Non-Disclosure Agreement (NDA) is required before submitting a formal purchase offer.',
      });
    }

    const listingTitle = listing.publicTitle || 'Confidential Franchise Resale';

    const newOffer = await Offer.create({
      buyer: userId,
      buyerName: req.user.name,
      buyerEmail: req.user.email,
      company: req.user.company || 'Private Investor',
      listing: listingId,
      listingTitle,
      offerAmount: numericOfferAmount,
      cashDownPayment: numericCashDown,
      financingType,
      closingTimelineDays: Number(closingTimelineDays) || 60,
      contingencies: contingencies || [
        'Franchisor Transfer & Brand Approval',
        'Commercial Lease Assignment Consent',
        'Final 30-Day Financial & Tax Audit',
      ],
      status: 'submitted',
      notes,
    });

    return res.status(201).json({
      success: true,
      message: 'Purchase Offer (LOI) submitted to seller and advisory desk.',
      offer: newOffer,
    });
  } catch (err) {
    console.error('Error submitting offer:', err);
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

    const offers = await Offer.find(query).sort({ createdAt: -1 });
    return res.json({ success: true, count: offers.length, offers });
  } catch (err) {
    console.error('Error fetching listing offers:', err);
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

    const offers = await Offer.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, count: offers.length, offers });
  } catch (err) {
    console.error('Error fetching seller offers:', err);
    return res.status(500).json({ success: false, message: 'Failed to load seller offers.' });
  }
};

export const getMyOffers = async (req, res) => {
  try {
    const offers = await Offer.find({ buyer: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, count: offers.length, offers });
  } catch (err) {
    console.error('Error fetching user offers:', err);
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

    offer.status = status;
    await offer.save();

    if (status === 'accepted') {
      await Listing.updateOne(
        { _id: offer.listing, status: 'active' },
        { $set: { status: 'under_contract' } }
      );
    }

    return res.json({ success: true, message: `Offer marked as ${status}.`, offer });
  } catch (err) {
    console.error('Error updating offer:', err);
    return res.status(500).json({ success: false, message: 'Failed to update offer.' });
  }
};
