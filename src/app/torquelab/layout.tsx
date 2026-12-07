import type { Metadata, Viewport } from 'next';
import { Rajdhani } from 'next/font/google';
import { TL_DESCRIPTION, TL_SITE_NAME, TL_TITLE } from '@/torquelab/lib/seo';
import { AppShell } from '@/torquelab/components/shell/AppShell';
import '@/torquelab/styles/torquelab.css';

// Loaded here (not in the root layout) so the personal-site pages don't fetch it.
const rajdhani = Rajdhani({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-rajdhani',
  weight: ['500', '600', '700'],
});

// Each page sets its own canonical URL and share fields (lib/seo); these are the fallbacks.
export const metadata: Metadata = {
  title: {
    absolute: TL_TITLE,
    template: '%s · TorqueLab',
  },
  description: TL_DESCRIPTION,
  applicationName: TL_SITE_NAME,
  openGraph: { type: 'website', siteName: TL_SITE_NAME, title: TL_TITLE, description: TL_DESCRIPTION, locale: 'en_US' },
  twitter: { card: 'summary_large_image', title: TL_TITLE, description: TL_DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: '#0a0c0f',
};

export default function TorqueLabLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={rajdhani.variable}>
      <AppShell>{children}</AppShell>
    </div>
  );
}
