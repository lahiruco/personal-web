import type { Metadata } from 'next';
import { SinhalaText } from '@/i18n/server';
import { SI_PAGES } from '@/i18n/si';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { DiagnosticsView } from '@/torquelab/components/diagnostics/DiagnosticsView';

export const metadata: Metadata = moduleMetadata('diagnostics', 'diagnostics', 'si');

export default function Page() {
  return (
    <SinhalaText words={SI_PAGES.diagnostics}>
      <DiagnosticsView />
    </SinhalaText>
  );
}
