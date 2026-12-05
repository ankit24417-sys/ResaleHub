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
  AUTH_SUBMIT_BTN_STYLE,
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

  // Redirect legacy ?tab=register|signup URLs to dedicated /signup page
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
      title="Welcome back 👋"
      subtitle="Continue to your workspace."
      error={error}
      maxWidthClass="max-w-[420px]"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="login-email" className={AUTH_LABEL_CLASS}>
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
            <Lock className="w-4 h-4 text-slate-400 absolute left-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
              className="text-[11px] font-medium text-slate-400 hover:text-[#9e4ff0] transition-colors"
            >
              Forgot password?
            </button>
          </div>
          {showForgotHelp && (
            <p className="mt-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
              Need a password reset? Email{' '}
              <a
                href="mailto:advisory@resalehub.com?subject=Account%20Password%20Reset"
                className="font-semibold text-[#7b43e6] hover:underline"
              >
                advisory@resalehub.com
              </a>{' '}
              or call +1 (800) 840-7372 for verified account recovery.
            </p>
          )}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className={AUTH_SUBMIT_BTN_CLASS}
            style={AUTH_SUBMIT_BTN_STYLE}
          >
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-2 text-center">
          <span className="text-xs font-medium text-slate-500">New to our platform?</span>
          <Link
            href={
              redirectPath !== '/'
                ? `/signup?redirect=${encodeURIComponent(redirectPath)}`
                : '/signup'
            }
            className="inline-flex items-center px-3.5 py-1.5 rounded-full border border-[#9e4ff0]/30 bg-[#9e4ff0]/10 hover:bg-[#9e4ff0] text-[#6d28d9] hover:text-white font-bold text-[11px] uppercase tracking-wider transition-all"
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
