import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/torquelab/components/common/ModulePlaceholder';

export const metadata: Metadata = { title: 'My Projects' };

export default function Page() {
  return <ModulePlaceholder moduleId="projects" />;
}
