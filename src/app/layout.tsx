import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import '@/styles/templates.css';
import styles from './layout.module.css';
import { ToastProvider } from '@/components/Toast';
import { ThemeProviderWrapper } from '@/components/ThemeProviderWrapper';
import ColorModeToggle from '@/components/ColorModeToggle';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Zentix — Smart Campus Event Management',
  description: 'Seamlessly organize, discover, and attend campus events with real-time tracking, smart scheduling, and instant QR check-ins.',
  keywords: ['campus events', 'college fest', 'event management', 'QR check-in', 'symposium', 'tech fest', 'hackathon'],
  authors: [{ name: 'Zentix Team' }],
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Zentix — Smart Campus Event Management',
    description: 'Organize, discover, and attend campus events with real-time QR check-ins and smart scheduling.',
    type: 'website',
    siteName: 'Zentix',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zentix — Smart Campus Event Management',
    description: 'Real-time event tracking, smart scheduling, and instant QR check-ins for campus events.',
  },
  viewport: { width: 'device-width', initialScale: 1 },
  themeColor: '#6c5ce7',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="modern" data-color-mode="dark" suppressHydrationWarning>
      <head>
        {/* Google Fonts for theme headings */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Audiowide&family=Bebas+Neue&family=Cinzel:wght@400;700&family=Cormorant+Garamond:wght@400;600;700&family=Crimson+Text:wght@400;600&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Nunito:wght@400;600;700&family=Nunito+Sans:wght@400;600;700&family=Outfit:wght@400;500;600;700;800&family=Playfair+Display:wght@400;600;700&family=Poppins:wght@400;500;600;700&family=Press+Start+2P&family=Rajdhani:wght@400;500;600;700&family=Sora:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&family=Barlow:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${inter.className} ${styles.body}`}>
        <ThemeProviderWrapper>
          <ToastProvider>
            <main className={styles.main}>{children}</main>
            <ColorModeToggle />
          </ToastProvider>
        </ThemeProviderWrapper>
      </body>
    </html>
  );
}
