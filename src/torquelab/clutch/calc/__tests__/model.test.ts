import { describe, expect, it } from 'vitest';
import { MODEL_DEFAULTS, clampInner, engagementState, modelReadouts, sectionLayout } from '../model';

const full = { ...MODEL_DEFAULTS, engagement: 1 };

describe('model readouts', () => {
  it('fully engaged reference clutch matches the lesson values', () => {
    const r = modelReadouts(full);
    expect(r.ro).toBeCloseTo(0.125, 12);
    expect(r.ri).toBeCloseTo(0.075, 12);
    expect(r.rm).toBeCloseTo(0.1, 12);
    expect(r.n).toBe(2);
    expect(r.fLimit).toBeCloseTo(1200, 9);
    expect(r.torque).toBeCloseTo(240, 9);
    expect(r.pressure).toBeCloseTo(127323.95, 1);
  });
  it('uniform pressure gives the larger mean radius and torque', () => {
    const r = modelReadouts({ ...full, theory: 'uniformPressure' });
    expect(r.rm).toBeCloseTo(0.1020833, 6);
    expect(r.torque).toBeGreaterThan(240);
  });
  it('clamping force, and so torque, scale with engagement', () => {
    expect(modelReadouts({ ...full, engagement: 0.5 }).torque).toBeCloseTo(120, 9);
    const off = modelReadouts({ ...full, engagement: 0 });
    expect(off.torque).toBe(0);
    expect(off.pressure).toBe(0);
  });
  it('clamps the inner diameter so the ring stays valid', () => {
    expect(clampInner(250, 260)).toBe(230);
    expect(clampInner(250, 20)).toBe(80);
    expect(() => modelReadouts({ ...full, diMm: 400 })).not.toThrow();
  });
});

describe('engagement state', () => {
  it('names the three states', () => {
    expect(engagementState(1)).toBe('engaged');
    expect(engagementState(0)).toBe('disengaged');
    expect(engagementState(0.4)).toBe('slipping');
  });
});

describe('section layout (diaphragm lever)', () => {
  it('engaged: no gaps, disc against the flywheel', () => {
    const l = sectionLayout(250, 150, 1);
    expect(l.gap).toBeCloseTo(0, 9);
    expect(l.discX).toBe(l.flywheelFaceX);
    expect(l.ppX).toBeCloseTo(l.flywheelFaceX + 2 * l.facing + l.carrier, 9);
  });
  it('disengaging moves the finger tips towards the flywheel and the pressure plate away from it', () => {
    const on = sectionLayout(250, 150, 1);
    const off = sectionLayout(250, 150, 0);
    expect(off.tip.x).toBeLessThan(on.tip.x);
    expect(off.rim.x).toBeGreaterThan(on.rim.x);
    expect(off.ppX).toBeGreaterThan(on.ppX);
    expect(off.gap).toBeGreaterThan(1);
    // The disc floats midway, so both interfaces open equally
    expect(off.discX - off.flywheelFaceX).toBeCloseTo(off.gap, 9);
  });
  it('the pivot does not move', () => {
    expect(sectionLayout(250, 150, 0).pivot).toEqual(sectionLayout(250, 150, 1).pivot);
  });
  it('facing heights follow the diameters', () => {
    const l = sectionLayout(300, 200, 1);
    expect(l.RO).toBeCloseTo(150 * 0.72, 9);
    expect(l.RI).toBeCloseTo(100 * 0.72, 9);
  });
});
