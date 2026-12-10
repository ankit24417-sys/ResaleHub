'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { WorkspaceHeader, WorkspaceAuthGuard } from '@/components/workspace/WorkspaceHeader';
import {
  Mail,
  Phone,
  Check,
  Clock,
  AlertCircle,
  ArrowRight,
  PlusCircle,
  X,
} from 'lucide-react';

interface InquiryRecord {
  _id: string;
  type: 'franchisor_demo' | 'advisor_registration' | string;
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

const TYPE_LABELS: Record<string, string> = {
  franchisor_demo: 'Franchisor Demo',
  advisor_registration: 'Advisor Partner',
};

type LeadFilter = 'all' | 'new' | 'in_review' | 'contacted';

export default function ConsultantDashboardPage() {
  const { user, token, isAuthenticated, isLoading } = useAuth();

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [listingCount, setListingCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<LeadFilter>('all');

  const loadDashboardData = useCallback(async () => {
    if (!token || !user || !['consultant', 'admin'].includes(user.role)) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);

      const headers: HeadersInit = { Authorization: `Bearer ${token}` };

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
  }, [token, user]);

  useEffect(() => {
    if (!isLoading) {
      loadDashboardData();
    }
  }, [isLoading, loadDashboardData]);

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
      setInquiries((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status } : item))
      );
      setNotification(`Lead marked as ${status.replace('_', ' ')}.`);
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      setNotification(err.message || 'Error updating lead status.');
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const filteredInquiries = useMemo(() => {
    if (statusFilter === 'all') return inquiries;
    return inquiries.filter((i) => i.status === statusFilter);
  }, [inquiries, statusFilter]);

  const newCount = inquiries.filter((i) => i.status === 'new').length;
  const inReviewCount = inquiries.filter((i) => i.status === 'in_review').length;

  return (
    <div className="min-h-screen bg-folio-bone">
      <WorkspaceHeader
        breadcrumbs={[
          { label: 'Resales', href: '/' },
          { label: 'Advisor Portal' },
        ]}
        title="Advisor Co-Op"
        highlightWord="Portal"
        subtitle="Manage inbound franchisor & advisor leads, co-broker active franchise resales, and coordinate 50/50 escrow commission splits."
        tabs={[
          {
            label: 'Advisory Queue',
            href: '/consultant/dashboard',
            active: true,
            badge: inquiries.length,
          },
          {
            label: 'Listing Studio',
            href: '/seller/create',
          },
          {
            label: 'Blind Resales',
            href: '/#listings-grid',
            badge: listingCount,
          },
        ]}
        actions={
          <Link
            href="/seller/create"
            className="min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Refer Blind Listing</span>
          </Link>
        }
      />

      <WorkspaceAuthGuard
        isLoading={isLoading}
        isAuthenticated={isAuthenticated}
        user={user}
        allowedRoles={['consultant', 'admin']}
        loginRedirect="/consultant/dashboard"
        portalName="Advisor Co-Op Portal"
      >
        {notification && (
          <div className="sticky top-20 z-40 max-w-xl mx-4 sm:mx-auto mt-4 p-3.5 rounded-sm bg-folio-vault text-white border border-folio-clearanceInk text-xs font-bold shadow-lg flex items-center justify-between gap-3">
            <span>{notification}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setNotification(null)}
              className="text-folio-clearanceInk hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          {/* 3-Column Metrics Bar */}
          <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-folio-rule tabular-nums">
            <div className="p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                Active Advisory Leads
              </span>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-folio-ink mt-1">
                {inquiries.length}
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                Co-Op Resales Active
              </span>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-folio-clearance mt-1">
                {listingCount} Units
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted block">
                Broker Commission Split
              </span>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-folio-seal mt-1">
                50 / 50
              </p>
            </div>
          </div>

          {/* Flat Lead Queue */}
          <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm overflow-hidden">
            <div className="p-5 sm:px-6 border-b border-folio-rule flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-lg text-folio-ink uppercase tracking-tight">
                  Inbound Advisory &amp; Co-Op Queue
                </h2>
                <p className="text-xs text-folio-inkMuted mt-0.5">
                  Signed in as {user?.name} ({user?.role})
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter leads by status">
                {[
                  { id: 'all', label: `All (${inquiries.length})` },
                  { id: 'new', label: `New (${newCount})` },
                  { id: 'in_review', label: `In Review (${inReviewCount})` },
                  { id: 'contacted', label: 'Contacted' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id as LeadFilter)}
                    className={`min-h-[34px] px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider border transition-colors ${
                      statusFilter === opt.id
                        ? 'bg-folio-vault text-folio-goldInk border-folio-goldBorder/45'
                        : 'bg-white text-folio-inkSoft border-folio-rule hover:bg-folio-stone'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-8 h-8 rounded-full border-2 border-folio-clearance border-t-transparent animate-spin mx-auto" />
                <p className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted">
                  Loading Advisory Leads...
                </p>
              </div>
            ) : error ? (
              <div className="p-8 text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
                <p className="font-bold text-sm text-folio-ink uppercase">Unable to Load Queue</p>
                <p className="text-xs text-folio-inkSoft">{error}</p>
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Clock className="w-8 h-8 text-folio-inkMuted mx-auto" />
                <p className="font-bold text-sm text-folio-ink uppercase">
                  No Leads in Selected View
                </p>
                <p className="text-xs text-folio-inkSoft">
                  Submissions from Franchisors and Consultants forms appear here automatically.
                </p>
                <div className="pt-2">
                  <Link
                    href="/#listings-grid"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-folio-clearance hover:underline"
                  >
                    <span>Open Co-Op Marketplace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div key={statusFilter} className="divide-y divide-folio-rule panel-reveal">
                {filteredInquiries.map((inq) => (
                  <div
                    key={inq._id}
                    className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-folio-bone/70 transition-colors"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider bg-folio-vault text-folio-goldInk border border-folio-goldBorder/35">
                          {TYPE_LABELS[inq.type] || inq.type}
                        </span>
                        {inq.category && (
                          <span className="px-2 py-0.5 rounded-sm text-xs font-semibold bg-white border border-folio-rule text-folio-inkSoft">
                            {inq.category}
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider border ${
                            inq.status === 'contacted'
                              ? 'bg-folio-clearanceSoft text-folio-clearance border-folio-clearance/30'
                              : inq.status === 'in_review'
                              ? 'bg-folio-sealSoft text-folio-seal border-folio-goldBorder/40'
                              : 'bg-folio-stone text-folio-inkMuted border-folio-rule'
                          }`}
                        >
                          {inq.status.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-base text-folio-ink">
                        {inq.name}
                        {inq.organization ? ` — ${inq.organization}` : ''}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-folio-inkSoft">
                        <a
                          href={`mailto:${inq.email}`}
                          className="inline-flex items-center gap-1.5 hover:text-folio-clearance transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5 text-folio-clearance shrink-0" />
                          <span>{inq.email}</span>
                        </a>
                        {inq.phone && (
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-folio-clearance shrink-0" />
                            <span>{inq.phone}</span>
                          </span>
                        )}
                      </div>

                      {inq.message && (
                        <p className="text-xs text-folio-inkSoft pt-1 max-w-[68ch]">
                          {inq.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={inq.status === 'in_review'}
                        onClick={() => handleStatusUpdate(inq._id, 'in_review')}
                        className="flex-1 sm:flex-none min-h-[38px] px-3.5 py-2 rounded-sm bg-white border border-folio-rule hover:bg-folio-stone text-folio-ink font-bold text-xs uppercase tracking-wider whitespace-nowrap disabled:opacity-45 transition-colors"
                      >
                        In Review
                      </button>
                      <button
                        type="button"
                        disabled={inq.status === 'contacted'}
                        onClick={() => handleStatusUpdate(inq._id, 'contacted')}
                        className="flex-1 sm:flex-none min-h-[38px] px-3.5 py-2 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider whitespace-nowrap disabled:opacity-45 inline-flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                        <span>Mark Contacted</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </WorkspaceAuthGuard>
    </div>
  );
}
