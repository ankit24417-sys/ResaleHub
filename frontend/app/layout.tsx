import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Sora, Instrument_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';
import { ShuffleMotionEffect } from '@/components/common/ShuffleMotionEffect';

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ResaleHub | Institutional Franchise Resale Brokerage Platform',
  description:
    'A high-trust, confidential Franchise Resale Brokerage Platform connecting qualified buyers, sellers, and corporate franchisors through structured Data Rooms and digital NDAs.',
  other: {
    'darkreader-lock': 'true',
  },
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } }
    : {}),
  keywords: [
    'franchise resale',
    'buy a franchise',
    'sell a franchise',
    'franchise business broker',
    'confidential franchise listings',
    'franchise M&A',
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Reading request headers binds per-request CSP nonce generation dynamically
  const nonce = (await headers()).get('x-nonce') || undefined;

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${sora.variable} ${instrumentSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="antialiased font-body bg-stone-50 text-slate-900 flex flex-col min-h-screen selection:bg-amber-500 selection:text-slate-950"
      >
        <GoogleAnalytics nonce={nonce} />
        <AuthProvider>
          <ShuffleMotionEffect />
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
