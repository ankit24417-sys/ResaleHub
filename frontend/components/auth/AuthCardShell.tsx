'use client';

import React, { Suspense, ReactNode } from 'react';

export const AUTH_LABEL_CLASS =
  'block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5';

export const AUTH_INPUT_CLASS =
  'w-full min-h-[42px] pl-10 pr-3 py-2.5 bg-white border border-folio-rule rounded-sm focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2 text-sm font-medium text-folio-ink placeholder:text-folio-inkMuted transition-colors';

export const AUTH_SUBMIT_BTN_CLASS =
  'w-full min-h-[46px] py-3 px-6 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] shadow-sm transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2';

export const AUTH_SUBMIT_BTN_STYLE: React.CSSProperties = {};

interface AuthCardShellProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  maxWidthClass?: string;
  children: ReactNode;
}

/**
 * Crisp full-bleed photographic background behind a uniform dark scrim framing the centered card cleanly.
 */
export function AuthCardShell({
  title,
  subtitle,
  error,
  maxWidthClass = 'max-w-[440px]',
  children,
}: AuthCardShellProps) {
  return (
    <div className="hero-desktop-viewport relative overflow-hidden md:flex md:items-center md:justify-center py-12 sm:py-16 px-4 sm:px-6 bg-folio-vault">
      <img
        src="/assets/images/hero-corporate-towers.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-atrium-hero-scrim pointer-events-none" />

      <div className={`relative z-10 w-full ${maxWidthClass} mx-auto panel-reveal`}>
        <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-xl overflow-hidden">
          <div className="bg-folio-vault px-7 sm:px-9 py-6 border-b border-folio-goldBorder/40">
            <h1 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm text-folio-vaultMuted">{subtitle}</p>
            )}
          </div>

          <div className="px-7 sm:px-9 py-7 sm:py-8">
            {error && (
              <div className="mb-5 p-3 rounded-sm bg-rose-50 border border-rose-300 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Suspense boundary wrapper for auth pages reading URL search params.
 */
export function AuthPageSuspense({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="hero-viewport-height bg-folio-vault flex items-center justify-center text-white text-xs font-bold uppercase tracking-widest">
          Loading Portal...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
