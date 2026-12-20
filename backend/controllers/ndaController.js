import crypto from 'crypto';
import mongoose from 'mongoose';
import PDFDocument from 'pdfkit';
import NdaAgreement from '../models/NdaAgreement.js';
import Listing from '../models/Listing.js';
import User from '../models/User.js';
import { ndaSignSchema, formatZodError } from '../utils/validation.js';
import { findValidNda, hashNdaAccessToken } from '../utils/ndaService.js';
import { getTrustedClientIp, recordAuditEvent } from '../utils/auditLogger.js';
import { evaluateBuyerQualification } from '../utils/buyerQualification.js';
import { recordAnalyticsEvent } from '../services/analyticsService.js';

export const signNda = async (req, res) => {
  try {
    const parsed = ndaSignSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { listingId, signature, fullName, company, phone, confirmPassword } = parsed.data;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(404).json({
        success: false,
        message: 'Target franchise listing not found.',
      });
    }

    const listing = await Listing.findById(listingId).select('seller status publicTitle askingPrice');
    if (!listing || (listing.status === 'pending_review' && req.user.role !== 'admin')) {
      return res.status(404).json({
        success: false,
        message: 'Target franchise listing not found.',
      });
    }

    if (listing.seller && listing.seller.toString() === userId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Listing owners already have direct access and cannot sign a buyer NDA.',
      });
    }

    const qual = evaluateBuyerQualification({
      user: req.user,
      listing,
      allowedStatuses: ['active'],
    });
    if (!qual.qualified) {
      await recordAuditEvent({
        req,
        action: 'nda.sign_denied_unqualified',
        targetType: 'listing',
        targetId: listingId,
        metadata: { code: qual.code },
      });
      return res.status(qual.statusCode || 403).json({
        success: false,
        code: qual.code,
        requiresVerification: Boolean(qual.requiresVerification),
        requiresEmailVerification: Boolean(qual.requiresEmailVerification),
        insufficientLiquidity: Boolean(qual.insufficientLiquidity),
        message: qual.message,
      });
    }

    const userWithPw = await User.findById(userId).select('+password');
    if (!userWithPw || !(await userWithPw.matchPassword(confirmPassword))) {
      await recordAuditEvent({
        req,
        action: 'nda.stepup_failed',
        targetType: 'listing',
        targetId: listingId,
        metadata: { method: 'password_reauth' },
      });
      return res.status(401).json({
        success: false,
        message: 'Password re-authentication failed prior to NDA execution.',
      });
    }

    const existing = await NdaAgreement.findOne({
      buyer: userId,
      listing: listingId,
    });

    if (existing) {
      const now = new Date();
      const isExpired =
        existing.status === 'expired' ||
        (existing.expiresAt && new Date(existing.expiresAt) <= now);

      if (existing.status === 'revoked') {
        await recordAuditEvent({
          req,
          action: 'nda.self_reactivate_blocked',
          targetType: 'nda',
          targetId: existing._id,
          metadata: { listingId, reason: 'revoked' },
        });
        return res.status(403).json({
          success: false,
          message:
            'Your NDA access for this listing was revoked by an administrator. Reinstatement requires admin approval.',
        });
      }

      if (isExpired) {
        if (existing.status !== 'expired') {
          await NdaAgreement.updateOne({ _id: existing._id }, { $set: { status: 'expired' } });
        }
        return res.status(403).json({
          success: false,
          message:
            'Your prior NDA agreement has expired. Please contact support or an administrator for renewal.',
        });
      }
    }

    const ipAddress = getTrustedClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '').slice(0, 512);
    const rawAccessToken = crypto.randomBytes(32).toString('hex');
    const accessTokenHash = hashNdaAccessToken(rawAccessToken);
    const signedAt = new Date();
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    const stepUpMethod = 'password_reauth';

    let agreement;
    if (existing) {
      existing.signature = signature;
      existing.buyerName = fullName;
      existing.buyerEmail = req.user.email;
      existing.accountLegalName = req.user.name;
      existing.company = company || req.user.company || '';
      existing.buyerPhone = phone || req.user.phone || '';
      existing.ipAddress = ipAddress;
      existing.userAgent = userAgent;
      existing.stepUpMethod = stepUpMethod;
      existing.stepUpVerifiedAt = signedAt;
      existing.signedAt = signedAt;
      existing.expiresAt = expiresAt;
      existing.accessTokenHash = accessTokenHash;
      await existing.save();
      agreement = existing;
    } else {
      agreement = await NdaAgreement.create({
        buyer: userId,
        listing: listingId,
        buyerName: fullName,
        accountLegalName: req.user.name,
        buyerEmail: req.user.email,
        buyerPhone: phone || req.user.phone || '',
        company: company || req.user.company || '',
        signature,
        ipAddress,
        userAgent,
        stepUpMethod,
        stepUpVerifiedAt: signedAt,
        signedAt,
        expiresAt,
        accessTokenHash,
        status: 'active',
      });
    }

    await Promise.all([
      recordAuditEvent({
        req,
        action: 'nda.signed',
        targetType: 'nda',
        targetId: agreement._id,
        metadata: {
          listingId,
          termsVersion: agreement.termsVersion,
          stepUpMethod,
          stepUpVerifiedAt: signedAt.toISOString(),
          userAgent,
        },
      }),
      recordAnalyticsEvent({
        req,
        eventType: 'nda_signed',
        path: `/listings/${listingId}`,
        role: req.user.role,
        listingId,
      }),
    ]);

    return res.status(201).json({
      success: true,
      message: 'Non-Disclosure Agreement executed successfully. Virtual Data Room unlocked.',
      accessToken: rawAccessToken,
      signedAt: agreement.signedAt,
      expiresAt: agreement.expiresAt,
      downloadUrl: `/api/nda/download/${listingId}`,
    });
  } catch (error) {
    console.error('Error signing NDA:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to process NDA execution.',
    });
  }
};

export const checkNdaStatus = async (req, res) => {
  try {
    const { listingId } = req.params;
    const userId = req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    if (!userId) {
      return res.json({ success: true, hasSigned: false });
    }

    if (req.user.role === 'admin') {
      return res.json({ success: true, hasSigned: true, roleBypass: true });
    }

    const listing = await Listing.findById(listingId).select('seller status askingPrice');
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    const [ndaCheck, qual] = [
      await findValidNda({ buyerId: userId, listingId }),
      evaluateBuyerQualification({
        user: req.user,
        listing,
        allowedStatuses: ['active', 'under_contract'],
      }),
    ];

    const hasSigned = Boolean(ndaCheck.valid && qual.qualified);
    return res.json({
      success: true,
      hasSigned,
      ndaStatus: ndaCheck.valid && !qual.qualified ? qual.code : ndaCheck.reason,
      agreement: hasSigned
        ? {
            signedAt: ndaCheck.agreement.signedAt,
            expiresAt: ndaCheck.agreement.expiresAt,
            termsVersion: ndaCheck.agreement.termsVersion,
            downloadUrl: `/api/nda/download/${listingId}`,
          }
        : null,
    });
  } catch (error) {
    console.error('Error checking NDA status:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to check NDA status.',
    });
  }
};

export const downloadNdaPdf = async (req, res) => {
  try {
    const { listingId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    const listing = await Listing.findById(listingId).select('publicTitle seller status askingPrice');
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    const qual = evaluateBuyerQualification({
      user: req.user,
      listing,
      allowedStatuses: ['active', 'under_contract'],
    });

    const ndaCheck = await findValidNda({
      buyerId: userId,
      listingId,
      includeHash: true,
    });

    if (!qual.qualified) {
      return res.status(qual.statusCode || 403).json({
        success: false,
        message: qual.message,
      });
    }

    if (!ndaCheck.valid && !qual.isOwnerOrAdmin) {
      return res.status(403).json({
        success: false,
        message: 'No active, non-expired NDA found for this listing.',
      });
    }

    const agreement = ndaCheck.agreement;

    const title = listing ? listing.publicTitle : 'Confidential Franchise Resale';
    const signerName = agreement ? agreement.buyerName : req.user.name;
    const signerEmail = agreement ? agreement.buyerEmail : req.user.email;
    const signerCompany = agreement ? agreement.company || 'Private Investor' : 'Private Investor';
    const signedDate = agreement
      ? new Date(agreement.signedAt).toUTCString()
      : new Date().toUTCString();
    const certRef = agreement?.accessTokenHash
      ? agreement.accessTokenHash.slice(0, 12).toUpperCase()
      : 'ADMIN-AUDIT';

    const doc = new PDFDocument({ margin: 45, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=ResaleHub-Executed-NDA-${listingId.slice(-6)}.pdf`
    );

    doc.pipe(res);

    doc
      .fillColor('#064e3b')
      .fontSize(16)
      .font('Helvetica-Bold')
      .text('RESALEHUB', 45, 45)
      .fontSize(9)
      .fillColor('#059669')
      .text('INSTITUTIONAL FRANCHISE M&A BROKERAGE • TRANSACTION INTEGRITY PROTOCOL', 45, 65);

    doc.moveTo(45, 80).lineTo(550, 80).strokeColor('#e2e8f0').stroke();

    doc
      .moveDown(1.5)
      .fillColor('#0f172a')
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('CONFIDENTIAL DIGITAL NON-DISCLOSURE & NON-CIRCUMVENTION AGREEMENT', {
        align: 'center',
      })
      .moveDown(0.4)
      .fontSize(9)
      .font('Helvetica')
      .fillColor('#64748b')
      .text('Governed under Form NDA-2026-FRANCHISE • Standard Brokerage Terms v2.4', {
        align: 'center',
      });

    doc.moveDown(1.2);
    const boxTop = doc.y;
    doc.rect(45, boxTop, 505, 75).fillAndStroke('#f8fafc', '#cbd5e1');

    doc
      .fontSize(9)
      .font('Helvetica-Bold')
      .fillColor('#0f172a')
      .text('Listing Ref:', 55, boxTop + 10)
      .font('Helvetica')
      .text(`${title} (ID: #${listingId.slice(-8).toUpperCase()})`, 130, boxTop + 10)
      .font('Helvetica-Bold')
      .text('Authorized Signer:', 55, boxTop + 25)
      .font('Helvetica')
      .text(`${signerName} (${signerEmail}) • ${signerCompany}`, 130, boxTop + 25)
      .font('Helvetica-Bold')
      .text('Execution Date:', 55, boxTop + 40)
      .font('Helvetica')
      .text(`${signedDate}`, 130, boxTop + 40)
      .font('Helvetica-Bold')
      .text('Audit Reference:', 55, boxTop + 55)
      .font('Helvetica')
      .text(`Cert Ref: ${certRef} | Spec: v2.4`, 130, boxTop + 55);

    doc.y = boxTop + 90;

    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor('#0f172a')
      .text('1. Confidential Material & Scope')
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#334155')
      .text(
        'The recipient ("Buyer") understands and agrees that all operational data, profit & loss (P&L) statements, equipment asset schedules, store lease agreements, and franchisor brand disclosure documents provided via the ResaleHub Virtual Data Room are strictly proprietary and trade-secret protected.'
      )
      .moveDown(0.7);

    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor('#0f172a')
      .text('2. Absolute Non-Disclosure & Staff Protection')
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#334155')
      .text(
        'Buyer explicitly covenants not to contact, visit unannounced, or communicate with store general managers, shift staff, commercial landlords, or corporate brand personnel without prior written authorization from ResaleHub advisory intermediary.'
      )
      .moveDown(0.7);

    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor('#0f172a')
      .text('3. 24-Month Non-Circumvention Covenant')
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#334155')
      .text(
        'For a period of twenty-four (24) months from the date of execution, Buyer agrees not to consummate any direct purchase, lease assignment, or corporate asset acquisition of the subject franchise unit outside of the designated brokerage escrow channel.'
      )
      .moveDown(0.7);

    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor('#0f172a')
      .text('4. Liquidated Damages & Remedies')
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#334155')
      .text(
        'Unauthorized breach resulting in operational disruption, store employee solicitation, or commercial lease conflict shall entitle the Seller and ResaleHub to immediate injunctive relief plus liquidated damages of up to $100,000 per violation alongside attorney fees.'
      )
      .moveDown(1.5);

    doc
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .fillColor('#064e3b')
      .text(`DIGITALLY EXECUTED BY: ${agreement ? agreement.signature : signerName}`)
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#64748b')
      .text(`Recorded Agreement Timestamp: ${signedDate}`);

    doc.end();
  } catch (error) {
    console.error('Error generating NDA PDF:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate executed NDA document.',
    });
  }
};
