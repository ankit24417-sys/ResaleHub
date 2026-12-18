import mongoose from 'mongoose';
import TransferApplication from '../models/TransferApplication.js';
import { escapeRegex } from '../utils/validation.js';
import { recordAuditEvent } from '../utils/auditLogger.js';

function buildFranchisorScopeFilter(user) {
  if (user.role === 'admin') {
    return {};
  }
  const brand = (user.company || '').trim();
  if (!brand) {
    return null;
  }
  return { brand: new RegExp(`^${escapeRegex(brand)}$`, 'i') };
}

export const getTransfers = async (req, res) => {
  try {
    const scopeFilter = buildFranchisorScopeFilter(req.user);
    if (!scopeFilter) {
      return res.json({
        success: true,
        count: 0,
        transfers: [],
      });
    }

    const transfers = await TransferApplication.find(scopeFilter)
      .populate('listing', 'grossRevenue privateData.franchisorApprovalDetails.transferFee')
      .sort({ createdAt: -1 })
      .limit(100);

    return res.json({
      success: true,
      count: transfers.length,
      transfers,
    });
  } catch (error) {
    console.error('Error fetching franchisor transfers:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load franchisor transfer pipeline from database.',
    });
  }
};

export const advanceTransferStage = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Transfer application not found.',
      });
    }

    const transfer = await TransferApplication.findById(id);
    if (!transfer) {
      return res.status(404).json({
        success: false,
        message: 'Transfer application not found.',
      });
    }

    if (req.user.role !== 'admin') {
      const userBrand = (req.user.company || '').trim().toLowerCase();
      if (!userBrand || transfer.brand.trim().toLowerCase() !== userBrand) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Transfer record is outside your brand organization scope.',
        });
      }
    }

    if (transfer.status === 'Approved' || transfer.stage >= 4) {
      return res.status(400).json({
        success: false,
        message: 'Transfer application has already reached final approval.',
      });
    }

    const nextStage = Math.min(transfer.stage + 1, 4);
    transfer.stage = nextStage;
    transfer.status = nextStage === 4 ? 'Approved' : 'In Review';
    await transfer.save();
    await transfer.populate(
      'listing',
      'grossRevenue privateData.franchisorApprovalDetails.transferFee'
    );

    await recordAuditEvent({
      req,
      action: 'transfer.stage_advanced',
      targetType: 'transfer',
      targetId: transfer._id,
      metadata: { brand: transfer.brand, stage: nextStage, status: transfer.status },
    });

    return res.json({
      success: true,
      message: `Candidate advanced to Stage ${nextStage}.`,
      transfer,
    });
  } catch (error) {
    console.error('Error advancing transfer stage:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update transfer application stage.',
    });
  }
};
