'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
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
    async ({ force = false, includeFeedback = false } = {}) => {
      const existingReport = reportByDaysRef.current[days];
      const needReport = force || !existingReport;
      const needFeedback = force || (includeFeedback && !feedbackLoaded);
      if (!needReport && !needFeedback) return;

      try {
        setLoading(true);
        const [repRes, fbRes] = await Promise.all([
          needReport
            ? fetch(`/api/admin/reports?days=${days}`, {
                credentials: 'include',
                cache: 'no-store',
              })
            : Promise.resolve(null),
          needFeedback
            ? fetch('/api/admin/feedback', { credentials: 'include', cache: 'no-store' })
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
      } catch (err: any) {
        onErrorRef.current(err.message || 'Unable to load reports telemetry.');
      } finally {
        setLoading(false);
      }
    },
    [days, feedbackLoaded]
  );

  useEffect(() => {
    if (!activeSection) return;
    loadReports({ includeFeedback: activeSection === 'feedback' });
  }, [activeSection, days, loadReports]);

  useEffect(() => {
    if (refreshVersion > 0 && activeSection) {
      loadReports({ force: true, includeFeedback: activeSection === 'feedback' || feedbackLoaded });
    }
  }, [refreshVersion, activeSection, feedbackLoaded, loadReports]);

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

  const handleUpdateFeedbackStatus = async (
    id: string,
    status: 'reviewed' | 'resolved'
  ) => {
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

  const handleExportCsv = () => {
    if (!report) return;
    const headers = [
      'Date',
      'PageViews',
      'Registrations',
      'NDAsExecuted',
      'LOIsSubmitted',
      'Inquiries',
    ];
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
    onToast('Exported CSV acquisition & conversion dataset.');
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
          <div key={n} className="h-36 rounded-3xl border border-slate-200 bg-white animate-pulse" />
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

  const maxViews = Math.max(1, ...traffic.dailySeries.map((d) => d.pageViews));
  const maxRegistrations = Math.max(1, ...traffic.dailySeries.map((d) => d.registrations));
  const maxConversions = Math.max(
    1,
    ...traffic.dailySeries.map((d) => d.ndas + d.lois + d.inquiries)
  );

  const periodRegistrations = traffic.dailySeries.reduce((acc, d) => acc + d.registrations, 0);
  const periodNdas = traffic.dailySeries.reduce((acc, d) => acc + d.ndas, 0);
  const periodLois = traffic.dailySeries.reduce((acc, d) => acc + d.lois, 0);

  return (
    <section aria-label="Growth Analytics, SEO, Uptime, Daily Reports and Feedback" className="space-y-6">
      {/* Unified Action & Window Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {showWindowControls &&
            ([7, 30] as const).map((windowDays) => (
              <button
                key={windowDays}
                type="button"
                onClick={() => setDays(windowDays)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  days === windowDays
                    ? 'bg-amber-500 border-amber-500 text-slate-950'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                Last {windowDays} Days
              </button>
            ))}

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold ${
              systemHealth.dbConnected && systemHealth.unresolvedErrorsCount === 0
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>
              {systemHealth.dbConnected ? 'API & DB Healthy' : 'DB Degraded'} ·{' '}
              {systemHealth.unresolvedErrorsCount} Open Errors
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeSection === 'daily_reports' && (
            <button
              type="button"
              onClick={handleGenerateDailyReport}
              disabled={busyKey === 'generate-daily'}
              className="rh-press inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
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
              className="rh-press inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-slate-900"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              loadReports({
                force: true,
                includeFeedback: activeSection === 'feedback' || feedbackLoaded,
              })
            }
            aria-label="Reload analytics reports"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-slate-900 hover:text-slate-900"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* SECTION: GOOGLE ANALYTICS 4 */}
      {activeSection === 'ga4' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                GA4 Measurement ID
              </p>
              <p className="font-heading text-xl font-semibold text-slate-900 mt-2">
                {GA_MEASUREMENT_ID || 'No-Op (Unset)'}
              </p>
              <span
                className={`mt-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                  GA_MEASUREMENT_ID
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {GA_MEASUREMENT_ID ? 'Active Telemetry' : 'Set NEXT_PUBLIC_GA_MEASUREMENT_ID'}
              </span>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Privacy &amp; CSP Guardrails
              </p>
              <p className="font-heading text-xl font-semibold text-slate-900 mt-2">
                Nonced + Query-Stripped
              </p>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Configured with <code className="font-mono text-slate-900">send_page_view: false</code>{' '}
                and <code className="font-mono text-slate-900">anonymize_ip: true</code>; CSP permits{' '}
                <code className="font-mono text-slate-900">*.googletagmanager.com</code> &amp;{' '}
                <code className="font-mono text-slate-900">*.google-analytics.com</code> with per-request
                nonces.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                First-Party Mirror ({days}d)
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2 tabular-nums">
                {traffic.periodPageViews.toLocaleString()} Views
              </p>
              <p className="text-xs font-semibold text-emerald-700 mt-2 tabular-nums">
                {funnel.totalNdaCount} NDAs · {funnel.totalOffersCount} LOIs · {funnel.inquiriesCount}{' '}
                Inquiries
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-heading text-base font-semibold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-600" />
                <span>Sensitive Routes Excluded from Third-Party gtag</span>
              </h3>
              <span className="font-mono text-[11px] uppercase text-slate-500">
                Token Leak Prevention
              </span>
            </div>
            <p className="text-xs text-slate-600">
              To guarantee tokenized emails, password reset parameters, and internal dealrooms never
              leak to external scripts, Google Analytics does not initialize on these routes:
            </p>
            <div className="flex flex-wrap gap-2">
              {EXCLUDED_GA_ROUTES.map((route) => (
                <span
                  key={route}
                  className="rounded-full border border-slate-200 bg-stone-50 px-3 py-1 font-mono text-xs text-slate-800"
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
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                GSC Verification Token
              </p>
              <p className="font-heading text-xl font-semibold text-slate-900 mt-2 truncate">
                {gscVerification ? 'Meta Verification Set' : 'Awaiting Verification'}
              </p>
              <span
                className={`mt-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                  gscVerification
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {gscVerification
                  ? 'NEXT_PUBLIC_GSC_VERIFICATION Active'
                  : 'Set NEXT_PUBLIC_GSC_VERIFICATION'}
              </span>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Canonical Site Origin
              </p>
              <p className="font-heading text-base font-semibold text-slate-900 mt-2 truncate font-mono">
                {configuredSiteUrl || 'http://localhost:3000 (fallback)'}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                Set <code className="font-mono text-slate-800">NEXT_PUBLIC_SITE_URL</code> in
                production to lock sitemap &amp; canonical metadata.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                  Live Crawler Endpoints
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Inspect live Next.js MetadataRoute outputs:
                </p>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-stone-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-800 hover:border-slate-900"
                >
                  <span>/sitemap.xml</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-stone-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-800 hover:border-slate-900"
                >
                  <span>/robots.txt</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
              <h3 className="font-heading text-base font-semibold text-slate-900 flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-700" />
                <span>Indexed Public Sitemap Routes ({SITEMAP_PUBLIC_ROUTES.length})</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {SITEMAP_PUBLIC_ROUTES.map((path) => (
                  <span
                    key={path}
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-medium text-emerald-800"
                  >
                    Allow: {path}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
              <h3 className="font-heading text-base font-semibold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Robots Disallow Directives ({ROBOTS_DISALLOWED_ROUTES.length})</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {ROBOTS_DISALLOWED_ROUTES.map((path) => (
                  <span
                    key={path}
                    className="rounded-full border border-slate-200 bg-stone-50 px-3 py-1 font-mono text-xs text-slate-700"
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
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Period Views ({days}d)
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {traffic.periodPageViews.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 mt-1">Deduplicated &amp; bot-filtered</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Lifetime Views
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {traffic.totalPageViews.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 mt-1">90–180d TTL analytics store</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Top Destination
              </p>
              <p className="font-heading text-xl font-semibold text-slate-900 mt-2 truncate">
                {traffic.topPaths[0]?.path || '/'}
              </p>
              <p className="text-xs font-semibold text-emerald-700 mt-1">
                {traffic.topPaths[0]?.count || 0} tracked hits
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Primary Referrer
              </p>
              <p className="font-heading text-xl font-semibold text-slate-900 mt-2 truncate">
                {traffic.topReferrers[0]?.domain || 'direct'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {traffic.topReferrers[0]?.count || 0} referral sessions
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="font-heading text-base font-semibold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-600" />
              <span>Daily Website Traffic Trend (Last 14 UTC Days)</span>
            </h3>
            <div className="flex items-end gap-1.5 h-40 pt-3 border-b border-slate-100 pb-2 overflow-x-auto">
              {traffic.dailySeries.slice(-14).map((pt) => {
                const pctHeight = Math.max(8, Math.round((pt.pageViews / maxViews) * 100));
                return (
                  <div
                    key={pt.date}
                    title={`${pt.date}: ${pt.pageViews} pageviews`}
                    className="flex-1 min-w-[20px] flex flex-col items-center justify-end gap-1.5 h-full"
                  >
                    <span className="font-mono text-[10px] text-slate-500">{pt.pageViews}</span>
                    <div
                      className="w-full rounded-t-md bg-amber-500/85 hover:bg-amber-500 transition-colors"
                      style={{ height: `${pctHeight}%` }}
                    />
                    <span className="font-mono text-[10px] text-slate-400">{pt.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="font-heading text-base font-semibold text-slate-900">
                  Top Visited Routes ({filteredTopPaths.length})
                </h3>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {filteredTopPaths.map((item) => (
                  <div key={item.path} className="flex items-center justify-between px-6 py-3">
                    <span className="font-mono text-slate-800 truncate">{item.path}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {item.count.toLocaleString()}
                    </span>
                  </div>
                ))}
                {filteredTopPaths.length === 0 && (
                  <p className="px-6 py-8 text-center text-slate-500">No route traffic matching filter.</p>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="font-heading text-base font-semibold text-slate-900">
                  Top Traffic Referrers ({filteredTopReferrers.length})
                </h3>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {filteredTopReferrers.map((item) => (
                  <div key={item.domain} className="flex items-center justify-between px-6 py-3">
                    <span className="font-medium text-slate-800 truncate">{item.domain}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {item.count.toLocaleString()}
                    </span>
                  </div>
                ))}
                {filteredTopReferrers.length === 0 && (
                  <p className="px-6 py-8 text-center text-slate-500">
                    No traffic referrer domains matching filter.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION: USER REGISTRATIONS */}
      {activeSection === 'registrations' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Registered Users
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {funnel.totalUsers} Total
              </p>
              <p className="text-xs text-slate-600 mt-1">
                {funnel.buyersCount} buyers · {funnel.sellersCount} sellers
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Signups in Window ({days}d)
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {periodRegistrations} New
              </p>
              <p className="text-xs text-slate-500 mt-1">Across last {days} UTC days</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Email Verification
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {funnel.conversionRates.emailVerificationPct}%
              </p>
              <p className="text-xs font-semibold text-emerald-700 mt-1">
                {funnel.emailVerifiedCount} verified accounts
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Admin Accreditation
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {funnel.conversionRates.adminApprovalPct}%
              </p>
              <p className="text-xs text-slate-600 mt-1">
                {funnel.adminVerifiedCount} accredited profiles
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="font-heading text-base font-semibold text-slate-900 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-amber-600" />
              <span>Daily User Signups (Last 14 UTC Days)</span>
            </h3>
            <div className="flex items-end gap-1.5 h-36 pt-3 border-b border-slate-100 pb-2 overflow-x-auto">
              {traffic.dailySeries.slice(-14).map((pt) => {
                const pctHeight = Math.max(8, Math.round((pt.registrations / maxRegistrations) * 100));
                return (
                  <div
                    key={pt.date}
                    title={`${pt.date}: ${pt.registrations} signups`}
                    className="flex-1 min-w-[20px] flex flex-col items-center justify-end gap-1.5 h-full"
                  >
                    <span className="font-mono text-[10px] text-slate-500">{pt.registrations}</span>
                    <div
                      className="w-full rounded-t-md bg-slate-900/85 hover:bg-amber-500 transition-colors"
                      style={{ height: `${pctHeight}%` }}
                    />
                    <span className="font-mono text-[10px] text-slate-400">{pt.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="font-heading text-base font-semibold text-slate-900">
                  First-Touch UTM Sources ({filteredUtmSources.length})
                </h3>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {filteredUtmSources.map((u) => (
                  <div key={u.source} className="flex items-center justify-between px-6 py-3">
                    <span className="font-medium text-slate-800">{u.source}</span>
                    <span className="font-mono font-semibold text-slate-900">{u.count}</span>
                  </div>
                ))}
                {filteredUtmSources.length === 0 && (
                  <p className="px-6 py-8 text-center text-slate-500">No UTM attribution captured yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="font-heading text-base font-semibold text-slate-900">
                  Signup Referrer Domains ({filteredUserReferrers.length})
                </h3>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {filteredUserReferrers.map((r) => (
                  <div key={r.domain} className="flex items-center justify-between px-6 py-3">
                    <span className="font-medium text-slate-800">{r.domain}</span>
                    <span className="font-mono font-semibold text-slate-900">{r.count}</span>
                  </div>
                ))}
                {filteredUserReferrers.length === 0 && (
                  <p className="px-6 py-8 text-center text-slate-500">No referrer domains matched.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION: CUSTOMER CONVERSIONS */}
      {activeSection === 'conversions' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                NDAs Executed
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {funnel.totalNdaCount}
              </p>
              <p className="text-xs font-semibold text-emerald-700 mt-1">
                {funnel.conversionRates.buyerToNdaPct}% buyer-to-NDA · {periodNdas} in {days}d
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                VDR Documents Unlocked
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {funnel.periodVdrDownloads}
              </p>
              <p className="text-xs text-slate-500 mt-1">P&amp;Ls, leases &amp; FDDs ({days}d)</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                LOIs &amp; Offers Submitted
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {funnel.totalOffersCount}
              </p>
              <p className="text-xs font-semibold text-emerald-700 mt-1">
                {funnel.conversionRates.ndaToOfferPct}% NDA-to-LOI · {funnel.acceptedOffersCount}{' '}
                accepted ({periodLois} in {days}d)
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Completed Resales &amp; Leads
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {funnel.soldListingsCount} Sold / {funnel.inquiriesCount} Leads
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {funnel.activeListingsCount} active listings on market
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="font-heading text-base font-semibold text-slate-900 flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-600" />
              <span>Daily M&amp;A Funnel Activity (NDAs + LOIs + Inquiries)</span>
            </h3>
            <div className="flex items-end gap-1.5 h-36 pt-3 border-b border-slate-100 pb-2 overflow-x-auto">
              {traffic.dailySeries.slice(-14).map((pt) => {
                const convTotal = pt.ndas + pt.lois + pt.inquiries;
                const pctHeight = Math.max(8, Math.round((convTotal / maxConversions) * 100));
                return (
                  <div
                    key={pt.date}
                    title={`${pt.date}: ${pt.ndas} NDAs, ${pt.lois} LOIs, ${pt.inquiries} leads`}
                    className="flex-1 min-w-[20px] flex flex-col items-center justify-end gap-1.5 h-full"
                  >
                    <span className="font-mono text-[10px] text-slate-500">{convTotal}</span>
                    <div
                      className="w-full rounded-t-md bg-emerald-600/85 hover:bg-emerald-600 transition-colors"
                      style={{ height: `${pctHeight}%` }}
                    />
                    <span className="font-mono text-[10px] text-slate-400">{pt.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION: ERROR & UPTIME MONITORING */}
      {activeSection === 'monitoring' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Database &amp; API Uptime
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {systemHealth.dbConnected ? 'Healthy (Connected)' : 'Degraded'}
              </p>
              <a
                href="/api/health"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-700 hover:underline mt-2"
              >
                <span>Inspect /api/health probe</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Open System Errors
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {systemHealth.unresolvedErrorsCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">Deduplicated API &amp; client exceptions</p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Events in Last 24h
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {systemHealth.errors24hCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">Redacted headers · console fallback</p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Error &amp; Uptime Triage Queue ({filteredErrors.length})</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 text-white font-mono uppercase tracking-wider">
                    <th className="py-3 px-5">Source &amp; Route</th>
                    <th className="py-3 px-5">Message</th>
                    <th className="py-3 px-5">Count</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredErrors.map((errItem) => (
                    <tr key={errItem._id} className="hover:bg-stone-50">
                      <td className="py-3.5 px-5">
                        <span className="font-mono font-semibold text-slate-900 uppercase">
                          {errItem.source}
                        </span>{' '}
                        <span className="font-mono text-slate-500">
                          {errItem.method} {errItem.route} ({errItem.statusCode})
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-slate-700 max-w-md truncate">
                        {errItem.message}
                      </td>
                      <td className="py-3.5 px-5 font-mono text-slate-900">{errItem.count}x</td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            errItem.resolved
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {errItem.resolved ? 'Resolved' : 'Open'}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          disabled={busyKey === `err-${errItem._id}`}
                          onClick={() => handleToggleErrorResolved(errItem)}
                          className="rounded-full border border-slate-200 px-3 py-1 font-semibold text-slate-700 hover:border-slate-900 disabled:opacity-40"
                        >
                          {errItem.resolved ? 'Reopen' : 'Mark Resolved'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredErrors.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No unhandled backend or client errors recorded.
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
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Cron Scheduler Secret
              </p>
              <p className="font-heading text-xl font-semibold text-slate-900 mt-2">
                {integrations?.cronConfigured ? 'CRON_SECRET Configured' : 'Manual Trigger Only'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Endpoint: <code className="font-mono text-slate-700">/api/cron/daily-report</code>
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Digest Webhook Delivery
              </p>
              <p className="font-heading text-xl font-semibold text-slate-900 mt-2">
                {integrations?.webhookConfigured ? 'Webhook Active' : 'MongoDB Archive Only'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Optional <code className="font-mono text-slate-700">ALERT_WEBHOOK_URL</code>
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Archived Snapshots
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2 tabular-nums">
                {dailyReports.length} UTC Days
              </p>
              <p className="text-xs text-slate-500 mt-1">Idempotent daily acquisition ledger</p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Daily User Acquisition Reports ({dailyReports.length})
              </h3>
              <span className="font-mono text-[11px] text-slate-500 uppercase">
                Automated UTC Snapshots
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="bg-slate-950 text-white font-mono uppercase tracking-wider">
                    <th className="py-3 px-5">Date (UTC)</th>
                    <th className="py-3 px-5">Traffic</th>
                    <th className="py-3 px-5">Registrations</th>
                    <th className="py-3 px-5">Verified</th>
                    <th className="py-3 px-5">Conversions</th>
                    <th className="py-3 px-5">Errors / Feedback</th>
                    <th className="py-3 px-5">Webhook</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {dailyReports.map((dr) => (
                    <tr key={dr._id} className="hover:bg-stone-50">
                      <td className="py-3.5 px-5 font-mono font-semibold text-slate-900">
                        {dr.reportDate}
                      </td>
                      <td className="py-3.5 px-5 text-slate-700">{dr.metrics.pageViews} views</td>
                      <td className="py-3.5 px-5 text-slate-900 font-semibold">
                        {dr.metrics.newUsersTotal} ({dr.metrics.newBuyers}B / {dr.metrics.newSellers}S)
                      </td>
                      <td className="py-3.5 px-5 text-emerald-700">
                        {dr.metrics.emailVerificationsCompleted} email ·{' '}
                        {dr.metrics.adminVerificationsApproved} admin
                      </td>
                      <td className="py-3.5 px-5 text-slate-700">
                        {dr.metrics.ndasExecuted} NDAs · {dr.metrics.loisSubmitted} LOIs ·{' '}
                        {dr.metrics.inquiriesReceived} leads
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">
                        {dr.metrics.systemErrorsCount} err · {dr.metrics.feedbackCount} fb (
                        {dr.metrics.avgFeedbackRating || '—'})
                      </td>
                      <td className="py-3.5 px-5 font-mono text-[11px] text-slate-500">
                        {dr.webhookStatus}
                      </td>
                    </tr>
                  ))}
                  {dailyReports.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        No daily snapshots saved yet. Click &ldquo;Generate Today&apos;s Snapshot&rdquo;
                        above or configure the daily cron job.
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
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Satisfaction Rating
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2 flex items-center gap-2">
                <span>{feedbackSummary.avgRating || '—'} / 5.0</span>
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {feedbackSummary.totalCount} total submissions
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Awaiting Triage
              </p>
              <p className="font-heading text-2xl font-semibold text-slate-900 mt-2">
                {feedbackSummary.newCount}
              </p>
              <p className="text-xs font-semibold text-amber-700 mt-1">New feedback items</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-700">
                Category Breakdown
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {feedbackSummary.byCategory.map((cat) => (
                  <span
                    key={cat.category}
                    className="rounded-full border border-slate-200 bg-stone-50 px-2.5 py-0.5 font-mono text-[11px] text-slate-700"
                  >
                    {cat.category.replace('_', ' ')}: {cat.count} ({cat.avgRating}★)
                  </span>
                ))}
                {feedbackSummary.byCategory.length === 0 && (
                  <span className="text-xs text-slate-500">No categories rated yet</span>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-200">
              <h3 className="font-heading text-base font-semibold text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-600" />
                <span>Customer Feedback Collection ({filteredFeedback.length})</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 text-white font-mono uppercase tracking-wider">
                    <th className="py-3 px-5">Rating &amp; Area</th>
                    <th className="py-3 px-5">User / Context</th>
                    <th className="py-3 px-5">Comment</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Triage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredFeedback.map((fb) => (
                    <tr key={fb._id} className="hover:bg-stone-50">
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <p className="font-mono font-bold text-amber-600">{fb.rating} / 5 ★</p>
                        <p className="font-mono text-[11px] uppercase text-slate-500">
                          {fb.category.replace('_', ' ')} · {fb.client}
                        </p>
                      </td>
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-slate-900">
                          {fb.userId?.name || 'Guest Visitor'} ({fb.userRole})
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">{fb.pagePath}</p>
                      </td>
                      <td className="py-3.5 px-5 text-slate-700 max-w-md">{fb.comment}</td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            fb.status === 'resolved'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : fb.status === 'reviewed'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-stone-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {fb.status === 'resolved' && <CheckCircle2 className="w-3 h-3" />}
                          <span>{fb.status}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={busyKey === `fb-${fb._id}` || fb.status === 'reviewed'}
                          onClick={() => handleUpdateFeedbackStatus(fb._id, 'reviewed')}
                          className="rounded-full border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:border-slate-900 disabled:opacity-40"
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `fb-${fb._id}` || fb.status === 'resolved'}
                          onClick={() => handleUpdateFeedbackStatus(fb._id, 'resolved')}
                          className="rounded-full bg-slate-950 px-3 py-1 font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                        >
                          Resolve
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredFeedback.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No customer feedback recorded matching this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
