import type { Metadata, Viewport } from 'next';
import { Rajdhani } from 'next/font/google';
import { AppShell } from '@/torquelab/components/shell/AppShell';
import '@/torquelab/styles/torquelab.css';

// Loaded here (not in the root layout) so the personal-site pages don't fetch it.
const rajdhani = Rajdhani({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-rajdhani',
  weight: ['500', '600', '700'],
});

export const metadata: Metadata = {
  title: {
    absolute: 'TorqueLab — ECU Calibration & Engine Simulation',
    template: '%s · TorqueLab',
  },
  description:
    'TorqueLab — Understand. Calibrate. Simulate. Optimise. An educational ECU calibration and engine performance simulator.',
  alternates: { canonical: '/torquelab' },
};

export const viewport: Viewport = {
  themeColor: '#0a0c0f',
};

export default function TorqueLabLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={rajdhani.variable}>
      <AppShell>{children}</AppShell>
    </div>
  );
}
