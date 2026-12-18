'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import {
  useAuth,
  getWorkspaceHomeForRole,
  getWorkspaceLabelForRole,
} from '@/context/AuthContext';
import {
  AuthCardShell,
  AuthPageSuspense,
  AUTH_LABEL_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_SUBMIT_BTN_CLASS,
} from '@/components/auth/AuthCardShell';
import { sanitizeInternalRedirect } from '@/lib/redirect';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const sanitized = sanitizeInternalRedirect(rawRedirect, '');
  const explicitRedirect = sanitized || null;
  const tabParam = searchParams.get('tab');

  const { user, isAuthenticated, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotHelp, setShowForgotHelp] = useState(false);

  useEffect(() => {
    if (tabParam === 'register' || tabParam === 'signup') {
      const target = explicitRedirect
        ? `/signup?redirect=${encodeURIComponent(explicitRedirect)}`
        : '/signup';
      router.replace(target);
    }
  }, [tabParam, explicitRedirect, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      router.push(explicitRedirect || getWorkspaceHomeForRole(res.user?.role));
    } else {
      setError(res.message || 'Invalid email or password.');
    }
  };

  return (
    <AuthCardShell
      title="Welcome back"
      subtitle="Continue to your workspace."
      error={error}
      maxWidthClass="max-w-[440px]"
    >
          {isAuthenticated && user && (
            <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-800">
                  Active Session Detected
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Signed in as <strong className="text-slate-900">{user.name}</strong> ({user.role}).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={explicitRedirect || getWorkspaceHomeForRole(user.role)}
                  className="rh-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors"
                >
                  <span>Open {getWorkspaceLabelForRole(user.role)}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="px-4 py-2 rounded-full border border-slate-300 bg-white hover:bg-stone-50 text-slate-700 font-semibold text-xs transition-colors"
                >
                  Switch Account
                </button>
              </div>
            </div>
          )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="login-email" className={AUTH_LABEL_CLASS}>
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="Type your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={AUTH_INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="login-password" className={AUTH_LABEL_CLASS}>
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Type your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={AUTH_INPUT_CLASS}
            />
          </div>
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => setShowForgotHelp((prev) => !prev)}
              className="text-xs font-medium text-folio-inkMuted hover:text-folio-clearance transition-colors"
            >
              Forgot password?
            </button>
          </div>
          {showForgotHelp && (
            <p className="mt-2.5 p-3 rounded-sm bg-[#EEF5F8] border border-folio-rule text-xs text-folio-inkSoft leading-relaxed">
              Need a password reset? Email{' '}
              <a
                href="mailto:advisory@resalehub.com?subject=Account%20Password%20Reset"
                className="font-bold text-folio-clearance hover:underline"
              >
                advisory@resalehub.com
              </a>{' '}
              or call +1 (800) 840-7372 for verified account recovery.
            </p>
          )}
        </div>

        <div className="pt-1">
          <button
            type="submit"
            disabled={loading}
            className={AUTH_SUBMIT_BTN_CLASS}
          >
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">New to our platform?</span>
          <Link
            href={
              explicitRedirect
                ? `/signup?redirect=${encodeURIComponent(explicitRedirect)}`
                : '/signup'
            }
            className="rh-press inline-flex items-center min-h-[38px] px-5 py-2 rounded-full border border-slate-300 bg-white hover:border-slate-900 text-slate-900 font-semibold text-xs transition-colors"
          >
            Create Account
          </Link>
        </div>
      </form>
    </AuthCardShell>
  );
}

export default function LoginPage() {
  return (
    <AuthPageSuspense>
      <LoginFormContent />
    </AuthPageSuspense>
  );
}
