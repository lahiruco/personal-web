import type { Metadata } from 'next';
import { Rajdhani } from 'next/font/google';
import { SinhalaPage } from '@/i18n/client';
import { OG_LOCALE } from '@/i18n/config';
import { SinhalaText } from '@/i18n/server';
import { SI_COMMON } from '@/i18n/si';
import { AppShell } from '@/torquelab/components/shell/AppShell';
import { SHARE_IMAGE, TL_DESCRIPTION, TL_SITE_NAME, TL_TITLE, inLanguage } from '@/torquelab/lib/seo';
import '@/torquelab/styles/torquelab.css';
import '@/i18n/sinhala.css';

export { viewport } from '@/app/torquelab/layout';

/*
 * TorqueLab in Sinhala, at /torquelab/si. These pages sit in their own folder,
 * outside app/torquelab, so that the English layout isn't wrapped around them.
 * A page added there needs its counterpart here (a test checks).
 */

const rajdhani = Rajdhani({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-rajdhani',
  weight: ['500', '600', '700'],
});

const description = inLanguage('si')(TL_DESCRIPTION);

export const metadata: Metadata = {
  title: { absolute: TL_TITLE, template: '%s · TorqueLab' },
  description,
  applicationName: TL_SITE_NAME,
  openGraph: { type: 'website', siteName: TL_SITE_NAME, title: TL_TITLE, description, locale: OG_LOCALE.si, images: [SHARE_IMAGE] },
  twitter: { card: 'summary_large_image', title: TL_TITLE, description, images: [SHARE_IMAGE] },
};

export default function SinhalaTorqueLabLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${rajdhani.variable} lab-latin`}>
      <SinhalaPage />
      <div lang="si" className="lab-si">
        <SinhalaText words={[SI_COMMON]}>
          <AppShell>{children}</AppShell>
        </SinhalaText>
      </div>
    </div>
  );
}
