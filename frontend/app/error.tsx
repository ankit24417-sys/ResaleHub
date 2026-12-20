'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { reportClientErrorToServer } from '@/lib/analytics';

export default function RouteErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportClientErrorToServer({
      message: error?.message || 'Route rendering error',
      stack: error?.digest ? `digest:${error.digest}` : error?.stack || '',
    });
  }, [error]);

  return (
    <div className="min-h-[65vh] bg-stone-50 flex items-center justify-center px-5 py-16">
      <div className="max-w-md w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="font-heading text-xl font-semibold text-slate-900">
          Something went wrong
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          An unexpected issue occurred while rendering this view. The incident has been logged for our engineering team.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-slate-300 px-5 py-2.5 text-xs font-semibold text-slate-800 hover:border-slate-900 transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
