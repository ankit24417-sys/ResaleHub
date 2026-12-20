import mongoose from 'mongoose';
import Listing from '../models/Listing.js';
import { findValidNda, hashNdaAccessToken } from '../utils/ndaService.js';
import { evaluateBuyerQualification } from '../utils/buyerQualification.js';

export const dataRoomGatekeeper = async (req, res, next) => {
  try {
    const listingId = req.params.id || req.params.listingId || req.body?.listingId;
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        requiresAuth: true,
        message: 'Authentication required to access confidential data room.',
      });
    }

    if (!listingId || !mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found.',
      });
    }

    if (req.user.role === 'admin') {
      return next();
    }

    const listing = await Listing.findById(listingId).select('seller status askingPrice');
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found.',
      });
    }

    if (listing.seller && listing.seller.toString() === userId.toString()) {
      return next();
    }

    const qual = evaluateBuyerQualification({
      user: req.user,
      listing,
      allowedStatuses: ['active', 'under_contract'],
    });
    if (!qual.qualified) {
      return res.status(qual.statusCode || 403).json({
        success: false,
        code: qual.code,
        requiresVerification: Boolean(qual.requiresVerification),
        requiresEmailVerification: Boolean(qual.requiresEmailVerification),
        insufficientLiquidity: Boolean(qual.insufficientLiquidity),
        message: qual.message,
        listingId,
      });
    }

    const ndaCheck = await findValidNda({
      buyerId: userId,
      listingId,
      includeHash: true,
    });

    if (!ndaCheck.valid || !ndaCheck.agreement) {
      const reasonMsg =
        ndaCheck.reason === 'revoked'
          ? 'Your NDA access for this listing has been revoked.'
          : ndaCheck.reason === 'expired'
          ? 'Your NDA access for this listing has expired and requires renewal.'
          : 'A digitally executed Non-Disclosure Agreement (NDA) is required before accessing the Virtual Data Room.';
      return res.status(403).json({
        success: false,
        requiresNda: true,
        ndaReason: ndaCheck.reason,
        message: reasonMsg,
        listingId,
      });
    }

    // If client optionally supplies x-nda-access-token, verify it matches THIS buyer's own stored token hash
    const rawHeaderToken = req.headers['x-nda-access-token'];
    if (
      rawHeaderToken &&
      ndaCheck.agreement.accessTokenHash &&
      hashNdaAccessToken(rawHeaderToken) !== ndaCheck.agreement.accessTokenHash
    ) {
      return res.status(403).json({
        success: false,
        requiresNda: true,
        message: 'Invalid NDA access token for this account.',
      });
    }

    req.ndaAgreement = ndaCheck.agreement;
    return next();
  } catch (error) {
    console.error('Data Room Gatekeeper error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to verify NDA credentials.',
    });
  }
};
