import type { Metadata } from 'next';
import { SinhalaText } from '@/i18n/server';
import { SI_PAGES } from '@/i18n/si';
import { tlMetadata } from '@/torquelab/lib/seo';
import { ProjectsView } from '@/torquelab/components/projects/ProjectsView';

export const metadata: Metadata = tlMetadata({ path: 'projects', title: 'My Projects', index: false, lang: 'si' });

export default function Page() {
  return (
    <SinhalaText words={SI_PAGES.projects}>
      <ProjectsView />
    </SinhalaText>
  );
}
