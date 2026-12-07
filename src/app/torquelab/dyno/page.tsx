import type { Metadata } from 'next';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { DynoView } from '@/torquelab/components/dyno/DynoView';

export const metadata: Metadata = moduleMetadata('dyno');

export default function Page() {
  return <DynoView />;
}
