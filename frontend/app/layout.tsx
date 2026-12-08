import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'ResaleHub | Institutional Franchise Resale Brokerage Platform',
  description:
    'A high-trust, confidential Franchise Resale Brokerage Platform connecting qualified buyers, sellers, and corporate franchisors through structured Data Rooms and digital NDAs.',
  keywords: [
    'franchise resale',
    'buy a franchise',
    'sell a franchise',
    'franchise business broker',
    'confidential franchise listings',
    'franchise M&A',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-atrium-mist text-folio-ink flex flex-col min-h-screen selection:bg-folio-clearance selection:text-white">
        <AuthProvider>
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
