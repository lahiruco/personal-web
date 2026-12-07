/**
 * Plausibility checks on a calibration, against the engine's hardware and
 * operating limits. They explain risks and dead ends; they never block an
 * edit — this is a sandbox for learning what calibration changes do.
 */
import type { Calibration, EngineProfile, Severity } from '@/torquelab/types';
import { engineConstants, optimalTimingDeg } from '../simulation/physics';
import type { MapId } from '@/torquelab/types';

export interface CalibrationCheck {
  id: string;
  severity: Severity;
  mapId: MapId;
  title: string;
  detail: string;
  /** Affected cells as [col, row] */
  cells: [number, number][];
}

/** Timing further than this from the optimum is flagged, ° */
const TIMING_ADVANCE_WARN = 5;
const TIMING_RETARD_WARN = 6;

export function checkCalibration(p: EngineProfile, cal: Calibration): CalibrationCheck[] {
  const c = engineConstants(p);
  const m = cal.maps;
  const out: CalibrationCheck[] = [];
  const fmt = (v: number, d = 0) => v.toFixed(d);

  // ── Injection quantity ──────────────────────────────────────────────
  {
    const iq = m.injectionQuantity;
    const falling: [number, number][] = [];
    iq.values.forEach((row, j) => {
      if (j === 0) return;
      row.forEach((v, i) => {
        if (v < iq.values[j - 1][i] - 0.05) falling.push([i, j]);
      });
    });
    if (falling.length)
      out.push({
        id: 'iq-not-monotonic',
        severity: 'warning',
        mapId: 'injectionQuantity',
        title: 'Fuel drops as the pedal goes down',
        detail:
          'At some speeds, pressing the pedal further asks for less fuel. The engine would feel like it loses power as you accelerate. Driver-demand fuel should rise (or stay level) with pedal position.',
        cells: falling,
      });
    const overInjector: [number, number][] = [];
    iq.values.forEach((row, j) => row.forEach((v, i) => v > c.injectorMaxMg && overInjector.push([i, j])));
    if (overInjector.length)
      out.push({
        id: 'iq-above-injector',
        severity: 'info',
        mapId: 'injectionQuantity',
        title: `Requests more fuel than the injectors can deliver (${fmt(c.injectorMaxMg)} mg)`,
        detail:
          'These cells ask for more fuel per stroke than the injector hardware can supply. The extra request is simply not injected — it cannot add torque.',
        cells: overInjector,
      });
  }

  // ── Boost target ────────────────────────────────────────────────────
  if (c.turbocharged) {
    const bt = m.boostTarget;
    const overSpec: [number, number][] = [];
    const overHw: [number, number][] = [];
    bt.values.forEach((row, j) =>
      row.forEach((v, i) => {
        if (v > c.turboMaxBoostBar + 1e-6) overHw.push([i, j]);
        else if (v > c.maxBoostBar * 1.05) overSpec.push([i, j]);
      }),
    );
    if (overSpec.length)
      out.push({
        id: 'boost-above-spec',
        severity: 'warning',
        mapId: 'boostTarget',
        title: `Boost target above the turbo's rated ${fmt(c.maxBoostBar, 2)} bar`,
        detail:
          'The turbo can physically make this much boost, but it is beyond its rated specification. Expect higher turbo speed, charge temperature and cylinder pressure — the overboost warning and turbo stress will rise.',
        cells: overSpec,
      });
    if (overHw.length)
      out.push({
        id: 'boost-above-hardware',
        severity: 'info',
        mapId: 'boostTarget',
        title: `Boost target the compressor cannot reach (max ${fmt(c.turboMaxBoostBar, 2)} bar)`,
        detail:
          'These targets are above what the compressor can produce at all. Actual boost will stop at the hardware limit, so raising them further changes nothing.',
        cells: overHw,
      });
    if (c.turbo === 'fixed-geometry')
      out.push({
        id: 'boost-uncontrolled',
        severity: 'info',
        mapId: 'boostTarget',
        title: 'Fixed-geometry turbo ignores the boost target',
        detail: 'Without a wastegate or variable vanes, the ECU cannot control boost. Edits to this map will have no effect.',
        cells: [],
      });
  }

  // ── Injection timing ────────────────────────────────────────────────
  {
    const it = m.injectionTiming;
    const advanced: [number, number][] = [];
    const retarded: [number, number][] = [];
    it.values.forEach((row, j) =>
      row.forEach((v, i) => {
        const d = v - optimalTimingDeg(it.x.values[i], it.y.values[j]);
        if (d > TIMING_ADVANCE_WARN) advanced.push([i, j]);
        if (d < -TIMING_RETARD_WARN) retarded.push([i, j]);
      }),
    );
    if (advanced.length)
      out.push({
        id: 'timing-over-advanced',
        severity: 'warning',
        mapId: 'injectionTiming',
        title: 'Timing well past the optimum (over-advanced)',
        detail:
          'Injecting this early raises peak cylinder pressure and NOx, and past the optimum it loses efficiency — so torque goes down, not up, while mechanical stress rises.',
        cells: advanced,
      });
    if (retarded.length)
      out.push({
        id: 'timing-over-retarded',
        severity: 'warning',
        mapId: 'injectionTiming',
        title: 'Timing heavily retarded',
        detail: 'Late injection burns fuel into the exhaust stroke: less torque, more fuel used and much hotter exhaust gas.',
        cells: retarded,
      });
  }

  // ── Rail pressure ───────────────────────────────────────────────────
  {
    const rp = m.railPressure;
    const overHw: [number, number][] = [];
    rp.values.forEach((row, j) => row.forEach((v, i) => v > c.maxRailBar + 0.5 && overHw.push([i, j])));
    if (overHw.length)
      out.push({
        id: 'rail-above-hardware',
        severity: 'info',
        mapId: 'railPressure',
        title: `Rail pressure above the pump's ${fmt(c.maxRailBar)} bar`,
        detail: 'The high-pressure pump cannot exceed its maximum. These targets will be capped, so the extra request does nothing.',
        cells: overHw,
      });
  }

  // ── Torque limiter ──────────────────────────────────────────────────
  {
    const tl = m.torqueLimiter;
    const overDesign: [number, number][] = [];
    tl.values.forEach((v, i) => v > c.designTorqueNm && overDesign.push([i, 0]));
    if (overDesign.length)
      out.push({
        id: 'torque-above-design',
        severity: 'critical',
        mapId: 'torqueLimiter',
        title: `Torque limit above the hardware design limit (${fmt(c.designTorqueNm)} N·m)`,
        detail:
          'The limiter now allows more torque than the crank, pistons and driveline are designed to carry. If the engine reaches it, mechanical stress goes above 100%.',
        cells: overDesign,
      });
  }

  // ── Smoke limiter ───────────────────────────────────────────────────
  {
    const sl = m.smokeLimiter;
    const rich: [number, number][] = [];
    const veryRich: [number, number][] = [];
    sl.values.forEach((v, i) => {
      if (v < 1.05) veryRich.push([i, 0]);
      else if (v < 1.15) rich.push([i, 0]);
    });
    if (veryRich.length)
      out.push({
        id: 'smoke-very-rich',
        severity: 'critical',
        mapId: 'smokeLimiter',
        title: 'Smoke limit allows near-stoichiometric mixtures',
        detail:
          'Below λ 1.05 a diesel cannot burn all the fuel: heavy black smoke, soaring exhaust temperature and very little extra torque. Unburnt fuel is wasted.',
        cells: veryRich,
      });
    if (rich.length)
      out.push({
        id: 'smoke-rich',
        severity: 'warning',
        mapId: 'smokeLimiter',
        title: 'Smoke limit set rich',
        detail: 'Allowing λ below about 1.15 lets visible smoke through and raises exhaust temperature faster than it adds torque.',
        cells: rich,
      });
  }

  return out;
}
