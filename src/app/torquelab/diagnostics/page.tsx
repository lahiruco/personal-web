import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/torquelab/components/common/ModulePlaceholder';

export const metadata: Metadata = { title: 'Diagnostics' };

export default function Page() {
  return <ModulePlaceholder moduleId="diagnostics" />;
}
