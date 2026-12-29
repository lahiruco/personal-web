import type { Metadata } from 'next';
import { SinhalaText } from '@/i18n/server';
import { SI_PAGES } from '@/i18n/si';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { CalibrationView } from '@/torquelab/components/calibration/CalibrationView';

export const metadata: Metadata = moduleMetadata('calibration', 'calibration', 'si');

export default function Page() {
  return (
    <SinhalaText words={SI_PAGES.calibration}>
      <CalibrationView />
    </SinhalaText>
  );
}
