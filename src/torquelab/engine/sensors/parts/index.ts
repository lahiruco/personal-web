import type { PartModel } from '../part';
import { app, ect, maf, map, o2, rail, wheel } from './sensors';
import { egr, injector, metering, vgt } from './actuators';

export const PART_MODELS = { ect, map, maf, rail, app, wheel, o2, injector, egr, vgt, metering } as const satisfies Record<string, PartModel>;
export type PartId = keyof typeof PART_MODELS;
export const PART_IDS = Object.keys(PART_MODELS) as PartId[];

export { egrAir, meteringPressure, vgtBoost, vgtTarget } from './actuators';
export { WHEEL_SPEED, mafFlow, mafVoltage, ntcTemperature, zirconiaOhm } from './sensors';
