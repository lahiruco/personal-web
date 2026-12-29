import type { Metadata } from 'next';
import 'katex/dist/katex.min.css';
import '@/torquelab/clutch/clutch.css';
import { SinhalaText, readInSinhala } from '@/i18n/server';
import { SI_CLUTCH, SI_PAGES } from '@/i18n/si';
import { makeTranslate } from '@/i18n/translate';
import { tlMetadata } from '@/torquelab/lib/seo';
import { CLUTCH_LESSON_PATH } from '@/torquelab/clutch/route';
import { LESSON_META } from '@/torquelab/clutch/content/outline';
import { ClutchLessonView } from '@/torquelab/clutch/components/ClutchLessonView';

const t = makeTranslate(SI_CLUTCH);

export const metadata: Metadata = tlMetadata({
  path: CLUTCH_LESSON_PATH,
  title: t(`${LESSON_META.title} · Learning Centre`),
  description: t(LESSON_META.summary),
  lang: 'si',
});

export default function Page() {
  readInSinhala(SI_CLUTCH);
  return (
    <SinhalaText words={SI_PAGES['learning/clutch-theory']}>
      <ClutchLessonView />
    </SinhalaText>
  );
}
