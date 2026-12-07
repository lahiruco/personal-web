import type { Metadata } from 'next';
import { LearningView } from '@/torquelab/components/learning/LearningView';

export const metadata: Metadata = { title: 'Learning Centre' };

export default function Page() {
  return <LearningView />;
}
