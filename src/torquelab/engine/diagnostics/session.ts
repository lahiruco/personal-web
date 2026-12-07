/**
 * The simulated ECU's diagnostic loop, one step at a time:
 *
 *   driver pedal → pedal sensor → ECU pedal (after any fault reaction)
 *   → engine step (with limp-mode caps) → read sensors → run self-checks
 *   → debounce into pending / confirmed codes → reactions (MIL, limp, fan)
 *
 * All functions are pure: they return a new session and never mutate the old one.
 * Sensor faults only change what the ECU *sees*; component faults change the
 * engine itself. Everything is a simulated estimate for teaching.
 */
import type { Calibration, EngineProfile } from '@/torquelab/types';
import { createEngineModel, initialState, stepEngine } from '../simulation/model';
import { DIESEL_LHV, STANDARD_ENVIRONMENT, airMassMg, chargeTempK, type EngineConstants } from '../simulation/physics';
import { NO_FAULTS, type EcuDerate, type SimOutputs } from '../simulation/types';
import { CIRCUIT_CODES, CODES_BY_MONITOR, DTC_BY_CODE, LIMP, MONITOR_IDS, THRESHOLDS } from './codes';
import { SENSOR_IDS, faultyVolts, gaussianSource, makeReading, sensorSpecs, toVolts } from './sensors';
import type {
  ActuatorState,
  DiagnosticSession,
  DriverInputs,
  DtcRecord,
  EcuChecks,
  FaultSetup,
  FreezeFrame,
  MonitorId,
  MonitorState,
  OperatingMode,
  SensorId,
  SensorReadings,
  SessionOptions,
} from './types';

export const NO_FAULT_SETUP: FaultSetup = { components: NO_FAULTS, sensors: {} };
export const DIAG_DT = 0.02;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const COOLANT_CAPACITY_J_K = 30000;
const THERMOSTAT_C = 88;

function freshMonitor(): MonitorState {
  return { status: 'notRun', passS: 0, failS: {}, failedThisCycle: [] };
}
const freshMonitors = () => Object.fromEntries(MONITOR_IDS.map((m) => [m, freshMonitor()])) as Record<MonitorId, MonitorState>;

const IDLE_ACTUATORS: ActuatorState = { vgtCommandPct: null, railRegulatorPct: 0, injectionMs: 0, fan: 'off', mil: false, ecuPedal: 0, derate: null };
const NO_CHECKS: EcuChecks = { boostTargetBar: 0, boostMeasuredBar: 0, railTargetBar: 0, mafExpectedGs: 0, cyl1BalancePct: 0 };

export function createDiagnosticSession(profile: EngineProfile, cal: Calibration, opts: SessionOptions = {}): DiagnosticSession {
  return {
    model: createEngineModel(profile, cal, STANDARD_ENVIRONMENT, NO_FAULTS),
    time: 0,
    sim: initialState({ warm: !opts.coldStart }),
    faults: NO_FAULT_SETUP,
    rng: (opts.seed ?? 1) >>> 0,
    stuckVolts: {},
    monitors: freshMonitors(),
    codes: [],
    limp: false,
    ignitionWasOn: false,
    thermostatModelC: null,
    thermostatDone: false,
    out: null,
    sensors: null,
    actuators: IDLE_ACTUATORS,
    checks: NO_CHECKS,
  };
}

/** Change the simulated faults. A sensor newly set to `stuck` freezes at its current reading. */
export function setFaults(session: DiagnosticSession, faults: FaultSetup): DiagnosticSession {
  const stuckVolts: Partial<Record<SensorId, number>> = {};
  for (const id of SENSOR_IDS) {
    if (faults.sensors[id]?.kind !== 'stuck') continue;
    const wasStuck = session.faults.sensors[id]?.kind === 'stuck';
    stuckVolts[id] = wasStuck ? session.stuckVolts[id] : session.sensors?.[id].volts;
  }
  return { ...session, faults, stuckVolts, model: { ...session.model, faults: faults.components } };
}

/**
 * What a scan tool's "clear codes" does: erases stored codes and freeze
 * frames, turns the MIL off, leaves limp mode and resets every self-check to
 * "not run". If the fault is still there, its code comes back once the check runs again.
 */
export function clearCodes(session: DiagnosticSession): DiagnosticSession {
  return {
    ...session,
    codes: [],
    monitors: freshMonitors(),
    limp: false,
    thermostatModelC: null,
    thermostatDone: false,
    actuators: { ...session.actuators, mil: false, derate: null },
  };
}

/** Limp-mode caps for this calibration. */
export function limpDerate(cal: Calibration): EcuDerate {
  const peak = Math.max(...cal.maps.torqueLimiter.values);
  return { torqueCapNm: LIMP.torqueShare * peak, boostCapBar: LIMP.boostCapBar };
}

// ── Sensors ───────────────────────────────────────────────────────────────
interface ReadContext {
  c: EngineConstants;
  session: DiagnosticSession;
  gauss: () => number;
}

function readSensor(ctx: ReadContext, id: SensorId, trueValue: number, substitute: number) {
  const spec = sensorSpecs(ctx.c)[id];
  const fault = ctx.session.faults.sensors[id];
  // Draw noise every step for every sensor so one sensor's fault never shifts another's sequence.
  const g = ctx.gauss();
  const volts = faultyVolts(spec, trueValue, fault, () => g, ctx.session.stuckVolts[id] ?? (fault?.kind === 'stuck' ? toVolts(spec, trueValue) : undefined));
  return makeReading(spec, trueValue, volts, substitute);
}

function airflowGs(rpm: number, airMg: number, c: EngineConstants) {
  return (airMg * c.cylinders * rpm) / 120 / 1000;
}

function readEngineSensors(ctx: ReadContext, out: SimOutputs, pedalReading: SensorReadings['pedal']): SensorReadings {
  const { c } = ctx;
  const ecuRailTarget = Math.min(c.maxRailBar, out.op.railRequestBar);
  const map = readSensor(ctx, 'map', c.ambientBar + out.boostBar, c.ambientBar);
  const boostForModel = map.circuit === 'ok' ? Math.max(0, map.value - c.ambientBar) : 0;
  return {
    pedal: pedalReading,
    map,
    maf: readSensor(ctx, 'maf', airflowGs(out.rpm, out.op.airMassMg, c), airflowGs(out.rpm, airMassMg(out.rpm, boostForModel, c), c)),
    iat: readSensor(ctx, 'iat', chargeTempK(out.boostBar, c) - 273.15, 25),
    ect: readSensor(ctx, 'ect', out.coolantC, 80),
    rail: readSensor(ctx, 'rail', out.railBar, ecuRailTarget),
    egt: readSensor(ctx, 'egt', out.egtC, 600),
  };
}

// ── Self-checks ───────────────────────────────────────────────────────────
type MonitorResult = { enabled: false } | { enabled: true; failing: string | null; passing: boolean };
const OFF: MonitorResult = { enabled: false };
const result = (failing: string | null, passing = failing === null): MonitorResult => ({ enabled: true, failing, passing });

interface CheckContext {
  c: EngineConstants;
  out: SimOutputs;
  sensors: SensorReadings;
  checks: EcuChecks;
  ecuPedal: number;
  thermostat: { enabled: boolean; verdict: 'pass' | 'fail' | null };
}

function circuitResult(r: SensorReadings[SensorId], id: SensorId): MonitorResult {
  const codes = CIRCUIT_CODES[id];
  return result(r.circuit === 'low' ? codes.low : r.circuit === 'high' ? codes.high : null);
}

function evaluateMonitor(id: MonitorId, k: CheckContext): MonitorResult {
  const { c, out, sensors: s, checks } = k;
  const running = out.phase === 'running';
  switch (id) {
    case 'pedalCircuit':
      return circuitResult(s.pedal, 'pedal');
    case 'mapCircuit':
      return circuitResult(s.map, 'map');
    case 'mafCircuit':
      return circuitResult(s.maf, 'maf');
    case 'iatCircuit':
      return circuitResult(s.iat, 'iat');
    case 'ectCircuit':
      return circuitResult(s.ect, 'ect');
    case 'railCircuit':
      return circuitResult(s.rail, 'rail');
    case 'egtCircuit':
      return circuitResult(s.egt, 'egt');

    case 'mafPlausibility': {
      if (!running || s.maf.circuit !== 'ok' || s.map.circuit !== 'ok' || out.rpm < c.idleRpm * 0.9) return OFF;
      const ratio = s.maf.value / Math.max(1, checks.mafExpectedGs);
      return result(Math.abs(ratio - 1) > THRESHOLDS.mafPlausibilityRatio ? 'P0101' : null);
    }

    case 'boostControl': {
      if (!running || !c.turbocharged || s.map.circuit !== 'ok') return OFF;
      const boost = checks.boostMeasuredBar;
      if (c.turbo === 'fixed-geometry') {
        // No boost control to compare against: only a hard overboost check.
        return result(boost > c.turboMaxBoostBar * 1.05 ? 'P0234' : null);
      }
      if (out.rpm < c.spoolRpm + THRESHOLDS.boostEnableAboveSpoolRpm || checks.boostTargetBar < 0.3) return OFF;
      if (boost < checks.boostTargetBar - THRESHOLDS.underboostBar) return result('P0299');
      if (boost > checks.boostTargetBar + THRESHOLDS.overboostBar) return result('P0234');
      return result(null);
    }

    case 'railControl': {
      if (!running || s.rail.circuit !== 'ok') return OFF;
      const margin = Math.max(THRESHOLDS.railLowBar, THRESHOLDS.railLowFraction * checks.railTargetBar);
      return result(s.rail.value < checks.railTargetBar - margin ? 'P0087' : null);
    }

    case 'thermostat': {
      if (!k.thermostat.enabled) return OFF;
      if (k.thermostat.verdict === null) return { enabled: true, failing: null, passing: false };
      return result(k.thermostat.verdict === 'fail' ? 'P0128' : null);
    }

    case 'cylinderBalance': {
      const atIdle = running && k.ecuPedal < 0.02 && Math.abs(out.rpm - c.idleRpm) < 250;
      if (!atIdle) return OFF;
      return result(checks.cyl1BalancePct > THRESHOLDS.balancePct ? 'P0263' : null);
    }
  }
}

// ── Code bookkeeping ──────────────────────────────────────────────────────
function freezeFrame(time: number, out: SimOutputs, s: SensorReadings, c: EngineConstants, mode: OperatingMode): FreezeFrame {
  return {
    timeS: time,
    rpm: out.rpm,
    loadPct: (100 * out.fuelMg) / Math.max(1, c.injectorMaxMg),
    pedalPct: s.pedal.value,
    coolantC: s.ect.value,
    boostBar: s.map.value - c.ambientBar,
    railBar: s.rail.value,
    iatC: s.iat.value,
    egtC: s.egt.value,
    mode,
  };
}

function updateMonitor(
  id: MonitorId,
  prev: MonitorState,
  r: MonitorResult,
  dt: number,
  codes: Map<string, DtcRecord>,
  time: number,
  frame: () => FreezeFrame,
): MonitorState {
  if (!r.enabled) {
    // Codes from a check that can't run right now are no longer "active".
    for (const code of CODES_BY_MONITOR[id]) {
      const rec = codes.get(code);
      if (rec?.active) codes.set(code, { ...rec, active: false });
    }
    return prev;
  }
  const failS = { ...prev.failS };
  for (const code of CODES_BY_MONITOR[id]) {
    failS[code] = code === r.failing ? (failS[code] ?? 0) + dt : Math.max(0, (failS[code] ?? 0) - 2 * dt);
  }
  const passS = r.passing ? prev.passS + dt : 0;
  const failedThisCycle = [...prev.failedThisCycle];

  for (const code of CODES_BY_MONITOR[id]) {
    const def = DTC_BY_CODE[code];
    const rec = codes.get(code);
    const failingNow = code === r.failing;
    const matured = failingNow && failS[code] >= def.pendingS - 1e-9;
    if (matured) {
      const confirmed = failS[code] >= def.confirmS - 1e-9;
      const wasActive = rec?.active ?? false;
      const status = confirmed || rec?.status === 'confirmed' ? 'confirmed' : 'pending';
      codes.set(code, {
        code,
        status,
        active: true,
        firstSeenS: rec?.firstSeenS ?? time,
        lastSeenS: time,
        occurrences: (rec?.occurrences ?? 0) + (wasActive ? 0 : 1),
        freezeFrame: rec?.freezeFrame ?? frame(),
      });
      if (confirmed && !failedThisCycle.includes(code)) failedThisCycle.push(code);
    } else if (rec) {
      let next: DtcRecord | null = rec.active ? { ...rec, active: false } : rec;
      // The MIL only goes out once the check passes on a later key cycle, not the one it failed on
      // (real systems wait for several good drive cycles). A one-shot check heals on its next pass.
      const healed = r.passing && !failedThisCycle.includes(code) && (passS >= THRESHOLDS.healS || id === 'thermostat');
      if (healed && rec.status === 'confirmed') next = { ...next, status: 'history' };
      if (r.passing && rec.status === 'pending' && passS >= THRESHOLDS.pendingClearS) next = null;
      if (next) codes.set(code, next);
      else codes.delete(code);
    }
  }

  const failingCode = r.failing && failS[r.failing] >= DTC_BY_CODE[r.failing].pendingS - 1e-9;
  const status = failingCode ? 'fail' : passS >= THRESHOLDS.passS || (r.passing && id === 'thermostat') ? 'pass' : 'running';
  return { status, passS, failS, failedThisCycle };
}

// ── Step ──────────────────────────────────────────────────────────────────
export function stepDiagnostics(session: DiagnosticSession, driver: DriverInputs, dt = DIAG_DT): DiagnosticSession {
  const { model } = session;
  const { c, cal } = model;
  const rng = gaussianSource(session.rng);
  let next: DiagnosticSession = session;

  // New key cycle: limp mode and per-cycle state reset (stored codes stay).
  if (driver.ignition && !session.ignitionWasOn) {
    next = {
      ...next,
      limp: false,
      thermostatModelC: null,
      thermostatDone: false,
      monitors: Object.fromEntries(
        MONITOR_IDS.map((m): [MonitorId, MonitorState] => [m, { ...session.monitors[m], failedThisCycle: [], failS: {} }]),
      ) as Record<MonitorId, MonitorState>,
    };
  }
  const ctx: ReadContext = { c, session: next, gauss: rng.gauss };

  // Pedal first: the ECU acts on what the pedal sensor says.
  const driverPedal = clamp(driver.pedal, 0, 1);
  const pedal = readSensor(ctx, 'pedal', driverPedal * 100, Math.min(driverPedal, LIMP.pedalLimp) * 100);
  // A pedal circuit fault falls back to the second track, capped (pedal limp).
  const ecuPedal = clamp(pedal.value / 100, 0, 1);
  const derate = next.limp ? limpDerate(cal) : null;

  const { state: sim, out } = stepEngine(model, next.sim, { ignition: driver.ignition, pedal: ecuPedal, load: driver.load, dynoRpm: driver.holdRpm ?? c.idleRpm, derate }, dt);
  const sensors = readEngineSensors(ctx, out, pedal);

  // ── What the checks compare against ──────────────────────────────────
  const boostMeasured = sensors.map.value - c.ambientBar;
  const balanceNoise = rng.gauss() * 1.2;
  const checks: EcuChecks = {
    boostTargetBar: out.op.boostTargetBar,
    boostMeasuredBar: boostMeasured,
    railTargetBar: Math.min(c.maxRailBar, out.op.railRequestBar),
    mafExpectedGs: airflowGs(out.rpm, airMassMg(out.rpm, Math.max(0, boostMeasured), c), c),
    cyl1BalancePct: out.phase === 'running' ? Math.max(0, 60 * model.faults.injectorBlocked + balanceNoise) : 0,
  };

  // ── Thermostat warm-up model (one check per cold start) ─────────────
  let thermostatModelC = next.thermostatModelC;
  let thermostatDone = next.thermostatDone;
  let verdict: 'pass' | 'fail' | null = null;
  const thermoEnabled = driver.ignition && out.phase === 'running' && sensors.ect.circuit === 'ok' && !thermostatDone;
  if (thermoEnabled) {
    if (thermostatModelC === null) {
      if (sensors.ect.value < THRESHOLDS.thermostatColdStartC) thermostatModelC = sensors.ect.value;
      else thermostatDone = true; // started warm: the check can't run this time
    }
    if (thermostatModelC !== null) {
      const fuelGs = (out.fuelMg * c.cylinders * out.rpm) / 120 / 1000;
      const heatIn = fuelGs * 1e-3 * DIESEL_LHV * 0.27;
      const radiator = thermostatModelC > THERMOSTAT_C ? 6000 * (thermostatModelC - THERMOSTAT_C) : 0;
      const loss = 15 * (thermostatModelC - c.ambientC);
      thermostatModelC += ((heatIn - radiator - loss) * dt) / COOLANT_CAPACITY_J_K;
      if (thermostatModelC >= THRESHOLDS.thermostatDecideC) {
        verdict = sensors.ect.value < thermostatModelC - THRESHOLDS.thermostatLagC ? 'fail' : 'pass';
        thermostatDone = true;
      }
    }
  }
  const thermostatRan = thermoEnabled && thermostatModelC !== null;

  // ── Run the checks and debounce ──────────────────────────────────────
  const codes = new Map(next.codes.map((r) => [r.code, r]));
  const monitors = { ...next.monitors };
  const time = next.time + dt;
  const k: CheckContext = { c, out, sensors, checks, ecuPedal, thermostat: { enabled: thermostatRan, verdict } };
  const modeNow: OperatingMode = !driver.ignition ? 'off' : next.limp ? 'limp' : 'normal';
  if (driver.ignition) {
    for (const id of MONITOR_IDS) {
      monitors[id] = updateMonitor(id, next.monitors[id], evaluateMonitor(id, k), dt, codes, time, () => freezeFrame(time, out, sensors, c, modeNow));
    }
  }
  const codeList = [...codes.values()].sort((a, b) => a.firstSeenS - b.firstSeenS);

  // ── Reactions ────────────────────────────────────────────────────────
  const limp =
    driver.ignition &&
    (next.limp || MONITOR_IDS.some((m) => monitors[m].failedThisCycle.some((code) => DTC_BY_CODE[code].reactions.includes('limp'))));
  const mil = codeList.some((r) => r.status === 'confirmed');
  const ectFault = codeList.some((r) => (r.code === 'P0117' || r.code === 'P0118') && r.status !== 'history');
  const running = out.phase === 'running';
  const actuators: ActuatorState = {
    vgtCommandPct:
      c.turbo === 'variable-geometry' && c.turbocharged
        ? running
          ? clamp(15 + (70 * checks.boostTargetBar) / Math.max(0.1, c.turboMaxBoostBar) + 120 * (checks.boostTargetBar - Math.max(0, boostMeasured)), 5, 95)
          : 0
        : null,
    railRegulatorPct: running ? clamp(10 + (70 * checks.railTargetBar) / c.maxRailBar + 0.08 * (checks.railTargetBar - sensors.rail.value), 5, 100) : 0,
    injectionMs: out.fuelMg > 0.05 ? 0.2 + 1.6 * (out.fuelMg / c.injectorMaxMg) * Math.sqrt(c.maxRailBar / Math.max(200, sensors.rail.value)) : 0,
    fan: ectFault && driver.ignition ? 'forced' : sensors.ect.value > 97 ? 'on' : 'off',
    mil,
    ecuPedal,
    derate: limp ? limpDerate(cal) : null,
  };

  return {
    ...next,
    time,
    sim,
    rng: rng.state(),
    monitors,
    codes: codeList,
    limp,
    ignitionWasOn: driver.ignition,
    thermostatModelC: thermostatDone ? null : thermostatModelC,
    thermostatDone,
    out,
    sensors,
    actuators,
    checks,
  };
}

/** Advance by `seconds` (for time-multiplied playback and tests). */
export function advanceDiagnostics(session: DiagnosticSession, driver: DriverInputs, seconds: number, dt = DIAG_DT): DiagnosticSession {
  let s = session;
  const n = Math.max(1, Math.round(seconds / dt));
  for (let i = 0; i < n; i++) s = stepDiagnostics(s, driver, dt);
  return s;
}

export function operatingMode(s: DiagnosticSession): OperatingMode {
  if (!s.ignitionWasOn || !s.out || s.out.phase === 'off') return 'off';
  return s.limp ? 'limp' : 'normal';
}
