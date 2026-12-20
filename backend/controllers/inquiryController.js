import mongoose from 'mongoose';
import Inquiry from '../models/Inquiry.js';
import {
  inquiryDemoSchema,
  inquiryAdvisorSchema,
  formatZodError,
} from '../utils/validation.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import { recordAnalyticsEvent } from '../services/analyticsService.js';

export const submitFranchisorDemo = async (req, res) => {
  try {
    const parsed = inquiryDemoSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { name, corporateEmail, franchiseBrand, unitCount, phone, notes } = parsed.data;
    const inquiry = await Inquiry.create({
      type: 'franchisor_demo',
      name,
      email: corporateEmail,
      phone,
      organization: franchiseBrand,
      category: unitCount,
      message: notes,
    });

    await Promise.all([
      recordAuditEvent({
        req,
        action: 'inquiry.demo_submitted',
        targetType: 'inquiry',
        targetId: inquiry._id,
        metadata: { organization: franchiseBrand },
      }),
      recordAnalyticsEvent({
        req,
        eventType: 'inquiry_submitted',
        path: '/franchisors',
        role: 'franchisor_lead',
      }),
    ]);

    return res.status(201).json({
      success: true,
      message: 'Enterprise portal demo request persisted.',
    });
  } catch (err) {
    console.error('Error saving demo request:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit corporate demo request.',
    });
  }
};

export const submitAdvisorRegistration = async (req, res) => {
  try {
    const parsed = inquiryAdvisorSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { name, firm, email, phone, experienceYears, specialty } = parsed.data;
    const inquiry = await Inquiry.create({
      type: 'advisor_registration',
      name,
      email,
      phone,
      organization: firm,
      category: specialty,
      experienceYears,
    });

    await Promise.all([
      recordAuditEvent({
        req,
        action: 'inquiry.advisor_submitted',
        targetType: 'inquiry',
        targetId: inquiry._id,
        metadata: { organization: firm },
      }),
      recordAnalyticsEvent({
        req,
        eventType: 'inquiry_submitted',
        path: '/consultants',
        role: 'advisor_lead',
      }),
    ]);

    return res.status(201).json({
      success: true,
      message: 'Advisor co-brokerage application saved.',
    });
  } catch (err) {
    console.error('Error saving advisor registration:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to register advisor application.',
    });
  }
};

export const getInquiries = async (req, res) => {
  try {
    // Non-admin consultants only see advisor co-op records (never global corporate franchisor demo leads)
    const filter = req.user.role === 'admin' ? {} : { type: 'advisor_registration' };
    const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json({
      success: true,
      count: inquiries.length,
      inquiries,
    });
  } catch (err) {
    console.error('Error loading inquiries:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load inquiries.',
    });
  }
};

export const updateInquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    if (!['new', 'in_review', 'contacted'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid inquiry status.' });
    }

    const filter =
      req.user.role === 'admin'
        ? { _id: id }
        : { _id: id, type: 'advisor_registration' };

    const inquiry = await Inquiry.findOneAndUpdate(filter, { status }, { returnDocument: 'after' });
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    await recordAuditEvent({
      req,
      action: 'inquiry.status_updated',
      targetType: 'inquiry',
      targetId: inquiry._id,
      metadata: { status },
    });

    return res.json({
      success: true,
      message: `Inquiry updated to ${status}.`,
      inquiry,
    });
  } catch (err) {
    console.error('Error updating inquiry status:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to update inquiry status.' });
  }
};
