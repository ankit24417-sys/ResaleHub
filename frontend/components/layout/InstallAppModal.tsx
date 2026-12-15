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
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto bg-folio-vault/80 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-folio-sheet rounded-md max-w-md w-full my-auto border border-folio-rule shadow-2xl overflow-hidden panel-reveal"
      >
        {/* Header */}
        <div className="bg-folio-vault border-b border-folio-goldBorder/35 px-5 sm:px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/images/logo.png?v=2"
              alt="ResaleHub App Icon"
              width={32}
              height={32}
              className="w-8 h-8 object-contain shrink-0 rounded-md"
            />
            <div className="min-w-0">
              <h3
                id="install-apk-title"
                className="font-display font-extrabold text-base text-white uppercase tracking-tight truncate"
              >
                Install Resale<span className="text-folio-goldInk">Hub</span> App
              </h3>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-folio-vaultMuted">
                Android Direct APK · v1.0.0
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close install app dialog"
            className="p-1.5 rounded-sm text-folio-vaultMuted hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5">
          <p className="text-xs sm:text-sm text-folio-inkSoft leading-relaxed">
            Access confidential franchise listings, execute 1-click NDAs, and manage Virtual Data Rooms directly from your Android phone without waiting for Google Play Store release.
          </p>

          {/* Primary Download Area */}
          {apkStatus === 'checking' && (
            <div className="min-h-[46px] w-full flex items-center justify-center gap-2 rounded-sm border border-folio-rule bg-folio-bone text-folio-inkMuted text-xs font-bold uppercase tracking-wider px-4 py-3">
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
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.09em] shadow-md transition-all hover:opacity-95"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  Download ResaleHub.apk{apkSizeLabel ? ` (${apkSizeLabel})` : ''}
                </span>
              </a>
              <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-folio-clearance">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Ready for direct Android installation (Android 8.0+)</span>
              </p>
            </div>
          )}

          {apkStatus === 'missing' && (
            <div className="p-3.5 rounded-sm bg-amber-50 border border-amber-300/80 space-y-2">
              <div className="flex items-start gap-2 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <p className="font-bold uppercase tracking-wider text-amber-900">
                    APK File Not Attached Yet
                  </p>
                  <p className="mt-1 text-amber-800">
                    Build the signed APK via Expo EAS (<code className="font-mono text-[11px] bg-amber-100 px-1 py-0.5 rounded">cd mobile &amp;&amp; npm run build:apk</code>) and place it at{' '}
                    <code className="font-mono text-[11px] bg-amber-100 px-1 py-0.5 rounded">
                      frontend/public/downloads/ResaleHub.apk
                    </code>{' '}
                    or set <code className="font-mono text-[11px] bg-amber-100 px-1 py-0.5 rounded">NEXT_PUBLIC_APK_DOWNLOAD_URL</code>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Direct APK Install Steps */}
          <div className="rounded-sm border border-folio-rule bg-folio-bone p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-folio-ink">
              <Smartphone className="w-4 h-4 text-folio-clearance shrink-0" />
              <span>How to Install on Android (.apk)</span>
            </div>

            <ol className="space-y-2 text-xs text-folio-inkSoft leading-relaxed list-decimal list-inside">
              <li>
                Tap <strong className="text-folio-ink">Download ResaleHub.apk</strong> above on your Android phone.
              </li>
              <li>
                Open <strong className="text-folio-ink">ResaleHub.apk</strong> from your browser downloads or notification shade.
              </li>
              <li>
                If prompted by Play Protect / Android security, tap{' '}
                <strong className="text-folio-ink">Settings → Allow from this source</strong>, then tap{' '}
                <strong className="text-folio-ink">Install</strong>.
              </li>
            </ol>

            <div className="pt-2 border-t border-folio-ruleMuted flex items-center gap-2 text-[11px] text-folio-inkMuted">
              <ShieldCheck className="w-3.5 h-3.5 text-folio-clearance shrink-0" />
              <span>Same account credentials work seamlessly across web &amp; mobile APK.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
