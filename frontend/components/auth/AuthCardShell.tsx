'use client';

import React, { Suspense, ReactNode } from 'react';
import { ScrollReveal } from '@/components/common/ScrollReveal';

export const AUTH_LABEL_CLASS = 'block text-[11px] font-semibold text-slate-700 mb-1';

export const AUTH_INPUT_CLASS =
  'w-full pl-7 pr-2 py-2.5 bg-transparent border-0 border-b border-slate-200 focus:border-[#a64bf4] focus:outline-none text-sm font-medium text-slate-800 placeholder:text-slate-400 transition-colors';

export const AUTH_SUBMIT_BTN_CLASS =
  'w-full py-3.5 rounded-full text-white font-bold text-xs uppercase tracking-[0.16em] shadow-lg shadow-[#a64bf4]/30 hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2';

export const AUTH_SUBMIT_BTN_STYLE: React.CSSProperties = {
  backgroundImage: 'linear-gradient(90deg, #57d2df 0%, #8f77ea 50%, #e442f7 100%)',
};

interface AuthCardShellProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  maxWidthClass?: string;
  children: ReactNode;
}

/**
 * Shared full-bleed diagonal cyan-violet-magenta backdrop and centered crisp white card shell
 * matching the clean Login / Sign Up card specification.
 */
export function AuthCardShell({
  title,
  subtitle,
  error,
  maxWidthClass = 'max-w-[420px]',
  children,
}: AuthCardShellProps) {
  return (
    <div
      className="hero-viewport-height relative overflow-hidden flex items-center justify-center py-10 sm:py-14 px-4 sm:px-6"
      style={{
        backgroundImage:
          'linear-gradient(125deg, #4db7e8 0%, #688ae9 34%, #9e4ff0 66%, #e13cf5 100%)',
      }}
    >
      {/* Subtle geometric translucent rotated cards matching reference background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-[2.5rem] bg-white/[0.12] rotate-[35deg]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-[14%] w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-white/[0.06] rotate-[32deg]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -right-24 w-80 h-80 sm:w-[480px] sm:h-[480px] rounded-[3rem] bg-[#5b0d86]/25 rotate-[36deg]"
      />

      <div className={`relative z-10 w-full ${maxWidthClass} mx-auto`}>
        <ScrollReveal direction="up" durationMs={450}>
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-[0_25px_70px_-15px_rgba(35,12,75,0.4)] px-7 sm:px-10 py-9 sm:py-11">
            <div className="text-center mb-7">
              <h1 className="text-[26px] sm:text-[30px] font-extrabold tracking-tight text-[#2b2d38]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-xs sm:text-[13px] font-medium text-slate-500">
                  {subtitle}
                </p>
              )}
            </div>

            {error && (
              <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                {error}
              </div>
            )}

            {children}
          </div>
        </ScrollReveal>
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
        <div
          className="hero-viewport-height flex items-center justify-center text-white text-xs font-black uppercase tracking-widest"
          style={{
            backgroundImage:
              'linear-gradient(125deg, #4db7e8 0%, #688ae9 34%, #9e4ff0 66%, #e13cf5 100%)',
          }}
        >
          Loading Portal...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
