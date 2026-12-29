import type { Metadata } from 'next';
import { SinhalaText } from '@/i18n/server';
import { SI_PAGES } from '@/i18n/si';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { SimulatorView } from '@/torquelab/components/simulator/SimulatorView';

export const metadata: Metadata = moduleMetadata('simulator', 'simulator', 'si');

export default function Page() {
  return (
    <SinhalaText words={SI_PAGES.simulator}>
      <SimulatorView />
    </SinhalaText>
  );
}
