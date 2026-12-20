'use client';

import React, { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  FileSignature,
  GitBranch,
  Globe,
  Menu,
  MessageSquare,
  Target,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

export type AdminGrowthSection =
  | 'ga4'
  | 'gsc'
  | 'traffic'
  | 'registrations'
  | 'conversions'
  | 'monitoring'
  | 'daily_reports'
  | 'feedback';

export type AdminSectionId =
  | 'listings'
  | 'offers'
  | 'ndas'
  | 'transfers'
  | 'users'
  | AdminGrowthSection;

export interface AdminSidebarItem {
  id: AdminSectionId;
  label: string;
  description: string;
  group: 'operations' | 'analytics' | 'reliability';
  icon: LucideIcon;
}

export const ADMIN_SIDEBAR_ITEMS: AdminSidebarItem[] = [
  {
    id: 'listings',
    label: 'Listings & Sold',
    description: 'Review active franchise units, approvals, and closed sales',
    group: 'operations',
    icon: Building2,
  },
  {
    id: 'offers',
    label: 'LOIs & Offers',
    description: 'Audit buyer letters of intent, escrow bids, and deal terms',
    group: 'operations',
    icon: Briefcase,
  },
  {
    id: 'ndas',
    label: 'NDA Audit',
    description: 'Inspect signed confidentiality agreements and verified buyers',
    group: 'operations',
    icon: FileSignature,
  },
  {
    id: 'transfers',
    label: 'Transfers',
    description: 'Track 5-stage corporate franchisor approval pipelines',
    group: 'operations',
    icon: GitBranch,
  },
  {
    id: 'users',
    label: 'Users & Leads',
    description: 'Manage registered accounts, accreditations, and inquiries',
    group: 'operations',
    icon: Users,
  },
  {
    id: 'ga4',
    label: 'Google Analytics 4',
    description: 'GA4 measurement telemetry, CSP posture, and gated route exclusions',
    group: 'analytics',
    icon: BarChart3,
  },
  {
    id: 'gsc',
    label: 'Google Search Console',
    description: 'Search Console verification, sitemap coverage, and robots directives',
    group: 'analytics',
    icon: Globe,
  },
  {
    id: 'traffic',
    label: 'Website Traffic',
    description: 'Daily pageviews, top marketplace routes, and traffic referrers',
    group: 'analytics',
    icon: TrendingUp,
  },
  {
    id: 'registrations',
    label: 'User Registrations',
    description: 'Account signups, verification rates, UTM tags, and referrers',
    group: 'analytics',
    icon: UserPlus,
  },
  {
    id: 'conversions',
    label: 'Conversions',
    description: 'End-to-end M&A conversion funnel from visitor to LOI and close',
    group: 'analytics',
    icon: Target,
  },
  {
    id: 'monitoring',
    label: 'Errors & Uptime',
    description: 'Database health checks and API/client SystemError triage queue',
    group: 'reliability',
    icon: Activity,
  },
  {
    id: 'daily_reports',
    label: 'Daily Acquisition',
    description: 'UTC snapshot ledger, cron/webhook status, and CSV exports',
    group: 'reliability',
    icon: Calendar,
  },
  {
    id: 'feedback',
    label: 'Customer Feedback',
    description: 'Buyer and seller ratings, category sentiment, and resolution queue',
    group: 'reliability',
    icon: MessageSquare,
  },
];

const GROUP_LABELS: Array<{ id: AdminSidebarItem['group']; label: string }> = [
  { id: 'operations', label: 'Brokerage Ops' },
  { id: 'analytics', label: 'Analytics & SEO' },
  { id: 'reliability', label: 'Reliability & Feedback' },
];

export interface AdminSidebarCounts {
  listings?: number;
  offers?: number;
  ndas?: number;
  transfers?: number;
  users?: number;
  unresolvedErrors?: number;
  newFeedback?: number;
  dailyReports?: number;
}

interface AdminSidebarProps {
  activeSection: AdminSectionId;
  onSelect: (id: AdminSectionId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  counts: AdminSidebarCounts;
}

/**
 * Collapsible vertical admin navigation sidebar grouping core brokerage
 * workflows alongside analytics, SEO, monitoring, reporting, and feedback views.
 */
export const AdminSidebar = React.memo(function AdminSidebar({
  activeSection,
  onSelect,
  collapsed,
  onToggleCollapse,
  counts,
}: AdminSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const getBadgeCount = (id: AdminSectionId): number | undefined => {
    switch (id) {
      case 'listings':
        return counts.listings;
      case 'offers':
        return counts.offers;
      case 'ndas':
        return counts.ndas;
      case 'transfers':
        return counts.transfers;
      case 'users':
        return counts.users;
      case 'monitoring':
        return counts.unresolvedErrors;
      case 'feedback':
        return counts.newFeedback;
      case 'daily_reports':
        return counts.dailyReports;
      default:
        return undefined;
    }
  };

  const activeItem =
    ADMIN_SIDEBAR_ITEMS.find((item) => item.id === activeSection) || ADMIN_SIDEBAR_ITEMS[0];

  const renderNavList = (isCollapsed: boolean, closeMobileOnClick: boolean) => (
    <div className="space-y-4 py-2">
      {GROUP_LABELS.map((group, groupIdx) => {
        const items = ADMIN_SIDEBAR_ITEMS.filter((item) => item.group === group.id);
        return (
          <div key={group.id} className="space-y-1">
            {!isCollapsed ? (
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                {group.label}
              </p>
            ) : (
              groupIdx > 0 && <div className="mx-3 my-2 h-px bg-slate-200/80" aria-hidden="true" />
            )}

            <ul className="space-y-1" role="list">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                const count = getBadgeCount(item.id);
                const isAlertBadge =
                  (item.id === 'monitoring' || item.id === 'feedback') &&
                  typeof count === 'number' &&
                  count > 0;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(item.id);
                        if (closeMobileOnClick) {
                          setMobileOpen(false);
                        }
                      }}
                      title={isCollapsed ? item.label : undefined}
                      aria-label={item.label}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group flex w-full items-center ${
                        isCollapsed ? 'justify-center px-2.5' : 'justify-between px-3.5'
                      } py-2.5 rounded-2xl text-[13px] font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                          : 'text-slate-600 hover:bg-stone-100 hover:text-slate-950'
                      }`}
                    >
                      <span
                        className={`flex items-center ${
                          isCollapsed ? 'justify-center' : 'gap-3 min-w-0'
                        }`}
                      >
                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                            isActive
                              ? 'text-slate-950'
                              : 'text-slate-400 group-hover:text-slate-700'
                          }`}
                        />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </span>

                      {!isCollapsed && typeof count === 'number' && (
                        <span
                          className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                            isActive
                              ? 'bg-slate-950/15 text-slate-950'
                              : isAlertBadge
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-stone-100 text-slate-600'
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Mobile / Tablet compact bar + drawer */}
      <div className="lg:hidden w-full">
        <div className="flex items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close admin navigation menu' : 'Open admin navigation menu'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-stone-50 text-slate-700 hover:bg-stone-100 transition-colors"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Admin Navigation
              </p>
              <p className="truncate text-sm font-semibold text-slate-900">{activeItem.label}</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-800 shrink-0">
            <activeItem.icon className="w-3.5 h-3.5 text-amber-700" />
            {ADMIN_SIDEBAR_ITEMS.length} Tools
          </span>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile admin sidebar navigation"
            className="mt-3 rounded-3xl border border-slate-200 bg-white p-3.5 shadow-lg"
          >
            {renderNavList(false, true)}
          </nav>
        )}
      </div>

      {/* Desktop vertical collapsible rail */}
      <aside
        aria-label="Admin sidebar"
        className={`hidden lg:flex flex-col shrink-0 rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-200 lg:sticky lg:top-6 ${
          collapsed ? 'w-[76px] p-2.5' : 'w-[272px] p-4'
        }`}
      >
        <div
          className={`flex items-center ${
            collapsed ? 'justify-center' : 'justify-between px-1.5'
          } pb-3 mb-2 border-b border-slate-100`}
        >
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expand admin sidebar' : 'Collapse admin sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:bg-stone-100 hover:text-slate-950 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            {!collapsed && (
              <div className="min-w-0">
                <p className="font-heading text-base font-bold tracking-tight text-slate-950 leading-none">
                  Resale<span className="text-amber-600">Hub</span>
                </p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Admin Suite
                </p>
              </div>
            )}
          </div>
        </div>

        <nav aria-label="Admin sections">{renderNavList(collapsed, false)}</nav>
      </aside>
    </>
  );
});
