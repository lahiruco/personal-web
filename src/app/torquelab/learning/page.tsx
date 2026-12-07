import type { Metadata } from 'next';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { LearningView } from '@/torquelab/components/learning/LearningView';

export const metadata: Metadata = moduleMetadata('learning');

export default function Page() {
  return <LearningView />;
}
