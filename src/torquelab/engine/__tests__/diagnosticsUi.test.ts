/**
 * Diagnostics content the page relies on: every code is explained and every
 * ready-made scenario actually produces a code when driven as its hint says.
 */
import { describe, expect, it } from 'vitest';
import { DTC_DEFS, MONITOR_IDS, advanceDiagnostics, createDiagnosticSession, setFaults, type DriverInputs } from '../diagnostics';
import { CODE_INFO, MONITOR_INFO, SCENARIOS } from '@/torquelab/data/diagnostics/explanations';
import { engine, stock } from './helpers';

describe('diagnostics content', () => {
  it('explains every code and self-check', () => {
    for (const d of DTC_DEFS) expect(CODE_INFO[d.code], d.code).toBeDefined();
    for (const m of MONITOR_IDS) expect(MONITOR_INFO[m], m).toBeDefined();
  });

  it('gives every scenario a distinct diagnosis', () => {
    expect(new Set(SCENARIOS.map((s) => s.cause)).size).toBe(SCENARIOS.length);
  });
});

describe('scenarios', () => {
  const IDLE: DriverInputs = { ignition: true, pedal: 0, load: 'neutral' };
  const FULL: DriverInputs = { ignition: true, pedal: 1, load: 'heavy' };
  const CLIMB: DriverInputs = { ignition: true, pedal: 1, load: 'dyno', holdRpm: 2000 };
  const CRUISE: DriverInputs = { ignition: true, pedal: 0.35, load: 'road' };

  for (const sc of SCENARIOS) {
    it(`“${sc.label}” sets a code`, () => {
      let s = setFaults(createDiagnosticSession(engine, stock(), { coldStart: sc.coldStart }), sc.setup);
      if (sc.coldStart) s = advanceDiagnostics(s, CRUISE, 300, 0.05);
      else {
        s = advanceDiagnostics(s, IDLE, 6);
        s = advanceDiagnostics(s, CRUISE, 20);
        s = advanceDiagnostics(s, FULL, 12);
        s = advanceDiagnostics(s, CLIMB, 10);
      }
      expect(s.codes.length, sc.id).toBeGreaterThan(0);
    });
  }
});
