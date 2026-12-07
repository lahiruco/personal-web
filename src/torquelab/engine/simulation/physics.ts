/**
 * Simplified physical relationships for a turbocharged diesel engine.
 *
 * These are teaching-grade models: each relationship has the right shape and
 * plausible magnitude for a modern passenger-car diesel, but none is a
 * validated engine model. All results built on them are simulated estimates.
 *
 * Everything here is a pure function of its arguments.
 */
import type { EngineProfile, TurboType } from '@/torquelab/types';
import { displacementCc } from '../calculations/geometry';
import { hardwareOf } from '../models/hardware';

// ── Constants ─────────────────────────────────────────────────────────────
/** Reference ambient temperature, °C */
export const AMBIENT_C = 25;
const AMBIENT_BAR = 1.01325;
const R_AIR = 287; // J/(kg·K)
/** Lower heating value of diesel, J/kg */
export const DIESEL_LHV = 42.8e6;
/** Stoichiometric air-fuel ratio for diesel */
export const AFR_STOICH = 14.5;
/** Diesel density, g/L */
export const DIESEL_DENSITY = 832;
/** Coolant temperature the warm-engine models assume, °C */
export const WARM_COOLANT_C = 90;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smoothstep = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

// ── Test environment ──────────────────────────────────────────────────────
/** Air the engine breathes. Comparisons hold this identical for both runs. */
export interface Environment {
  /** Ambient air temperature, °C */
  ambientC: number;
  /** Ambient (barometric) pressure, bar absolute */
  ambientPressureBar: number;
}

/** Reference conditions: 25 °C, sea-level pressure. */
export const STANDARD_ENVIRONMENT: Environment = { ambientC: AMBIENT_C, ambientPressureBar: AMBIENT_BAR };

// ── Engine constants derived from a profile ───────────────────────────────
export interface EngineConstants {
  ambientC: number;
  ambientK: number;
  ambientBar: number;
  cylinders: number;
  /** Swept volume of one cylinder, m³ */
  vCylM3: number;
  displacementL: number;
  compressionRatio: number;
  idleRpm: number;
  redlineRpm: number;
  turbocharged: boolean;
  turbo: TurboType;
  intercooled: boolean;
  maxBoostBar: number;
  maxRailBar: number;
  egtLimitC: number;
  /** RPM from which the turbo can deliver full boost */
  spoolRpm: number;
  /** Reference full-load fuel quantity, mg/stroke — scales exhaust energy */
  fuelRefMg: number;
  /** BMEP the engine is designed to sustain, bar */
  designBmepBar: number;
  /** Hardware: highest boost the compressor can produce, bar gauge */
  turboMaxBoostBar: number;
  /** Hardware: largest fuel quantity per stroke the injectors can deliver, mg */
  injectorMaxMg: number;
  /** Hardware: sustained brake-torque design limit, N·m */
  designTorqueNm: number;
}

const SPOOL_RPM: Record<TurboType, number> = {
  'variable-geometry': 1500,
  wastegate: 1800,
  'fixed-geometry': 2100,
};

export function engineConstants(p: EngineProfile, env: Environment = STANDARD_ENVIRONMENT): EngineConstants {
  const cc = displacementCc(p.geometry);
  const litres = cc / 1000;
  const hw = hardwareOf(p);
  const turbocharged = p.induction.type === 'turbocharged';
  return {
    ambientC: env.ambientC,
    ambientK: env.ambientC + 273.15,
    ambientBar: env.ambientPressureBar,
    cylinders: p.geometry.cylinders,
    vCylM3: cc / p.geometry.cylinders / 1e6,
    displacementL: litres,
    compressionRatio: p.geometry.compressionRatio,
    idleRpm: p.limits.idleRpm,
    redlineRpm: p.limits.redlineRpm,
    turbocharged,
    turbo: p.induction.turbo,
    intercooled: p.induction.intercooled,
    maxBoostBar: p.induction.type === 'turbocharged' ? p.induction.maxBoostBar : 0,
    maxRailBar: p.fuelSystem.maxRailPressureBar,
    egtLimitC: p.limits.egtLimitC,
    spoolRpm: SPOOL_RPM[p.induction.turbo],
    fuelRefMg: 0.12 * (cc / p.geometry.cylinders),
    designBmepBar: litres > 0 ? (4 * Math.PI * hw.designTorqueNm) / (litres / 1000) / 1e5 : 20,
    turboMaxBoostBar: turbocharged ? hw.turboMaxBoostBar : 0,
    injectorMaxMg: hw.injectorMaxMg,
    designTorqueNm: hw.designTorqueNm,
  };
}

// ── Air path ──────────────────────────────────────────────────────────────
/** Volumetric efficiency: how well the cylinders fill at a given speed. */
export function volumetricEfficiency(rpm: number): number {
  return 0.84 + 0.06 * Math.exp(-(((rpm - 2400) / 1400) ** 2)) - 0.02 * Math.max(0, (rpm - 4000) / 1000);
}

export const COMPRESSOR_EFFICIENCY = 0.72;
export const INTERCOOLER_EFFECTIVENESS = 0.72;

/** Air temperature leaving the compressor, before any intercooler, K. */
export function compressorOutletK(boostBar: number, c: Pick<EngineConstants, 'ambientBar' | 'ambientK'>): number {
  const pr = (c.ambientBar + Math.max(0, boostBar)) / c.ambientBar;
  return c.ambientK * (1 + (pr ** 0.2857 - 1) / COMPRESSOR_EFFICIENCY);
}

/** Charge-air temperature after the compressor (and intercooler, if fitted), K. */
export function chargeTempK(boostBar: number, c: EngineConstants): number {
  const compressorOut = compressorOutletK(boostBar, c);
  const effectiveness = c.intercooled ? INTERCOOLER_EFFECTIVENESS : 0;
  return compressorOut - (compressorOut - c.ambientK) * effectiveness;
}

/** Trapped air mass per cylinder per cycle, mg. */
export function airMassMg(rpm: number, boostBar: number, c: EngineConstants): number {
  const pPa = (c.ambientBar + Math.max(0, boostBar)) * 1e5;
  return ((volumetricEfficiency(rpm) * pPa * c.vCylM3) / (R_AIR * chargeTempK(boostBar, c))) * 1e6;
}

/**
 * Highest boost the turbo can physically sustain at this speed and fuelling.
 * Exhaust energy (fuel) and shaft speed (RPM) drive the turbine; below the
 * spool speed there simply isn't enough energy — that is turbo lag.
 */
export function boostCapacityBar(rpm: number, fuelMg: number, c: EngineConstants): number {
  if (!c.turbocharged) return 0;
  const spool = smoothstep((rpm - (c.spoolRpm - 800)) / 800);
  const energy = 0.2 + 0.8 * Math.min(1.2, Math.max(0, fuelMg) / c.fuelRefMg) ** 0.7;
  return Math.min(c.turboMaxBoostBar, c.turboMaxBoostBar * 0.96 * spool * energy);
}

/** Time constant for boost to rise towards its steady value, s. */
export function boostRiseTau(rpm: number, fuelMg: number, c: EngineConstants): number {
  const exhaust = clamp((Math.max(0, fuelMg) * rpm) / (c.fuelRefMg * 2500), 0, 1);
  return 0.2 + 1.0 * (1 - exhaust);
}

// ── Fuel system & combustion ──────────────────────────────────────────────
/** Injection timing (°BTDC) giving best efficiency for this operating point. */
export function optimalTimingDeg(rpm: number, fuelMg: number): number {
  return 2 + 0.003 * rpm + 0.06 * Math.max(0, fuelMg);
}

/** Rail pressure that fully atomises this fuel quantity, bar. */
export function optimalRailBar(rpm: number, fuelMg: number, c: EngineConstants): number {
  return Math.min(c.maxRailBar, 300 + 0.25 * rpm + 14 * Math.max(0, fuelMg));
}

/** Friction and accessory torque, N·m. Higher when the engine is cold. */
export function frictionTorqueNm(rpm: number, coolantC: number, c: EngineConstants): number {
  const n = rpm / 1000;
  const fmepBar = 0.95 + 0.14 * n + 0.05 * n * n;
  const cold = 1 + 0.35 * clamp((80 - coolantC) / 55, 0, 1);
  return (fmepBar * cold * 1e5 * (c.displacementL / 1000)) / (4 * Math.PI) + (rpm > 0 ? 3 : 0);
}

/** Best-case indicated efficiency at this speed. */
export function baseEfficiency(rpm: number, c: EngineConstants): number {
  return 0.455 - 0.012 * ((rpm - 2200) / 1500) ** 2 + 0.004 * (c.compressionRatio - 16.5);
}

/** Combustion completeness vs lambda. Below λ=1 only part of the fuel can burn. */
export function lambdaEfficiency(lambda: number): number {
  if (!Number.isFinite(lambda) || lambda >= 1.6) return 1;
  if (lambda >= 1) return 1 - 0.11 * ((1.6 - lambda) / 0.6) ** 2;
  return 0.89 * Math.max(0, lambda);
}

/** Efficiency penalty for injecting away from the optimum timing. */
export function timingEfficiency(timingDeg: number, optimalDeg: number): number {
  return Math.max(0.5, 1 - 0.0016 * (timingDeg - optimalDeg) ** 2);
}

/** Low rail pressure atomises poorly; extra pressure gives only a tiny gain. */
export function railEfficiency(railBar: number, optimalBar: number): number {
  const ratio = optimalBar > 0 ? railBar / optimalBar : 1;
  if (ratio < 1) return 1 - 0.1 * (1 - ratio) ** 1.2;
  return 1 + 0.008 * Math.min(1, ratio - 1);
}

/** Indicated torque from fuel burned at a given overall efficiency, N·m. */
export function indicatedTorqueNm(fuelMg: number, efficiency: number, c: EngineConstants): number {
  return (c.cylinders * Math.max(0, fuelMg) * 1e-6 * DIESEL_LHV * efficiency) / (4 * Math.PI);
}

export function lambdaOf(airMg: number, fuelMg: number): number {
  return fuelMg > 1e-6 ? airMg / (fuelMg * AFR_STOICH) : Infinity;
}

// ── Thermal & emissions ───────────────────────────────────────────────────
/**
 * Steady exhaust-gas temperature, °C. Rises with richer mixtures, with
 * retarded timing (combustion finishes later, in the exhaust) and with speed.
 */
export function egtSteadyC(lambda: number, timingDeltaDeg: number, rpm: number, ambientC = AMBIENT_C): number {
  const amb = ambientC - AMBIENT_C;
  if (!Number.isFinite(lambda) || lambda > 40) return 100 + amb + 0.01 * rpm;
  const mix = 770 / Math.max(0.6, lambda) ** 0.9;
  const retard = 8 * Math.max(0, -timingDeltaDeg);
  const advance = -2 * Math.max(0, timingDeltaDeg);
  return 100 + amb + mix + retard + advance + 0.02 * (rpm - 2000);
}

/** Visible smoke (opacity %), from lambda and atomisation quality. */
export function smokePercent(lambda: number, railRatio: number): number {
  if (!Number.isFinite(lambda)) return 0;
  const base = clamp((1.3 - lambda) / 0.3, 0, 1.4) ** 1.5 * 100;
  return clamp(base * (1 + 0.8 * Math.max(0, 1 - railRatio)), 0, 100);
}
