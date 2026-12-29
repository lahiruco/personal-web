import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Lang } from '@/i18n/config';
import { SinhalaText } from '@/i18n/server';
import { SI_LESSONS, SI_PAGES } from '@/i18n/si';
import { getLesson } from '@/torquelab/data/learning/lessons';
import { tlMetadata } from '@/torquelab/lib/seo';
import { LessonView } from './LessonView';

export function lessonMetadata(lessonId: string, lang: Lang): Metadata {
  const lesson = getLesson(lessonId);
  if (!lesson) return { title: 'Learning Centre' };
  return tlMetadata({ path: `learning/${lessonId}`, title: `${lesson.title} · Learning Centre`, description: lesson.summary, lang });
}

/** One ECU lesson, in either language. */
export function LessonPage({ lessonId, lang }: { lessonId: string; lang: Lang }) {
  const lesson = getLesson(lessonId);
  if (!lesson) notFound();
  const view = <LessonView lessonId={lessonId} />;
  return lang === 'si' ? <SinhalaText words={[...SI_PAGES['learning/[lessonId]'], SI_LESSONS[lesson.number]]}>{view}</SinhalaText> : view;
}
