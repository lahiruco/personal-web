import type { Metadata } from 'next';
import { tlMetadata } from '@/torquelab/lib/seo';
import { SettingsView } from '@/torquelab/components/settings/SettingsView';

export const metadata: Metadata = tlMetadata({ path: 'settings', title: 'Settings', index: false });

export default function SettingsPage() {
  return <SettingsView />;
}
