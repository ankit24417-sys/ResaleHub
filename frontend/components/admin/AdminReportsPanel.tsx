'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Globe,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Star,
  Target,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import type { AdminGrowthSection } from './AdminSidebar';
import { GA_MEASUREMENT_ID } from '@/lib/analytics';

interface DailySeriesPoint {
  date: string;
  pageViews: number;
  registrations: number;
  ndas: number;
  lois: number;
  inquiries: number;
}

interface DailyReportRecord {
  _id: string;
  reportDate: string;
  metrics: {
    pageViews: number;
    newUsersTotal: number;
    newBuyers: number;
    newSellers: number;
    emailVerificationsCompleted: number;
    adminVerificationsApproved: number;
    ndasExecuted: number;
    vdrDownloads: number;
    loisSubmitted: number;
    inquiriesReceived: number;
    feedbackCount: number;
    avgFeedbackRating: number;
    systemErrorsCount: number;
  };
  webhookDelivered: boolean;
  webhookStatus: string;
}

interface SystemErrorRecord {
  _id: string;
  source: string;
  route: string;
  method: string;
  statusCode: number;
  message: string;
  count: number;
  lastSeenAt: string;
  resolved: boolean;
}

interface FeedbackRecord {
  _id: string;
  rating: number;
  category: string;
  comment: string;
  pagePath: string;
  client: string;
  userRole: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt: string;
  userId?: { name?: string; email?: string; role?: string } | null;
}

export interface AdminAnalyticsReport {
  days: number;
  integrations?: {
    cronConfigured: boolean;
    webhookConfigured: boolean;
  };
  funnel: {
    totalUsers: number;
    buyersCount: number;
    sellersCount: number;
    emailVerifiedCount: number;
    adminVerifiedCount: number;
    totalNdaCount: number;
    activeNdaCount: number;
    totalOffersCount: number;
    acceptedOffersCount: number;
    activeListingsCount: number;
    soldListingsCount: number;
    inquiriesCount: number;
    periodVdrDownloads: number;
    conversionRates: {
      emailVerificationPct: number;
      adminApprovalPct: number;
      buyerToNdaPct: number;
      ndaToOfferPct: number;
    };
  };
  traffic: {
    totalPageViews: number;
    periodPageViews: number;
    topPaths: Array<{ path: string; count: number }>;
    topReferrers: Array<{ domain: string; count: number }>;
    userUtmSources: Array<{ source: string; count: number }>;
    userReferrers: Array<{ domain: string; count: number }>;
    dailySeries: DailySeriesPoint[];
  };
  systemHealth: {
    dbConnected: boolean;
    unresolvedErrorsCount: number;
    errors24hCount: number;
    recentErrors: SystemErrorRecord[];
  };
  feedbackSummary: {
    totalCount: number;
    newCount: number;
    avgRating: number;
    byCategory: Array<{ category: string; count: number; avgRating: number }>;
  };
  dailyReports: DailyReportRecord[];
}

interface BackupManifestSummary {
  id: string;
  databaseName: string;
  trigger: string;
  createdAt: string;
  format: string;
  totalDocuments: number;
  totalBytes: number;
  collections: Array<{ name: string; documents: number; byteSize: number; sha256: string }>;
}

interface BackupOverviewData {
  databaseName: string;
  storageMode: string;
  backupRoot: string;
  retentionDays: number;
  totalDocuments: number;
  collections: Array<{ name: string; documents: number }>;
  backups: BackupManifestSummary[];
}

export interface ReportsSummaryBadges {
  unresolvedErrors: number;
  newFeedback: number;
  dailyReports: number;
}

const EXCLUDED_GA_ROUTES = [
  '/verify-email',
  '/reset-password',
  '/forgot-password',
  '/admin',
  '/seller/*',
  '/franchisor/*',
  '/consultant/*',
];

const SITEMAP_PUBLIC_ROUTES = [
  '/',
  '/buyers',
  '/sellers',
  '/franchisors',
  '/consultants',
  '/resources',
  '/contact',
];

const ROBOTS_DISALLOWED_ROUTES = [
  '/api/',
  '/admin',
  '/listings/',
  '/seller/',
  '/franchisor/',
  '/consultant/',
  '/dashboard/',
  '/login',
  '/signup',
  '/verify-email',
  '/forgot-password',
  '/reset-password',
];

function csvSafeCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

function DailySeriesBars({
  title,
  icon: Icon,
  series,
  getValue,
  getTitle,
  barColorClass,
}: {
  title: string;
  icon: LucideIcon;
  series: DailySeriesPoint[];
  getValue: (pt: DailySeriesPoint) => number;
  getTitle: (pt: DailySeriesPoint) => string;
  barColorClass: string;
}) {
  const recent = series.slice(-14);
  const maxVal = Math.max(1, ...recent.map(getValue));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-sm font-semibold text-slate-950 flex items-center gap-2">
          <Icon className="w-4 h-4 text-slate-500" />
          <span>{title}</span>
        </h3>
        <span className="text-xs text-slate-500 tabular-nums">Peak: {maxVal.toLocaleString()}</span>
      </div>

      <div className="flex items-end gap-2 h-36 pt-3 border-b border-slate-200 pb-2 overflow-x-auto">
        {recent.map((pt) => {
          const val = getValue(pt);
          const pctHeight = val > 0 ? Math.max(6, Math.round((val / maxVal) * 100)) : 0;
          return (
            <div
              key={pt.date}
              title={getTitle(pt)}
              className="flex-1 min-w-[26px] flex flex-col items-center justify-end gap-1.5 h-full"
            >
              <span className="text-xs text-slate-600 tabular-nums">{val}</span>
              {val > 0 ? (
                <div
                  className={`w-full rounded-t-sm transition-colors ${barColorClass}`}
                  style={{ height: `${pctHeight}%` }}
                />
              ) : (
                <div className="w-full h-[2px] bg-slate-200 rounded-full" />
              )}
              <span className="font-mono text-xs text-slate-500">{pt.date.slice(5)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Modular telemetry, SEO, reliability, reporting, and feedback inspector panel.
 */
export const AdminReportsPanel = React.memo(function AdminReportsPanel({
  activeSection,
  searchTerm = '',
  initialReport = null,
  refreshVersion = 0,
  onToast,
  onError,
  onSummaryLoaded,
}: {
  activeSection: AdminGrowthSection | null;
  searchTerm?: string;
  initialReport?: AdminAnalyticsReport | null;
  refreshVersion?: number;
  onToast: (msg: string) => void;
  onError: (msg: string) => void;
  onSummaryLoaded?: (summary: ReportsSummaryBadges) => void;
}) {
  const [days, setDays] = useState<7 | 30>(30);
  const [reportByDays, setReportByDays] = useState<Partial<Record<7 | 30, AdminAnalyticsReport>>>(
    () => (initialReport ? { 30: initialReport } : {})
  );
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [feedbackLoaded, setFeedbackLoaded] = useState(false);
  const [backupData, setBackupData] = useState<BackupOverviewData | null>(null);
  const [backupLoaded, setBackupLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  const onSummaryRef = useRef(onSummaryLoaded);
  onSummaryRef.current = onSummaryLoaded;
  const reportByDaysRef = useRef(reportByDays);
  reportByDaysRef.current = reportByDays;

  useEffect(() => {
    if (initialReport) {
      setReportByDays((prev) => ({ ...prev, 30: initialReport }));
    }
  }, [initialReport]);

  const loadReports = useCallback(
    async ({ force = false, includeFeedback = false, includeBackups = false } = {}) => {
      const existingReport = reportByDaysRef.current[days];
      const needReport = force || !existingReport;
      const needFeedback = force || (includeFeedback && !feedbackLoaded);
      const needBackups = force || (includeBackups && !backupLoaded);
      if (!needReport && !needFeedback && !needBackups) return;

      try {
        setLoading(true);
        const [repRes, fbRes, bkRes] = await Promise.all([
          needReport
            ? fetch(`/api/admin/reports?days=${days}`, {
                credentials: 'include',
                cache: 'no-store',
              })
            : Promise.resolve(null),
          needFeedback
            ? fetch('/api/admin/feedback', { credentials: 'include', cache: 'no-store' })
            : Promise.resolve(null),
          needBackups
            ? fetch('/api/admin/backups', { credentials: 'include', cache: 'no-store' })
            : Promise.resolve(null),
        ]);

        if (repRes) {
          const repJson = await repRes.json();
          if (!repRes.ok || !repJson.success) {
            throw new Error(repJson.message || 'Failed to load analytics report.');
          }
          const nextReport: AdminAnalyticsReport = repJson.report;
          setReportByDays((prev) => ({ ...prev, [days]: nextReport }));
          onSummaryRef.current?.({
            unresolvedErrors: nextReport.systemHealth?.unresolvedErrorsCount ?? 0,
            newFeedback: nextReport.feedbackSummary?.newCount ?? 0,
            dailyReports: nextReport.dailyReports?.length ?? 0,
          });
        }

        if (fbRes) {
          const fbJson = await fbRes.json();
          if (fbRes.ok && fbJson.success) {
            setFeedback(fbJson.feedback || []);
            setFeedbackLoaded(true);
          }
        }

        if (bkRes) {
          const bkJson = await bkRes.json();
          if (bkRes.ok && bkJson.success) {
            setBackupData({
              databaseName: bkJson.databaseName,
              storageMode: bkJson.storageMode,
              backupRoot: bkJson.backupRoot,
              retentionDays: bkJson.retentionDays,
              totalDocuments: bkJson.totalDocuments,
              collections: bkJson.collections || [],
              backups: bkJson.backups || [],
            });
            setBackupLoaded(true);
          }
        }
      } catch (err: any) {
        onErrorRef.current(err.message || 'Unable to load reports telemetry.');
      } finally {
        setLoading(false);
      }
    },
    [days, feedbackLoaded, backupLoaded]
  );

  useEffect(() => {
    if (!activeSection) return;
    loadReports({
      includeFeedback: activeSection === 'feedback',
      includeBackups: activeSection === 'backups',
    });
  }, [activeSection, days, loadReports]);

  useEffect(() => {
    if (refreshVersion > 0 && activeSection) {
      loadReports({
        force: true,
        includeFeedback: activeSection === 'feedback' || feedbackLoaded,
        includeBackups: activeSection === 'backups' || backupLoaded,
      });
    }
  }, [refreshVersion, activeSection, feedbackLoaded, backupLoaded, loadReports]);

  const report = reportByDays[days] ?? null;

  const handleGenerateDailyReport = async () => {
    try {
      setBusyKey('generate-daily');
      const todayUtc = new Date().toISOString().slice(0, 10);
      const res = await fetch('/api/admin/reports/daily/generate', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: todayUtc }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to generate daily report.');
      }
      onToast(data.message || 'Daily acquisition snapshot saved.');
      await loadReports({ force: true });
    } catch (err: any) {
      onErrorRef.current(err.message || 'Error generating daily acquisition snapshot.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleUpdateFeedbackStatus = async (id: string, status: 'reviewed' | 'resolved') => {
    try {
      setBusyKey(`fb-${id}`);
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update feedback.');
      }
      onToast(data.message || `Feedback marked ${status}.`);
      await loadReports({ force: true, includeFeedback: true });
    } catch (err: any) {
      onErrorRef.current(err.message || 'Error updating feedback.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleErrorResolved = async (errItem: SystemErrorRecord) => {
    try {
      setBusyKey(`err-${errItem._id}`);
      const res = await fetch(`/api/admin/errors/${errItem._id}/resolve`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolved: !errItem.resolved }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update error status.');
      }
      onToast(data.message || 'Error status updated.');
      await loadReports({ force: true });
    } catch (err: any) {
      onErrorRef.current(err.message || 'Failed to update error record.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleCreateDatabaseBackup = async () => {
    try {
      setBusyKey('create-backup');
      const res = await fetch('/api/admin/backups/create', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to create database backup.');
      }
      onToast(data.message || 'Database snapshot archived.');
      await loadReports({ force: true, includeBackups: true });
    } catch (err: any) {
      onErrorRef.current(err.message || 'Error creating database backup.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleExportCsv = () => {
    if (!report) return;
    const headers = ['Date', 'PageViews', 'Registrations', 'NDAsExecuted', 'LOIsSubmitted', 'Inquiries'];
    const rows = report.traffic.dailySeries.map((pt) =>
      [
        csvSafeCell(pt.date),
        csvSafeCell(pt.pageViews),
        csvSafeCell(pt.registrations),
        csvSafeCell(pt.ndas),
        csvSafeCell(pt.lois),
        csvSafeCell(pt.inquiries),
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resalehub-acquisition-report-${days}d.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    onToast('Exported CSV acquisition dataset.');
  };

  const query = searchTerm.trim().toLowerCase();
  const gscVerification = (process.env.NEXT_PUBLIC_GSC_VERIFICATION || '').trim();
  const configuredSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').trim();

  const filteredTopPaths = useMemo(
    () => (report?.traffic.topPaths || []).filter((p) => !query || p.path.toLowerCase().includes(query)),
    [report, query]
  );
  const filteredTopReferrers = useMemo(
    () =>
      (report?.traffic.topReferrers || []).filter(
        (r) => !query || r.domain.toLowerCase().includes(query)
      ),
    [report, query]
  );
  const filteredUtmSources = useMemo(
    () =>
      (report?.traffic.userUtmSources || []).filter(
        (u) => !query || u.source.toLowerCase().includes(query)
      ),
    [report, query]
  );
  const filteredUserReferrers = useMemo(
    () =>
      (report?.traffic.userReferrers || []).filter(
        (r) => !query || r.domain.toLowerCase().includes(query)
      ),
    [report, query]
  );
  const filteredErrors = useMemo(
    () =>
      (report?.systemHealth.recentErrors || []).filter(
        (e) =>
          !query ||
          e.route.toLowerCase().includes(query) ||
          e.message.toLowerCase().includes(query) ||
          e.source.toLowerCase().includes(query)
      ),
    [report, query]
  );
  const filteredFeedback = useMemo(
    () =>
      feedback.filter(
        (fb) =>
          !query ||
          fb.comment.toLowerCase().includes(query) ||
          fb.category.toLowerCase().includes(query) ||
          fb.pagePath.toLowerCase().includes(query) ||
          (fb.userId?.name || '').toLowerCase().includes(query) ||
          fb.status.toLowerCase().includes(query)
      ),
    [feedback, query]
  );

  if (!activeSection) return null;

  if (loading && !report) {
    return (
      <div className="space-y-4">
        {[1, 2].map((n) => (
          <div key={n} className="h-32 rounded-xl border border-slate-200 bg-white animate-pulse" />
        ))}
      </div>
    );
  }

  if (!report) return null;

  const { funnel, traffic, systemHealth, feedbackSummary, dailyReports, integrations } = report;

  const showWindowControls =
    activeSection === 'traffic' ||
    activeSection === 'registrations' ||
    activeSection === 'conversions' ||
    activeSection === 'ga4' ||
    activeSection === 'daily_reports';

  const periodRegistrations = traffic.dailySeries.reduce((acc, d) => acc + d.registrations, 0);
  const periodNdas = traffic.dailySeries.reduce((acc, d) => acc + d.ndas, 0);
  const periodLois = traffic.dailySeries.reduce((acc, d) => acc + d.lois, 0);

  return (
    <section
      aria-label="Growth Analytics, SEO, Uptime, Daily Reports and Feedback"
      className="space-y-5"
    >
      {/* Controls & Health Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {showWindowControls && (
            <div
              role="group"
              aria-label="Reporting window"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-stone-50 p-0.5"
            >
              {([7, 30] as const).map((windowDays) => (
                <button
                  key={windowDays}
                  type="button"
                  onClick={() => setDays(windowDays)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    days === windowDays
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Last {windowDays}d
                </button>
              ))}
            </div>
          )}

          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums ${
              systemHealth.dbConnected && systemHealth.unresolvedErrorsCount === 0
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>
              {systemHealth.dbConnected ? 'API & DB Healthy' : 'DB Degraded'} ·{' '}
              {systemHealth.unresolvedErrorsCount} open errors
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeSection === 'daily_reports' && (
            <button
              type="button"
              onClick={handleGenerateDailyReport}
              disabled={busyKey === 'generate-daily'}
              className="rh-press inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>
                {busyKey === 'generate-daily' ? 'Generating...' : "Generate Today's Snapshot"}
              </span>
            </button>
          )}

          {(activeSection === 'daily_reports' ||
            activeSection === 'conversions' ||
            activeSection === 'traffic') && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="rh-press inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}

          {activeSection === 'backups' && (
            <button
              type="button"
              onClick={handleCreateDatabaseBackup}
              disabled={busyKey === 'create-backup'}
              className="rh-press inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{busyKey === 'create-backup' ? 'Archiving...' : 'Run Database Backup'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              loadReports({
                force: true,
                includeFeedback: activeSection === 'feedback' || feedbackLoaded,
                includeBackups: activeSection === 'backups' || backupLoaded,
              })
            }
            aria-label="Reload analytics reports"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* SECTION: GOOGLE ANALYTICS 4 */}
      {activeSection === 'ga4' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Measurement Property</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-slate-950">
                {GA_MEASUREMENT_ID || 'Not configured'}
              </p>
              <p className="mt-2 text-xs text-slate-600">
                {GA_MEASUREMENT_ID
                  ? 'Active script delivery on public marketplace routes.'
                  : 'Set NEXT_PUBLIC_GA_MEASUREMENT_ID in environment to enable.'}
              </p>
            </div>

            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Privacy &amp; CSP Policy</p>
              <p className="mt-1.5 text-lg font-semibold text-slate-950">Query-stripped tracking</p>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Uses <code className="font-mono text-slate-800">send_page_view: false</code> and IP
                anonymization with per-request CSP nonces.
              </p>
            </div>

            <div className="bg-white p-5 tabular-nums">
              <p className="text-xs font-medium text-slate-500">First-Party Telemetry ({days}d)</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {traffic.periodPageViews.toLocaleString()} views
              </p>
              <p className="mt-2 text-xs font-medium text-emerald-700">
                {funnel.totalNdaCount} NDAs · {funnel.totalOffersCount} LOIs · {funnel.inquiriesCount}{' '}
                leads
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading text-sm font-semibold text-slate-950 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-slate-500" />
                <span>Routes Excluded from Third-Party Scripts</span>
              </h3>
              <span className="text-xs text-slate-500">Protected dealrooms &amp; auth flows</span>
            </div>
            <p className="text-xs text-slate-600">
              Email verification tokens, password reset routes, and private dealrooms do not load
              external analytics tags:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {EXCLUDED_GA_ROUTES.map((route) => (
                <span
                  key={route}
                  className="rounded-md border border-slate-200 bg-stone-50 px-2.5 py-1 font-mono text-xs text-slate-800"
                >
                  {route}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION: GOOGLE SEARCH CONSOLE */}
      {activeSection === 'gsc' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Site Ownership Meta Tag</p>
              <p className="mt-1.5 text-lg font-semibold text-slate-950 truncate">
                {gscVerification ? 'Verification active' : 'Not configured'}
              </p>
              <p className="mt-2 text-xs text-slate-600">
                {gscVerification ? (
                  'Google Search Console meta tag rendered in HTML head.'
                ) : (
                  <>
                    Configure <code className="font-mono text-slate-800">NEXT_PUBLIC_GSC_VERIFICATION</code>.
                  </>
                )}
              </p>
            </div>

            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Canonical Origin</p>
              <p className="mt-1.5 font-mono text-sm font-semibold text-slate-950 truncate">
                {configuredSiteUrl || 'http://localhost:3000'}
              </p>
              <p className="mt-2 text-xs text-slate-600">
                Set via <code className="font-mono text-slate-800">NEXT_PUBLIC_SITE_URL</code> for
                production sitemaps.
              </p>
            </div>

            <div className="bg-white p-5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Crawler Endpoints</p>
                <p className="text-xs text-slate-600 mt-1">Inspect generated directives:</p>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-stone-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-800 hover:border-slate-400"
                >
                  <span>/sitemap.xml</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-stone-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-800 hover:border-slate-400"
                >
                  <span>/robots.txt</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-heading text-sm font-semibold text-slate-950 flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-700" />
                <span>Indexed Public Routes ({SITEMAP_PUBLIC_ROUTES.length})</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {SITEMAP_PUBLIC_ROUTES.map((path) => (
                  <span
                    key={path}
                    className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs text-emerald-900"
                  >
                    Allow: {path}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-heading text-sm font-semibold text-slate-950 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                <span>Robots Disallow Rules ({ROBOTS_DISALLOWED_ROUTES.length})</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {ROBOTS_DISALLOWED_ROUTES.map((path) => (
                  <span
                    key={path}
                    className="rounded-md border border-slate-200 bg-stone-50 px-2.5 py-1 font-mono text-xs text-slate-700"
                  >
                    Disallow: {path}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION: WEBSITE TRAFFIC */}
      {activeSection === 'traffic' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 tabular-nums">
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Views ({days}d)</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {traffic.periodPageViews.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500">Human pageviews tracked</p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Cumulative Views</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {traffic.totalPageViews.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500">Retained analytics history</p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Top Destination</p>
              <p className="mt-1.5 font-mono text-base font-semibold text-slate-950 truncate">
                {traffic.topPaths[0]?.path || '/'}
              </p>
              <p className="mt-1 text-xs text-emerald-700 font-medium">
                {traffic.topPaths[0]?.count || 0} tracked hits
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Primary Referrer</p>
              <p className="mt-1.5 text-base font-semibold text-slate-950 truncate">
                {traffic.topReferrers[0]?.domain || 'direct'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {traffic.topReferrers[0]?.count || 0} sessions
              </p>
            </div>
          </div>

          <DailySeriesBars
            title="Daily Website Traffic (Last 14 UTC Days)"
            icon={TrendingUp}
            series={traffic.dailySeries}
            getValue={(pt) => pt.pageViews}
            getTitle={(pt) => `${pt.date}: ${pt.pageViews} pageviews`}
            barColorClass="bg-amber-500 hover:bg-amber-400"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200">
                <h3 className="font-heading text-sm font-semibold text-slate-950">
                  Top Visited Routes ({filteredTopPaths.length})
                </h3>
              </div>
              <div className="divide-y divide-slate-200 text-xs">
                {filteredTopPaths.map((item) => (
                  <div key={item.path} className="flex items-center justify-between px-4 py-3">
                    <span className="font-mono text-slate-800 truncate">{item.path}</span>
                    <span className="font-semibold text-slate-950 tabular-nums">
                      {item.count.toLocaleString()}
                    </span>
                  </div>
                ))}
                {filteredTopPaths.length === 0 && (
                  <p className="px-4 py-8 text-center text-slate-500">
                    No visited routes match the current filter.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200">
                <h3 className="font-heading text-sm font-semibold text-slate-950">
                  Top Traffic Referrers ({filteredTopReferrers.length})
                </h3>
              </div>
              <div className="divide-y divide-slate-200 text-xs">
                {filteredTopReferrers.map((item) => (
                  <div key={item.domain} className="flex items-center justify-between px-4 py-3">
                    <span className="font-medium text-slate-800 truncate">{item.domain}</span>
                    <span className="font-semibold text-slate-950 tabular-nums">
                      {item.count.toLocaleString()}
                    </span>
                  </div>
                ))}
                {filteredTopReferrers.length === 0 && (
                  <p className="px-4 py-8 text-center text-slate-500">
                    No referrer domains match the current filter.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION: USER REGISTRATIONS */}
      {activeSection === 'registrations' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 tabular-nums">
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Total Accounts</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">{funnel.totalUsers}</p>
              <p className="mt-1 text-xs text-slate-500">
                {funnel.buyersCount} buyers · {funnel.sellersCount} sellers
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Signups ({days}d)</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">{periodRegistrations}</p>
              <p className="mt-1 text-xs text-slate-500">New accounts in window</p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Email Verification</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {funnel.conversionRates.emailVerificationPct}%
              </p>
              <p className="mt-1 text-xs font-medium text-emerald-700">
                {funnel.emailVerifiedCount} verified emails
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Admin Accreditation</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {funnel.conversionRates.adminApprovalPct}%
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {funnel.adminVerifiedCount} approved buyers
              </p>
            </div>
          </div>

          <DailySeriesBars
            title="Daily Account Signups (Last 14 UTC Days)"
            icon={UserPlus}
            series={traffic.dailySeries}
            getValue={(pt) => pt.registrations}
            getTitle={(pt) => `${pt.date}: ${pt.registrations} signups`}
            barColorClass="bg-slate-900 hover:bg-amber-500"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200">
                <h3 className="font-heading text-sm font-semibold text-slate-950">
                  First-Touch UTM Sources ({filteredUtmSources.length})
                </h3>
              </div>
              <div className="divide-y divide-slate-200 text-xs">
                {filteredUtmSources.map((u) => (
                  <div key={u.source} className="flex items-center justify-between px-4 py-3">
                    <span className="font-medium text-slate-800">{u.source}</span>
                    <span className="font-semibold text-slate-950 tabular-nums">{u.count}</span>
                  </div>
                ))}
                {filteredUtmSources.length === 0 && (
                  <p className="px-4 py-8 text-center text-slate-500">
                    Signups with <code className="font-mono">utm_source</code> parameters appear here.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200">
                <h3 className="font-heading text-sm font-semibold text-slate-950">
                  Signup Referrer Domains ({filteredUserReferrers.length})
                </h3>
              </div>
              <div className="divide-y divide-slate-200 text-xs">
                {filteredUserReferrers.map((r) => (
                  <div key={r.domain} className="flex items-center justify-between px-4 py-3">
                    <span className="font-medium text-slate-800">{r.domain}</span>
                    <span className="font-semibold text-slate-950 tabular-nums">{r.count}</span>
                  </div>
                ))}
                {filteredUserReferrers.length === 0 && (
                  <p className="px-4 py-8 text-center text-slate-500">
                    No signup referrer domains match this filter.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION: CUSTOMER CONVERSIONS */}
      {activeSection === 'conversions' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 tabular-nums">
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">NDAs Executed</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">{funnel.totalNdaCount}</p>
              <p className="mt-1 text-xs font-medium text-emerald-700">
                {funnel.conversionRates.buyerToNdaPct}% buyer-to-NDA · {periodNdas} in {days}d
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">VDR Documents Unlocked</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {funnel.periodVdrDownloads}
              </p>
              <p className="mt-1 text-xs text-slate-500">P&amp;Ls, leases &amp; FDDs ({days}d)</p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">LOIs Submitted</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {funnel.totalOffersCount}
              </p>
              <p className="mt-1 text-xs font-medium text-emerald-700">
                {funnel.conversionRates.ndaToOfferPct}% NDA-to-LOI · {funnel.acceptedOffersCount}{' '}
                accepted ({periodLois} in {days}d)
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Closed Resales &amp; Leads</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {funnel.soldListingsCount} Sold / {funnel.inquiriesCount} Leads
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {funnel.activeListingsCount} active listings on market
              </p>
            </div>
          </div>

          <DailySeriesBars
            title="Daily Conversion Activity (NDAs + LOIs + Inquiries)"
            icon={Target}
            series={traffic.dailySeries}
            getValue={(pt) => pt.ndas + pt.lois + pt.inquiries}
            getTitle={(pt) => `${pt.date}: ${pt.ndas} NDAs, ${pt.lois} LOIs, ${pt.inquiries} leads`}
            barColorClass="bg-emerald-600 hover:bg-emerald-500"
          />
        </div>
      )}

      {/* SECTION: ERROR & UPTIME MONITORING */}
      {activeSection === 'monitoring' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 tabular-nums">
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Database &amp; API Status</p>
              <p className="mt-1.5 text-xl font-semibold text-slate-950">
                {systemHealth.dbConnected ? 'Operational' : 'Degraded'}
              </p>
              <a
                href="/api/health"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline mt-2"
              >
                <span>Open /api/health probe</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Unresolved Incidents</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {systemHealth.unresolvedErrorsCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">Active API &amp; client error groups</p>
            </div>

            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Events in Last 24h</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {systemHealth.errors24hCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">Logged with sanitized request metadata</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-heading text-sm font-semibold text-slate-950 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Error &amp; Uptime Queue ({filteredErrors.length})</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="bg-stone-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-3 px-4">Source &amp; Endpoint</th>
                    <th className="py-3 px-4">Message</th>
                    <th className="py-3 px-4">Count</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredErrors.map((errItem) => (
                    <tr key={errItem._id} className="hover:bg-stone-50/70">
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-900 uppercase">{errItem.source}</span>{' '}
                        <span className="font-mono text-slate-600">
                          {errItem.method} {errItem.route} ({errItem.statusCode})
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 max-w-md truncate">
                        {errItem.message}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-900">{errItem.count}x</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                            errItem.resolved
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {errItem.resolved ? 'Resolved' : 'Open'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          disabled={busyKey === `err-${errItem._id}`}
                          onClick={() => handleToggleErrorResolved(errItem)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:border-slate-400 disabled:opacity-40"
                        >
                          {errItem.resolved ? 'Reopen' : 'Mark Resolved'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredErrors.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-500">
                        No unhandled backend or client exceptions match this view.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION: DAILY ACQUISITION REPORTS */}
      {activeSection === 'daily_reports' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Scheduled Cron Job</p>
              <p className="mt-1.5 text-lg font-semibold text-slate-950">
                {integrations?.cronConfigured ? 'Secret configured' : 'Manual runs active'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Endpoint: <code className="font-mono text-slate-700">/api/cron/daily-report</code>
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Webhook Alerts</p>
              <p className="mt-1.5 text-lg font-semibold text-slate-950">
                {integrations?.webhookConfigured ? 'Webhook active' : 'Database archive only'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Optional <code className="font-mono text-slate-700">ALERT_WEBHOOK_URL</code>
              </p>
            </div>
            <div className="bg-white p-5 tabular-nums">
              <p className="text-xs font-medium text-slate-500">Archived Snapshots</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {dailyReports.length} days
              </p>
              <p className="mt-1 text-xs text-slate-500">Stored UTC acquisition summaries</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-heading text-sm font-semibold text-slate-950">
                Daily User Acquisition Reports ({dailyReports.length})
              </h3>
              <span className="text-xs text-slate-500">UTC summary ledger</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="bg-stone-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-3 px-4">Date (UTC)</th>
                    <th className="py-3 px-4">Traffic</th>
                    <th className="py-3 px-4">Registrations</th>
                    <th className="py-3 px-4">Verified</th>
                    <th className="py-3 px-4">Conversions</th>
                    <th className="py-3 px-4">Errors / Feedback</th>
                    <th className="py-3 px-4">Webhook</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {dailyReports.map((dr) => (
                    <tr key={dr._id} className="hover:bg-stone-50/70">
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">
                        {dr.reportDate}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">{dr.metrics.pageViews} views</td>
                      <td className="py-3.5 px-4 text-slate-900 font-medium">
                        {dr.metrics.newUsersTotal} ({dr.metrics.newBuyers}B / {dr.metrics.newSellers}S)
                      </td>
                      <td className="py-3.5 px-4 text-emerald-700">
                        {dr.metrics.emailVerificationsCompleted} email ·{' '}
                        {dr.metrics.adminVerificationsApproved} admin
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {dr.metrics.ndasExecuted} NDAs · {dr.metrics.loisSubmitted} LOIs ·{' '}
                        {dr.metrics.inquiriesReceived} leads
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {dr.metrics.systemErrorsCount} err · {dr.metrics.feedbackCount} fb (
                        {dr.metrics.avgFeedbackRating || '—'})
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">{dr.webhookStatus}</td>
                    </tr>
                  ))}
                  {dailyReports.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-500">
                        No daily snapshots archived yet. Use Generate Today&apos;s Snapshot above to record today&apos;s baseline.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION: CUSTOMER FEEDBACK */}
      {activeSection === 'feedback' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 tabular-nums">
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Average Rating</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950 flex items-center gap-2">
                <span>{feedbackSummary.avgRating || '—'} / 5.0</span>
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {feedbackSummary.totalCount} total submissions
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Awaiting Triage</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-950">
                {feedbackSummary.newCount}
              </p>
              <p className="mt-1 text-xs font-medium text-amber-700">New submissions to review</p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Category Sentiment</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {feedbackSummary.byCategory.map((cat) => (
                  <span
                    key={cat.category}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-stone-50 px-2 py-0.5 text-xs text-slate-700"
                  >
                    <span className="capitalize">{cat.category.replace('_', ' ')}:</span>
                    <strong className="font-semibold text-slate-900">{cat.count}</strong>
                    <span className="inline-flex items-center gap-0.5 text-slate-600">
                      ({cat.avgRating}
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />)
                    </span>
                  </span>
                ))}
                {feedbackSummary.byCategory.length === 0 && (
                  <span className="text-xs text-slate-500">No category ratings yet</span>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-200">
              <h3 className="font-heading text-sm font-semibold text-slate-950 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-slate-500" />
                <span>Customer Feedback Queue ({filteredFeedback.length})</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-stone-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-3 px-4">Rating &amp; Area</th>
                    <th className="py-3 px-4">User / Context</th>
                    <th className="py-3 px-4">Comment</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Triage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredFeedback.map((fb) => (
                    <tr key={fb._id} className="hover:bg-stone-50/70">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="inline-flex items-center gap-1 font-semibold text-slate-950 tabular-nums">
                          <span>{fb.rating} / 5</span>
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        </p>
                        <p className="text-xs capitalize text-slate-500 mt-0.5">
                          {fb.category.replace('_', ' ')} · {fb.client}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-900">
                          {fb.userId?.name || 'Guest Visitor'} ({fb.userRole})
                        </p>
                        <p className="font-mono text-xs text-slate-500">{fb.pagePath}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 max-w-md">{fb.comment}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${
                            fb.status === 'resolved'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : fb.status === 'reviewed'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-stone-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {fb.status === 'resolved' && <CheckCircle2 className="w-3.5 h-3.5" />}
                          <span>{fb.status}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={busyKey === `fb-${fb._id}` || fb.status === 'reviewed'}
                          onClick={() => handleUpdateFeedbackStatus(fb._id, 'reviewed')}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:border-slate-400 disabled:opacity-40"
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `fb-${fb._id}` || fb.status === 'resolved'}
                          onClick={() => handleUpdateFeedbackStatus(fb._id, 'resolved')}
                          className="rounded-lg bg-slate-950 px-2.5 py-1 font-medium text-white hover:bg-slate-800 disabled:opacity-40"
                        >
                          Resolve
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredFeedback.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-500">
                        {query
                          ? 'No customer feedback matches your search filter.'
                          : 'Submissions from the Share Feedback button will appear here for review.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {/* SECTION: DATABASE BACKUPS */}
      {activeSection === 'backups' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 tabular-nums">
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Target Database</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-slate-950">
                {backupData?.databaseName || 'ReSaleHub'}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {(backupData?.totalDocuments ?? 0).toLocaleString()} live documents tracked
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Retention &amp; Verification</p>
              <p className="mt-1.5 text-lg font-semibold text-slate-950">
                {backupData?.retentionDays ?? 14}-day SHA-256 archives
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Storage mode: {backupData?.storageMode || 'local-archive'}
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Recovery CLI</p>
              <p className="mt-1.5 font-mono text-xs font-semibold text-slate-950">
                npm run db:restore -- --confirm
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Verifies SHA-256 checksums before restoring EJSON collections.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200">
                <h3 className="font-heading text-sm font-semibold text-slate-950">
                  Live Collections ({backupData?.collections.length ?? 0})
                </h3>
              </div>
              <div className="divide-y divide-slate-200 text-xs tabular-nums">
                {(backupData?.collections || []).map((col) => (
                  <div key={col.name} className="flex items-center justify-between px-4 py-2.5">
                    <span className="font-mono text-slate-800">{col.name}</span>
                    <span className="font-semibold text-slate-950">
                      {col.documents.toLocaleString()} docs
                    </span>
                  </div>
                ))}
                {!backupData && (
                  <p className="px-4 py-6 text-center text-slate-500">Loading database stats...</p>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-heading text-sm font-semibold text-slate-950">
                  Archived Snapshots ({backupData?.backups.length ?? 0})
                </h3>
                <span className="text-xs text-slate-500">Gzipped EJSON manifests</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs tabular-nums">
                  <thead>
                    <tr className="bg-stone-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <th className="py-3 px-4">Snapshot ID</th>
                      <th className="py-3 px-4">Trigger</th>
                      <th className="py-3 px-4">Documents</th>
                      <th className="py-3 px-4">Size</th>
                      <th className="py-3 px-4">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(backupData?.backups || []).map((bk) => (
                      <tr key={bk.id} className="hover:bg-stone-50/70">
                        <td className="py-3 px-4 font-mono font-medium text-slate-900">{bk.id}</td>
                        <td className="py-3 px-4 capitalize text-slate-700">{bk.trigger}</td>
                        <td className="py-3 px-4 text-slate-900 font-medium">
                          {bk.totalDocuments.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {(bk.totalBytes / 1024).toFixed(1)} KB
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {new Date(bk.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {(backupData?.backups || []).length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-slate-500">
                          No backup snapshots archived yet. Click Run Database Backup above or run npm run db:backup.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
