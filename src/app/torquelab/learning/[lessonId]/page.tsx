import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LESSONS, getLesson } from '@/torquelab/data/learning/lessons';
import { LessonView } from '@/torquelab/components/learning/LessonView';

type Params = Promise<{ lessonId: string }>;

export function generateStaticParams() {
  return LESSONS.map((l) => ({ lessonId: l.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const lesson = getLesson((await params).lessonId);
  return { title: lesson ? `${lesson.title} · Learning Centre` : 'Learning Centre', description: lesson?.summary };
}

export default async function Page({ params }: { params: Params }) {
  const { lessonId } = await params;
  if (!getLesson(lessonId)) notFound();
  return <LessonView lessonId={lessonId} />;
}
