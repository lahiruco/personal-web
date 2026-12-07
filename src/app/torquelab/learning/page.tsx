import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/torquelab/components/common/ModulePlaceholder';

export const metadata: Metadata = { title: 'Learning Centre' };

export default function Page() {
  return <ModulePlaceholder moduleId="learning" />;
}
