import type { Metadata } from 'next';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { SimulatorView } from '@/torquelab/components/simulator/SimulatorView';

export const metadata: Metadata = moduleMetadata('simulator');

export default function SimulatorPage() {
  return <SimulatorView />;
}
