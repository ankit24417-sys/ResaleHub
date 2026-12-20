'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  AuthCardShell,
  AuthPageSuspense,
  AUTH_LABEL_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_SUBMIT_BTN_CLASS,
} from '@/components/auth/AuthCardShell';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get('token') || '';
  const { user, updateUser } = useAuth();

  const [token, setToken] = useState(initialToken);
  const [resendEmail, setResendEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email && !resendEmail) {
      setResendEmail(user.email);
    }
  }, [user, resendEmail]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Verification failed.');
      }
      if (data.user) {
        updateUser({ emailVerified: Boolean(data.user.emailVerified) });
      }
      setStatusMessage(data.message || 'Email ownership verified.');
    } catch (err: any) {
      setError(err.message || 'Unable to verify token.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resendEmail.trim() ? { email: resendEmail.trim() } : {}),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to request verification token.');
      }
      setStatusMessage(data.message);
    } catch (err: any) {
      setError(err.message || 'Failed to resend verification instructions.');
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthCardShell
      title="Verify Email"
      subtitle="Confirm email ownership before executing NDAs or submitting LOIs."
      error={error}
      maxWidthClass="max-w-[460px]"
    >
      {statusMessage && (
        <div className="mb-4 p-3.5 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {user?.emailVerified ? (
        <div className="p-4 rounded-sm bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-3">
          <div className="flex items-center gap-2 font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Email Already Verified</span>
          </div>
          <p>Your account email ownership is verified ({user.email}).</p>
          <Link
            href="/#listings-grid"
            className="inline-flex items-center px-4 py-2 rounded-full bg-slate-900 text-white font-semibold"
          >
            Browse Active Listings
          </Link>
        </div>
      ) : (
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label htmlFor="verify-token" className={AUTH_LABEL_CLASS}>
              Verification Token
            </label>
            <input
              id="verify-token"
              type="text"
              required
              placeholder="Paste verification token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm font-mono text-folio-ink"
            />
          </div>

          <button type="submit" disabled={loading} className={AUTH_SUBMIT_BTN_CLASS}>
            {loading ? 'VERIFYING...' : 'CONFIRM EMAIL'}
          </button>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <label htmlFor="resend-email" className={AUTH_LABEL_CLASS}>
              Need a new verification link?
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="resend-email"
                  type="email"
                  placeholder="Account email"
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  className={AUTH_INPUT_CLASS}
                />
              </div>
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="px-4 py-2 rounded-full border border-slate-300 bg-white hover:border-slate-900 text-xs font-semibold text-slate-900 shrink-0 disabled:opacity-50"
              >
                {resending ? 'Sending...' : 'Resend'}
              </button>
            </div>
          </div>
        </form>
      )}
    </AuthCardShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthPageSuspense>
      <VerifyEmailContent />
    </AuthPageSuspense>
  );
}
