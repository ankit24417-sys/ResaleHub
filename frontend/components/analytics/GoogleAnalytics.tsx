'use client';

import React, { useEffect } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import {
  GA_MEASUREMENT_ID,
  captureFirstTouchAttribution,
  isGaAllowedPath,
  sendFirstPartyPageView,
} from '@/lib/analytics';

interface GoogleAnalyticsProps {
  nonce?: string;
}

export function GoogleAnalytics({ nonce }: GoogleAnalyticsProps) {
  const pathname = usePathname() || '/';
  const allowGaOnRoute = Boolean(GA_MEASUREMENT_ID) && isGaAllowedPath(pathname);

  useEffect(() => {
    captureFirstTouchAttribution();
    sendFirstPartyPageView(pathname);

    if (allowGaOnRoute && typeof window !== 'undefined' && typeof window.gtag === 'function') {
      // Send clean pathname only (never query strings with tokens or internal redirect params)
      window.gtag('event', 'page_view', { page_path: pathname });
    }
  }, [pathname, allowGaOnRoute]);

  if (!allowGaOnRoute) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`}
        strategy="afterInteractive"
        nonce={nonce}
      />
      <Script id="resalehub-ga4-init" strategy="afterInteractive" nonce={nonce}>
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}', {
            send_page_view: false,
            anonymize_ip: true
          });
        `}
      </Script>
    </>
  );
}
