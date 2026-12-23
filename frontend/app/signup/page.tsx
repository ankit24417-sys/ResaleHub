'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { User, Mail, Lock, Briefcase, Building2, DollarSign, TrendingUp, ArrowRight } from 'lucide-react';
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
import { trackGaEvent } from '@/lib/analytics';

function SignUpFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const sanitized = sanitizeInternalRedirect(rawRedirect, '');
  const explicitRedirect = sanitized || null;

  const { user, isAuthenticated, register, logout } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [company, setCompany] = useState('');
  const [liquidCapital, setLiquidCapital] = useState('250000');
  const [netWorth, setNetWorth] = useState('1000000');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await register({
      name,
      email,
      password,
      role,
      company,
      liquidCapital: Number(liquidCapital),
      netWorth: Number(netWorth),
    });
    setLoading(false);

    if (res.success) {
      trackGaEvent('sign_up', { method: 'email', role: res.user?.role || role });
      router.push(explicitRedirect || getWorkspaceHomeForRole(res.user?.role || role));
    } else {
      setError(res.message || 'Registration failed.');
    }
  };

  return (
    <AuthCardShell
      title="Get started"
      subtitle="Set up your profile to start exploring."
      error={error}
      maxWidthClass="max-w-[490px]"
    >
      {isAuthenticated && user && (
        <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-800">
              Already Signed In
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="signup-name" className={AUTH_LABEL_CLASS}>
            Full Name / Principal
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="signup-name"
              type="text"
              required
              autoComplete="name"
              placeholder="Type your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={AUTH_INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="signup-email" className={AUTH_LABEL_CLASS}>
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              suppressHydrationWarning
              placeholder="Type your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={AUTH_INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="signup-password" className={AUTH_LABEL_CLASS}>
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="signup-password"
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
              suppressHydrationWarning
              placeholder="Min 12 chars (upper, lower, number, symbol)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={AUTH_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="signup-role" className={AUTH_LABEL_CLASS}>
              Primary Role
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="signup-role"
                value={role}
                onChange={(e) => setRole(e.target.value as 'buyer' | 'seller')}
                className={`${AUTH_INPUT_CLASS} cursor-pointer`}
              >
                <option value="buyer">Prospective Buyer</option>
                <option value="seller">Franchise Seller</option>
              </select>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              Franchisor or advisor?{' '}
              <Link href="/franchisors" className="font-semibold text-amber-700 hover:underline">
                Brand inquiry
              </Link>{' '}
              or{' '}
              <Link href="/consultants" className="font-semibold text-amber-700 hover:underline">
                advisor application
              </Link>
              .
            </p>
          </div>

          <div>
            <label htmlFor="signup-company" className={AUTH_LABEL_CLASS}>
              Company / Entity
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-company"
                type="text"
                autoComplete="organization"
                placeholder="HoldCo LLC"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={AUTH_INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="signup-liquid" className={AUTH_LABEL_CLASS}>
              Liquid Capital (USD)
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-liquid"
                type="number"
                min="0"
                placeholder="250000"
                value={liquidCapital}
                onChange={(e) => setLiquidCapital(e.target.value)}
                className={AUTH_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-networth" className={AUTH_LABEL_CLASS}>
              Net Worth (USD)
            </label>
            <div className="relative">
              <TrendingUp className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-networth"
                type="number"
                min="0"
                placeholder="1000000"
                value={netWorth}
                onChange={(e) => setNetWorth(e.target.value)}
                className={AUTH_INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className={AUTH_SUBMIT_BTN_CLASS}
          >
            {loading ? 'CREATING ACCOUNT...' : 'SIGN UP'}
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">Already have an account?</span>
          <Link
            href={
              explicitRedirect
                ? `/login?redirect=${encodeURIComponent(explicitRedirect)}`
                : '/login'
            }
            className="rh-press inline-flex items-center min-h-[38px] px-5 py-2 rounded-full border border-slate-300 bg-white hover:border-slate-900 text-slate-900 font-semibold text-xs transition-colors"
          >
            Login
          </Link>
        </div>
      </form>
    </AuthCardShell>
  );
}

export default function SignUpPage() {
  return (
    <AuthPageSuspense>
      <SignUpFormContent />
    </AuthPageSuspense>
  );
}
