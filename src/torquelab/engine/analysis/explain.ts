/**
 * Explains a stock-versus-modified comparison in plain language: what
 * changed, by how much, and — just as important — why an edit did NOT
 * produce the improvement one might expect (a limiter, the hardware, the
 * air supply, combustion physics, or simply that the test never used the
 * edited cells).
 *
 * Works only from the comparison data and the two calibrations; it has no
 * knowledge of the UI.
 */
import type { Calibration, EngineProfile, MapId } from '@/torquelab/types';
import { diffCalibration, MAP_IDS, type MapDiff } from '../calibration/mapOps';
import type { CalibrationComparison, ComparisonPoint } from '../simulation/compare';
import { engineConstants } from '../simulation/physics';
import type { ConstraintId, Restriction } from '../simulation/types';
import type { SweepPoint } from '../simulation/sweep';
import { METRIC, type Units } from '@/torquelab/lib/units';

export type FindingTone = 'gain' | 'loss' | 'blocked' | 'nochange' | 'risk' | 'info';

export type FindingCause = ConstraintId | 'unused' | 'rich-mixture' | 'air-only' | 'not-limiting' | 'beyond-optimum' | 'identical';

export interface Finding {
  id: string;
  tone: FindingTone;
  title: string;
  detail: string;
  mapId?: MapId;
  cause?: FindingCause;
  rpmFrom?: number;
  rpmTo?: number;
}

export const MAP_LABELS: Record<MapId, string> = {
  injectionQuantity: 'Injection Quantity',
  boostTarget: 'Boost Target',
  injectionTiming: 'Injection Timing',
  railPressure: 'Rail Pressure',
  torqueLimiter: 'Torque Limiter',
  smokeLimiter: 'Smoke Limiter',
};

const FUEL_PATH: ConstraintId[] = ['revLimiter', 'injector', 'smoke', 'torque', 'egtProtection'];

const r0 = (v: number) => Math.round(v).toString();
const r1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1);
const r2 = (v: number) => (Math.round(v * 100) / 100).toFixed(2);
const signed = (v: number, f: (v: number) => string = r0) => (v >= 0 ? `+${f(v)}` : `−${f(-v)}`);
/**
 * Units for the sentences being written. Set for the duration of one
 * synchronous explainComparison call, so the helpers below don't all need it
 * passed through.
 */
let U: Units = METRIC;
const T = (v: number) => U.format('torque', v);
const dT$ = (v: number) => U.delta('torque', v);
const C = (v: number) => U.format('temperature', v);
const dC = (v: number) => U.delta('temperature', v);
const B = (v: number, d = 2) => U.format('pressure', v, d);
const Bv = (v: number, d = 2) => U.value('pressure', v, d);
const dB = (v: number, d = 2) => U.delta('pressure', v, d);

const range = (a: number, b: number) => (a === b ? `${a} rpm` : `${a}–${b} rpm`);

const restriction = (p: SweepPoint, id: ConstraintId): Restriction | undefined => p.restrictions.find((r) => r.id === id);
const fuelCut = (p: SweepPoint, id: ConstraintId) => restriction(p, id)?.fuelCutMg ?? 0;

/** Group consecutive points that share a key; null keys break groups. */
function groups<K extends string>(points: ComparisonPoint[], key: (pt: ComparisonPoint) => K | null) {
  const out: { key: K; pts: ComparisonPoint[] }[] = [];
  for (const pt of points) {
    const k = key(pt);
    const last = out[out.length - 1];
    if (k !== null && last && last.key === k && last.pts[last.pts.length - 1] === points[points.indexOf(pt) - 1]) last.pts.push(pt);
    else if (k !== null) out.push({ key: k, pts: [pt] });
  }
  return out;
}

const span = (pts: ComparisonPoint[]) => ({ rpmFrom: pts[0].rpm, rpmTo: pts[pts.length - 1].rpm });
const maxBy = <T,>(xs: T[], f: (x: T) => number) => xs.reduce((a, b) => (f(b) > f(a) ? b : a), xs[0]);

/** Did the comparison read any of the cells this map's edit changed? */
function editUsed(diff: MapDiff, used: boolean[][]): boolean {
  return diff.changedMask.some((row, j) => row.some((ch, i) => ch && used[j]?.[i]));
}

/** `ref` names the reference in the text: "stock", or e.g. "version 2". */
export function explainComparison(p: EngineProfile, reference: Calibration, candidate: Calibration, cmp: CalibrationComparison, ref = 'stock', units: Units = METRIC): Finding[] {
  const prev = U;
  U = units;
  try {
    return explainIn(p, reference, candidate, cmp, ref);
  } finally {
    U = prev;
  }
}

function explainIn(p: EngineProfile, reference: Calibration, candidate: Calibration, cmp: CalibrationComparison, ref: string): Finding[] {
  const c = engineConstants(p, cmp.conditions.environment);
  const diffs = diffCalibration(reference.maps, candidate.maps);
  const changed = MAP_IDS.filter((id) => diffs[id].changed > 0);
  const pts = cmp.points;
  const findings: Finding[] = [];

  if (!changed.length) {
    return [
      {
        id: 'identical',
        tone: 'info',
        cause: 'identical',
        title: 'No calibration changes yet',
        detail: `This calibration is identical to ${ref}, so both runs give the same result. Edit a map to see what changes — and what does not.`,
      },
    ];
  }

  // ── 1. Overall torque gains and losses ──────────────────────────────
  const rel = (pt: ComparisonPoint) => (pt.modified.torqueNm - pt.stock.torqueNm) / Math.max(1, pt.stock.torqueNm);
  for (const g of groups(pts, (pt) => (rel(pt) > 0.015 ? 'gain' : rel(pt) < -0.015 ? 'loss' : null))) {
    const best = maxBy(g.pts, (pt) => Math.abs(pt.modified.torqueNm - pt.stock.torqueNm));
    const dT = best.modified.torqueNm - best.stock.torqueNm;
    const dEgt = Math.max(...g.pts.map((pt) => pt.modified.egtC - pt.stock.egtC));
    const dSmoke = Math.max(...g.pts.map((pt) => pt.modified.smokePct - pt.stock.smokePct));
    if (g.key === 'gain') {
      const costs: string[] = [];
      if (dEgt > 10) costs.push(`exhaust temperature up to ${dC(dEgt)}`);
      if (dSmoke > 2) costs.push(`smoke up to ${signed(dSmoke)} %`);
      findings.push({
        id: `gain-${g.pts[0].rpm}`,
        tone: 'gain',
        ...span(g.pts),
        title: `More torque at ${range(g.pts[0].rpm, g.pts[g.pts.length - 1].rpm)}`,
        detail:
          `Up to ${dT$(dT)} (${signed((dT / best.stock.torqueNm) * 100, r1)} %) at ${best.rpm} rpm.` +
          (costs.length ? ` The cost: ${costs.join(' and ')}.` : ' No meaningful rise in exhaust temperature or smoke.'),
      });
    } else {
      findings.push({ id: `loss-${g.pts[0].rpm}`, tone: 'loss', ...span(g.pts), ...lossCause(g.pts, dT, best) });
    }
  }

  // ── 2. Fuel requested but not delivered: which limiter blocked it ───
  const blockedCause = (pt: ComparisonPoint): ConstraintId | null => {
    const askedMore = pt.modified.demandFuelMg - pt.stock.demandFuelMg;
    const gotMore = pt.modified.fuelMg - pt.stock.fuelMg;
    if (askedMore < Math.max(0.3, pt.stock.fuelMg * 0.02)) return null;
    if (gotMore > askedMore * 0.6) return null;
    const extra = FUEL_PATH.map((id) => ({ id, cut: fuelCut(pt.modified, id) - fuelCut(pt.stock, id) }));
    const top = maxBy(extra, (e) => e.cut);
    return top && top.cut > 0.05 ? top.id : null;
  };
  for (const g of groups(pts, blockedCause)) {
    const asked = Math.max(...g.pts.map((pt) => pt.modified.demandFuelMg - pt.stock.demandFuelMg));
    const got = Math.max(...g.pts.map((pt) => pt.modified.fuelMg - pt.stock.fuelMg));
    const dT = Math.max(...g.pts.map((pt) => pt.modified.torqueNm - pt.stock.torqueNm));
    const where = range(g.pts[0].rpm, g.pts[g.pts.length - 1].rpm);
    const head = `You asked for up to ${signed(asked, r1)} mg more fuel per stroke, but only ${signed(Math.max(0, got), r1)} mg was injected, giving ${dT$(dT)}.`;
    const mid = g.pts[Math.floor(g.pts.length / 2)];
    findings.push({ id: `blocked-${g.key}-${g.pts[0].rpm}`, tone: 'blocked', cause: g.key, ...span(g.pts), ...blockedText(g.key, where, head, mid, c) });
  }

  // ── 3. Fuel delivered but not converted into torque ─────────────────
  const wasteCause = (pt: ComparisonPoint): 'rich-mixture' | 'timing' | null => {
    const dFuel = pt.modified.fuelMg - pt.stock.fuelMg;
    if (dFuel < Math.max(0.5, pt.stock.fuelMg * 0.03)) return null;
    const expected = (pt.stock.torqueNm + frictionGuess(pt.stock)) * (dFuel / Math.max(1, pt.stock.fuelMg));
    const dT = pt.modified.torqueNm - pt.stock.torqueNm;
    if (dT > expected * 0.6) return null;
    if (pt.modified.lambda < 1.25) return 'rich-mixture';
    const timingLoss = (restriction(pt.modified, 'timing')?.torqueCutNm ?? 0) - (restriction(pt.stock, 'timing')?.torqueCutNm ?? 0);
    return timingLoss > 2 ? 'timing' : null;
  };
  for (const g of groups(pts, wasteCause)) {
    const mid = g.pts[Math.floor(g.pts.length / 2)];
    const where = range(g.pts[0].rpm, g.pts[g.pts.length - 1].rpm);
    const dFuelPct = ((mid.modified.fuelMg - mid.stock.fuelMg) / mid.stock.fuelMg) * 100;
    const dTPct = ((mid.modified.torqueNm - mid.stock.torqueNm) / mid.stock.torqueNm) * 100;
    findings.push(
      g.key === 'rich-mixture'
        ? {
            id: `rich-${g.pts[0].rpm}`,
            tone: 'blocked',
            cause: 'rich-mixture',
            ...span(g.pts),
            title: `Extra fuel is not burning efficiently at ${where}`,
            detail: `At ${mid.rpm} rpm fuel rose ${signed(dFuelPct, r1)} % but torque only ${signed(dTPct, r1)} %. Lambda is down to ${r2(mid.modified.lambda)} — there is not enough air to burn the extra fuel completely, so much of it leaves as smoke (${r0(mid.modified.smokePct)} %) and heat (exhaust ${C(mid.modified.egtC)}) instead of work.`,
          }
        : {
            id: `timing-waste-${g.pts[0].rpm}`,
            tone: 'blocked',
            cause: 'timing',
            ...span(g.pts),
            title: `Injection timing is wasting the extra fuel at ${where}`,
            detail: `Fuel rose ${signed(dFuelPct, r1)} % but torque only ${signed(dTPct, r1)} %, because combustion is happening away from its optimum timing (${r1(mid.modified.op.timingDeg)}° vs about ${r1(mid.modified.op.timingOptimalDeg)}° BTDC).`,
          },
    );
  }

  // ── 4. Per-map: edits that changed nothing, and why ─────────────────
  for (const id of changed) {
    const label = MAP_LABELS[id];
    if (!editUsed(diffs[id], cmp.used[id])) {
      findings.push({ id: `unused-${id}`, tone: 'nochange', mapId: id, cause: 'unused', title: `${label} edits were not used by this test`, detail: unusedText(id, cmp) });
      continue;
    }
    const note = mapNote(id, pts, diffs[id], c, ref);
    if (note) findings.push({ ...note, mapId: id });
  }

  // ── 5. Risks introduced by the modification ─────────────────────────
  const m = cmp.modified;
  const s = cmp.stock;
  if (m.maxEgtC > c.egtLimitC - 15 && m.maxEgtC > s.maxEgtC + 5)
    findings.push({
      id: 'risk-egt',
      tone: 'risk',
      cause: 'egtProtection',
      title: 'Exhaust temperature at the protection limit',
      detail: `Peak exhaust temperature reached ${C(m.maxEgtC)} (limit ${C(c.egtLimitC)}, ${ref} ${C(s.maxEgtC)}). In service the ECU would pull fuel back here, and turbine and piston life suffer.`,
    });
  if (m.maxSmokePct > 8 && m.maxSmokePct > s.maxSmokePct + 3)
    findings.push({
      id: 'risk-smoke',
      tone: 'risk',
      cause: 'smoke',
      title: 'Visible smoke',
      detail: `Estimated smoke rises to ${r0(m.maxSmokePct)} % (${ref} ${r0(s.maxSmokePct)} %). This is unburnt fuel — wasted energy, a failed emissions test and a clogged particulate filter.`,
    });
  if (m.maxMechanicalStress > 1 && m.maxMechanicalStress > s.maxMechanicalStress + 0.02)
    findings.push({
      id: 'risk-mechanical',
      tone: 'risk',
      cause: 'torque',
      title: 'Mechanical stress above the design limit',
      detail: `Cylinder pressure reaches ${r0(m.maxMechanicalStress * 100)} % of what the engine is designed to sustain (${T(c.designTorqueNm)} design torque). Pistons, bearings and the driveline would wear far faster.`,
    });
  if (m.maxTurboStress > 1 && m.maxTurboStress > s.maxTurboStress + 0.02)
    findings.push({
      id: 'risk-turbo',
      tone: 'risk',
      cause: 'turboCapacity',
      title: 'Turbocharger beyond its rating',
      detail: `Boost reaches ${r0(m.maxTurboStress * 100)} % of the turbo's safe rating. Shaft speed and heat rise sharply above it.`,
    });

  if (!findings.some((f) => f.tone !== 'risk'))
    findings.unshift({
      id: 'no-effect',
      tone: 'nochange',
      title: 'No measurable change in output',
      detail: 'Your edits were read by this test but changed torque by less than 1.5 % at every speed.',
    });

  return findings;
}

/** Rough friction torque, so "expected" gains count indicated (not brake) torque. */
function frictionGuess(pt: SweepPoint) {
  return Math.max(0, pt.demandTorqueNm > 0 ? 25 + pt.rpm * 0.006 : 0);
}

function lossCause(pts: ComparisonPoint[], dT: number, best: ComparisonPoint): { title: string; detail: string; cause?: FindingCause } {
  const where = range(pts[0].rpm, pts[pts.length - 1].rpm);
  const pct = r1((Math.abs(dT) / best.stock.torqueNm) * 100);
  const head = `Up to ${dT$(dT)} (−${pct} %) at ${best.rpm} rpm.`;
  const extraCut = (id: ConstraintId) => (restriction(best.modified, id)?.torqueCutNm ?? 0) - (restriction(best.stock, id)?.torqueCutNm ?? 0);
  if (best.modified.demandFuelMg < best.stock.demandFuelMg - 0.3)
    return { cause: undefined, title: `Less torque at ${where}`, detail: `${head} The calibration now asks for less fuel here (${r1(best.modified.demandFuelMg)} vs ${r1(best.stock.demandFuelMg)} mg).` };
  if (extraCut('egtProtection') > 2) {
    const retarded = best.modified.op.timingDeg < best.stock.op.timingDeg - 1;
    return {
      cause: 'egtProtection',
      title: `Less torque at ${where} — EGT protection`,
      detail:
        `${head} Exhaust temperature passed its limit, so the ECU pulled fuel back to protect the turbine.` +
        (retarded ? ` The later injection timing is what heated the exhaust: fuel burning late releases its energy into the exhaust instead of the piston.` : ''),
    };
  }
  if (extraCut('timing') > 2)
    return { cause: 'timing', title: `Less torque at ${where} — timing`, detail: `${head} Injection now happens further from the optimum (${r1(best.modified.op.timingDeg)}° vs about ${r1(best.modified.op.timingOptimalDeg)}° BTDC), so less of the fuel's energy becomes work.` };
  if (fuelCut(best.modified, 'smoke') > fuelCut(best.stock, 'smoke') + 0.2)
    return { cause: 'smoke', title: `Less torque at ${where} — less air`, detail: `${head} Boost is lower (${Bv(best.modified.boostBar)} vs ${B(best.stock.boostBar)}), so the smoke limiter allows less fuel.` };
  if (extraCut('torque') > 2)
    return { cause: 'torque', title: `Less torque at ${where} — torque limiter`, detail: `${head} The torque limiter is now lower than what the engine was making.` };
  return { title: `Less torque at ${where}`, detail: head };
}

function blockedText(id: ConstraintId, where: string, head: string, pt: ComparisonPoint, c: ReturnType<typeof engineConstants>): { title: string; detail: string } {
  const mod = pt.modified;
  switch (id) {
    case 'smoke': {
      const turbo = restriction(mod, 'turboCapacity');
      const air = turbo
        ? ` Raising the boost target will not help here: the turbo is already asked for ${B(turbo.requested)} but can only make ${B(turbo.allowed)} at this speed.`
        : ` More air would let more fuel burn cleanly — a higher boost target, if the turbo can deliver it.`;
      return {
        title: `Smoke limiter blocked the extra fuel at ${where}`,
        detail: `${head} The smoke limiter only allows as much fuel as the air in the cylinder can burn (λ ≥ ${r2(mod.op.lambdaMin)}).${air} Lowering the smoke limit instead lets the fuel through as smoke and heat, with little extra torque.`,
      };
    }
    case 'torque':
      return {
        title: `Torque limiter blocked the extra fuel at ${where}`,
        detail: `${head} The ECU's torque limiter caps output at ${T(mod.op.torqueLimitNm)} here, so the extra fuel was removed. Raising the torque limiter would release it — but the hardware is designed for ${T(c.designTorqueNm)}.`,
      };
    case 'injector':
      return {
        title: `Injectors are at their maximum at ${where}`,
        detail: `${head} The injectors cannot deliver more than ${r0(c.injectorMaxMg)} mg per stroke. No map value can get past a hardware limit — this needs larger injectors.`,
      };
    case 'egtProtection':
      return {
        title: `EGT protection removed the extra fuel at ${where}`,
        detail: `${head} The exhaust reached ${C(mod.egtC)}, past the ${C(c.egtLimitC)} protection limit, so the ECU derated fuel. Rich mixtures and late timing both heat the exhaust.`,
      };
    case 'revLimiter':
      return { title: `Rev limiter at ${where}`, detail: `${head} The engine is at its redline, where the ECU cuts fuel.` };
    default:
      return { title: `Extra fuel was blocked at ${where}`, detail: head };
  }
}

function unusedText(id: MapId, cmp: CalibrationComparison): string {
  const pedal = cmp.conditions.pedalPct;
  const fuels = cmp.points.flatMap((pt) => [pt.stock.fuelMg, pt.modified.fuelMg]);
  const fMin = r0(Math.min(...fuels));
  const fMax = r0(Math.max(...fuels));
  const rpmMin = cmp.conditions.rpms[0];
  const rpmMax = cmp.conditions.rpms[cmp.conditions.rpms.length - 1];
  switch (id) {
    case 'injectionQuantity':
      return `This test holds the pedal at ${pedal} %, so it only reads the pedal rows around ${pedal} %. Your edits are in other rows. Change the test's pedal position to exercise them.`;
    case 'torqueLimiter':
    case 'smokeLimiter':
      return `The test runs from ${rpmMin} to ${rpmMax} rpm; your edits are outside that speed range.`;
    default:
      return `This map is looked up by engine speed and injected fuel. In this test fuel stays between about ${fMin} and ${fMax} mg/stroke (${rpmMin}–${rpmMax} rpm), and your edited cells are outside that region — at ${pedal} % pedal the engine never operates there.`;
  }
}

/** Explain the measured effect of an edited map whose cells the test did read. */
function mapNote(id: MapId, pts: ComparisonPoint[], diff: MapDiff, c: ReturnType<typeof engineConstants>, ref: string): Omit<Finding, 'mapId'> | null {
  const maxAbsDT = Math.max(...pts.map((pt) => Math.abs(pt.modified.torqueNm - pt.stock.torqueNm) / Math.max(1, pt.stock.torqueNm)));
  const raised = diff.meanDelta > 0;
  const label = MAP_LABELS[id];
  switch (id) {
    case 'boostTarget': {
      if (!raised) return null;
      const dBoost = Math.max(...pts.map((pt) => pt.modified.boostBar - pt.stock.boostBar));
      const capped = pts.filter((pt) => restriction(pt.modified, 'turboCapacity'));
      if (dBoost < 0.03 && capped.length) {
        const pt = capped[Math.floor(capped.length / 2)];
        const tc = restriction(pt.modified, 'turboCapacity')!;
        return {
          id: 'boost-unreachable',
          tone: 'nochange',
          cause: 'turboCapacity',
          title: 'Higher boost target, but boost did not rise',
          detail:
            tc.kind === 'hardware'
              ? `At ${pt.rpm} rpm the target is ${B(tc.requested)} but the turbo can only produce ${B(tc.allowed)} — the compressor hardware limit. A target the turbo cannot reach changes nothing.`
              : `At ${pt.rpm} rpm the target is ${B(tc.requested)} but the turbo can only produce ${B(tc.allowed)} with the exhaust energy available. A target the turbo cannot reach changes nothing.`,
        };
      }
      if (dBoost >= 0.03 && maxAbsDT < 0.015) {
        const pt = maxBy(pts, (q) => q.modified.boostBar - q.stock.boostBar);
        return {
          id: 'boost-air-only',
          tone: 'nochange',
          cause: 'air-only',
          title: 'More boost, but no more torque',
          detail: `Boost rose by up to ${dB(dBoost)}, but a diesel's torque comes from the fuel it burns, not the air. With fuel unchanged, the extra air just makes the mixture leaner (λ ${r2(pt.stock.lambda)} → ${r2(pt.modified.lambda)}): exhaust ${dC(pt.modified.egtC - pt.stock.egtC)} and less smoke. Extra air only adds torque when the smoke limiter was holding fuel back.`,
        };
      }
      return null;
    }
    case 'torqueLimiter': {
      if (!raised || maxAbsDT >= 0.015) return null;
      const wasLimiting = pts.some((pt) => pt.stock.limiters.torque);
      return wasLimiting
        ? null
        : {
            id: 'torque-not-limiting',
            tone: 'nochange',
            cause: 'not-limiting',
            title: 'Raising the torque limiter changed nothing',
            detail: 'The torque limiter was not the limiting factor in this test — torque was set by the fuel the calibration asks for (Injection Quantity) and the air available (Smoke Limiter). A limiter only matters where the engine actually reaches it.',
          };
    }
    case 'smokeLimiter': {
      if (raised || maxAbsDT >= 0.015) return null;
      const wasLimiting = pts.some((pt) => pt.stock.limiters.smoke || pt.modified.limiters.smoke);
      return wasLimiting
        ? null
        : {
            id: 'smoke-not-limiting',
            tone: 'nochange',
            cause: 'not-limiting',
            title: 'Lowering the smoke limit changed nothing',
            detail: `At steady state the ${ref} fuelling never reached the smoke limit, so allowing richer mixtures has no effect unless more fuel is also requested. (It does matter during turbo lag — try a tip-in in the simulator.)`,
          };
    }
    case 'railPressure': {
      if (!raised || maxAbsDT >= 0.015) return null;
      const clipped = pts.some((pt) => restriction(pt.modified, 'railCapacity'));
      return {
        id: 'rail-small',
        tone: 'nochange',
        cause: clipped ? 'railCapacity' : 'beyond-optimum',
        title: 'Higher rail pressure, almost no gain',
        detail: clipped
          ? `Part of the request is above the pump's ${B(c.maxRailBar, 0)} maximum and is capped. Below it, once the fuel is finely atomised, extra pressure brings under 1 % — and costs pump work and injector wear.`
          : 'Once the fuel is finely atomised, extra pressure brings under 1 %. Rail pressure mostly affects smoke and noise, not peak torque.',
      };
    }
    case 'injectionTiming': {
      if (maxAbsDT >= 0.015) return null;
      return {
        id: 'timing-small',
        tone: 'nochange',
        cause: 'beyond-optimum',
        title: `${label} change had little effect on torque`,
        detail: 'Near the optimum, efficiency is flat: a degree or two either way barely changes torque. Advancing further raises cylinder pressure and NOx; retarding raises exhaust temperature.',
      };
    }
    default:
      return null;
  }
}
