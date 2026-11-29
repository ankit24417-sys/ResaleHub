import mongoose from 'mongoose';
import Inquiry from '../models/Inquiry.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const submitFranchisorDemo = async (req, res) => {
  try {
    const { name, corporateEmail, franchiseBrand, unitCount = '', phone = '', notes = '' } = req.body;

    if (!name || !corporateEmail || !franchiseBrand || !EMAIL_RE.test(corporateEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Name, valid corporate email, and franchise brand name are required.',
      });
    }

    const inquiry = await Inquiry.create({
      type: 'franchisor_demo',
      name: String(name).trim(),
      email: String(corporateEmail).trim().toLowerCase(),
      phone: String(phone).trim(),
      organization: String(franchiseBrand).trim(),
      category: String(unitCount).trim(),
      message: String(notes).trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Enterprise portal demo request persisted.',
      inquiry,
    });
  } catch (err) {
    console.error('Error saving demo request:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit corporate demo request.',
    });
  }
};

export const submitAdvisorRegistration = async (req, res) => {
  try {
    const { name, firm, email, phone, experienceYears = '', specialty = '' } = req.body;

    if (!name || !firm || !email || !phone || !EMAIL_RE.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Name, brokerage firm, valid email, and phone number are required.',
      });
    }

    const inquiry = await Inquiry.create({
      type: 'advisor_registration',
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      organization: String(firm).trim(),
      category: String(specialty).trim(),
      experienceYears: String(experienceYears).trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Advisor co-brokerage application saved.',
      inquiry,
    });
  } catch (err) {
    console.error('Error saving advisor registration:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to register advisor application.',
    });
  }
};

export const submitContactInquiry = async (req, res) => {
  try {
    const { name, email, phone, inquiryType = 'General', message } = req.body;

    if (!name || !email || !phone || !message || !EMAIL_RE.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Name, valid email, phone, and confidential message are required.',
      });
    }

    const inquiry = await Inquiry.create({
      type: 'contact_inquiry',
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      category: String(inquiryType).trim(),
      message: String(message).trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Confidential inquiry dispatched and logged.',
      inquiry,
    });
  } catch (err) {
    console.error('Error saving contact inquiry:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to dispatch confidential inquiry.',
    });
  }
};

export const getInquiries = async (_req, res) => {
  try {
    const inquiries = await Inquiry.find({}).sort({ createdAt: -1 }).limit(100);
    return res.json({
      success: true,
      count: inquiries.length,
      inquiries,
    });
  } catch (err) {
    console.error('Error loading inquiries:', err);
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

    const inquiry = await Inquiry.findByIdAndUpdate(id, { status }, { new: true });
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    return res.json({
      success: true,
      message: `Inquiry updated to ${status}.`,
      inquiry,
    });
  } catch (err) {
    console.error('Error updating inquiry status:', err);
    return res.status(500).json({ success: false, message: 'Failed to update inquiry status.' });
  }
};
