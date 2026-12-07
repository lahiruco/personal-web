import type { Metadata } from 'next';
import { tlMetadata } from '@/torquelab/lib/seo';
import { DashboardView } from '@/torquelab/components/dashboard/DashboardView';

export const metadata: Metadata = tlMetadata({ path: '' });

export default function TorqueLabDashboardPage() {
  return <DashboardView />;
}
