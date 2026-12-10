'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronRight, Lock, ShieldAlert, ArrowRight } from 'lucide-react';
import { getWorkspaceHomeForRole, getWorkspaceLabelForRole, User } from '@/context/AuthContext';

export interface WorkspaceBreadcrumb {
  label: string;
  href?: string;
}

export interface WorkspaceTab {
  label: string;
  href: string;
  active?: boolean;
  badge?: string | number;
}

interface WorkspaceHeaderProps {
  breadcrumbs: WorkspaceBreadcrumb[];
  title: string;
  highlightWord?: string;
  subtitle: string;
  tabs?: WorkspaceTab[];
  actions?: ReactNode;
}

/**
 * Compact dark-navy institutional Operate-mode workspace header.
 * Keeps dashboards and multi-step tools immediately above the fold without tall decorative banners.
 */
export function WorkspaceHeader({
  breadcrumbs,
  title,
  highlightWord,
  subtitle,
  tabs,
  actions,
}: WorkspaceHeaderProps) {
  return (
    <section className="bg-folio-vault text-white border-b border-folio-vaultRule">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6">
          <div className="min-w-0">
            <nav aria-label="Workspace Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-folio-vaultMuted mb-2.5">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-folio-vaultMuted/60 shrink-0" />}
                  {crumb.href ? (
                    <Link href={crumb.href} className="hover:text-folio-clearanceInk transition-colors">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-folio-clearanceInk truncate max-w-[260px]">{crumb.label}</span>
                  )}
                </React.Fragment>
              ))}
            </nav>

            <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[-0.01em] leading-tight text-white">
              {title}{' '}
              {highlightWord && (
                <span className="text-folio-clearanceInk">{highlightWord}</span>
              )}
            </h1>

            <p className="mt-2 text-sm text-folio-vaultMuted max-w-[68ch] leading-relaxed">
              {subtitle}
            </p>
          </div>

          {actions && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>
          )}
        </div>

        {tabs && tabs.length > 0 && (
          <nav
            aria-label="Workspace Views"
            className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-folio-vaultRule/80 -mb-px pt-1"
          >
            {tabs.map((tab) => (
              <Link
                key={tab.href + tab.label}
                href={tab.href}
                className={`inline-flex items-center gap-2 py-3 text-xs font-bold uppercase tracking-wider whitespace-nowrap border-b-2 transition-colors ${
                  tab.active
                    ? 'border-folio-clearanceInk text-folio-clearanceInk'
                    : 'border-transparent text-folio-vaultMuted hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-sm font-mono text-[11px] tabular-nums ${
                      tab.active
                        ? 'bg-folio-clearanceInk/15 text-folio-clearanceInk'
                        : 'bg-folio-vaultSurface text-folio-vaultMuted'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}

interface WorkspaceAuthGuardProps {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: User | null;
  allowedRoles: Array<User['role']>;
  loginRedirect: string;
  portalName: string;
  children: ReactNode;
}

/**
 * Shared authentication and role boundary for Operate workspaces.
 * Prevents raw 403 database errors and offers direct 1-click navigation back to the user's own workspace.
 */
export function WorkspaceAuthGuard({
  isLoading,
  isAuthenticated,
  user,
  allowedRoles,
  loginRedirect,
  portalName,
  children,
}: WorkspaceAuthGuardProps) {
  if (isLoading) {
    return (
      <div className="min-h-[60vh] bg-folio-bone flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-folio-clearance border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-bold uppercase tracking-wider text-folio-inkMuted">
            Verifying Workspace Session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[65vh] bg-folio-bone flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full bg-folio-sheet rounded-md border border-folio-rule shadow-sm p-6 sm:p-8 text-center space-y-4">
          <div className="w-11 h-11 rounded-sm bg-folio-vault text-folio-clearanceInk flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="font-display font-extrabold text-xl text-folio-ink uppercase tracking-tight">
            Sign In Required
          </h2>
          <p className="text-sm text-folio-inkSoft leading-relaxed">
            Access to the <strong className="text-folio-ink">{portalName}</strong> requires an authenticated ResaleHub account.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={`/login?redirect=${encodeURIComponent(loginRedirect)}`}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-colors"
            >
              <span>Login to Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/signup"
              className="min-h-[42px] inline-flex items-center justify-center px-5 py-2.5 rounded-sm border border-folio-rule bg-white hover:bg-folio-stone text-folio-ink font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    const roleHome = getWorkspaceHomeForRole(user.role);
    const roleLabel = getWorkspaceLabelForRole(user.role);
    return (
      <div className="min-h-[65vh] bg-folio-bone flex items-center justify-center px-4 py-14">
        <div className="max-w-lg w-full bg-folio-sheet rounded-md border border-folio-rule shadow-sm p-6 sm:p-8 text-center space-y-4">
          <div className="w-11 h-11 rounded-sm bg-folio-sealSoft text-folio-seal border border-folio-seal/25 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h2 className="font-display font-extrabold text-xl text-folio-ink uppercase tracking-tight">
            Role Permission Notice
          </h2>
          <p className="text-sm text-folio-inkSoft leading-relaxed">
            You are signed in as <strong className="text-folio-ink">{user.name}</strong> (<span className="uppercase font-mono text-xs">{user.role}</span>). The{' '}
            <strong className="text-folio-ink">{portalName}</strong> is scoped to{' '}
            <span className="font-semibold text-folio-ink">{allowedRoles.join(' / ')}</span> accounts.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={roleHome}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider transition-colors"
            >
              <span>Go to {roleLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href={
                roleHome === '/#listings-grid'
                  ? '/buyers#acquisition-calculator'
                  : '/#listings-grid'
              }
              className="min-h-[42px] inline-flex items-center justify-center px-5 py-2.5 rounded-sm border border-folio-rule bg-white hover:bg-folio-stone text-folio-ink font-bold text-xs uppercase tracking-wider transition-colors"
            >
              {roleHome === '/#listings-grid'
                ? 'Acquisition ROI Calculator'
                : 'Browse Blind Resales'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
