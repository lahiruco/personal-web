import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/torquelab/components/common/ModulePlaceholder';

export const metadata: Metadata = { title: 'Engine Simulator' };

export default function Page() {
  return <ModulePlaceholder moduleId="simulator" />;
}
