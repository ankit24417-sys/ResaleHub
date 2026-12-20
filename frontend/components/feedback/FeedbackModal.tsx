'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { MessageSquare, Star, X, CheckCircle2 } from 'lucide-react';
import { trackGaEvent } from '@/lib/analytics';

type FeedbackCategory = 'ux' | 'deal_room' | 'verification' | 'bug' | 'feature_request';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCategory?: FeedbackCategory;
  pagePath?: string;
}

export function FeedbackModal({
  isOpen,
  onClose,
  defaultCategory = 'ux',
  pagePath,
}: FeedbackModalProps) {
  const pathname = usePathname() || '/';
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState<FeedbackCategory>(defaultCategory);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCategory(defaultCategory);
  }, [defaultCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 5) {
      setError('Please enter at least 5 characters of feedback.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating,
          category,
          comment: comment.trim(),
          pagePath: pagePath || pathname,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to submit feedback.');
      }

      setSubmitted(true);
      trackGaEvent('feedback_submitted', { category, rating });
      setComment('');
    } catch (err: any) {
      setError(err.message || 'Failed to record feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <h2
              id="feedback-modal-title"
              className="font-heading text-lg font-semibold text-slate-900"
            >
              Share Platform Feedback
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Help us improve confidentiality, diligence workflows, and reporting.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close feedback modal"
            onClick={handleResetAndClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-base font-semibold text-slate-900">
              Feedback Received
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Thank you. Your submission has been queued for our product and operations team.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="rounded-full bg-amber-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
              <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2">
                Overall Experience Rating
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = value <= rating;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-label={`Rate ${value} out of 5 stars`}
                      onClick={() => setRating(value)}
                      className={`p-2 rounded-xl border transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-50 text-amber-500'
                          : 'border-slate-200 bg-stone-50 text-slate-300 hover:text-amber-400'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${active ? 'fill-amber-400' : ''}`} />
                    </button>
                  );
                })}
                <span className="ml-1 font-mono text-xs font-semibold text-slate-700">
                  {rating} / 5
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="feedback-category"
                className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1.5"
              >
                Feedback Area
              </label>
              <select
                id="feedback-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-amber-500 focus:outline-none"
              >
                <option value="ux">General Website &amp; Navigation</option>
                <option value="deal_room">Virtual Data Room &amp; NDA</option>
                <option value="verification">Buyer Verification &amp; Liquidity</option>
                <option value="bug">Bug / Broken Flow</option>
                <option value="feature_request">Feature Suggestion</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="feedback-comment"
                className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1.5"
              >
                Your Comments
              </label>
              <textarea
                id="feedback-comment"
                required
                rows={4}
                minLength={5}
                maxLength={1500}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share what worked smoothly or what we should improve..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:border-slate-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-amber-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function FeedbackFooterButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 transition-colors font-medium"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        <span>Share Feedback</span>
      </button>
      <FeedbackModal isOpen={open} onClose={() => setOpen(false)} />
    </>
  );
}
