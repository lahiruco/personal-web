import { describe, expect, it } from 'vitest';
import {
  crankPulsesPerSecond,
  crankToothHz,
  dieselAirflowGs,
  dividerVoltage,
  echoDistance,
  echoTime,
  mapVoltage,
  nernstVoltage,
  ntcResistance,
  ntcVoltage,
  pt200Resistance,
  pwmAverage,
  railVoltage,
  solenoidCurrent,
  wheelSpeedHz,
} from '../sensors';

/** Every "Check" value from the Sensor Lab brief. */
const within = (actual: number, expected: number, tolerance: number) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);

describe('Sensor Lab check values', () => {
  it('NTC thermistor', () => {
    within(ntcResistance(20), 2510, 5);
    within(ntcVoltage(20), 2.67, 0.005);
    within(ntcResistance(80), 331, 1);
    within(ntcVoltage(80), 0.65, 0.005);
    expect(dividerVoltage(Infinity)).toBe(5);
    expect(dividerVoltage(0)).toBe(0);
  });
  it('PT200', () => {
    expect(pt200Resistance(0)).toBe(200);
    within(pt200Resistance(800), 751, 1);
  });
  it('MAP and rail pressure', () => {
    within(mapVoltage(100), 1.64, 0.005);
    within(mapVoltage(250), 3.79, 0.005);
    within(railVoltage(300), 1.1, 1e-9);
    within(railVoltage(1800), 4.1, 1e-9);
  });
  it('crankshaft and wheel speed', () => {
    expect(crankToothHz(800)).toBe(800);
    within(crankPulsesPerSecond(800), 773, 0.5);
    within(wheelSpeedHz(50), 342, 0.5);
  });
  it('air mass flow, and EGR reduces it', () => {
    within(dieselAirflowGs(800, 100, 20), 13.4, 0.05);
    expect(dieselAirflowGs(800, 100, 20, 0.3)).toBeLessThan(dieselAirflowGs(800, 100, 20));
  });
  it('zirconia oxygen sensor', () => {
    within(nernstVoltage(600, 0.02), 0.044, 0.0005);
    within(nernstVoltage(600, 1e-20), 0.84, 0.005);
  });
  it('ultrasonic', () => {
    within(echoTime(1, 20) * 1000, 5.8, 0.05);
    within(echoDistance(echoTime(1, 20), 20), 1, 1e-12);
  });
  it('solenoid current and PWM', () => {
    expect(solenoidCurrent(0, 12, 2, 0.002)).toBe(0);
    within(solenoidCurrent(0.001, 12, 2, 0.002), 6 * (1 - Math.exp(-1)), 1e-9);
    within(solenoidCurrent(1, 12, 2, 0.002), 6, 1e-6);
    expect(pwmAverage(0.25, 12)).toBe(3);
  });
});
