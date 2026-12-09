import type { Metadata } from 'next';
import 'katex/dist/katex.min.css';
import '@/torquelab/clutch/clutch.css';
import { tlMetadata } from '@/torquelab/lib/seo';
import { CLUTCH_LESSON_PATH } from '@/torquelab/clutch/route';
import { LESSON_META } from '@/torquelab/clutch/content/outline';
import { ClutchLessonView } from '@/torquelab/clutch/components/ClutchLessonView';

// A static route: takes precedence over learning/[lessonId], which only serves the six ECU lessons.
export const metadata: Metadata = tlMetadata({
  path: CLUTCH_LESSON_PATH,
  title: `${LESSON_META.title} · Learning Centre`,
  description: LESSON_META.summary,
});

export default function Page() {
  return <ClutchLessonView />;
}
