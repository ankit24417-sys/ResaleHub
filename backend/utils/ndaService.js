import crypto from 'crypto';
import NdaAgreement from '../models/NdaAgreement.js';

export function hashNdaAccessToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

/**
 * Validates NDA eligibility for a (buyer, listing) pair.
 * Enforces status === 'active' AND expiresAt > now, automatically transitioning expired records.
 */
export async function findValidNda({ buyerId, listingId, includeHash = false }) {
  if (!buyerId || !listingId) {
    return { valid: false, reason: 'missing', agreement: null };
  }

  let query = NdaAgreement.findOne({ buyer: buyerId, listing: listingId });
  if (includeHash) {
    query = query.select('+accessTokenHash');
  }

  const agreement = await query;
  if (!agreement) {
    return { valid: false, reason: 'not_signed', agreement: null };
  }

  if (agreement.status === 'revoked') {
    return { valid: false, reason: 'revoked', agreement };
  }

  const now = new Date();
  const isPastExpiry = agreement.expiresAt && new Date(agreement.expiresAt) <= now;

  if (agreement.status === 'expired' || isPastExpiry) {
    if (agreement.status !== 'expired') {
      await NdaAgreement.updateOne(
        { _id: agreement._id },
        { $set: { status: 'expired' } }
      );
      agreement.status = 'expired';
    }
    return { valid: false, reason: 'expired', agreement };
  }

  if (agreement.status !== 'active') {
    return { valid: false, reason: agreement.status, agreement };
  }

  return { valid: true, reason: 'active', agreement };
}
