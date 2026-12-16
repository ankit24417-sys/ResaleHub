'use client';

import React, { Suspense, ReactNode } from 'react';

export const AUTH_LABEL_CLASS =
  'block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5';

export const AUTH_INPUT_CLASS =
  'w-full min-h-[44px] pl-10 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-xl focus:border-amber-500 focus-visible:outline-2 focus-visible:outline-amber-500 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-colors';

export const AUTH_SUBMIT_BTN_CLASS =
  'rh-press w-full min-h-[46px] py-3.5 px-6 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm shadow-sm transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2';

export const AUTH_SUBMIT_BTN_STYLE: React.CSSProperties = {};

interface AuthCardShellProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  maxWidthClass?: string;
  children: ReactNode;
}

/** Centered auth card styled consistently with Shuffle's dark slate-950 hero & stone-50 surface. */
export function AuthCardShell({
  title,
  subtitle,
  error,
  maxWidthClass = 'max-w-[440px]',
  children,
}: AuthCardShellProps) {
  return (
    <div className="relative overflow-hidden min-h-[calc(100vh-4.5rem)] flex items-center justify-center py-14 sm:py-20 px-5 bg-slate-950">
      <img
        src="/assets/images/hero-corporate-towers.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-40"
      />
      <div className="rh-hero-veil absolute inset-0" />

      <div className={`relative z-10 w-full ${maxWidthClass} mx-auto panel-reveal`}>
        <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden">
          <div className="bg-slate-950 px-7 sm:px-9 py-6 border-b border-white/10">
            <h1 className="font-heading text-2xl sm:text-[26px] font-semibold tracking-tight text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
            )}
          </div>

          <div className="px-7 sm:px-9 py-7 sm:py-8">
            {error && (
              <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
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

/** Suspense wrapper for auth pages reading URL search params. */
export function AuthPageSuspense({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75vh] bg-slate-950 flex items-center justify-center text-white text-xs font-mono uppercase tracking-widest">
          Loading Portal...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
