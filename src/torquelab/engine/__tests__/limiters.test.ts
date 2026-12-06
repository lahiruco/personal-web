/**
 * Limiter interactions: which constraint restricts torque, by how much, and
 * that hardware limits (set in the engine specification) cannot be passed by
 * any calibration value.
 */
import { describe, expect, it } from 'vitest';
import type { EngineProfile } from '@/torquelab/types';
import { fullRange, offsetCells, setCells } from '../calibration/mapOps';
import { dyno, engine, fill1D, idle, model, run, scale2D, stock, withMaps } from './helpers';
import type { Restriction, SimOutputs } from '../simulation/types';

const settle = (cal = stock(), rpm = 2000, p: EngineProfile = engine, seconds = 8) => {
  const m = model(cal, p);
  return run(m, dyno(rpm), seconds, idle(m)).out;
};
const find = (out: SimOutputs, id: Restriction['id']) => out.restrictions.find((r) => r.id === id);
const FUEL_PATH = ['revLimiter', 'injector', 'smoke', 'torque', 'egtProtection'];

describe('limiting factors', () => {
  it('stock calibration at steady full load is not held back by any fuel-path limiter', () => {
    const out = settle();
    expect(out.restrictions.filter((r) => FUEL_PATH.includes(r.id))).toEqual([]);
    expect(out.demandTorqueNm).toBeCloseTo(out.torqueNm, 3);
  });

  it('reports the smoke limiter during turbo lag, with the fuel and torque it removes', () => {
    const m = model();
    const { history } = run(m, dyno(2000), 0.4, run(m, dyno(2000, 0), 3, idle(m)).state);
    const lag = history.find((o) => o.limiters.smoke)!;
    expect(lag).toBeDefined();
    const smoke = find(lag, 'smoke')!;
    expect(smoke.kind).toBe('ecu');
    expect(smoke.fuelCutMg).toBeGreaterThan(5);
    expect(smoke.allowed).toBeCloseTo(lag.op.smokeLimitFuelMg, 6);
    expect(lag.fuelMg).toBeCloseTo(lag.op.smokeLimitFuelMg, 6);
    // the cause is visible too: boost is still building
    expect(find(lag, 'turboLag')).toBeDefined();
  });

  it('attributes a torque limiter cut exactly: demanded − delivered', () => {
    const cal = withMaps(stock(), { torqueLimiter: fill1D(stock().maps.torqueLimiter, 250) });
    const out = settle(cal);
    const tl = find(out, 'torque')!;
    expect(out.torqueNm).toBeCloseTo(250, 0);
    expect(tl.allowed).toBe(250);
    expect(tl.torqueCutNm).toBeCloseTo(out.demandTorqueNm - out.torqueNm, 1);
    expect(out.restrictions[0].id).toBe('torque'); // largest cut first
  });

  // Not exact: trimming an over-rich mixture also raises combustion efficiency,
  // so individual cuts can add up to slightly more than the net torque withheld.
  it('stage cuts account for the torque withheld when several limiters act', () => {
    const s = stock();
    const cal = withMaps(s, {
      injectionQuantity: scale2D(s.maps.injectionQuantity, 1.6),
      torqueLimiter: fill1D(s.maps.torqueLimiter, 330),
    });
    const out = settle(cal, 1500);
    const cuts = out.restrictions.filter((r) => FUEL_PATH.includes(r.id));
    expect(cuts.length).toBeGreaterThanOrEqual(1);
    const total = cuts.reduce((a, r) => a + r.torqueCutNm, 0);
    expect(total).toBeGreaterThan(0);
    const withheld = out.demandTorqueNm - out.torqueNm;
    expect(Math.abs(total - withheld)).toBeLessThan(0.1 * withheld);
  });
});

describe('hardware limits from the engine specification', () => {
  it('injectors cap fuel no matter what the map asks for', () => {
    const s = stock();
    const cal = withMaps(s, {
      injectionQuantity: setCells(s.maps.injectionQuantity, fullRange(s.maps.injectionQuantity), 120),
      torqueLimiter: fill1D(s.maps.torqueLimiter, 2000),
      smokeLimiter: fill1D(s.maps.smokeLimiter, 0.8),
    });
    const out = settle(cal, 2500);
    const inj = find(out, 'injector')!;
    expect(inj.kind).toBe('hardware');
    expect(inj.allowed).toBe(engine.hardware.injectorMaxMg);
    expect(out.op.demandFuelMg).toBeGreaterThan(engine.hardware.injectorMaxMg);
    expect(out.fuelMg).toBeLessThanOrEqual(engine.hardware.injectorMaxMg + 1e-9);
  });

  it('a smaller injector limit in the spec lowers achievable torque', () => {
    const small: EngineProfile = { ...engine, hardware: { ...engine.hardware, injectorMaxMg: 45 } };
    const out = settle(stock(), 2000, small);
    expect(out.fuelMg).toBeLessThanOrEqual(45 + 1e-9);
    expect(out.torqueNm).toBeLessThan(settle().torqueNm - 30);
    expect(out.limiters.injector).toBe(true);
  });

  it('boost never exceeds the compressor limit, and the unreachable target is reported', () => {
    const s = stock();
    const cal = withMaps(s, { boostTarget: offsetCells(s.maps.boostTarget, fullRange(s.maps.boostTarget), 2) });
    const m = model(cal);
    const { history } = run(m, dyno(3000), 10, idle(m));
    expect(Math.max(...history.map((o) => o.boostBar))).toBeLessThanOrEqual(engine.hardware.turboMaxBoostBar + 1e-9);
    const tc = find(history[history.length - 1], 'turboCapacity')!;
    expect(tc.requested).toBeGreaterThan(tc.allowed);
    expect(tc.allowed).toBeLessThanOrEqual(engine.hardware.turboMaxBoostBar);
    expect(tc.torqueCutNm).toBe(0); // indirect: air, not fuel
  });

  it('rail pressure requests above the pump maximum are capped and reported', () => {
    const s = stock();
    const cal = withMaps(s, { railPressure: setCells(s.maps.railPressure, fullRange(s.maps.railPressure), 2600) });
    const out = settle(cal);
    expect(out.railBar).toBeLessThanOrEqual(engine.fuelSystem.maxRailPressureBar + 1);
    expect(find(out, 'railCapacity')?.allowed).toBe(engine.fuelSystem.maxRailPressureBar);
  });

  it('the design torque limit sets mechanical stress', () => {
    const weak: EngineProfile = { ...engine, hardware: { ...engine.hardware, designTorqueNm: 300 } };
    expect(settle(stock(), 2000, weak).stress.mechanical).toBeGreaterThan(1);
    expect(settle().stress.mechanical).toBeLessThan(1);
  });

  it('profiles saved without hardware limits fall back to derived defaults', () => {
    const { hardware: _omit, ...legacy } = engine;
    const out = settle(stock(), 2000, legacy as EngineProfile);
    expect(out.torqueNm).toBeCloseTo(settle().torqueNm, -1);
  });
});

describe('environment', () => {
  it('hot, thin air reduces the air mass and so the smoke-limited fuel', async () => {
    const { createEngineModel, initialState } = await import('../simulation/model');
    const cal = stock();
    const mk = (ambientC: number, ambientPressureBar: number) => createEngineModel(engine, cal, { ambientC, ambientPressureBar });
    const air = (m: ReturnType<typeof mk>) => run(m, dyno(2000), 8, run(m, { ignition: true, pedal: 0, load: 'neutral', dynoRpm: 0 }, 3, initialState({ warm: true })).state).out.op.airMassMg;
    expect(air(mk(40, 0.85))).toBeLessThan(air(mk(25, 1.01325)) * 0.9);
  });
});
