import type { Metadata } from 'next';
import { SinhalaText } from '@/i18n/server';
import { SI_PAGES } from '@/i18n/si';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { LearningView } from '@/torquelab/components/learning/LearningView';

export const metadata: Metadata = moduleMetadata('learning', 'learning', 'si');

export default function Page() {
  return (
    <SinhalaText words={SI_PAGES.learning}>
      <LearningView />
    </SinhalaText>
  );
}
