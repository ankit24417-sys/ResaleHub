'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  Download,
  Smartphone,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ApkStatus = 'checking' | 'ready' | 'missing';

const LOCAL_APK_PATH = '/downloads/ResaleHub.apk';

function formatFileSize(bytesHeader: string | null): string | null {
  if (!bytesHeader) return null;
  const bytes = Number(bytesHeader);
  if (!Number.isFinite(bytes) || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

/** Modal presenting direct Android APK download and sideload installation steps. */
export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
}) => {
  const configuredApkUrl = (process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL || '').trim();
  const [apkStatus, setApkStatus] = useState<ApkStatus>(
    configuredApkUrl ? 'ready' : 'checking'
  );
  const [apkHref, setApkHref] = useState<string>(configuredApkUrl || LOCAL_APK_PATH);
  const [apkSizeLabel, setApkSizeLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    if (configuredApkUrl) {
      setApkHref(configuredApkUrl);
      setApkSizeLabel(null);
      setApkStatus('ready');
      return;
    }

    let cancelled = false;
    setApkStatus('checking');
    setApkHref(LOCAL_APK_PATH);
    setApkSizeLabel(null);

    fetch(LOCAL_APK_PATH, { method: 'HEAD', cache: 'no-store' })
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setApkSizeLabel(formatFileSize(res.headers.get('content-length')));
          setApkStatus('ready');
        } else {
          setApkStatus('missing');
        }
      })
      .catch(() => {
        if (!cancelled) setApkStatus('missing');
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, configuredApkUrl]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-apk-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto bg-slate-950/80 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-md w-full my-auto border border-slate-200 shadow-2xl overflow-hidden panel-reveal"
      >
        <div className="bg-slate-950 border-b border-white/10 px-6 py-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/assets/images/logo.png?v=2"
              alt="ResaleHub App Icon"
              width={36}
              height={36}
              className="w-9 h-9 object-contain shrink-0 rounded-lg"
            />
            <div className="min-w-0">
              <h3
                id="install-apk-title"
                className="font-heading font-semibold text-base text-white tracking-tight truncate"
              >
                Install Resale<span className="text-amber-400">Hub</span> App
              </h3>
              <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
                Android Direct APK · v1.0.0
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close install app dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">
            Access confidential franchise listings, execute 1-click NDAs, and manage Virtual Data Rooms directly on Android without waiting for Play Store distribution.
          </p>

          {apkStatus === 'checking' && (
            <div className="min-h-[48px] w-full flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-stone-50 text-slate-500 text-xs font-semibold uppercase tracking-wider px-5 py-3">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Checking APK Package...</span>
            </div>
          )}

          {apkStatus === 'ready' && (
            <div className="space-y-2.5">
              <a
                href={apkHref}
                download="ResaleHub.apk"
                target={apkHref.startsWith('http') ? '_blank' : undefined}
                rel={apkHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="rh-press w-full inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors shadow-sm"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  Download ResaleHub.apk{apkSizeLabel ? ` (${apkSizeLabel})` : ''}
                </span>
              </a>
              <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Ready for direct Android installation (Android 8.0+)</span>
              </p>
            </div>
          )}

          {apkStatus === 'missing' && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-start gap-2.5 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <p className="font-mono uppercase tracking-wider text-amber-900 font-semibold">
                    APK File Not Attached Yet
                  </p>
                  <p className="mt-1 text-slate-700">
                    Place your compiled APK at{' '}
                    <code className="font-mono text-[11px] bg-amber-100 px-1.5 py-0.5 rounded">
                      frontend/public/downloads/ResaleHub.apk
                    </code>{' '}
                    or configure{' '}
                    <code className="font-mono text-[11px] bg-amber-100 px-1.5 py-0.5 rounded">
                      NEXT_PUBLIC_APK_DOWNLOAD_URL
                    </code>
                    .
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-stone-50 p-4 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-amber-700">
              <Smartphone className="w-4 h-4 shrink-0" />
              <span>How to install (.apk)</span>
            </div>

            <ol className="space-y-2 text-xs text-slate-600 leading-relaxed list-decimal list-inside">
              <li>
                Tap <strong className="text-slate-900">Download ResaleHub.apk</strong> above on your Android device.
              </li>
              <li>
                Open <strong className="text-slate-900">ResaleHub.apk</strong> from browser downloads or your notification shade.
              </li>
              <li>
                Tap <strong className="text-slate-900">Settings → Allow from this source</strong> if prompted, then tap{' '}
                <strong className="text-slate-900">Install</strong>.
              </li>
            </ol>

            <div className="pt-2.5 border-t border-slate-200 flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Your account works seamlessly across web and mobile APK.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
