import type { Metadata } from 'next';
import { SinhalaText } from '@/i18n/server';
import { SI_PAGES } from '@/i18n/si';
import { tlMetadata } from '@/torquelab/lib/seo';
import { SettingsView } from '@/torquelab/components/settings/SettingsView';

export const metadata: Metadata = tlMetadata({ path: 'settings', title: 'Settings', index: false, lang: 'si' });

export default function Page() {
  return (
    <SinhalaText words={SI_PAGES.settings}>
      <SettingsView />
    </SinhalaText>
  );
}
