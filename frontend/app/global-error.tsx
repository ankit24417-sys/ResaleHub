'use client';

import React, { useEffect } from 'react';
import { reportClientErrorToServer } from '@/lib/analytics';

export default function GlobalErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportClientErrorToServer({
      route: '/',
      message: error?.message || 'Global layout error',
      stack: error?.digest ? `digest:${error.digest}` : error?.stack || '',
    });
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-stone-50 text-slate-950 font-sans min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
          <h1 className="text-xl font-semibold">Application Error</h1>
          <p className="text-sm text-slate-600">
            ResaleHub encountered a critical rendering failure. Our team has been notified.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Reload Workspace
          </button>
        </div>
      </body>
    </html>
  );
}
