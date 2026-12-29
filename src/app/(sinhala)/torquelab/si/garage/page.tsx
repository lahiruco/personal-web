import type { Metadata } from 'next';
import { SinhalaText } from '@/i18n/server';
import { SI_PAGES } from '@/i18n/si';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { GarageView } from '@/torquelab/components/garage/GarageView';

export const metadata: Metadata = moduleMetadata('garage', 'garage', 'si');

export default function Page() {
  return (
    <SinhalaText words={SI_PAGES.garage}>
      <GarageView />
    </SinhalaText>
  );
}
