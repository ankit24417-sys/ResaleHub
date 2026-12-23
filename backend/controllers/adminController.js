import mongoose from 'mongoose';
import Listing from '../models/Listing.js';
import Offer from '../models/Offer.js';
import NdaAgreement from '../models/NdaAgreement.js';
import TransferApplication from '../models/TransferApplication.js';
import User from '../models/User.js';
import Inquiry from '../models/Inquiry.js';
import Feedback from '../models/Feedback.js';
import SystemError from '../models/SystemError.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import {
  getAdminAnalyticsReport,
  recordAnalyticsEvent,
} from '../services/analyticsService.js';
import { generateDailyAcquisitionReport } from '../services/dailyReportService.js';
import {
  createDatabaseBackup,
  getDatabaseBackupOverview,
} from '../services/backupService.js';
import { feedbackStatusSchema, formatZodError } from '../utils/validation.js';

const MAX_ADMIN_PAGE_SIZE = 100;

export const getAdminOverview = async (req, res) => {
  try {
    res.setHeader('Cache-Control', 'no-store');

    const rawLimit = Number(req.query?.limit);
    const limit =
      Number.isInteger(rawLimit) && rawLimit > 0
        ? Math.min(rawLimit, MAX_ADMIN_PAGE_SIZE)
        : MAX_ADMIN_PAGE_SIZE;

    const [
      listings,
      offers,
      ndas,
      transfers,
      users,
      inquiries,
      totalListingsCount,
      totalOffersCount,
      totalNdasCount,
      totalTransfersCount,
      totalUsersCount,
      totalInquiriesCount,
    ] = await Promise.all([
      Listing.find({})
        .populate('seller', 'name email company')
        .sort({ updatedAt: -1, createdAt: -1 })
        .limit(limit),
      Offer.find({}).sort({ createdAt: -1 }).limit(limit),
      NdaAgreement.find({})
        .select('-accessToken -accessTokenHash -ipAddress -buyerPhone')
        .populate('listing', 'publicTitle state region privateData.brandName')
        .sort({ signedAt: -1, createdAt: -1 })
        .limit(limit),
      TransferApplication.find({})
        .populate('listing', 'publicTitle privateData.brandName')
        .sort({ createdAt: -1 })
        .limit(limit),
      User.find({})
        .select('-password -phone -resetPasswordTokenHash -resetPasswordExpiresAt')
        .sort({ createdAt: -1 })
        .limit(limit),
      Inquiry.find({}).sort({ createdAt: -1 }).limit(limit),
      Listing.countDocuments({}),
      Offer.countDocuments({}),
      NdaAgreement.countDocuments({}),
      TransferApplication.countDocuments({}),
      User.countDocuments({}),
      Inquiry.countDocuments({}),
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
      const winningOffer =
        oStats.acceptedOffer || (obj.status === 'sold' ? oStats.highestOffer : null);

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
    const pendingReviewListings = enrichedListings.filter((l) => l.status === 'pending_review');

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
      totalListings: totalListingsCount,
      activeCount: activeListings.length,
      pendingReviewCount: pendingReviewListings.length,
      underContractCount: underContractListings.length,
      soldCount: soldListings.length,
      totalInventoryVolume,
      soldVolume,
      underContractVolume,
      totalOffers: totalOffersCount,
      acceptedOffers: offers.filter((o) => o.status === 'accepted').length,
      activeNdas: ndas.filter((n) => n.status === 'active').length,
      totalNdas: totalNdasCount,
      totalUsers: totalUsersCount,
      verifiedUsers: users.filter((u) => u.isVerified).length,
      pendingTransfers: transfers.filter((t) => t.status !== 'Approved').length,
      totalTransfers: totalTransfersCount,
      openInquiries: inquiries.filter((i) => i.status !== 'contacted').length,
      totalInquiries: totalInquiriesCount,
    };

    await recordAuditEvent({
      req,
      action: 'admin.overview_viewed',
      targetType: 'admin',
      metadata: { limit },
    });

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
    console.error('Admin overview error:', error.message);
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

    if (!['pending_review', 'active', 'under_contract', 'sold'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid listing status. Expected pending_review, active, under_contract, or sold.',
      });
    }

    const listing = await Listing.findByIdAndUpdate(
      id,
      { status },
      { returnDocument: 'after' }
    ).select('-privateData.documents');

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    await Promise.all([
      recordAuditEvent({
        req,
        action: 'admin.listing_status_updated',
        targetType: 'listing',
        targetId: id,
        metadata: { status },
      }),
      ...(status === 'sold'
        ? [
            recordAnalyticsEvent({
              req,
              eventType: 'listing_sold',
              path: `/listings/${id}`,
              role: 'admin',
              listingCategory: listing.category,
              listingId: id,
            }),
          ]
        : []),
    ]);

    return res.json({
      success: true,
      message: `Listing status updated to ${status.replace('_', ' ')}.`,
      listing,
    });
  } catch (error) {
    console.error('Admin listing status error:', error.message);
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
      recordAuditEvent({
        req,
        action: 'admin.listing_deleted',
        targetType: 'listing',
        targetId: id,
        metadata: { publicTitle: deleted.publicTitle },
      }),
    ]);

    return res.json({
      success: true,
      message: 'Franchise listing and linked offer/NDA records removed.',
    });
  } catch (error) {
    console.error('Admin delete listing error:', error.message);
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

    const prevRole = user.role;
    const prevVerified = user.isVerified;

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

    // Invalidate prior JWTs whenever role or verification is downgraded/altered
    if (prevRole !== user.role || (prevVerified && !user.isVerified)) {
      user.tokenVersion = (user.tokenVersion || 0) + 1;
    }

    await user.save();

    await Promise.all([
      recordAuditEvent({
        req,
        action: 'admin.user_updated',
        targetType: 'user',
        targetId: id,
        metadata: {
          targetEmail: user.email,
          prevRole,
          nextRole: user.role,
          isVerified: user.isVerified,
        },
      }),
      ...(!prevVerified && user.isVerified
        ? [
            recordAnalyticsEvent({
              req,
              eventType: 'admin_verified',
              path: '/admin',
              role: user.role,
            }),
          ]
        : []),
    ]);

    return res.json({
      success: true,
      message: `Updated account ${user.email}.`,
      user,
    });
  } catch (error) {
    console.error('Admin update user error:', error.message);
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

    const update =
      status === 'revoked'
        ? { status, revokedAt: new Date() }
        : status === 'active'
        ? {
            status,
            revokedAt: null,
            expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          }
        : { status };

    const nda = await NdaAgreement.findByIdAndUpdate(id, update, {
      returnDocument: 'after',
    });
    if (!nda) {
      return res.status(404).json({ success: false, message: 'NDA record not found.' });
    }

    await recordAuditEvent({
      req,
      action: 'admin.nda_status_updated',
      targetType: 'nda',
      targetId: id,
      metadata: { status, listing: nda.listing?.toString() },
    });

    return res.json({
      success: true,
      message: `NDA record marked as ${status}.`,
      nda,
    });
  } catch (error) {
    console.error('Admin NDA update error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update NDA record status.',
    });
  }
};

export const getAdminReports = async (req, res) => {
  try {
    res.setHeader('Cache-Control', 'no-store');
    const days = Number(req.query?.days) || 30;
    const report = await getAdminAnalyticsReport(days);
    return res.json({
      success: true,
      report,
    });
  } catch (error) {
    console.error('Admin reports error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load admin analytics report.',
    });
  }
};

export const triggerDailyReportAdmin = async (req, res) => {
  try {
    const requestedDate =
      typeof req.body?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.body.date)
        ? req.body.date
        : new Date().toISOString().slice(0, 10);

    const dailyReport = await generateDailyAcquisitionReport({ reportDate: requestedDate });
    await recordAuditEvent({
      req,
      action: 'admin.daily_report_generated',
      targetType: 'daily_report',
      targetId: dailyReport._id,
      metadata: { reportDate: dailyReport.reportDate },
    });

    return res.json({
      success: true,
      message: `Daily acquisition snapshot saved for ${dailyReport.reportDate}.`,
      dailyReport,
    });
  } catch (error) {
    console.error('Trigger daily report error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate daily acquisition snapshot.',
    });
  }
};

export const getAdminFeedback = async (req, res) => {
  try {
    res.setHeader('Cache-Control', 'no-store');
    const statusFilter =
      typeof req.query?.status === 'string' &&
      ['new', 'reviewed', 'resolved'].includes(req.query.status)
        ? { status: req.query.status }
        : {};
    const items = await Feedback.find(statusFilter)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.json({
      success: true,
      feedback: items,
    });
  } catch (error) {
    console.error('Admin feedback list error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch customer feedback.',
    });
  }
};

export const updateFeedbackStatusAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Feedback entry not found.' });
    }

    const parsed = feedbackStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const update = {
      status: parsed.data.status,
      ...(parsed.data.adminNotes !== undefined ? { adminNotes: parsed.data.adminNotes } : {}),
    };

    const updated = await Feedback.findByIdAndUpdate(id, update, {
      returnDocument: 'after',
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Feedback entry not found.' });
    }

    await recordAuditEvent({
      req,
      action: 'admin.feedback_updated',
      targetType: 'feedback',
      targetId: id,
      metadata: { status: updated.status },
    });

    return res.json({
      success: true,
      message: `Feedback marked as ${updated.status}.`,
      feedback: updated,
    });
  } catch (error) {
    console.error('Admin feedback update error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update feedback status.',
    });
  }
};

export const resolveSystemErrorAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Error record not found.' });
    }

    const resolvedFlag = req.body?.resolved !== false;
    const errDoc = await SystemError.findByIdAndUpdate(
      id,
      { $set: { resolved: Boolean(resolvedFlag) } },
      { returnDocument: 'after' }
    );
    if (!errDoc) {
      return res.status(404).json({ success: false, message: 'Error record not found.' });
    }

    return res.json({
      success: true,
      message: errDoc.resolved ? 'Error marked resolved.' : 'Error reopened.',
      errorRecord: errDoc,
    });
  } catch (error) {
    console.error('Admin resolve error failure:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update system error status.',
    });
  }
};

export const getAdminBackups = async (_req, res) => {
  try {
    const overview = await getDatabaseBackupOverview();
    return res.json({
      success: true,
      ...overview,
    });
  } catch (error) {
    console.error('Admin backup overview error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load database backup telemetry.',
    });
  }
};

export const createAdminBackup = async (req, res) => {
  try {
    const manifest = await createDatabaseBackup({ trigger: 'admin' });
    await recordAuditEvent({
      req,
      action: 'admin.database_backup_created',
      targetType: 'database',
      targetId: manifest.id,
      metadata: {
        totalDocuments: manifest.totalDocuments,
        totalBytes: manifest.totalBytes,
      },
    });
    return res.status(201).json({
      success: true,
      message: `Database backup ${manifest.id} archived (${manifest.totalDocuments} docs).`,
      backup: manifest,
    });
  } catch (error) {
    console.error('Admin backup creation error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create database backup.',
    });
  }
};
