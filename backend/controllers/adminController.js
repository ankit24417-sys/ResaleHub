import mongoose from 'mongoose';
import Listing from '../models/Listing.js';
import Offer from '../models/Offer.js';
import NdaAgreement from '../models/NdaAgreement.js';
import TransferApplication from '../models/TransferApplication.js';
import User from '../models/User.js';
import Inquiry from '../models/Inquiry.js';

export const getAdminOverview = async (_req, res) => {
  try {
    res.setHeader('Cache-Control', 'no-store');

    const [listings, offers, ndas, transfers, users, inquiries] = await Promise.all([
      Listing.find({})
        .populate('seller', 'name email company')
        .sort({ updatedAt: -1, createdAt: -1 }),
      Offer.find({}).sort({ createdAt: -1 }),
      NdaAgreement.find({})
        .populate('listing', 'publicTitle state region privateData.brandName')
        .sort({ signedAt: -1, createdAt: -1 }),
      TransferApplication.find({})
        .populate('listing', 'publicTitle privateData.brandName')
        .sort({ createdAt: -1 }),
      User.find({}).select('-password').sort({ createdAt: -1 }),
      Inquiry.find({}).sort({ createdAt: -1 }),
    ]);

    const ndaCountMap = new Map();
    for (const nda of ndas) {
      if (nda.status !== 'active') continue;
      const lid = nda.listing?._id?.toString() || nda.listing?.toString();
      if (!lid) continue;
      ndaCountMap.set(lid, (ndaCountMap.get(lid) || 0) + 1);
    }

    const offerStatsMap = new Map();
    for (const offer of offers) {
      const lid = offer.listing?._id?.toString() || offer.listing?.toString();
      if (!lid) continue;
      const current = offerStatsMap.get(lid) || {
        count: 0,
        acceptedOffer: null,
        highestOffer: null,
      };
      current.count += 1;
      if (offer.status === 'accepted' && !current.acceptedOffer) {
        current.acceptedOffer = offer;
      }
      if (!current.highestOffer || offer.offerAmount > current.highestOffer.offerAmount) {
        current.highestOffer = offer;
      }
      offerStatsMap.set(lid, current);
    }

    const enrichedListings = listings.map((listing) => {
      const obj = listing.toObject();
      const id = obj._id.toString();
      const oStats = offerStatsMap.get(id) || {
        count: 0,
        acceptedOffer: null,
        highestOffer: null,
      };
      const winningOffer = oStats.acceptedOffer || (obj.status === 'sold' ? oStats.highestOffer : null);

      return {
        _id: obj._id,
        publicTitle: obj.publicTitle,
        brandName: obj.privateData?.brandName || 'Confidential Brand',
        exactAddress: obj.privateData?.exactAddress || '',
        city: obj.privateData?.city || '',
        category: obj.category,
        region: obj.region,
        state: obj.state,
        status: obj.status || 'active',
        askingPrice: obj.askingPrice || 0,
        cashFlow: obj.cashFlow || 0,
        grossRevenue: obj.grossRevenue || 0,
        employeeCount: obj.employeeCount || 0,
        establishedYear: obj.establishedYear || null,
        seller: obj.seller || null,
        ndaCount: ndaCountMap.get(id) || 0,
        offerCount: oStats.count,
        winningOffer: winningOffer
          ? {
              _id: winningOffer._id,
              buyerName: winningOffer.buyerName,
              buyerEmail: winningOffer.buyerEmail,
              company: winningOffer.company,
              offerAmount: winningOffer.offerAmount,
              financingType: winningOffer.financingType,
              status: winningOffer.status,
              createdAt: winningOffer.createdAt,
            }
          : null,
        createdAt: obj.createdAt,
        updatedAt: obj.updatedAt,
      };
    });

    const activeListings = enrichedListings.filter((l) => l.status === 'active');
    const underContractListings = enrichedListings.filter((l) => l.status === 'under_contract');
    const soldListings = enrichedListings.filter((l) => l.status === 'sold');

    const soldVolume = soldListings.reduce(
      (sum, item) => sum + (item.winningOffer?.offerAmount || item.askingPrice || 0),
      0
    );
    const underContractVolume = underContractListings.reduce(
      (sum, item) => sum + (item.winningOffer?.offerAmount || item.askingPrice || 0),
      0
    );
    const totalInventoryVolume = enrichedListings.reduce(
      (sum, item) => sum + (item.askingPrice || 0),
      0
    );

    const kpis = {
      totalListings: enrichedListings.length,
      activeCount: activeListings.length,
      underContractCount: underContractListings.length,
      soldCount: soldListings.length,
      totalInventoryVolume,
      soldVolume,
      underContractVolume,
      totalOffers: offers.length,
      acceptedOffers: offers.filter((o) => o.status === 'accepted').length,
      activeNdas: ndas.filter((n) => n.status === 'active').length,
      totalNdas: ndas.length,
      totalUsers: users.length,
      verifiedUsers: users.filter((u) => u.isVerified).length,
      pendingTransfers: transfers.filter((t) => t.status !== 'Approved').length,
      totalTransfers: transfers.length,
      openInquiries: inquiries.filter((i) => i.status !== 'contacted').length,
      totalInquiries: inquiries.length,
    };

    return res.json({
      success: true,
      kpis,
      listings: enrichedListings,
      offers,
      ndas,
      transfers,
      users,
      inquiries,
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load administrative telemetry.',
    });
  }
};

export const updateListingStatusAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    if (!['active', 'under_contract', 'sold'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid listing status. Expected active, under_contract, or sold.',
      });
    }

    const listing = await Listing.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).select('-privateData.documents');

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    return res.json({
      success: true,
      message: `Listing status updated to ${status.replace('_', ' ')}.`,
      listing,
    });
  } catch (error) {
    console.error('Admin listing status error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update listing status.',
    });
  }
};

export const deleteListingAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    const deleted = await Listing.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    await Promise.all([
      NdaAgreement.deleteMany({ listing: id }),
      Offer.deleteMany({ listing: id }),
      TransferApplication.updateMany({ listing: id }, { $unset: { listing: '' } }),
    ]);

    return res.json({
      success: true,
      message: 'Franchise listing and linked offer/NDA records removed.',
    });
  } catch (error) {
    console.error('Admin delete listing error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete listing.',
    });
  }
};

export const updateUserAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { isVerified, role } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (typeof isVerified === 'boolean') {
      user.isVerified = isVerified;
    }

    if (role !== undefined) {
      const validRoles = ['buyer', 'seller', 'franchisor', 'consultant', 'admin'];
      if (!validRoles.includes(role)) {
        return res.status(400).json({ success: false, message: 'Invalid role specified.' });
      }
      if (user._id.toString() === req.user._id.toString() && role !== 'admin') {
        return res.status(400).json({
          success: false,
          message: 'Cannot remove your own admin role while signed in.',
        });
      }
      user.role = role;
    }

    await user.save();
    return res.json({
      success: true,
      message: `Updated account ${user.email}.`,
      user,
    });
  } catch (error) {
    console.error('Admin update user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update user account.',
    });
  }
};

export const revokeNdaAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'NDA record not found.' });
    }

    if (!['active', 'revoked', 'expired'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid NDA status.' });
    }

    const nda = await NdaAgreement.findByIdAndUpdate(id, { status }, { new: true });
    if (!nda) {
      return res.status(404).json({ success: false, message: 'NDA record not found.' });
    }

    return res.json({
      success: true,
      message: `NDA record marked as ${status}.`,
      nda,
    });
  } catch (error) {
    console.error('Admin NDA update error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update NDA record status.',
    });
  }
};
