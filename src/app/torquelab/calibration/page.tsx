import type { Metadata } from 'next';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { CalibrationView } from '@/torquelab/components/calibration/CalibrationView';

export const metadata: Metadata = moduleMetadata('calibration');

export default function Page() {
  return <CalibrationView />;
}
