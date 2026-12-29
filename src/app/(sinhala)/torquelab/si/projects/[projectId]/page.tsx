import type { Metadata } from 'next';
import { SinhalaText } from '@/i18n/server';
import { SI_PAGES } from '@/i18n/si';
import { inLanguage } from '@/torquelab/lib/seo';
import { ProjectView } from '@/torquelab/components/projects/ProjectView';

export const metadata: Metadata = { title: inLanguage('si')('Project · My Projects'), robots: { index: false, follow: true } };

export default async function Page({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return (
    <SinhalaText words={SI_PAGES['projects/[projectId]']}>
      <ProjectView projectId={decodeURIComponent(projectId)} />
    </SinhalaText>
  );
}
