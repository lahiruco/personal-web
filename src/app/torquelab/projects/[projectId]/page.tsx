import type { Metadata } from 'next';
import { ProjectView } from '@/torquelab/components/projects/ProjectView';

export const metadata: Metadata = { title: 'Project · My Projects', robots: { index: false, follow: true } };

export default async function Page({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <ProjectView projectId={decodeURIComponent(projectId)} />;
}
