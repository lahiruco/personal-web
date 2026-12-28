'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import { PART_MODELS, type PartId } from '@/torquelab/engine/sensors';
import { PART_SPECS } from '@/torquelab/data/sensors/parts';
import { PartLab } from '../PartLab';
import type { CutawayProps } from './kit';

/** Each drawing loads only on its own page. */
const DRAWINGS: Record<PartId, ComponentType<CutawayProps>> = {
  ect: dynamic(() => import('./EctCutaway').then((m) => m.Cutaway)),
  map: dynamic(() => import('./MapCutaway').then((m) => m.Cutaway)),
  maf: dynamic(() => import('./MafCutaway').then((m) => m.Cutaway)),
  rail: dynamic(() => import('./RailCutaway').then((m) => m.Cutaway)),
  app: dynamic(() => import('./AppCutaway').then((m) => m.Cutaway)),
  wheel: dynamic(() => import('./WheelCutaway').then((m) => m.Cutaway)),
  o2: dynamic(() => import('./O2Cutaway').then((m) => m.Cutaway)),
  injector: dynamic(() => import('./InjectorCutaway').then((m) => m.Cutaway)),
  egr: dynamic(() => import('./EgrCutaway').then((m) => m.Cutaway)),
  vgt: dynamic(() => import('./VgtCutaway').then((m) => m.Cutaway)),
  metering: dynamic(() => import('./MeteringCutaway').then((m) => m.Cutaway)),
};

export function PartPage({ id }: { id: PartId }) {
  return <PartLab model={PART_MODELS[id]} spec={PART_SPECS[id]} Cutaway={DRAWINGS[id]} />;
}
