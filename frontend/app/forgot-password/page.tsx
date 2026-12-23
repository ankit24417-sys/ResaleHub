'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail } from 'lucide-react';
import {
  AuthCardShell,
  AuthPageSuspense,
  AUTH_LABEL_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_SUBMIT_BTN_CLASS,
} from '@/components/auth/AuthCardShell';

function ForgotPasswordContent() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to request password reset.');
      }
      router.push(`/reset-password?email=${encodeURIComponent(trimmedEmail)}&sent=1`);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset instructions.');
      setLoading(false);
    }
  };

  return (
    <AuthCardShell
      title="Reset Password"
      subtitle="Enter your registered email to receive a 6-digit security OTP."
      error={error}
      maxWidthClass="max-w-[440px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="forgot-email" className={AUTH_LABEL_CLASS}>
            Account Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="forgot-email"
              type="email"
              required
              autoComplete="email"
              suppressHydrationWarning
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={AUTH_INPUT_CLASS}
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className={AUTH_SUBMIT_BTN_CLASS}>
          {loading ? 'SENDING OTP CODE...' : 'SEND RESET OTP'}
        </button>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end text-xs">
          <Link href="/login" className="font-medium text-slate-600 hover:text-slate-900">
            Back to login
          </Link>
        </div>
      </form>
    </AuthCardShell>
  );
}

export default function ForgotPasswordPage() {
  return (
    <AuthPageSuspense>
      <ForgotPasswordContent />
    </AuthPageSuspense>
  );
}
