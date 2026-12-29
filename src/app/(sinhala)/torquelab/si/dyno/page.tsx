import type { Metadata } from 'next';
import { SinhalaText } from '@/i18n/server';
import { SI_PAGES } from '@/i18n/si';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { DynoView } from '@/torquelab/components/dyno/DynoView';

export const metadata: Metadata = moduleMetadata('dyno', 'dyno', 'si');

export default function Page() {
  return (
    <SinhalaText words={SI_PAGES.dyno}>
      <DynoView />
    </SinhalaText>
  );
}
