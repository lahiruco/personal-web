/**
 * Educational descriptions and editing steps for each calibration map.
 * Plain data — the editor components read it, the engine layer does not.
 */
import type { MapId } from '@/torquelab/types';

export interface MapStep {
  /** `pct`: scale by percent; `abs`: add in the map's unit */
  kind: 'pct' | 'abs';
  values: number[];
}

export interface MapInfo {
  code: string;
  short: string;
  /** What the map does, for beginners */
  beginner: string;
  /** How the ECU uses it, for advanced users */
  advanced: string;
  /** What raising its values does — and what it does not */
  raise: string;
  /** Buttons shown for quick edits */
  steps: MapStep;
  /** Increment for the +/− keys, in the map's unit */
  keyStep: number;
  /** Decimals shown in the table */
  decimals: number;
}

export const MAP_INFO: Record<MapId, MapInfo> = {
  injectionQuantity: {
    code: 'IQ',
    short: 'How much fuel the driver is asking for',
    beginner:
      'Turns your accelerator pedal into an amount of fuel per injection. Rows are pedal positions, columns are engine speeds. The bottom row (100 % pedal) is the full-load fuel — the row most "remaps" change.',
    advanced:
      'Driver-demand quantity, mg/stroke, by engine speed and pedal. Its output is a request: the rev limiter, injector capacity, smoke limiter, torque limiter and EGT protection can all reduce it before injection.',
    raise:
      'More fuel only becomes more torque if there is air to burn it and no limiter in the way. Past that point it becomes smoke and heat.',
    steps: { kind: 'pct', values: [-5, -1, 1, 5] },
    keyStep: 0.5,
    decimals: 1,
  },
  boostTarget: {
    code: 'BST',
    short: 'How much boost the turbo should make',
    beginner:
      'Tells the turbocharger how much pressure to build for each engine speed and fuel quantity. More air lets more fuel burn cleanly.',
    advanced:
      'Boost set-point (bar gauge) by engine speed and injected quantity. Actual boost follows min(target, turbo capacity) with a lag; a fixed-geometry turbo ignores it.',
    raise:
      'Boost on its own does not make torque in a diesel — fuel does. Extra boost lowers smoke and exhaust temperature and raises the smoke limit, but a target above what the turbo can make is never reached.',
    steps: { kind: 'abs', values: [-0.1, -0.05, 0.05, 0.1] },
    keyStep: 0.05,
    decimals: 2,
  },
  injectionTiming: {
    code: 'SOI',
    short: 'When the fuel is injected',
    beginner:
      'Sets how many crank degrees before top dead centre the main injection starts. There is a "best" timing for every operating point.',
    advanced:
      'Start of main injection (°BTDC) by speed and quantity. Efficiency peaks at an optimum (MBT); stock runs slightly retarded of it to limit NOx.',
    raise:
      'Advancing towards the optimum gains a little; past it you lose torque and raise cylinder pressure. Retarding loses torque and sends heat into the exhaust.',
    steps: { kind: 'abs', values: [-1, -0.5, 0.5, 1] },
    keyStep: 0.5,
    decimals: 1,
  },
  railPressure: {
    code: 'RAIL',
    short: 'Fuel pressure in the common rail',
    beginner: 'Higher pressure sprays the fuel into finer droplets, so it mixes with the air and burns better.',
    advanced: 'Rail pressure set-point (bar) by speed and quantity, capped by the high-pressure pump maximum.',
    raise: 'Too little pressure means smoke and lost efficiency. Above the optimum, extra pressure gains under 1 % and costs pump work.',
    steps: { kind: 'abs', values: [-100, -50, 50, 100] },
    keyStep: 50,
    decimals: 0,
  },
  torqueLimiter: {
    code: 'TQL',
    short: 'The most torque the ECU will allow',
    beginner: 'A ceiling on engine torque at each speed. It protects the gearbox, clutch and driveline.',
    advanced: 'Maximum brake torque (N·m) by speed. The ECU trims fuel so torque does not exceed it.',
    raise: 'Raising it only helps where the engine was actually hitting it. Above the hardware design torque, mechanical stress passes 100 %.',
    steps: { kind: 'pct', values: [-5, -1, 1, 5] },
    keyStep: 5,
    decimals: 0,
  },
  smokeLimiter: {
    code: 'SMK',
    short: 'The richest mixture the ECU will allow',
    beginner: 'Limits fuel to what the air in the cylinder can burn cleanly. Lambda (λ) is air available ÷ air needed: 1.0 means just enough air.',
    advanced: 'Minimum lambda by speed. Fuel is capped at air mass ÷ (14.5 × λmin). It dominates during turbo lag.',
    raise: 'Lower values let more fuel through when air is short — mostly as smoke and exhaust heat, with little torque. Higher values make the engine cleaner but slower to respond.',
    steps: { kind: 'abs', values: [-0.05, -0.02, 0.02, 0.05] },
    keyStep: 0.02,
    decimals: 2,
  },
};
