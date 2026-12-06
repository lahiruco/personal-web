import type { Metadata } from 'next';
import { DynoView } from '@/torquelab/components/dyno/DynoView';

export const metadata: Metadata = { title: 'Virtual Dyno' };

export default function Page() {
  return <DynoView />;
}
