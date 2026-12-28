import type { PartId } from '@/torquelab/engine/sensors/parts';
import type { PartSpec } from '../partSpec';
import { APP_SPEC } from './app';
import { ECT_SPEC } from './ect';
import { EGR_SPEC } from './egr';
import { INJECTOR_SPEC } from './injector';
import { MAF_SPEC } from './maf';
import { MAP_SPEC } from './map';
import { METERING_SPEC } from './metering';
import { O2_SPEC } from './o2';
import { RAIL_SPEC } from './rail';
import { VGT_SPEC } from './vgt';
import { WHEEL_SPEC } from './wheel';

export const PART_SPECS: Record<PartId, PartSpec> = {
  ect: ECT_SPEC,
  map: MAP_SPEC,
  maf: MAF_SPEC,
  rail: RAIL_SPEC,
  app: APP_SPEC,
  wheel: WHEEL_SPEC,
  o2: O2_SPEC,
  injector: INJECTOR_SPEC,
  egr: EGR_SPEC,
  vgt: VGT_SPEC,
  metering: METERING_SPEC,
};
