import type { Metadata } from 'next';
import { SinhalaText } from '@/i18n/server';
import { SI_PAGES } from '@/i18n/si';
import { tlMetadata } from '@/torquelab/lib/seo';
import { DashboardView } from '@/torquelab/components/dashboard/DashboardView';

export const metadata: Metadata = tlMetadata({ path: '', lang: 'si' });

export default function Page() {
  return (
    <SinhalaText words={SI_PAGES['']}>
      <DashboardView />
    </SinhalaText>
  );
}
