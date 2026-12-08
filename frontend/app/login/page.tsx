'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  AuthCardShell,
  AuthPageSuspense,
  AUTH_LABEL_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_SUBMIT_BTN_CLASS,
} from '@/components/auth/AuthCardShell';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/';
  const tabParam = searchParams.get('tab');

  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotHelp, setShowForgotHelp] = useState(false);

  useEffect(() => {
    if (tabParam === 'register' || tabParam === 'signup') {
      const target =
        redirectPath !== '/'
          ? `/signup?redirect=${encodeURIComponent(redirectPath)}`
          : '/signup';
      router.replace(target);
    }
  }, [tabParam, redirectPath, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      router.push(redirectPath);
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

        <div className="pt-4 border-t border-folio-ruleMuted flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-folio-inkMuted">New to our platform?</span>
          <Link
            href={
              redirectPath !== '/'
                ? `/signup?redirect=${encodeURIComponent(redirectPath)}`
                : '/signup'
            }
            className="inline-flex items-center min-h-[38px] px-4 py-1.5 rounded-sm border border-folio-ink bg-white hover:bg-folio-stone text-folio-ink font-bold text-xs uppercase tracking-wider transition-colors"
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
