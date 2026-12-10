import { describe, expect, it } from 'vitest';
import {
  ClutchInputError,
  SINGLE_PLATE_INTERFACES,
  annularArea,
  annularAreaFromDiameters,
  averagePressure,
  coefficientOfFriction,
  frictionForce,
  fromSI,
  identicalSpringsForce,
  interfacesFromStack,
  meanRadius,
  meanRadiusFromDiameters,
  meanRadiusUniformPressure,
  meanRadiusUniformWear,
  requiredClampForce,
  requiredFrictionCoefficient,
  requiredInterfaces,
  rpmToRadPerSec,
  radPerSecToRpm,
  safetyFactor,
  slipCondition,
  slipEnergyLinear,
  slipPower,
  springForce,
  toSI,
  torqueCapacity,
  totalFrictionForce,
  totalSpringForce,
  uniformWearMaxPressure,
  uniformWearPressureAt,
} from '../index';

// Reference clutch used throughout the lesson (educational example):
// Do = 250 mm, Di = 150 mm → Ro = 0.125 m, Ri = 0.075 m
const RO = 0.125;
const RI = 0.075;

describe('units', () => {
  it('converts lengths, areas, pressures and stiffness to SI', () => {
    expect(toSI.length(250, 'mm')).toBeCloseTo(0.25, 12);
    expect(toSI.area(1, 'mm²')).toBe(1e-6);
    expect(toSI.pressure(1, 'N/mm²')).toBe(1e6);
    expect(toSI.pressure(1, 'MPa')).toBe(toSI.pressure(1, 'N/mm²'));
    expect(toSI.stiffness(25, 'N/mm')).toBe(25000);
    expect(toSI.force(4, 'kN')).toBe(4000);
  });
  it('round-trips every unit', () => {
    for (const u of ['m', 'mm', 'cm'] as const) expect(fromSI.length(toSI.length(123.4, u), u)).toBeCloseTo(123.4, 10);
    for (const u of ['m²', 'mm²', 'cm²'] as const) expect(fromSI.area(toSI.area(98.7, u), u)).toBeCloseTo(98.7, 10);
    for (const u of ['Pa', 'kPa', 'MPa', 'N/mm²', 'bar'] as const) expect(fromSI.pressure(toSI.pressure(0.35, u), u)).toBeCloseTo(0.35, 10);
  });
  it('converts rpm to rad/s', () => {
    expect(rpmToRadPerSec(60)).toBeCloseTo(2 * Math.PI, 12);
    expect(radPerSecToRpm(rpmToRadPerSec(1500))).toBeCloseTo(1500, 9);
  });
});

describe('friction', () => {
  it('F = μ·Fn', () => {
    expect(frictionForce(0.3, 4000)).toBeCloseTo(1200, 9);
    expect(frictionForce(0, 4000)).toBe(0);
  });
  it('μ = F / Fn inverts F = μ·Fn', () => {
    expect(coefficientOfFriction(frictionForce(0.35, 2500), 2500)).toBeCloseTo(0.35, 12);
  });
  it('rejects a zero normal force when solving for μ', () => {
    expect(() => coefficientOfFriction(100, 0)).toThrow(ClutchInputError);
  });
  it('total friction force multiplies by interfaces, not plates', () => {
    expect(totalFrictionForce(2, 0.3, 4000)).toBeCloseTo(2400, 9);
  });
  it('rejects negative inputs', () => {
    expect(() => frictionForce(-0.1, 10)).toThrow(ClutchInputError);
    expect(() => frictionForce(0.3, -10)).toThrow(ClutchInputError);
    expect(() => frictionForce(Number.NaN, 10)).toThrow(ClutchInputError);
  });
});

describe('springs', () => {
  it('Fs = k·x in SI', () => {
    // 30 N/mm compressed 8 mm = 240 N
    expect(springForce(toSI.stiffness(30, 'N/mm'), toSI.length(8, 'mm'))).toBeCloseTo(240, 9);
  });
  it('total of mixed springs is their sum', () => {
    expect(totalSpringForce([400, 410, 395, 405])).toBe(1610);
  });
  it('identical springs: N·k·x', () => {
    expect(identicalSpringsForce(9, 30000, 0.008)).toBeCloseTo(2160, 9);
    expect(identicalSpringsForce(9, 30000, 0.008)).toBeCloseTo(totalSpringForce(Array(9).fill(springForce(30000, 0.008))), 9);
  });
  it('rejects fractional or zero spring counts and empty lists', () => {
    expect(() => identicalSpringsForce(0, 1, 1)).toThrow(ClutchInputError);
    expect(() => identicalSpringsForce(2.5, 1, 1)).toThrow(ClutchInputError);
    expect(() => totalSpringForce([])).toThrow(ClutchInputError);
  });
});

describe('annular area', () => {
  it('A = π(Ro² − Ri²)', () => {
    expect(annularArea(RO, RI)).toBeCloseTo(Math.PI * 0.01, 12); // 0.031416 m²
    expect(fromSI.area(annularArea(RO, RI), 'mm²')).toBeCloseTo(31415.93, 1);
  });
  it('diameter form gives the same area', () => {
    expect(annularAreaFromDiameters(0.25, 0.15)).toBeCloseTo(annularArea(RO, RI), 14);
  });
  it('Ri = 0 gives a full disc', () => {
    expect(annularArea(0.1, 0)).toBeCloseTo(Math.PI * 0.01, 14);
  });
  it('rejects Ri ≥ Ro', () => {
    expect(() => annularArea(0.1, 0.1)).toThrow(ClutchInputError);
    expect(() => annularArea(0.1, 0.12)).toThrow(ClutchInputError);
    expect(() => annularArea(0, 0)).toThrow(ClutchInputError);
  });
});

describe('mean radius', () => {
  it('uniform pressure: ⅔(Ro³ − Ri³)/(Ro² − Ri²)', () => {
    expect(meanRadiusUniformPressure(RO, RI)).toBeCloseTo(0.1020833, 6);
  });
  it('uniform wear: (Ro + Ri)/2', () => {
    expect(meanRadiusUniformWear(RO, RI)).toBe(0.1);
  });
  it('diameter forms match the radius forms', () => {
    // Rm = (1/3)(Do³ − Di³)/(Do² − Di²) and (Do + Di)/4
    const Do = 0.25;
    const Di = 0.15;
    expect((1 / 3) * ((Do ** 3 - Di ** 3) / (Do ** 2 - Di ** 2))).toBeCloseTo(meanRadiusUniformPressure(RO, RI), 14);
    expect((Do + Di) / 4).toBeCloseTo(meanRadiusUniformWear(RO, RI), 14);
    expect(meanRadiusFromDiameters(Do, Di, 'uniformPressure')).toBeCloseTo(meanRadiusUniformPressure(RO, RI), 14);
    expect(meanRadiusFromDiameters(Do, Di, 'uniformWear')).toBeCloseTo(meanRadiusUniformWear(RO, RI), 14);
  });
  it('uniform pressure is never smaller than uniform wear', () => {
    for (let ri = 0; ri < 0.2; ri += 0.005) {
      expect(meanRadiusUniformPressure(0.2, ri)).toBeGreaterThanOrEqual(meanRadiusUniformWear(0.2, ri) - 1e-15);
    }
  });
  it('both tend to the ring radius as the ring becomes thin', () => {
    const r = 0.1;
    const mid = r + 0.5e-6;
    expect(meanRadiusUniformPressure(r + 1e-6, r)).toBeCloseTo(mid, 9);
    expect(meanRadiusUniformWear(r + 1e-6, r)).toBeCloseTo(mid, 12);
  });
  it('full disc under uniform pressure: Rm = ⅔R', () => {
    expect(meanRadiusUniformPressure(0.15, 0)).toBeCloseTo(0.1, 14);
  });
  it('selects the theory by name', () => {
    expect(meanRadius(RO, RI, 'uniformWear')).toBe(0.1);
  });
});

describe('torque capacity and its inversions', () => {
  it('reference clutch: n=2, μ=0.3, W=4000 N', () => {
    expect(torqueCapacity(2, 0.3, 4000, meanRadiusUniformWear(RO, RI))).toBeCloseTo(240, 9);
    expect(torqueCapacity(2, 0.3, 4000, meanRadiusUniformPressure(RO, RI))).toBeCloseTo(245, 9);
  });
  it('torque scales linearly with n, μ, W and Rm', () => {
    const base = torqueCapacity(2, 0.3, 4000, 0.1);
    expect(torqueCapacity(4, 0.3, 4000, 0.1)).toBeCloseTo(2 * base, 9);
    expect(torqueCapacity(2, 0.6, 4000, 0.1)).toBeCloseTo(2 * base, 9);
    expect(torqueCapacity(2, 0.3, 8000, 0.1)).toBeCloseTo(2 * base, 9);
    expect(torqueCapacity(2, 0.3, 4000, 0.2)).toBeCloseTo(2 * base, 9);
  });
  it('W, μ and n round-trip through T', () => {
    const T = torqueCapacity(2, 0.32, 5200, 0.098);
    expect(requiredClampForce(T, 2, 0.32, 0.098)).toBeCloseTo(5200, 8);
    expect(requiredFrictionCoefficient(T, 2, 5200, 0.098)).toBeCloseTo(0.32, 12);
    expect(requiredInterfaces(T, 0.32, 5200, 0.098).exact).toBeCloseTo(2, 12);
    expect(requiredInterfaces(T, 0.32, 5200, 0.098).practical).toBe(2);
  });
  it('required W for 200 N·m (μ 0.3, n 2, Rm 0.1 m) is 3333 N', () => {
    expect(requiredClampForce(200, 2, 0.3, 0.1)).toBeCloseTo(3333.333, 3);
  });
  it('required n rounds up, never down', () => {
    const r = requiredInterfaces(500, 0.3, 4000, 0.1); // 4.1667
    expect(r.exact).toBeCloseTo(4.1667, 4);
    expect(r.practical).toBe(5);
    expect(requiredInterfaces(1, 0.3, 4000, 0.1).practical).toBe(1);
  });
  it('rejects non-integer or zero interfaces', () => {
    expect(() => torqueCapacity(1.5, 0.3, 4000, 0.1)).toThrow(ClutchInputError);
    expect(() => torqueCapacity(0, 0.3, 4000, 0.1)).toThrow(ClutchInputError);
  });
  it('rejects zero divisors', () => {
    expect(() => requiredClampForce(200, 2, 0, 0.1)).toThrow(ClutchInputError);
    expect(() => requiredFrictionCoefficient(200, 2, 4000, 0)).toThrow(ClutchInputError);
  });
});

describe('interfaces from construction', () => {
  it('single-plate clutch has two interfaces', () => {
    expect(SINGLE_PLATE_INTERFACES).toBe(2);
  });
  it('multi-plate stacks: driving + driven − 1', () => {
    expect(interfacesFromStack(3, 2)).toBe(4); // flywheel, intermediate plate, pressure plate + 2 discs
    expect(interfacesFromStack(5, 4)).toBe(8);
    expect(interfacesFromStack(4, 4)).toBe(7);
  });
  it('rejects stacks that cannot alternate', () => {
    expect(() => interfacesFromStack(5, 2)).toThrow(ClutchInputError);
    expect(() => interfacesFromStack(0, 1)).toThrow(ClutchInputError);
  });
});

describe('pressure', () => {
  it('average pressure on one face', () => {
    const p = averagePressure(4000, annularArea(RO, RI));
    expect(p).toBeCloseTo(127323.95, 1);
    expect(fromSI.pressure(p, 'N/mm²')).toBeCloseTo(0.1273, 4);
  });
  it('mm-based route gives the same answer as SI route', () => {
    const areaMm2 = Math.PI * (125 ** 2 - 75 ** 2);
    expect(4000 / areaMm2).toBeCloseTo(fromSI.pressure(averagePressure(4000, annularArea(RO, RI)), 'N/mm²'), 12);
  });
  it('uniform wear: p·r is constant and peaks at Ri', () => {
    const W = 4000;
    const pIn = uniformWearPressureAt(RI, W, RO, RI);
    const pOut = uniformWearPressureAt(RO, W, RO, RI);
    expect(pIn * RI).toBeCloseTo(pOut * RO, 6);
    expect(uniformWearMaxPressure(W, RO, RI)).toBeCloseTo(169765.27, 1);
    expect(pIn).toBeGreaterThan(averagePressure(W, annularArea(RO, RI)));
  });
  it('uniform wear pressure integrates back to the clamping force', () => {
    const W = 4000;
    const steps = 20000;
    const dr = (RO - RI) / steps;
    let sum = 0;
    for (let k = 0; k < steps; k++) {
      const r = RI + (k + 0.5) * dr;
      sum += uniformWearPressureAt(r, W, RO, RI) * 2 * Math.PI * r * dr;
    }
    expect(sum).toBeCloseTo(W, 6);
  });
  it('uniform wear torque integrates to μ·W·(Ro+Ri)/2', () => {
    const W = 4000;
    const mu = 0.3;
    const steps = 20000;
    const dr = (RO - RI) / steps;
    let T = 0;
    for (let k = 0; k < steps; k++) {
      const r = RI + (k + 0.5) * dr;
      T += mu * uniformWearPressureAt(r, W, RO, RI) * 2 * Math.PI * r * dr * r;
    }
    expect(T).toBeCloseTo(torqueCapacity(1, mu, W, meanRadiusUniformWear(RO, RI)), 4);
  });
  it('uniform pressure torque integrates to μ·W·Rm(pressure)', () => {
    const W = 4000;
    const mu = 0.3;
    const p = averagePressure(W, annularArea(RO, RI));
    const steps = 20000;
    const dr = (RO - RI) / steps;
    let T = 0;
    for (let k = 0; k < steps; k++) {
      const r = RI + (k + 0.5) * dr;
      T += mu * p * 2 * Math.PI * r * dr * r;
    }
    expect(T).toBeCloseTo(torqueCapacity(1, mu, W, meanRadiusUniformPressure(RO, RI)), 4);
  });
  it('rejects radii off the friction face and Ri = 0 for peak pressure', () => {
    expect(() => uniformWearPressureAt(0.05, 4000, RO, RI)).toThrow(ClutchInputError);
    expect(() => uniformWearMaxPressure(4000, RO, 0)).toThrow(ClutchInputError);
    expect(() => averagePressure(4000, 0)).toThrow(ClutchInputError);
  });
});

describe('safety factor and slipping', () => {
  it('SF = capacity / engine torque', () => {
    expect(safetyFactor(240, 180)).toBeCloseTo(1.3333, 4);
  });
  it('classifies slip', () => {
    expect(slipCondition(180, 240)).toBe('holds');
    expect(slipCondition(240, 240)).toBe('limit');
    expect(slipCondition(260, 240)).toBe('slips');
  });
  it('rejects zero engine torque in SF', () => {
    expect(() => safetyFactor(240, 0)).toThrow(ClutchInputError);
  });
});

describe('slip heat', () => {
  it('P = T·Δω', () => {
    expect(slipPower(150, rpmToRadPerSec(1500))).toBeCloseTo(23561.9, 1);
    expect(slipPower(150, 0)).toBe(0);
  });
  it('linear ramp energy is half of P·t', () => {
    expect(slipEnergyLinear(150, rpmToRadPerSec(1500), 1)).toBeCloseTo(11780.97, 1);
  });
});
