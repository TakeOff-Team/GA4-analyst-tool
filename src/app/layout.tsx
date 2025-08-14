import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import ErrorBoundary from '../components/ErrorBoundary';

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'arial']
});

export const metadata: Metadata = {
  title: 'GA4 Analyst Dashboard',
  description: 'Live Google Analytics 4 dashboard with comprehensive analytics and automated reporting',
  viewport: 'width=device-width, initial-scale=1',
  robots: 'noindex, nofollow',
  openGraph: {
    title: 'GA4 Analyst Dashboard',
    description: 'Live Google Analytics 4 dashboard with comprehensive analytics and automated reporting',
    type: 'website',
  },
  other: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://www.google-analytics.com https://analyticsreporting.googleapis.com; img-src 'self' data: https:;",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        <link rel="dns-prefetch" href="https://googletagmanager.com" />
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <noscript>
          <div style={{ padding: '20px', textAlign: 'center' }}>
            This application requires JavaScript to function properly.
          </div>
        </noscript>
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}