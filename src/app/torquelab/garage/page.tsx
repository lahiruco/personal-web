import type { Metadata } from 'next';
import { GarageView } from '@/torquelab/components/garage/GarageView';

export const metadata: Metadata = { title: 'Virtual Garage' };

export default function GaragePage() {
  return <GarageView />;
}
