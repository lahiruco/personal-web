import type { Metadata } from 'next';
import { CalibrationView } from '@/torquelab/components/calibration/CalibrationView';

export const metadata: Metadata = { title: 'ECU Calibration' };

export default function Page() {
  return <CalibrationView />;
}
