export const LIQUIDITY_THRESHOLD_RATIO = 0.3;

export function calculateRequiredLiquidCapital(askingPrice) {
  return Math.round(LIQUIDITY_THRESHOLD_RATIO * (Number(askingPrice) || 0));
}

/**
 * Enforces the platform's confidential buyer gating rules across NDA execution,
 * VDR document access, full listing disclosure, and purchase LOI submission.
 */
export function evaluateBuyerQualification({
  user,
  listing,
  allowedStatuses = ['active'],
}) {
  if (!user) {
    return {
      qualified: false,
      isOwnerOrAdmin: false,
      statusCode: 401,
      code: 'UNAUTHENTICATED',
      message: 'Authentication required to access confidential deal information.',
    };
  }

  const sellerId = listing?.seller?._id?.toString() || listing?.seller?.toString();
  const isOwner = Boolean(sellerId) && sellerId === user._id?.toString();
  if (user.role === 'admin' || isOwner) {
    return {
      qualified: true,
      isOwnerOrAdmin: true,
      requiredLiquidity: 0,
      buyerLiquidity: Number(user.liquidCapital || 0),
    };
  }

  if (!listing || !allowedStatuses.includes(listing.status)) {
    return {
      qualified: false,
      isOwnerOrAdmin: false,
      statusCode: 403,
      code: 'LISTING_UNAVAILABLE',
      message: `Confidential access is unavailable for listings in ${String(
        listing?.status || 'unknown'
      ).replace('_', ' ')} status.`,
    };
  }

  if (user.emailVerified !== true) {
    return {
      qualified: false,
      isOwnerOrAdmin: false,
      statusCode: 403,
      code: 'EMAIL_NOT_VERIFIED',
      requiresEmailVerification: true,
      message:
        'Email ownership verification is required prior to NDA execution or confidential data room access.',
    };
  }

  if (user.isVerified !== true) {
    return {
      qualified: false,
      isOwnerOrAdmin: false,
      statusCode: 403,
      code: 'ACCOUNT_NOT_VERIFIED',
      requiresVerification: true,
      message:
        'Administrator verification of your identity and proof-of-funds is required before signing an NDA or accessing confidential data rooms.',
    };
  }

  const requiredLiquidity = calculateRequiredLiquidCapital(listing.askingPrice);
  const buyerLiquidity = Number(user.liquidCapital || 0);
  if (buyerLiquidity < requiredLiquidity) {
    return {
      qualified: false,
      isOwnerOrAdmin: false,
      statusCode: 403,
      code: 'INSUFFICIENT_LIQUIDITY',
      insufficientLiquidity: true,
      requiredLiquidity,
      buyerLiquidity,
      message:
        'Your verified liquid capital does not meet the franchisor’s 30% minimum equity requirement for this listing.',
    };
  }

  return {
    qualified: true,
    isOwnerOrAdmin: false,
    requiredLiquidity,
    buyerLiquidity,
  };
}
