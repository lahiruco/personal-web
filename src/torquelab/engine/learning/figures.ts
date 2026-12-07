/**
 * Calculations behind the Learning Centre's interactive figures.
 *
 * Teaching-grade models, like the rest of the engine layer: right shape,
 * plausible magnitude, not validated. Every number they produce is a
 * simulated estimate. All functions are pure.
 */
import type { Calibration } from '@/torquelab/types';
import { lookup1D } from '../calibration/interpolate';
import {
  AFR_STOICH,
  DIESEL_DENSITY,
  DIESEL_LHV,
  airMassMg,
  chargeTempK,
  compressorOutletK,
  egtSteadyC,
  lambdaOf,
  smokePercent,
  type EngineConstants,
} from '../simulation/physics';
import { circuitState, fromVolts, toVolts, type SensorSpec } from '../diagnostics/sensors';
import type { CircuitState } from '../diagnostics/types';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// ── Lesson 1: the ECU's input → decision → output loop ────────────────────
export type WiringState = 'ok' | 'open' | 'shortGround';

/** What the ECU substitutes when the coolant signal can't be trusted, °C */
export const ECT_SUBSTITUTE_C = 80;
export const FAN_ON_C = 98;

export interface CoolantLoop {
  volts: number;
  circuit: CircuitState;
  /** Temperature the ECU works with, °C */
  ecuC: number;
  substituted: boolean;
  fan: boolean;
  /** Extra idle speed while cold, rpm */
  idleRaiseRpm: number;
  /** Extra injection advance while cold, ° */
  coldAdvanceDeg: number;
  warningLight: boolean;
}

/**
 * One pass of the ECU loop for the coolant sensor: read the voltage, check the
 * circuit, convert to °C (or substitute), then decide on the outputs.
 */
export function coolantLoop(spec: SensorSpec, trueC: number, wiring: WiringState): CoolantLoop {
  // An NTC sensor sits under a pull-up: open circuit floats to 5 V.
  const volts = wiring === 'open' ? 4.95 : wiring === 'shortGround' ? 0.05 : toVolts(spec, trueC);
  const circuit = circuitState(volts);
  const substituted = circuit !== 'ok';
  const ecuC = substituted ? ECT_SUBSTITUTE_C : fromVolts(spec, volts);
  const cold = clamp((60 - ecuC) / 80, 0, 1);
  return {
    volts,
    circuit,
    ecuC,
    substituted,
    // Without a trusted reading the fan runs, to be safe.
    fan: substituted || ecuC >= FAN_ON_C,
    idleRaiseRpm: Math.round(250 * cold),
    coldAdvanceDeg: 4 * cold,
    warningLight: substituted,
  };
}

// ── Lesson 2: air, fuel and lambda ────────────────────────────────────────
export interface MixturePoint {
  airMg: number;
  fuelMg: number;
  afr: number;
  lambda: number;
  /** Smoke limiter's minimum lambda at this speed */
  lambdaMin: number;
  /** Most fuel the smoke limiter allows with this air, mg */
  smokeMaxFuelMg: number;
  /** Fuel the ECU actually injects after the smoke limiter, mg */
  limitedFuelMg: number;
  smokePct: number;
  egtC: number;
}

export function mixturePoint(c: EngineConstants, cal: Calibration, rpm: number, boostBar: number, fuelMg: number): MixturePoint {
  const airMg = airMassMg(rpm, boostBar, c);
  const lambdaMin = lookup1D(cal.maps.smokeLimiter, rpm);
  const smokeMaxFuelMg = airMg / (AFR_STOICH * lambdaMin);
  const lambda = lambdaOf(airMg, fuelMg);
  return {
    airMg,
    fuelMg,
    afr: fuelMg > 0 ? airMg / fuelMg : Infinity,
    lambda,
    lambdaMin,
    smokeMaxFuelMg,
    limitedFuelMg: Math.min(fuelMg, smokeMaxFuelMg),
    smokePct: smokePercent(lambda, 1),
    egtC: egtSteadyC(lambda, 0, rpm, c.ambientC),
  };
}

// ── Lesson 3: common-rail injection ───────────────────────────────────────
/** A typical passenger-car solenoid injector nozzle. */
export const NOZZLE = {
  holes: 7,
  holeDiameterMm: 0.13,
  /** Discharge coefficient of each hole */
  cd: 0.7,
  /** Time from the ECU's pulse to the needle lifting, ms */
  openingDelayMs: 0.12,
  /** Gas pressure in the cylinder during injection, bar */
  cylinderBar: 60,
} as const;

/** Speed of the fuel leaving the nozzle holes (Bernoulli), m/s */
export function sprayVelocityMs(railBar: number): number {
  const dp = Math.max(0, railBar - NOZZLE.cylinderBar) * 1e5;
  return Math.sqrt((2 * dp) / DIESEL_DENSITY);
}

/** Fuel delivered by one injection of the given pulse length, mg */
export function injectedMassMg(railBar: number, pulseMs: number): number {
  const area = NOZZLE.holes * Math.PI * ((NOZZLE.holeDiameterMm / 2) * 1e-3) ** 2;
  const kgPerS = NOZZLE.cd * area * DIESEL_DENSITY * sprayVelocityMs(railBar);
  return kgPerS * 1e6 * (Math.max(0, pulseMs - NOZZLE.openingDelayMs) / 1000);
}

/** Pulse length needed for a fuel quantity at a rail pressure, ms */
export function pulseForMassMs(railBar: number, fuelMg: number): number {
  const perMs = injectedMassMg(railBar, NOZZLE.openingDelayMs + 1);
  return perMs > 0 ? NOZZLE.openingDelayMs + Math.max(0, fuelMg) / perMs : Infinity;
}

/**
 * Average droplet size relative to a 500 bar injection. Follows the
 * pressure exponent of the Hiroyasu–Kadota spray correlation (Δp^−0.135).
 */
export function relativeDropletSize(railBar: number): number {
  const dp = Math.max(1, railBar - NOZZLE.cylinderBar);
  return (dp / (500 - NOZZLE.cylinderBar)) ** -0.135;
}

// ── Lesson 4: turbocharging ───────────────────────────────────────────────
export interface ChargeAir {
  compressorOutC: number;
  chargeC: number;
  /** Charge density relative to the outside air */
  densityRatio: number;
  /** Trapped air per cylinder at the reference speed, mg */
  airMg: number;
  /** Same, with no boost, mg */
  naturalAirMg: number;
}

export function chargeAir(c: EngineConstants, boostBar: number, intercooled: boolean, rpm = 2500): ChargeAir {
  const cc = { ...c, intercooled };
  const out = compressorOutletK(boostBar, cc);
  const charge = chargeTempK(boostBar, cc);
  const densityRatio = ((cc.ambientBar + Math.max(0, boostBar)) / cc.ambientBar) * (cc.ambientK / charge);
  return {
    compressorOutC: out - 273.15,
    chargeC: charge - 273.15,
    densityRatio,
    airMg: airMassMg(rpm, boostBar, cc),
    naturalAirMg: airMassMg(rpm, 0, cc),
  };
}

// ── Lesson 5: injection timing and cylinder pressure ──────────────────────
export interface CylinderSetup {
  boreMm: number;
  strokeMm: number;
  rodMm: number;
  compressionRatio: number;
  /** Intake manifold pressure, bar absolute */
  intakeBar: number;
  intakeK: number;
  fuelMg: number;
  /** Start of injection, ° before TDC (negative = after TDC) */
  soiDeg: number;
}

export const IGNITION_DELAY_DEG = 5;
export const BURN_DURATION_DEG = 40;
/** Share of the fuel's heat that reaches the gas (the rest is lost to the walls) */
const HEAT_RELEASED = 0.8;
const GAMMA = 1.33;
const R = 287;

export interface CylinderTrace {
  /** Crank angle, ° after TDC, from −180 to 180 */
  deg: number[];
  /** Firing pressure, bar */
  bar: number[];
  /** Motored pressure (no combustion), bar */
  motoredBar: number[];
  peakBar: number;
  /** Where the peak sits, ° after TDC */
  peakDeg: number;
  peakTempK: number;
  /** Gas temperature when the exhaust valve opens (140° ATDC), °C */
  exhaustOpenC: number;
  /** Gross indicated efficiency: work out / fuel energy in */
  efficiency: number;
  /** Start of combustion, ° after TDC */
  socDeg: number;
}

function cylinderVolume(s: CylinderSetup, deg: number): number {
  const area = (Math.PI / 4) * (s.boreMm / 1000) ** 2;
  const a = s.strokeMm / 2000;
  const l = s.rodMm / 1000;
  const swept = area * 2 * a;
  const clearance = swept / (s.compressionRatio - 1);
  const t = (deg * Math.PI) / 180;
  const x = l + a - (a * Math.cos(t) + Math.sqrt(l * l - (a * Math.sin(t)) ** 2));
  return clearance + area * x;
}

/** Cumulative share of fuel burned (Wiebe function). */
export function burnFraction(deg: number, socDeg: number): number {
  if (deg <= socDeg) return 0;
  return 1 - Math.exp(-5 * ((deg - socDeg) / BURN_DURATION_DEG) ** 2);
}

/**
 * Single-zone closed-cycle model: compression, combustion following a Wiebe
 * burn curve, expansion. Valves are ignored, so the cycle runs BDC to BDC.
 */
export function cylinderTrace(s: CylinderSetup, stepDeg = 1): CylinderTrace {
  const socDeg = -s.soiDeg + IGNITION_DELAY_DEG;
  const v0 = cylinderVolume(s, -180);
  const mass = (s.intakeBar * 1e5 * v0) / (R * s.intakeK);
  const qTotal = s.fuelMg * 1e-6 * DIESEL_LHV * HEAT_RELEASED;
  const deg: number[] = [];
  const bar: number[] = [];
  const motoredBar: number[] = [];
  const p0 = s.intakeBar * 1e5;
  let p = p0;
  let pm = p0;
  let v = v0;
  let peak = { bar: 0, deg: 0 };
  let peakK = 0;
  let evoK = 0;
  for (let d = -180; d <= 180 + 1e-9; d += stepDeg) {
    if (d > -180) {
      const vn = cylinderVolume(s, d);
      const dq = qTotal * (burnFraction(d, socDeg) - burnFraction(d - stepDeg, socDeg));
      // Each step: isentropic volume change, then the heat released at the new volume.
      p = p * (v / vn) ** GAMMA + ((GAMMA - 1) * dq) / vn;
      pm = pm * (v / vn) ** GAMMA;
      v = vn;
    }
    const k = (p * v) / (mass * R);
    if (p / 1e5 > peak.bar) peak = { bar: p / 1e5, deg: d };
    peakK = Math.max(peakK, k);
    if (Math.abs(d - 140) < stepDeg / 2) evoK = k;
    deg.push(d);
    bar.push(p / 1e5);
    motoredBar.push(pm / 1e5);
  }
  // Energy balance over the closed cycle (BDC to BDC, same volume):
  // work = heat released − rise in internal energy.
  const work = qTotal * burnFraction(180, socDeg) - (v * (p - p0)) / (GAMMA - 1);
  const fuelJ = s.fuelMg * 1e-6 * DIESEL_LHV;
  return {
    deg,
    bar,
    motoredBar,
    peakBar: peak.bar,
    peakDeg: peak.deg,
    peakTempK: peakK,
    exhaustOpenC: evoK - 273.15,
    efficiency: fuelJ > 0 ? work / fuelJ : 0,
    socDeg,
  };
}
