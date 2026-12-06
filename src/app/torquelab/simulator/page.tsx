import type { Metadata } from 'next';
import { SimulatorView } from '@/torquelab/components/simulator/SimulatorView';

export const metadata: Metadata = { title: 'Engine Simulator' };

export default function SimulatorPage() {
  return <SimulatorView />;
}
