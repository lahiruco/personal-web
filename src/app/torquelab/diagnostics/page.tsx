import type { Metadata } from 'next';
import { DiagnosticsView } from '@/torquelab/components/diagnostics/DiagnosticsView';

export const metadata: Metadata = { title: 'Diagnostics' };

export default function Page() {
  return <DiagnosticsView />;
}
