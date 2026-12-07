import type { Metadata } from 'next';
import { tlMetadata } from '@/torquelab/lib/seo';
import { ProjectsView } from '@/torquelab/components/projects/ProjectsView';

export const metadata: Metadata = tlMetadata({ path: 'projects', title: 'My Projects', index: false });

export default function Page() {
  return <ProjectsView />;
}
