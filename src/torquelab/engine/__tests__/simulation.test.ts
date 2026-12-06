import { describe, expect, it } from 'vitest';
import { torqueAt } from '../models/referenceCurve';
import { fullLoadSweep } from '../simulation/sweep';
import { initialState, stepEngine } from '../simulation/model';
import { dyno, engine, fill1D, idle, model, run, scale2D, stock, withMaps } from './helpers';

describe('stock calibration — steady-state full load', () => {
  const sweep = fullLoadSweep(model(), [1750, 2000, 2250, 2500, 3000, 3500, 4000, 4500]);

  it('reproduces the rated torque curve within 5% from 1750 rpm up', () => {
    for (const p of sweep) {
      const ref = torqueAt(engine, p.rpm);
      expect(Math.abs(p.torqueNm - ref) / ref).toBeLessThan(0.05);
    }
  });

  it('peaks at the rated power (±5%) near the rated speed', () => {
    const peak = sweep.reduce((a, b) => (b.powerKw > a.powerKw ? b : a));
    expect(Math.abs(peak.powerKw - engine.rated.powerKw) / engine.rated.powerKw).toBeLessThan(0.05);
    expect(Math.abs(peak.rpm - engine.rated.powerRpm)).toBeLessThanOrEqual(500);
  });

  it('stays below the EGT limit with no protection or smoke', () => {
    for (const p of sweep) {
      expect(p.egtC).toBeLessThan(engine.limits.egtLimitC);
      expect(p.limiters.egtProtection).toBe(false);
      expect(p.smokePct).toBeLessThan(3);
    }
  });

  it('has a realistic best BSFC (195–225 g/kWh)', () => {
    const best = Math.min(...sweep.map((p) => p.bsfc ?? Infinity));
    expect(best).toBeGreaterThan(195);
    expect(best).toBeLessThan(225);
  });
});

describe('engine control', () => {
  it('starts and holds a stable idle', () => {
    const m = model();
    const { history } = run(m, { ignition: true, pedal: 0, load: 'neutral', dynoRpm: 0 }, 8);
    const settled = history.slice(-300).map((o) => o.rpm);
    for (const r of settled) expect(Math.abs(r - engine.limits.idleRpm)).toBeLessThan(25);
    expect(history.at(-1)!.phase).toBe('running');
    expect(history.at(-1)!.fuelLph).toBeLessThan(1.2);
  });

  it('holds a higher idle when cold', () => {
    const { state } = run(model(), { ignition: true, pedal: 0, load: 'neutral', dynoRpm: 0 }, 6, initialState({ warm: false }));
    expect(state.rpm).toBeGreaterThan(engine.limits.idleRpm + 60);
  });

  it('rev limiter caps a free rev near the redline', () => {
    const m = model();
    const { history } = run(m, { ignition: true, pedal: 1, load: 'neutral', dynoRpm: 0 }, 5, idle(m));
    const max = Math.max(...history.map((o) => o.rpm));
    expect(max).toBeLessThan(engine.limits.redlineRpm + 100);
    expect(history.some((o) => o.limiters.revLimiter)).toBe(true);
  });

  it('stops when the ignition is switched off', () => {
    const m = model();
    const { state } = run(m, { ignition: false, pedal: 0, load: 'neutral', dynoRpm: 0 }, 6, idle(m));
    expect(state.rpm).toBe(0);
    expect(state.phase).toBe('off');
  });

  it('does not mutate the state it is given', () => {
    const m = model();
    const s = idle(m);
    const copy = structuredClone(s);
    stepEngine(m, s, dyno(2000), 0.01);
    expect(s).toEqual(copy);
  });
});

describe('physical constraints on calibration changes', () => {
  it('more fuel without more air is capped by the smoke limiter', () => {
    const cal = stock();
    const tuned = withMaps(cal, { injectionQuantity: scale2D(cal.maps.injectionQuantity, 1.3) });
    const base = run(model(), dyno(2000), 6, idle(model())).out;
    const out = run(model(tuned), dyno(2000), 6, idle(model(tuned))).out;
    expect(out.limiters.smoke || out.limiters.torque).toBe(true);
    // The torque limiter still applies — no free horsepower.
    expect(out.torqueNm).toBeLessThanOrEqual(cal.maps.torqueLimiter.values[5] + 1);
    expect(out.torqueNm).toBeLessThan(base.torqueNm * 1.05);
  });

  it('removing the smoke and torque limits trades smoke and EGT for diminishing torque', () => {
    const cal = stock();
    const open = withMaps(cal, {
      injectionQuantity: scale2D(cal.maps.injectionQuantity, 1.4),
      smokeLimiter: fill1D(cal.maps.smokeLimiter, 0.9),
      torqueLimiter: fill1D(cal.maps.torqueLimiter, 2000),
    });
    const base = run(model(), dyno(2000), 8, idle(model())).out;
    const { history } = run(model(open), dyno(2000), 10, idle(model(open)));
    const out = history.at(-1)!;
    expect(Math.max(...history.map((o) => o.smokePct))).toBeGreaterThan(20);
    expect(history.some((o) => o.limiters.egtProtection)).toBe(true);
    // 40% more fuel must yield clearly less than 40% more torque.
    expect(out.torqueNm / base.torqueNm).toBeLessThan(1.25);
  });

  it('the torque limiter caps brake torque', () => {
    const cal = stock();
    const capped = withMaps(cal, { torqueLimiter: fill1D(cal.maps.torqueLimiter, 250) });
    const out = run(model(capped), dyno(2000), 6, idle(model(capped))).out;
    expect(out.torqueNm).toBeLessThanOrEqual(251);
    expect(out.limiters.torque).toBe(true);
  });

  it('boost beyond the turbo spec flags overboost and raises turbo stress', () => {
    const cal = stock();
    const boosted = withMaps(cal, { boostTarget: scale2D(cal.maps.boostTarget, 1.3) });
    const { history } = run(model(boosted), dyno(2500), 8, idle(model(boosted)));
    expect(history.some((o) => o.limiters.overboost)).toBe(true);
    expect(history.at(-1)!.stress.turbo).toBeGreaterThan(1);
  });

  it('retarded injection timing raises EGT and lowers efficiency', () => {
    const cal = stock();
    const t = cal.maps.injectionTiming;
    const retarded = withMaps(cal, { injectionTiming: { ...t, values: t.values.map((r) => r.map((v) => v - 8)) } });
    const base = run(model(), dyno(2500, 0.6), 8, idle(model())).out;
    const late = run(model(retarded), dyno(2500, 0.6), 8, idle(model(retarded))).out;
    expect(late.egtC).toBeGreaterThan(base.egtC + 30);
    expect(late.torqueNm).toBeLessThan(base.torqueNm);
  });

  it('turbo lag: on a fast tip-in the smoke limiter holds fuel until boost builds', () => {
    const m = model();
    const start = run(m, dyno(1800, 0.1), 5, idle(m)).state;
    const { history } = run(m, dyno(1800, 1), 3, start);
    expect(history[5].limiters.smoke).toBe(true);
    expect(history[5].torqueNm).toBeLessThan(history.at(-1)!.torqueNm * 0.8);
  });

  it('fuel consumption rises with load', () => {
    const m = model();
    const light = run(m, dyno(2000, 0.3), 5, idle(m)).out;
    const heavy = run(m, dyno(2000, 1), 5, idle(m)).out;
    expect(heavy.fuelLph).toBeGreaterThan(light.fuelLph * 1.5);
  });
});
