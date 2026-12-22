import type { Metadata } from 'next';
import { Inter, Geologica, Noto_Sans_Sinhala } from 'next/font/google';
import SiteAnalytics from '@/components/SiteAnalytics';
import { ThemeProvider } from '@/components/ui/ThemeProvider';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SiteChrome from '@/components/layout/SiteChrome';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

// Vantage display and body face, with its sharpened-corner axis
const geologica = Geologica({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geologica',
  axes: ['SHRP'],
});

const notoSinhala = Noto_Sans_Sinhala({
  subsets: ['sinhala'],
  display: 'swap',
  variable: '--font-noto-sinhala',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.lahirukumarasinghe.com'),
  alternates: { canonical: '/' },
  title: {
    template: '%s | Lahiru Kumarasinghe',
    default: 'Lahiru Kumarasinghe — Automotive Technician, Designer & Creator',
  },
  description:
    'Personal website of Lahiru Kumarasinghe — automotive technician, UI/UX designer, embedded systems enthusiast, and creator building a multi-service automotive brand.',
  keywords: [
    'Lahiru Kumarasinghe',
    'Automotive Technician',
    'UI/UX Designer',
    'Sri Lanka',
    'ESP32',
    'Figma',
  ],
  authors: [{ name: 'Lahiru Kumarasinghe' }],
  creator: 'Lahiru Kumarasinghe',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.lahirukumarasinghe.com',
    siteName: 'Lahiru Kumarasinghe',
    title: 'Lahiru Kumarasinghe — Automotive Technician, Designer & Creator',
    description:
      'Personal website of Lahiru Kumarasinghe — automotive technician, UI/UX designer, embedded systems enthusiast, and creator.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lahiru Kumarasinghe — Automotive Technician, Designer & Creator',
    description: 'Automotive • Design • Tech • Sri Lanka',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geologica.variable} ${notoSinhala.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
        >
          <SiteChrome header={<Header />} footer={<Footer />}>
            {children}
          </SiteChrome>
        </ThemeProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
