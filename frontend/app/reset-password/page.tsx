'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, KeyRound, Lock, Mail } from 'lucide-react';
import {
  AuthCardShell,
  AuthPageSuspense,
  AUTH_LABEL_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_SUBMIT_BTN_CLASS,
} from '@/components/auth/AuthCardShell';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get('token') || '';
  const initialEmail = searchParams.get('email') || '';
  const otpJustSent = searchParams.get('sent') === '1';

  const [mode, setMode] = useState<'otp' | 'token'>(initialToken ? 'token' : 'otp');
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const payload =
        mode === 'token'
          ? { token: token.trim(), password }
          : { email: email.trim(), otp: otp.trim(), password };

      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to reset password.');
      }
      setSuccessMessage(
        data.message || 'Password updated cleanly. Please log in with your new credentials.'
      );
      setPassword('');
      setConfirmPassword('');
      setOtp('');
      setToken('');
    } catch (err: any) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCardShell
      title="Set New Password"
      subtitle="Verify with your 6-digit OTP code or reset token to choose a new password."
      error={error}
      maxWidthClass="max-w-[460px]"
    >
      {otpJustSent && !successMessage && (
        <div className="mb-4 p-3.5 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            If an account matches {initialEmail || 'that email'}, a 6-digit OTP code has been
            issued. Enter it below to reset your password.
          </span>
        </div>
      )}

      {successMessage ? (
        <div className="p-4 rounded-sm bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-3">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center px-4 py-2 rounded-full bg-slate-900 text-white font-semibold"
          >
            Continue to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div
            role="group"
            aria-label="Reset method"
            className="grid grid-cols-2 gap-1 rounded-sm border border-folio-rule bg-stone-50 p-1"
          >
            <button
              type="button"
              onClick={() => setMode('otp')}
              className={`py-1.5 text-xs font-semibold rounded-sm transition-colors ${
                mode === 'otp' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              6-Digit OTP
            </button>
            <button
              type="button"
              onClick={() => setMode('token')}
              className={`py-1.5 text-xs font-semibold rounded-sm transition-colors ${
                mode === 'token' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Reset Link Token
            </button>
          </div>

          {mode === 'otp' ? (
            <>
              <div>
                <label htmlFor="reset-email" className={AUTH_LABEL_CLASS}>
                  Account Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    suppressHydrationWarning
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={AUTH_INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reset-otp" className={AUTH_LABEL_CLASS}>
                  6-Digit OTP Code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-otp"
                    type="text"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    required
                    suppressHydrationWarning
                    placeholder="6-digit code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className={`${AUTH_INPUT_CLASS} font-mono tracking-widest`}
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label htmlFor="reset-token" className={AUTH_LABEL_CLASS}>
                Reset Token
              </label>
              <input
                id="reset-token"
                type="text"
                required
                placeholder="Paste reset token from email link"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full min-h-[42px] px-3.5 py-2.5 rounded-sm border border-folio-rule bg-white text-sm font-mono text-folio-ink"
              />
            </div>
          )}

          <div>
            <label htmlFor="reset-password" className={AUTH_LABEL_CLASS}>
              New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reset-password"
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                suppressHydrationWarning
                placeholder="Min 12 chars, upper/lower/digit/symbol"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={AUTH_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="reset-password-confirm" className={AUTH_LABEL_CLASS}>
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reset-password-confirm"
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                suppressHydrationWarning
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={AUTH_INPUT_CLASS}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className={AUTH_SUBMIT_BTN_CLASS}>
            {loading ? 'UPDATING PASSWORD...' : 'UPDATE PASSWORD'}
          </button>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <Link href="/forgot-password" className="font-medium text-folio-clearance hover:underline">
              Request new code
            </Link>
            <Link href="/login" className="font-medium text-slate-600 hover:text-slate-900">
              Back to login
            </Link>
          </div>
        </form>
      )}
    </AuthCardShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthPageSuspense>
      <ResetPasswordContent />
    </AuthPageSuspense>
  );
}
