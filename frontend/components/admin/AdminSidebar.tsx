'use client';

import React, { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  Database,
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
  | 'feedback'
  | 'backups';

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
    description: 'Track corporate franchisor approval pipelines',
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
    description: 'Measurement configuration, CSP rules, and excluded private routes',
    group: 'analytics',
    icon: BarChart3,
  },
  {
    id: 'gsc',
    label: 'Google Search Console',
    description: 'Site verification, XML sitemap coverage, and robots directives',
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
    description: 'Database health checks and application error triage queue',
    group: 'reliability',
    icon: Activity,
  },
  {
    id: 'daily_reports',
    label: 'Daily Acquisition',
    description: 'Daily snapshot ledger, automation status, and CSV exports',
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
  {
    id: 'backups',
    label: 'Database Backups',
    description: 'Create verified MongoDB snapshots and monitor collection counts',
    group: 'reliability',
    icon: Database,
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
    <div className="space-y-4 py-1.5">
      {GROUP_LABELS.map((group, groupIdx) => {
        const items = ADMIN_SIDEBAR_ITEMS.filter((item) => item.group === group.id);
        return (
          <div key={group.id} className="space-y-1">
            {!isCollapsed ? (
              <p className="px-3 pb-1 text-xs font-medium text-slate-500">{group.label}</p>
            ) : (
              groupIdx > 0 && <div className="mx-3 my-2 h-px bg-slate-200" aria-hidden="true" />
            )}

            <ul className="space-y-0.5" role="list">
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
                        isCollapsed ? 'justify-center px-2.5' : 'justify-between px-3'
                      } py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'text-slate-700 hover:bg-stone-100 hover:text-slate-950'
                      }`}
                    >
                      <span
                        className={`flex items-center ${
                          isCollapsed ? 'justify-center' : 'gap-2.5 min-w-0'
                        }`}
                      >
                        <Icon
                          className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                            isActive
                              ? 'text-slate-950'
                              : 'text-slate-500 group-hover:text-slate-800'
                          }`}
                        />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </span>

                      {!isCollapsed && typeof count === 'number' && (
                        <span
                          className={`ml-2 shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums ${
                            isActive
                              ? 'bg-slate-950/12 text-slate-950'
                              : isAlertBadge
                                ? 'bg-amber-100 text-amber-900'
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
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close admin navigation menu' : 'Open admin navigation menu'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-stone-50 text-slate-700 hover:bg-stone-100 transition-colors"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="min-w-0 flex items-center gap-2">
              <activeItem.icon className="w-4 h-4 text-slate-500 shrink-0" />
              <p className="truncate text-sm font-semibold text-slate-900">{activeItem.label}</p>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile admin sidebar navigation"
            className="mt-2 rounded-xl border border-slate-200 bg-white p-3 shadow-md"
          >
            {renderNavList(false, true)}
          </nav>
        )}
      </div>

      {/* Desktop vertical collapsible rail */}
      <aside
        aria-label="Admin sidebar"
        className={`hidden lg:flex flex-col shrink-0 rounded-xl border border-slate-200 bg-white transition-all duration-200 lg:sticky lg:top-6 ${
          collapsed ? 'w-[72px] p-2.5' : 'w-[264px] p-3.5'
        }`}
      >
        <div
          className={`flex items-center ${
            collapsed ? 'justify-center' : 'justify-between px-1'
          } pb-3 mb-2 border-b border-slate-200`}
        >
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-2.5'}`}>
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expand admin sidebar' : 'Collapse admin sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-stone-100 hover:text-slate-950 transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>

            {!collapsed && (
              <div className="min-w-0">
                <p className="font-heading text-sm font-bold tracking-tight text-slate-950 leading-none">
                  Resale<span className="text-amber-600">Hub</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-500">Admin Console</p>
              </div>
            )}
          </div>
        </div>

        <nav aria-label="Admin sections">{renderNavList(collapsed, false)}</nav>
      </aside>
    </>
  );
});
