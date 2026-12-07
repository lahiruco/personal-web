/**
 * Time-stepped virtual diesel engine.
 *
 * `stepEngine` advances the engine by `dt` seconds. It is a pure function:
 * it never mutates its inputs and returns the next state plus outputs.
 *
 * Order of evaluation each step mirrors a diesel ECU's fuel path:
 *   driver demand → idle governor → rev limiter → smoke limiter (air)
 *   → torque limiter → EGT protection → combustion → engine speed
 * followed by the slower physical states (boost, rail, EGT, coolant).
 */
import type { Calibration, EngineProfile } from '@/torquelab/types';
import { lookup1D, lookup2D } from '../calibration/interpolate';
import {
  AFR_STOICH,
  AMBIENT_C,
  STANDARD_ENVIRONMENT,
  type Environment,
  DIESEL_DENSITY,
  DIESEL_LHV,
  airMassMg,
  baseEfficiency,
  boostCapacityBar,
  boostRiseTau,
  egtSteadyC,
  engineConstants,
  frictionTorqueNm,
  indicatedTorqueNm,
  lambdaEfficiency,
  lambdaOf,
  optimalRailBar,
  optimalTimingDeg,
  railEfficiency,
  smokePercent,
  timingEfficiency,
  type EngineConstants,
} from './physics';
import type { LoadMode, Restriction, SimInputs, SimOutputs, SimState } from './types';

export interface EngineModel {
  c: EngineConstants;
  cal: Calibration;
}

export function createEngineModel(profile: EngineProfile, cal: Calibration, env: Environment = STANDARD_ENVIRONMENT): EngineModel {
  return { c: engineConstants(profile, env), cal };
}

export function initialState(opts: { warm?: boolean; ambientC?: number } = {}): SimState {
  const ambient = opts.ambientC ?? AMBIENT_C;
  const coolant = opts.warm === false ? ambient : 85;
  return {
    time: 0,
    phase: 'off',
    rpm: 0,
    boostBar: 0,
    railBar: 0,
    egtC: ambient + 10,
    coolantC: coolant,
    idleIntegralMg: 0,
  };
}

// ── Vehicle / load models ─────────────────────────────────────────────────
/** Reflected inertia (kg·m²) and resisting torque (N·m) for each load mode. */
const LOADS: Record<Exclude<LoadMode, 'dyno' | 'external'>,{ inertia: number; torque: (rpm: number) => number }> = {
  neutral: { inertia: 0.2, torque: () => 0 },
  road: { inertia: 3.5, torque: (rpm) => 12 + 5.5e-6 * rpm * rpm },
  heavy: { inertia: 5, torque: (rpm) => 25 + 1.3e-5 * rpm * rpm },
};

const STARTER_TORQUE_NM = 60;
const DYNO_SLEW_RPM_S = 800;
const IDLE_KP = 0.03; // mg per rpm of error
const IDLE_KI = 0.06; // mg per rpm·s
const IDLE_MAX_MG = 25;
const EGT_TAU_S = 2.2;
const RAIL_TAU_S = 0.08;
const BOOST_FALL_TAU_S = 0.35;
const COOLANT_CAPACITY_J_K = 30000;
const THERMOSTAT_C = 88;
const FAN_ON_C = 97;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const RPM_PER_RAD_S = 60 / (2 * Math.PI);

export function stepEngine(model: EngineModel, s: SimState, input: SimInputs, dt: number): { state: SimState; out: SimOutputs } {
  const { c, cal } = model;
  const m = cal.maps;
  const pedal = clamp(input.pedal, 0, 1);
  const rpm = s.rpm;

  // ── Phase ────────────────────────────────────────────────────────────
  let phase = s.phase;
  if (!input.ignition) phase = 'off';
  else if (phase === 'off') phase = 'cranking';
  else if (phase === 'cranking' && rpm > c.idleRpm * 0.8) phase = 'running';
  const fuelEnabled = phase === 'running' || (phase === 'cranking' && rpm > 120);

  // ── Idle governor (PI) ───────────────────────────────────────────────
  const coldFactor = clamp((60 - s.coolantC) / 35, 0, 1);
  const idleTarget = c.idleRpm + 150 * coldFactor;
  const idleErr = idleTarget - rpm;
  let idleIntegral = s.idleIntegralMg;
  if (fuelEnabled) idleIntegral = clamp(idleIntegral + IDLE_KI * idleErr * dt, 0, IDLE_MAX_MG);
  else idleIntegral = 0;
  const idleFuel = fuelEnabled ? clamp(IDLE_KP * idleErr + idleIntegral, 0, IDLE_MAX_MG) : 0;

  // ── Combustion model for a candidate fuel quantity ───────────────────
  const air = airMassMg(rpm, s.boostBar, c);
  const optRail = (f: number) => optimalRailBar(rpm, f, c);
  const friction = frictionTorqueNm(rpm, s.coolantC, c);
  const combust = (f: number) => {
    const timing = lookup2D(m.injectionTiming, rpm, f);
    const timingOpt = optimalTimingDeg(rpm, f);
    const lambda = lambdaOf(air, f);
    const timingEff = timingEfficiency(timing, timingOpt);
    const eff = baseEfficiency(rpm, c) * lambdaEfficiency(lambda) * timingEff * railEfficiency(s.railBar, optRail(f));
    const indicated = indicatedTorqueNm(f, eff, c);
    return { timing, timingOpt, timingEff, lambda, indicated, brake: indicated - friction };
  };

  // Each fuel-path stage records what it removed, so the UI can say which
  // limiter is restricting torque and by how much.
  const restrictions: Restriction[] = [];
  let fuel = 0;
  let comb = combust(0);
  const stage = (id: Restriction['id'], kind: Restriction['kind'], allowedFuel: number, requested: number, allowed: number, unit: string) => {
    if (!(allowedFuel < fuel - 1e-9)) return false;
    const before = comb.brake;
    const cut = fuel - allowedFuel;
    fuel = Math.max(0, allowedFuel);
    comb = combust(fuel);
    restrictions.push({ id, kind, torqueCutNm: Math.max(0, before - comb.brake), fuelCutMg: cut, requested, allowed, unit });
    return true;
  };

  // ── Driver demand ────────────────────────────────────────────────────
  const pedalFuel = fuelEnabled ? lookup2D(m.injectionQuantity, rpm, pedal * 100) : 0;
  const demandFuel = Math.max(pedalFuel, idleFuel);
  fuel = demandFuel;
  comb = combust(fuel);
  const demandTorque = comb.brake;

  // ── Rev limiter ──────────────────────────────────────────────────────
  const revFactor = clamp((c.redlineRpm + 80 - rpm) / 160, 0, 1);
  const revLimiter = pedalFuel > idleFuel && fuel > 0 && stage('revLimiter', 'ecu', fuel * revFactor, rpm, c.redlineRpm, 'rpm');

  // ── Injector capacity (hardware) ─────────────────────────────────────
  const injector = stage('injector', 'hardware', Math.min(fuel, c.injectorMaxMg), fuel, c.injectorMaxMg, 'mg');

  // ── Smoke limiter: fuel capped by the air actually in the cylinder ───
  const lambdaMin = Math.max(0.5, lookup1D(m.smokeLimiter, rpm));
  const smokeLimitFuel = air / (AFR_STOICH * lambdaMin);
  const smokeLimited = stage('smoke', 'ecu', Math.min(fuel, smokeLimitFuel), fuel, smokeLimitFuel, 'mg');

  // ── Torque limiter ───────────────────────────────────────────────────
  const torqueLimit = lookup1D(m.torqueLimiter, rpm);
  let torqueLimited = false;
  if (comb.brake > torqueLimit + 0.5 && fuel > 0) {
    const requestNm = comb.brake;
    let f = fuel;
    let probe = comb;
    for (let i = 0; i < 4 && probe.brake > torqueLimit + 0.5 && f > 0; i++) {
      f *= (torqueLimit + friction) / Math.max(1e-6, probe.indicated);
      probe = combust(f);
    }
    torqueLimited = stage('torque', 'ecu', f, requestNm, torqueLimit, 'N·m');
  }

  // ── EGT protection: derate fuel above the limit ──────────────────────
  const egtProtection =
    s.egtC > c.egtLimitC && fuel > 0 &&
    stage('egtProtection', 'ecu', fuel * clamp(1 - (s.egtC - c.egtLimitC) / 120, 0.55, 1), s.egtC, c.egtLimitC, '°C');

  // ── Timing away from optimum (combustion physics) ────────────────────
  if (fuel > 0.5 && comb.timingEff < 0.99) {
    restrictions.push({
      id: 'timing',
      kind: 'physics',
      torqueCutNm: Math.max(0, comb.indicated * (1 / comb.timingEff - 1)),
      fuelCutMg: 0,
      requested: comb.timing,
      allowed: comb.timingOpt,
      unit: '°BTDC',
    });
  }

  // ── Engine speed ─────────────────────────────────────────────────────
  const brake = phase === 'off' && rpm <= 0 ? 0 : comb.brake;
  const starter = phase === 'cranking' && rpm < 300 ? STARTER_TORQUE_NM : 0;
  let nextRpm: number;
  let loadTorque = 0;
  if (input.load === 'dyno' && phase === 'running') {
    const target = clamp(input.dynoRpm, c.idleRpm, c.redlineRpm);
    const step = DYNO_SLEW_RPM_S * dt;
    nextRpm = rpm + clamp(target - rpm, -step, step);
    loadTorque = brake; // the dyno absorbs whatever the engine makes
  } else if (input.load === 'external' && phase === 'running') {
    nextRpm = rpm; // the caller integrates speed against its own inertia
    loadTorque = input.externalLoadNm ?? 0;
  } else {
    const load = LOADS[input.load === 'dyno' || input.load === 'external' || phase !== 'running' ? 'neutral' : input.load];
    loadTorque = phase === 'running' ? load.torque(rpm) : 0;
    const net = brake + starter - loadTorque;
    nextRpm = Math.max(0, rpm + (net / load.inertia) * dt * RPM_PER_RAD_S);
    if (phase === 'off' && nextRpm < 15) nextRpm = 0;
  }

  // ── Air path: boost follows min(target, turbo capacity) ──────────────
  const boostTarget = c.turbocharged ? lookup2D(m.boostTarget, rpm, fuel) : 0;
  const capacity = boostCapacityBar(rpm, fuel, c);
  // A fixed-geometry turbo has no boost control: it makes what exhaust energy allows.
  const boostSteady = c.turbo === 'fixed-geometry' ? capacity : Math.min(boostTarget, capacity);
  if (c.turbocharged && c.turbo !== 'fixed-geometry' && fuel > 0.5) {
    if (boostTarget > capacity + 0.02) {
      const atHardwareMax = capacity >= c.turboMaxBoostBar - 1e-6;
      restrictions.push({
        id: 'turboCapacity',
        kind: atHardwareMax ? 'hardware' : 'physics',
        torqueCutNm: 0,
        fuelCutMg: 0,
        requested: boostTarget,
        allowed: capacity,
        unit: 'bar',
      });
    }
    if (boostSteady - s.boostBar > 0.08) {
      restrictions.push({ id: 'turboLag', kind: 'physics', torqueCutNm: 0, fuelCutMg: 0, requested: boostSteady, allowed: s.boostBar, unit: 'bar' });
    }
  }
  const boostTau = boostSteady > s.boostBar ? boostRiseTau(rpm, fuel, c) : BOOST_FALL_TAU_S;
  const nextBoost = Math.max(0, s.boostBar + ((boostSteady - s.boostBar) * dt) / boostTau);
  const overboost = c.turbocharged && s.boostBar > c.maxBoostBar * 1.05;

  // ── Rail pressure ────────────────────────────────────────────────────
  const railRequest = fuelEnabled || rpm > 0 ? lookup2D(m.railPressure, rpm, fuel) : 0;
  const railTarget = Math.min(c.maxRailBar, railRequest);
  if (railRequest > c.maxRailBar + 1 && fuel > 0.5) {
    restrictions.push({ id: 'railCapacity', kind: 'hardware', torqueCutNm: 0, fuelCutMg: 0, requested: railRequest, allowed: c.maxRailBar, unit: 'bar' });
  }
  const nextRail = s.railBar + ((railTarget - s.railBar) * dt) / RAIL_TAU_S;

  // ── Exhaust gas temperature ──────────────────────────────────────────
  const running = rpm > 50;
  const egtTarget = running
    ? fuel > 0.05
      ? egtSteadyC(comb.lambda, comb.timing - comb.timingOpt, rpm, c.ambientC)
      : 120 + (c.ambientC - AMBIENT_C) + 0.01 * rpm // motoring: pumping cool air
    : c.ambientC + 10;
  const egtTau = running ? EGT_TAU_S : 20;
  const nextEgt = s.egtC + ((egtTarget - s.egtC) * dt) / egtTau;

  // ── Coolant ──────────────────────────────────────────────────────────
  const strokesPerS = (c.cylinders * rpm) / 120;
  const fuelGs = fuel * strokesPerS * 1e-3;
  const heatIn = fuelGs * 1e-3 * DIESEL_LHV * 0.27;
  const fan = s.coolantC > FAN_ON_C ? 1.6 : 1;
  const radiator = s.coolantC > THERMOSTAT_C ? 6000 * (s.coolantC - THERMOSTAT_C) * fan : 0;
  const ambientLoss = 15 * (s.coolantC - c.ambientC);
  const nextCoolant = s.coolantC + ((heatIn - radiator - ambientLoss) * dt) / COOLANT_CAPACITY_J_K;

  // ── Derived outputs ──────────────────────────────────────────────────
  const powerKw = (brake * rpm) / 9549.3;
  const lambda = comb.lambda;
  const smoke = fuel > 0.05 ? smokePercent(lambda, s.railBar / Math.max(1, optRail(fuel))) : 0;
  const bmep = (4 * Math.PI * Math.max(0, brake)) / (c.displacementL / 1000) / 1e5;
  const advance = Math.max(0, comb.timing - comb.timingOpt);
  const mechanical = Math.max((bmep / c.designBmepBar) * (1 + 0.04 * advance), (rpm / c.redlineRpm) ** 2 * 0.85);

  const out: SimOutputs = {
    phase,
    rpm,
    torqueNm: brake,
    powerKw,
    boostBar: s.boostBar,
    railBar: s.railBar,
    fuelMg: fuel,
    fuelLph: (fuelGs * 3600) / DIESEL_DENSITY,
    bsfc: powerKw > 2 ? (fuelGs * 3600) / powerKw : null,
    egtC: s.egtC,
    coolantC: s.coolantC,
    lambda,
    afr: Number.isFinite(lambda) ? lambda * AFR_STOICH : Infinity,
    smokePct: smoke,
    loadTorqueNm: loadTorque,
    limiters: {
      injector,
      smoke: smokeLimited && fuel > 0,
      torque: torqueLimited,
      egtProtection,
      revLimiter,
      overboost,
    },
    restrictions: restrictions.sort((a, b) => b.torqueCutNm - a.torqueCutNm),
    demandTorqueNm: phase === 'off' && rpm <= 0 ? 0 : demandTorque,
    stress: {
      mechanical,
      thermal: s.egtC / c.egtLimitC,
      turbo: c.turbocharged ? s.boostBar / (c.maxBoostBar * 1.15) : 0,
      smoke: smoke / 100,
    },
    op: {
      pedalFuelMg: pedalFuel,
      idleFuelMg: idleFuel,
      smokeLimitFuelMg: smokeLimitFuel,
      lambdaMin,
      torqueLimitNm: torqueLimit,
      boostTargetBar: boostTarget,
      boostCapacityBar: capacity,
      timingDeg: comb.timing,
      timingOptimalDeg: comb.timingOpt,
      railTargetBar: railTarget,
      railRequestBar: railRequest,
      airMassMg: air,
      demandFuelMg: demandFuel,
    },
  };

  const state: SimState = {
    time: s.time + dt,
    phase,
    rpm: nextRpm,
    boostBar: nextBoost,
    railBar: Math.max(0, nextRail),
    egtC: nextEgt,
    coolantC: nextCoolant,
    idleIntegralMg: idleIntegral,
  };

  return { state, out };
}
