'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { User, Mail, Lock, Briefcase, Building2, DollarSign, TrendingUp } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  AuthCardShell,
  AuthPageSuspense,
  AUTH_LABEL_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_SUBMIT_BTN_CLASS,
  AUTH_SUBMIT_BTN_STYLE,
} from '@/components/auth/AuthCardShell';

function SignUpFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/';

  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller' | 'franchisor' | 'consultant'>('buyer');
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
      router.push(redirectPath);
    } else {
      setError(res.message || 'Registration failed.');
    }
  };

  return (
    <AuthCardShell
      title="Get started 🚀"
      subtitle="Set up your profile to start exploring."
      error={error}
      maxWidthClass="max-w-[460px]"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="signup-name" className={AUTH_LABEL_CLASS}>
            Full Name / Principal
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
            <Mail className="w-4 h-4 text-slate-400 absolute left-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="signup-email"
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
          <label htmlFor="signup-password" className={AUTH_LABEL_CLASS}>
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="signup-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Create a password (min 6 characters)"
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
              <Briefcase className="w-4 h-4 text-slate-400 absolute left-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="signup-role"
                value={role}
                onChange={(e) => setRole(e.target.value as 'buyer' | 'seller' | 'franchisor' | 'consultant')}
                className={`${AUTH_INPUT_CLASS} cursor-pointer`}
              >
                <option value="buyer">Prospective Buyer</option>
                <option value="seller">Franchise Seller</option>
                <option value="franchisor">Franchisor Brand Admin</option>
                <option value="consultant">M&amp;A Broker / Advisor</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="signup-company" className={AUTH_LABEL_CLASS}>
              Company / Entity
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
              <DollarSign className="w-4 h-4 text-slate-400 absolute left-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
              <TrendingUp className="w-4 h-4 text-slate-400 absolute left-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
            style={AUTH_SUBMIT_BTN_STYLE}
          >
            {loading ? 'CREATING ACCOUNT...' : 'SIGN UP'}
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-2 text-center">
          <span className="text-xs font-medium text-slate-500">Already have an account?</span>
          <Link
            href={
              redirectPath !== '/'
                ? `/login?redirect=${encodeURIComponent(redirectPath)}`
                : '/login'
            }
            className="inline-flex items-center px-3.5 py-1.5 rounded-full border border-[#9e4ff0]/30 bg-[#9e4ff0]/10 hover:bg-[#9e4ff0] text-[#6d28d9] hover:text-white font-bold text-[11px] uppercase tracking-wider transition-all"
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
