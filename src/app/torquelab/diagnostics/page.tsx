import type { Metadata } from 'next';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { DiagnosticsView } from '@/torquelab/components/diagnostics/DiagnosticsView';

export const metadata: Metadata = moduleMetadata('diagnostics');

export default function Page() {
  return <DiagnosticsView />;
}
