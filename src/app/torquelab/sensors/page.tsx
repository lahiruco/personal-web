import type { Metadata } from 'next';
import '@/torquelab/styles/sensors.css';
import { moduleMetadata } from '@/torquelab/lib/seo';
import { SENSOR_PAGES } from '@/torquelab/data/sensors';
import { buildWave } from '@/torquelab/data/sensors/waves';
import { SensorExplorer } from '@/torquelab/components/sensors/SensorExplorer';

export const metadata: Metadata = moduleMetadata('sensors');

export default function Page() {
  return <SensorExplorer items={SENSOR_PAGES.map((s) => ({ ...s, wave: buildWave(s) }))} />;
}
