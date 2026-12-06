/**
 * Runs a virtual dyno test. Both test types drive the same time-stepped
 * engine model as the live simulator; only the way the dyno loads the engine
 * and takes its readings differs.
 *
 * Step test   — a speed-controlled absorber holds each speed until boost and
 *               temperatures settle; torque is read at the crankshaft
 *               (engine measured, wheel figures estimated from the
 *               drivetrain loss model).
 * Ramp test   — the engine accelerates a drum of known inertia through the
 *               drivetrain. The dyno measures drum acceleration (and absorber
 *               torque, if one is used): power = J·α·ω. Engine power is
 *               back-calculated by adding the drivetrain losses and the power
 *               spent accelerating the vehicle's own rotating parts
 *               (wheel measured, engine estimated).
 *
 * Measurement noise, when enabled, is applied to the dyno's readings only.
 * `actual` on every point is the engine's true, noise-free output.
 */
import type { Calibration, EngineProfile } from '@/torquelab/types';
import { specFingerprint } from '../calibration/stock';
import { createEngineModel, initialState, stepEngine, type EngineModel } from '../simulation/model';
import { SWEEP_WARMUP_S, fullLoadSweep } from '../simulation/sweep';
import type { SimInputs, SimOutputs, SimState } from '../simulation/types';
import { normaliseDynoConfig, stepTestRpms } from './config';
import { FA_VALID, correctionFactor } from './correction';
import {
  RAD_S_PER_RPM,
  coupledAcceleration,
  engineTorqueFromDrum,
  reflectedInertia,
  wheelTorqueSteady,
} from './drivetrain';
import { createNoise } from './noise';
import { dominantLimiter, summariseDyno } from './summary';
import type { CorrectionValidity, DynoConfig, DynoPoint, DynoRunResult, DynoTraceSample, PowerReading } from './types';

const DT = 0.01;
/** Engine held below the start speed at part load before the ramp, s */
export const RAMP_PREROLL_S = 3;
/** The pedal goes down this far below the start speed so logging starts mid-ramp, rpm */
export const RAMP_RUN_IN_RPM = 300;
const RAMP_PREROLL_PEDAL = 0.2;
/** A ramp that has not reached the end speed after this long is abandoned, s */
const RAMP_TIMEOUT_S = 90;
const TRACE_EVERY_S = 0.1;

const kw = (torqueNm: number, rpm: number) => (torqueNm * rpm) / 9549.3;
const reading = (torqueNm: number, rpm: number): PowerReading => ({ torqueNm, powerKw: kw(torqueNm, rpm) });

function advance(model: EngineModel, s: SimState, input: SimInputs, seconds: number): SimState {
  let state = s;
  for (let t = 0; t < seconds - 1e-9; t += DT) state = stepEngine(model, state, input, DT).state;
  return state;
}

interface PointExtras {
  /** True engine speed (the point's `rpm` is the dyno's reading of it) */
  trueRpm: number;
  out: Pick<SimOutputs, 'boostBar' | 'egtC' | 'lambda' | 'smokePct' | 'fuelMg' | 'restrictions'>;
  actualTorqueNm: number;
  rawEngineTorqueNm: number;
  wheelTorqueNm: number;
  inertiaNm: number;
  lossNm: number;
  accelRpmS: number;
}

function makePoint(model: EngineModel, cfg: DynoConfig, rpm: number, x: PointExtras, fa: number[]): DynoPoint {
  const corr = correctionFactor(cfg.correction, {
    ambient: cfg.ambient,
    turbocharged: model.c.turbocharged,
    fuelMg: x.out.fuelMg,
    cylinders: model.c.cylinders,
    displacementL: model.c.displacementL,
    boostBar: x.out.boostBar,
  });
  if (cfg.correction !== 'none') fa.push(corr.fa);
  return {
    rpm,
    actual: reading(x.actualTorqueNm, x.trueRpm),
    rawEngine: reading(x.rawEngineTorqueNm, rpm),
    correctedEngine: reading(x.rawEngineTorqueNm * corr.cf, rpm),
    wheel: reading(x.wheelTorqueNm, rpm),
    correctionFactor: corr.cf,
    inertiaPowerKw: kw(x.inertiaNm, rpm),
    drivetrainLossKw: kw(x.lossNm, rpm),
    accelRpmS: x.accelRpmS,
    boostBar: x.out.boostBar,
    egtC: x.out.egtC,
    lambda: x.out.lambda,
    smokePct: x.out.smokePct,
    fuelMg: x.out.fuelMg,
    limiter: dominantLimiter(x.out.restrictions),
    restrictions: x.out.restrictions,
  };
}

// ── Step test ─────────────────────────────────────────────────────────────
function runStep(p: EngineProfile, model: EngineModel, cfg: DynoConfig) {
  const noise = createNoise(cfg.noise);
  const rpms = stepTestRpms(cfg);
  const sweep = fullLoadSweep(model, rpms, cfg.pedalPct / 100, cfg.settleS);
  const fa: number[] = [];
  const points = sweep.map((sp) => {
    // The absorber's load cell reads crank torque; the speed pickup reads rpm.
    const rpmRead = sp.rpm + noise.speed();
    const torqueRead = sp.torqueNm * noise.torque();
    const wheel = wheelTorqueSteady(cfg.drivetrain, rpmRead, torqueRead);
    return makePoint(model, cfg, rpmRead, {
      trueRpm: sp.rpm,
      out: sp,
      actualTorqueNm: sp.torqueNm,
      rawEngineTorqueNm: torqueRead,
      wheelTorqueNm: wheel.wheelTorqueNm,
      inertiaNm: 0,
      lossNm: wheel.lossNm,
      accelRpmS: 0,
    }, fa);
  });
  return { points, fa, trace: [] as DynoTraceSample[], durationS: rpms.length * cfg.settleS, incomplete: false };
}

// ── Ramp (inertia) test ───────────────────────────────────────────────────
interface RampSample {
  rpmRead: number;
  rpm: number;
  alpha: number;
  drumTorqueRead: number;
  actualTorqueNm: number;
  out: SimOutputs;
}

function runRamp(p: EngineProfile, model: EngineModel, cfg: DynoConfig) {
  const noise = createNoise(cfg.noise);
  const { drivetrain: dt, drum } = cfg;
  const pedal = cfg.pedalPct / 100;
  const maxAlpha = cfg.rampLimitRpmS === null ? null : cfg.rampLimitRpmS * RAD_S_PER_RPM;

  // Warm up at idle, then cruise at part load just below the start speed.
  let state = advance(model, initialState({ warm: true, ambientC: model.c.ambientC }), { ignition: true, pedal: 0, load: 'neutral', dynoRpm: 0 }, SWEEP_WARMUP_S);
  const runIn = Math.max(p.limits.idleRpm + 50, cfg.startRpm - RAMP_RUN_IN_RPM);
  state = advance(model, state, { ignition: true, pedal: RAMP_PREROLL_PEDAL, load: 'dyno', dynoRpm: runIn }, RAMP_PREROLL_S);

  // Pedal down: engine, drivetrain and drum now accelerate together.
  const samples: RampSample[] = [];
  const trace: DynoTraceSample[] = [];
  let t = 0;
  let tStart: number | null = null;
  let nextTrace = 0;
  let stalled = 0;
  let externalLoadNm = 0;
  while (t < RAMP_TIMEOUT_S) {
    const rpm = state.rpm;
    const { state: next, out } = stepEngine(model, state, { ignition: true, pedal, load: 'external', dynoRpm: 0, externalLoadNm }, DT);
    const step = coupledAcceleration(dt, drum, rpm, out.torqueNm, maxAlpha);
    externalLoadNm = out.torqueNm - reflectedInertia(dt, drum).engine * step.alpha;
    state = { ...next, rpm: rpm + (step.alpha / RAD_S_PER_RPM) * DT };
    t += DT;

    if (rpm >= cfg.startRpm) {
      tStart ??= t - DT;
      // The dyno sees drum speed (→ acceleration) and absorber torque.
      const drumTorqueRead = step.drumTorqueNm * noise.torque();
      const rpmRead = rpm + noise.speed();
      samples.push({ rpmRead, rpm, alpha: step.alpha, drumTorqueRead, actualTorqueNm: out.torqueNm, out });
      if (t - tStart >= nextTrace - 1e-9) {
        trace.push({ t: t - tStart, rpm: rpmRead, wheelKw: kw(drumTorqueRead, rpm), boostBar: out.boostBar });
        nextTrace += TRACE_EVERY_S;
      }
    }
    if (rpm >= cfg.endRpm) break;
    stalled = step.alpha <= 0 ? stalled + DT : 0;
    if (stalled > 1) break;
  }

  // Average samples into speed bins, as dyno software does.
  const fa: number[] = [];
  const points: DynoPoint[] = [];
  for (let lo = cfg.startRpm; lo < cfg.endRpm; lo += cfg.binRpm) {
    const hi = Math.min(cfg.endRpm, lo + cfg.binRpm);
    // Bins follow true speed, so noise never changes which engine samples are averaged;
    // the point's displayed speed is still the dyno's (noisy) reading.
    const bin = samples.filter((s) => s.rpm >= lo && (s.rpm < hi || (hi === cfg.endRpm && s.rpm <= hi)));
    if (bin.length === 0) continue;
    const mean = (f: (s: RampSample) => number) => bin.reduce((a, s) => a + f(s), 0) / bin.length;
    const rpm = mean((s) => s.rpmRead);
    const alpha = mean((s) => s.alpha);
    const drumTorque = mean((s) => s.drumTorqueRead);
    const back = engineTorqueFromDrum(dt, drum, rpm, drumTorque, alpha);
    const mid = bin[Math.floor(bin.length / 2)].out;
    points.push(
      makePoint(model, cfg, rpm, {
        trueRpm: mean((s) => s.rpm),
        out: {
          boostBar: mean((s) => s.out.boostBar),
          egtC: mean((s) => s.out.egtC),
          lambda: mean((s) => s.out.lambda),
          smokePct: mean((s) => s.out.smokePct),
          fuelMg: mean((s) => s.out.fuelMg),
          restrictions: mid.restrictions,
        },
        actualTorqueNm: mean((s) => s.actualTorqueNm),
        rawEngineTorqueNm: back.engineTorqueNm,
        wheelTorqueNm: drumTorque,
        inertiaNm: back.inertiaNm,
        lossNm: back.lossNm,
        accelRpmS: alpha / RAD_S_PER_RPM,
      }, fa),
    );
  }
  const reachedEnd = samples.length > 0 && samples[samples.length - 1].rpm >= cfg.endRpm - cfg.binRpm;
  const durationS = tStart === null ? 0 : t - tStart;
  return { points, fa, trace, durationS, incomplete: !reachedEnd };
}

export function runDyno(p: EngineProfile, cal: Calibration, config: DynoConfig): DynoRunResult {
  const cfg = normaliseDynoConfig(p, config);
  const model = createEngineModel(p, cal, cfg.ambient);
  const r = cfg.testType === 'step' ? runStep(p, model, cfg) : runRamp(p, model, cfg);
  const correction: CorrectionValidity = r.fa.length
    ? { inRange: r.fa.every((f) => f >= FA_VALID[0] && f <= FA_VALID[1]), minFa: Math.min(...r.fa), maxFa: Math.max(...r.fa) }
    : { inRange: true, minFa: 1, maxFa: 1 };
  return {
    config: cfg,
    engine: { id: p.id, code: p.code, turbocharged: model.c.turbocharged, specFingerprint: specFingerprint(p) },
    calibration: { id: cal.id, name: cal.name, stock: cal.stock },
    basis: cfg.testType === 'step' ? { engine: 'measured', wheel: 'estimated' } : { engine: 'estimated', wheel: 'measured' },
    points: r.points,
    summary: summariseDyno(r.points),
    correction,
    trace: r.trace,
    durationS: r.durationS,
    incomplete: r.incomplete,
  };
}
