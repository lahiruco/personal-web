import type { Metadata } from 'next';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { GarageView } from '@/torquelab/components/garage/GarageView';

export const metadata: Metadata = moduleMetadata('garage');

export default function GaragePage() {
  return <GarageView />;
}
