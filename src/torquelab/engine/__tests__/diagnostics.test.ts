/**
 * Simulated diagnostics: a healthy engine stays quiet, each fault sets the
 * code a technician would expect, and the ECU reacts the way it should.
 */
import { describe, expect, it } from 'vitest';
import {
  NO_FAULT_SETUP,
  advanceDiagnostics,
  clearCodes,
  createDiagnosticSession,
  fromVolts,
  limpDerate,
  sensorSpecs,
  setFaults,
  toVolts,
  type DiagnosticSession,
  type DriverInputs,
  type FaultSetup,
  type SensorFaults,
} from '../diagnostics';
import { engineConstants } from '../simulation';
import { NO_FAULTS, type ComponentFaults } from '../simulation/types';
import { createEngineModel, initialState, stepEngine } from '../simulation/model';
import { engine, stock } from './helpers';

const IDLE: DriverInputs = { ignition: true, pedal: 0, load: 'neutral' };
const CRUISE: DriverInputs = { ignition: true, pedal: 0.35, load: 'road' };
const PULL: DriverInputs = { ignition: true, pedal: 1, load: 'heavy' };
const OFF: DriverInputs = { ignition: false, pedal: 0, load: 'neutral' };
/** Full load held at a low engine speed, like towing up a hill. */
const CLIMB: DriverInputs = { ignition: true, pedal: 1, load: 'dyno', holdRpm: 2000 };

const fresh = (coldStart = false) => createDiagnosticSession(engine, stock(), { coldStart });
const components = (f: Partial<ComponentFaults>): FaultSetup => ({ components: { ...NO_FAULTS, ...f }, sensors: {} });
const sensorFaults = (f: SensorFaults): FaultSetup => ({ components: NO_FAULTS, sensors: f });
const codesOf = (s: DiagnosticSession) => s.codes.map((c) => c.code);
const confirmed = (s: DiagnosticSession) => s.codes.filter((c) => c.status === 'confirmed').map((c) => c.code);

/** Start, idle, cruise, a full-load pull from low speed, then back to idle. */
function drive(s: DiagnosticSession): DiagnosticSession {
  s = advanceDiagnostics(s, IDLE, 5);
  s = advanceDiagnostics(s, CRUISE, 12);
  s = advanceDiagnostics(s, PULL, 15);
  s = advanceDiagnostics(s, CRUISE, 5);
  return advanceDiagnostics(s, IDLE, 6);
}

describe('sensor transfer functions', () => {
  const specs = sensorSpecs(engineConstants(engine));
  it('round-trips a value through the voltage and back', () => {
    for (const spec of Object.values(specs)) {
      const mid = (spec.min + spec.max) / 2;
      expect(fromVolts(spec, toVolts(spec, mid))).toBeCloseTo(mid, 6);
    }
  });
  it('temperature sensors read lower voltage when hotter (NTC)', () => {
    expect(toVolts(specs.ect, 90)).toBeLessThan(toVolts(specs.ect, 20));
    expect(toVolts(specs.rail, 1500)).toBeGreaterThan(toVolts(specs.rail, 300));
  });
  it('healthy signals never reach the circuit-fault thresholds', () => {
    for (const spec of Object.values(specs)) {
      expect(toVolts(spec, spec.min - 1000)).toBeGreaterThan(0.25);
      expect(toVolts(spec, spec.max + 1000)).toBeLessThan(4.75);
    }
  });
});

describe('healthy engine', () => {
  const s = drive(fresh());

  it('sets no codes over a normal drive, including turbo lag during a full-load pull', () => {
    expect(s.codes).toEqual([]);
    expect(s.actuators.mil).toBe(false);
    expect(s.limp).toBe(false);
  });

  it('runs and passes its continuous self-checks', () => {
    for (const id of ['pedalCircuit', 'mapCircuit', 'railCircuit', 'boostControl', 'railControl', 'cylinderBalance'] as const) {
      expect(s.monitors[id].status).toBe('pass');
    }
  });

  it('reads sensors that match the engine', () => {
    expect(s.sensors!.ect.value).toBeCloseTo(s.out!.coolantC, 0);
    expect(s.sensors!.rail.value).toBeCloseTo(s.out!.railBar, 0);
  });

  it('stays quiet with a modest amount of sensor noise', () => {
    const noisy = drive(setFaults(fresh(), sensorFaults({ map: { kind: 'noisy', amount: 0.5 }, maf: { kind: 'noisy', amount: 1 } })));
    expect(noisy.codes).toEqual([]);
  });

  it('passes the thermostat check on a cold start', () => {
    let c = fresh(true);
    c = advanceDiagnostics(c, CRUISE, 240, 0.05);
    expect(c.monitors.thermostat.status).toBe('pass');
    expect(codesOf(c)).not.toContain('P0128');
  });

  it('does not run the thermostat check after a warm start', () => {
    expect(s.monitors.thermostat.status).toBe('notRun');
  });
});

describe('sensor circuit faults', () => {
  const cases: [keyof SensorFaults, SensorFaults[keyof SensorFaults], string][] = [
    ['map', { kind: 'open' }, 'P0237'],
    ['map', { kind: 'shortSupply' }, 'P0238'],
    ['maf', { kind: 'shortGround' }, 'P0102'],
    ['iat', { kind: 'open' }, 'P0113'], // NTC: open circuit reads cold, high voltage
    ['iat', { kind: 'shortGround' }, 'P0112'],
    ['ect', { kind: 'open' }, 'P0118'],
    ['ect', { kind: 'shortGround' }, 'P0117'],
    ['rail', { kind: 'open' }, 'P0192'],
    ['rail', { kind: 'shortSupply' }, 'P0193'],
    ['egt', { kind: 'open' }, 'P0545'],
    ['egt', { kind: 'shortSupply' }, 'P0546'],
    ['pedal', { kind: 'shortGround' }, 'P2122'],
    ['pedal', { kind: 'shortSupply' }, 'P2123'],
  ];
  for (const [id, fault, code] of cases) {
    it(`${id} ${fault!.kind} sets ${code}`, () => {
      let s = advanceDiagnostics(fresh(), IDLE, 3);
      s = setFaults(s, sensorFaults({ [id]: fault }));
      s = advanceDiagnostics(s, IDLE, 3);
      expect(confirmed(s)).toContain(code);
      expect(s.actuators.mil).toBe(true);
    });
  }

  it('debounces: pending first, confirmed later, with a freeze frame', () => {
    let s = advanceDiagnostics(fresh(), CRUISE, 4);
    s = setFaults(s, sensorFaults({ map: { kind: 'open' } }));
    s = advanceDiagnostics(s, CRUISE, 0.4);
    const rec = s.codes.find((c) => c.code === 'P0237')!;
    expect(rec.status).toBe('pending');
    expect(s.actuators.mil).toBe(false);
    expect(rec.freezeFrame!.rpm).toBeGreaterThan(850);
    expect(rec.freezeFrame!.timeS).toBeCloseTo(4.2, 1); // stored when first detected
    s = advanceDiagnostics(s, CRUISE, 1);
    expect(s.codes.find((c) => c.code === 'P0237')!.status).toBe('confirmed');
    expect(s.actuators.mil).toBe(true);
  });

  it('substitutes a safe value when a circuit is out of range', () => {
    let s = advanceDiagnostics(fresh(), IDLE, 3);
    s = setFaults(s, sensorFaults({ ect: { kind: 'open' } }));
    s = advanceDiagnostics(s, IDLE, 2);
    expect(s.sensors!.ect.rawValue).toBeLessThan(-30); // what the voltage says: very cold
    expect(s.sensors!.ect.value).toBe(80); // what the ECU uses instead
    expect(s.actuators.fan).toBe('forced');
  });

  it('a sensor fault changes what the ECU sees, not the engine', () => {
    let a = advanceDiagnostics(fresh(), CRUISE, 4);
    let b = setFaults(a, sensorFaults({ ect: { kind: 'offset', amount: -30 }, iat: { kind: 'shortGround' } }));
    a = advanceDiagnostics(a, CRUISE, 4);
    b = advanceDiagnostics(b, CRUISE, 4);
    expect(b.out!.torqueNm).toBeCloseTo(a.out!.torqueNm, 6);
    expect(b.out!.coolantC).toBeCloseTo(a.out!.coolantC, 6);
    expect(b.sensors!.ect.value).toBeLessThan(a.sensors!.ect.value - 25);
  });

  it('a stuck sensor freezes at the reading it had', () => {
    let s = advanceDiagnostics(fresh(), IDLE, 3);
    const before = s.sensors!.map.value;
    s = setFaults(s, sensorFaults({ map: { kind: 'stuck' } }));
    s = advanceDiagnostics(s, PULL, 6);
    expect(s.sensors!.map.value).toBeCloseTo(before, 6);
    expect(s.sensors!.map.trueValue).toBeGreaterThan(before + 0.5);
  });
});

describe('pedal faults', () => {
  it('pedal circuit fault caps the pedal (pedal limp) without full limp mode', () => {
    let s = advanceDiagnostics(fresh(), IDLE, 3);
    s = setFaults(s, sensorFaults({ pedal: { kind: 'open' } }));
    s = advanceDiagnostics(s, PULL, 3);
    expect(s.actuators.ecuPedal).toBeCloseTo(0.3, 6);
    expect(s.limp).toBe(false);
  });

  it('an undetected pedal offset changes what the engine does', () => {
    let a = advanceDiagnostics(fresh(), CRUISE, 4);
    let b = setFaults(a, sensorFaults({ pedal: { kind: 'offset', amount: 20 } }));
    a = advanceDiagnostics(a, CRUISE, 3);
    b = advanceDiagnostics(b, CRUISE, 3);
    expect(b.actuators.ecuPedal).toBeCloseTo(0.55, 2);
    expect(b.out!.torqueNm).toBeGreaterThan(a.out!.torqueNm + 10);
    expect(b.codes).toEqual([]);
  });
});

describe('component faults', () => {
  it('a charge-air leak sets P0299 under load and puts the engine in limp mode', () => {
    const s = drive(setFaults(fresh(), components({ boostLeak: 0.8 })));
    expect(confirmed(s)).toContain('P0299');
    expect(s.limp).toBe(true);
  });

  it('a VGT stuck open sets P0299 when climbing at low speed', () => {
    let s = drive(setFaults(fresh(), components({ vgtStuckOpen: 1 })));
    s = advanceDiagnostics(s, CLIMB, 10);
    expect(confirmed(s)).toContain('P0299');
  });

  it('a healthy engine passes the same low-speed climb', () => {
    const s = advanceDiagnostics(drive(fresh()), CLIMB, 15);
    expect(s.codes).toEqual([]);
    expect(s.monitors.boostControl.status).toBe('pass');
  });

  it('a weak rail regulator sets P0087', () => {
    const s = drive(setFaults(fresh(), components({ railRegulatorWeak: 0.8 })));
    expect(confirmed(s)).toContain('P0087');
    expect(s.limp).toBe(true);
  });

  it('a blocked injector sets P0263 at idle and costs torque', () => {
    const s = drive(setFaults(fresh(), components({ injectorBlocked: 0.7 })));
    expect(confirmed(s)).toContain('P0263');
    expect(s.limp).toBe(false);
    const healthy = run(NO_FAULTS);
    const blocked = run({ ...NO_FAULTS, injectorBlocked: 0.7 });
    expect(blocked).toBeLessThan(healthy - 5);
  });

  it('a thermostat stuck open sets P0128 after a cold start', () => {
    let s = setFaults(fresh(true), components({ thermostatStuckOpen: 1 }));
    s = advanceDiagnostics(s, CRUISE, 240, 0.05);
    expect(confirmed(s)).toContain('P0128');
    expect(s.monitors.thermostat.status).toBe('fail');
  });

  it('a coolant sensor reading low also fails the thermostat check (same symptom, different cause)', () => {
    let s = setFaults(fresh(true), sensorFaults({ ect: { kind: 'offset', amount: -20 } }));
    s = advanceDiagnostics(s, CRUISE, 240, 0.05);
    expect(confirmed(s)).toContain('P0128');
  });

  it('a boost sensor reading low looks like underboost', () => {
    const s = drive(setFaults(fresh(), sensorFaults({ map: { kind: 'offset', amount: -0.6 } })));
    expect(codesOf(s)).toContain('P0299');
    expect(s.out!.boostBar).toBeGreaterThan(0); // the turbo itself is fine
  });

  /** Steady full-load torque at 2000 rpm on the dyno with the given faults. */
  function run(f: ComponentFaults) {
    const m = createEngineModel(engine, stock(), undefined, f);
    let st = initialState({ warm: true });
    let torque = 0;
    for (let t = 0; t < 8; t += 0.01) {
      const r = stepEngine(m, st, { ignition: true, pedal: 1, load: 'dyno', dynoRpm: 2000 }, 0.01);
      st = r.state;
      torque = r.out.torqueNm;
    }
    return torque;
  }
});

describe('limp mode', () => {
  it('caps torque and boost', () => {
    let s = drive(setFaults(fresh(), sensorFaults({ rail: { kind: 'open' } })));
    expect(s.limp).toBe(true);
    s = advanceDiagnostics(s, PULL, 10);
    const cap = limpDerate(stock());
    expect(s.out!.torqueNm).toBeLessThanOrEqual(cap.torqueCapNm + 1);
    expect(s.out!.boostBar).toBeLessThanOrEqual(cap.boostCapBar + 0.05);
    expect(s.out!.restrictions.map((r) => r.id)).toContain('limpMode');
  });

  it('stays latched after the fault goes, until the ignition is cycled', () => {
    let s = drive(setFaults(fresh(), sensorFaults({ rail: { kind: 'open' } })));
    s = setFaults(s, NO_FAULT_SETUP);
    s = advanceDiagnostics(s, CRUISE, 5);
    expect(s.limp).toBe(true);
    s = advanceDiagnostics(s, OFF, 2);
    s = advanceDiagnostics(s, IDLE, 4);
    expect(s.limp).toBe(false);
    // The stored code stays until the check has passed long enough.
    expect(codesOf(s)).toContain('P0192');
  });

  it('comes back after a key cycle if the fault is still there', () => {
    let s = drive(setFaults(fresh(), sensorFaults({ rail: { kind: 'open' } })));
    s = advanceDiagnostics(s, OFF, 2);
    s = advanceDiagnostics(s, IDLE, 3);
    expect(s.limp).toBe(true);
  });
});

describe('clearing codes and healing', () => {
  it('clearing erases codes and resets self-checks to "not run"', () => {
    let s = drive(setFaults(fresh(), sensorFaults({ iat: { kind: 'open' } })));
    s = setFaults(s, NO_FAULT_SETUP);
    s = clearCodes(s);
    expect(s.codes).toEqual([]);
    expect(s.actuators.mil).toBe(false);
    expect(s.monitors.iatCircuit.status).toBe('notRun');
    s = advanceDiagnostics(s, IDLE, 3);
    expect(s.codes).toEqual([]);
    expect(s.monitors.iatCircuit.status).toBe('pass');
  });

  it('a code returns after clearing if the fault persists', () => {
    let s = drive(setFaults(fresh(), sensorFaults({ iat: { kind: 'open' } })));
    s = clearCodes(s);
    s = advanceDiagnostics(s, IDLE, 3);
    expect(confirmed(s)).toContain('P0113');
  });

  it('a confirmed code becomes history once its check passes on a later key cycle', () => {
    let s = advanceDiagnostics(fresh(), IDLE, 2);
    s = setFaults(s, sensorFaults({ iat: { kind: 'open' } }));
    s = advanceDiagnostics(s, IDLE, 3);
    s = setFaults(s, NO_FAULT_SETUP);
    s = advanceDiagnostics(s, IDLE, 15);
    // Same key cycle: the MIL stays on.
    expect(s.codes.find((c) => c.code === 'P0113')!.status).toBe('confirmed');
    s = advanceDiagnostics(s, OFF, 1);
    s = advanceDiagnostics(s, IDLE, 15);
    const rec = s.codes.find((c) => c.code === 'P0113')!;
    expect(rec.status).toBe('history');
    expect(rec.active).toBe(false);
    expect(s.actuators.mil).toBe(false);
  });

  it('an intermittent fault counts occurrences', () => {
    let s = advanceDiagnostics(fresh(), IDLE, 2);
    for (let i = 0; i < 3; i++) {
      s = advanceDiagnostics(setFaults(s, sensorFaults({ iat: { kind: 'open' } })), IDLE, 1.5);
      s = advanceDiagnostics(setFaults(s, NO_FAULT_SETUP), IDLE, 2);
    }
    expect(s.codes.find((c) => c.code === 'P0113')!.occurrences).toBe(3);
  });
});

describe('determinism', () => {
  it('the same seed gives the same noisy readings', () => {
    const go = () => advanceDiagnostics(setFaults(fresh(), sensorFaults({ maf: { kind: 'noisy', amount: 5 } })), CRUISE, 3).sensors!.maf.value;
    expect(go()).toBe(go());
  });
});
