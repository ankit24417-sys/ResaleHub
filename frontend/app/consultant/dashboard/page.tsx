'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { PageHeader } from '@/components/common/PageHeader';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { RainbowButton } from '@/registry/magicui/rainbow-button';
import {
  Briefcase,
  Building2,
  Mail,
  Phone,
  Check,
  Clock,
  AlertCircle,
  ArrowRight,
  Lock,
  Handshake,
} from 'lucide-react';

interface InquiryRecord {
  _id: string;
  type: 'franchisor_demo' | 'advisor_registration' | 'contact_inquiry';
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  category?: string;
  experienceYears?: string;
  message?: string;
  status: 'new' | 'in_review' | 'contacted';
  createdAt: string;
}

const TYPE_LABELS: Record<InquiryRecord['type'], string> = {
  franchisor_demo: 'Franchisor Demo',
  advisor_registration: 'Advisor Partner',
  contact_inquiry: 'Advisory Inquiry',
};

export default function ConsultantDashboardPage() {
  const { user, token, isAuthenticated, isLoading } = useAuth();

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [listingCount, setListingCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const headers: HeadersInit = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const [inqRes, listRes] = await Promise.all([
        fetch('/api/inquiries', { headers, cache: 'no-store' }),
        fetch('/api/listings', { headers, cache: 'no-store' }),
      ]);

      const inqData = await inqRes.json();
      if (!inqRes.ok || !inqData.success) {
        throw new Error(inqData.message || 'Failed to load advisory pipeline.');
      }
      setInquiries(inqData.inquiries || []);

      if (listRes.ok) {
        const listData = await listRes.json();
        setListingCount(Number(listData.count || listData.listings?.length || 0));
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load advisor portal data.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated && token) {
        loadDashboardData();
      } else {
        setLoading(false);
      }
    }
  }, [isLoading, isAuthenticated, token, loadDashboardData]);

  const handleStatusUpdate = async (id: string, status: 'in_review' | 'contacted') => {
    try {
      const res = await fetch(`/api/inquiries/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update inquiry status.');
      }
      setInquiries((prev) => prev.map((item) => (item._id === id ? { ...item, status } : item)));
      setNotification(`Lead marked as ${status.replace('_', ' ')}.`);
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      setNotification(err.message || 'Error updating lead status.');
      setTimeout(() => setNotification(null), 4000);
    }
  };

  if (!isLoading && !isAuthenticated) {
    return (
      <div className="hero-viewport-height bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 text-center shadow-xl space-y-4">
          <Lock className="w-12 h-12 text-emerald-500 mx-auto" />
          <h2 className="font-black text-xl text-slate-900 uppercase">Advisor Authentication Required</h2>
          <p className="text-xs text-slate-500">
            Please sign in with an Advisor / Consultant or Admin account to access the Co-Op Broker Portal.
          </p>
          <Link
            href="/login?redirect=/consultant/dashboard"
            className="inline-block px-6 py-3 rounded-full bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md"
          >
            Login to Portal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title="ADVISOR CO-OP"
        highlightWord="PORTAL"
        subtitle="Manage inbound buyer/seller advisory inquiries, track co-brokered franchise inventory, and coordinate 50/50 escrow commission splits."
        bgImageUrl="/assets/images/hero-consultants-advisory.jpg"
      >
        <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3">
          <RainbowButton asChild className="w-full sm:w-auto">
            <Link href="/#listings-grid">
              Browse Co-Op Inventory ({listingCount})
            </Link>
          </RainbowButton>
          <Link
            href="/seller/create"
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center px-6 py-3 rounded-full bg-white/95 hover:bg-emerald-50 text-[#081028] border border-blue-100/90 font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-blue-950/25 hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-200 text-center"
          >
            Refer Blind Listing
          </Link>
        </div>
      </PageHeader>

      {notification && (
        <div className="sticky top-20 sm:top-24 z-50 max-w-lg mx-4 sm:mx-auto my-4 p-4 rounded-2xl bg-emerald-500 text-slate-950 font-black text-xs shadow-2xl flex items-center justify-between">
          <span>{notification}</span>
          <button type="button" onClick={() => setNotification(null)} className="ml-2 font-black">
            ✕
          </button>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Active Advisory Leads
              </span>
              <p className="font-black text-2xl sm:text-3xl text-slate-900 mt-1">{inquiries.length}</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Co-Op Resales Active
              </span>
              <p className="font-black text-2xl sm:text-3xl text-emerald-600 mt-1">{listingCount} Units</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
              <Building2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Broker Commission Split
              </span>
              <p className="font-black text-2xl sm:text-3xl text-slate-900 mt-1">50 / 50</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center">
              <Handshake className="w-5 h-5" />
            </div>
          </div>
        </div>

        <ScrollReveal direction="up">
          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-black text-xl text-slate-900 uppercase tracking-tight">
                  INBOUND ADVISORY &amp; CO-OP QUEUE
                </h3>
                <p className="text-xs text-slate-500">
                  Signed in as {user?.name} ({user?.role})
                </p>
              </div>
              <Link
                href="/#listings-grid"
                className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-600 hover:text-emerald-700"
              >
                <span>Open Marketplace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center">
                <div className="w-9 h-9 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin mx-auto mb-3" />
                <p className="font-black text-xs uppercase tracking-widest text-slate-500">
                  Loading Advisory Leads...
                </p>
              </div>
            ) : error ? (
              <div className="p-8 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-2">
                <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
                <p className="font-black text-sm text-slate-900 uppercase">Access Restricted</p>
                <p className="text-xs text-slate-600">{error}</p>
              </div>
            ) : inquiries.length === 0 ? (
              <div className="p-10 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                <Clock className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="font-black text-sm text-slate-900 uppercase">No Inbound Leads Yet</p>
                <p className="text-xs text-slate-500">
                  Submissions from Contact, Franchisors, and Consultants forms appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => (
                  <div
                    key={inq._id}
                    className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-slate-900 text-emerald-400">
                          {TYPE_LABELS[inq.type] || inq.type}
                        </span>
                        {inq.category && (
                          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-white border border-slate-200 text-slate-600">
                            {inq.category}
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            inq.status === 'contacted'
                              ? 'bg-emerald-500 text-slate-950'
                              : inq.status === 'in_review'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {inq.status.replace('_', ' ')}
                        </span>
                      </div>

                      <h4 className="font-black text-base text-slate-900">
                        {inq.name}
                        {inq.organization ? ` — ${inq.organization}` : ''}
                      </h4>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-emerald-600" />
                          {inq.email}
                        </span>
                        {inq.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-emerald-600" />
                            {inq.phone}
                          </span>
                        )}
                      </div>

                      {inq.message && (
                        <p className="text-xs text-slate-600 pt-1">{inq.message}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={inq.status === 'in_review'}
                        onClick={() => handleStatusUpdate(inq._id, 'in_review')}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-amber-50 text-slate-800 font-bold text-xs uppercase tracking-wider disabled:opacity-50"
                      >
                        In Review
                      </button>
                      <button
                        type="button"
                        disabled={inq.status === 'contacted'}
                        onClick={() => handleStatusUpdate(inq._id, 'contacted')}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs uppercase tracking-wider disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Mark Contacted</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
