/**
 * Step-by-step solution engine. Each builder takes SI values (already
 * converted at the input boundary) plus the "given" lines to show, calls the
 * tested formula in `clutch.ts`, and returns a teaching-order solution:
 * given → required → formula → substitution → steps → answer → interpretation.
 *
 * All maths is TeX for KaTeX. Numbers are rounded for display only; every
 * value passed on to a later calculation is the unrounded SI number.
 */
import {
  annularArea,
  averagePressure,
  coefficientOfFriction,
  identicalSpringsForce,
  meanRadiusUniformPressure,
  meanRadiusUniformWear,
  requiredClampForce,
  requiredFrictionCoefficient,
  requiredInterfaces,
  safetyFactor,
  slipCondition,
  slipPower,
  springForce,
  torqueCapacity,
  uniformWearMaxPressure,
  type PressureTheory,
} from './clutch';
import { PRESSURE_TO_PA, AREA_TO_M2, rpmToRadPerSec, type AreaUnit, type PressureUnit } from './units';
import { sig, texQty, texRaw, texSig } from '../lib/format';

export interface GivenLine {
  /** Symbol in TeX */
  sym: string;
  label: string;
  /** Full TeX line, e.g. `D_o = 250\ \text{mm} = 0.25\ \text{m}` */
  tex: string;
}

export interface Solution {
  title: string;
  given: GivenLine[];
  required: { sym: string; label: string; unit: string };
  formula: string;
  substitution: string;
  steps: string[];
  answer: { value: number; unit: string; tex: string; /** Same answer in other units */ alt?: string[] };
  interpretation: string;
}

/**
 * A given value, showing the conversion to SI when the student used another unit.
 * `raw` and `rawUnit` are what was typed; `si` and `siUnit` are what the formula uses.
 */
export function given(sym: string, label: string, raw: number, rawUnit: string, si: number, siUnit: string): GivenLine {
  const typed = texQty(texRaw(raw), rawUnit);
  const tex = rawUnit === siUnit ? `${sym} = ${typed}` : `${sym} = ${typed} = ${texQty(texSig(si, 5), siUnit)}`;
  return { sym, label, tex };
}

/** A value carried over from an earlier result. */
export function carried(sym: string, label: string, si: number, siUnit: string): GivenLine {
  return { sym, label: `${label} (calculated above)`, tex: `${sym} = ${texQty(texSig(si, 5), siUnit)}` };
}

const q = (v: number, unit: string, s = 4) => texQty(texSig(v, s), unit);
const answer = (sym: string, value: number, unit: string, alt?: string[]) => ({ value, unit, tex: `${sym} = ${q(value, unit)}`, alt });

// ── 1. Coefficient of friction ──────────────────────────────────────────────
export function solveCoefficientOfFriction(g: GivenLine[], F: number, Fn: number): Solution {
  const mu = coefficientOfFriction(F, Fn);
  return {
    title: 'Coefficient of friction',
    given: g,
    required: { sym: '\\mu', label: 'Coefficient of friction', unit: '' },
    formula: 'F = \\mu F_n \\;\\Rightarrow\\; \\mu = \\dfrac{F}{F_n}',
    substitution: `\\mu = \\dfrac{${q(F, 'N')}}{${q(Fn, 'N')}}`,
    steps: [`\\mu = ${texSig(mu, 5)}`, '\\text{N} \\div \\text{N}: \\text{the units cancel, so } \\mu \\text{ is dimensionless}'],
    answer: answer('\\mu', mu, ''),
    interpretation:
      mu > 0.6
        ? `μ = ${sig(mu, 3)} is higher than any normal clutch facing. Check that F is the friction force at the moment sliding starts and that Fn is the force pressing the surfaces together.`
        : mu < 0.05
          ? `μ = ${sig(mu, 3)} is very low — typical of a heavily lubricated contact. A dry clutch facing with this value would slip.`
          : `μ = ${sig(mu, 3)}: for every newton pressing the surfaces together, they resist sliding with ${sig(mu, 3)} N. This is ${mu >= 0.2 ? 'in the range of dry clutch facings (about 0.25–0.45)' : 'in the range of wet (oil-immersed) clutches (about 0.06–0.15)'}.`,
  };
}

// ── 2. Individual spring force ──────────────────────────────────────────────
export function solveSpringForce(g: GivenLine[], k: number, x: number): Solution {
  const Fs = springForce(k, x);
  return {
    title: 'Individual spring force',
    given: g,
    required: { sym: 'F_s', label: 'Force of one spring', unit: 'N' },
    formula: 'F_s = k \\times x',
    substitution: `F_s = ${q(k, 'N/m')} \\times ${q(x, 'm')}`,
    steps: [`F_s = ${texSig(Fs, 5)}\\ \\text{N}`, '\\text{N/m} \\times \\text{m} = \\text{N}'],
    answer: answer('F_s', Fs, 'N'),
    interpretation: `Each spring pushes on the pressure plate with ${sig(Fs)} N at this compression. The linear equation holds for coil springs; a diaphragm spring's force must be read from its force–deflection curve.`,
  };
}

// ── 3. Total spring force ───────────────────────────────────────────────────
export function solveTotalSpringForce(g: GivenLine[], N: number, k: number, x: number): Solution {
  const Fs = springForce(k, x);
  const Ft = identicalSpringsForce(N, k, x);
  return {
    title: 'Total spring force',
    given: g,
    required: { sym: 'F_{\\text{total}}', label: 'Total spring (clamping) force', unit: 'N' },
    formula: 'F_{\\text{total}} = N \\times k \\times x = N \\times F_s',
    substitution: `F_{\\text{total}} = ${N} \\times ${q(Fs, 'N')}`,
    steps: [`F_{\\text{total}} = ${texSig(Ft, 5)}\\ \\text{N}`],
    answer: answer('F_{\\text{total}}', Ft, 'N', [`${sig(Ft / 1000, 4)} kN`]),
    interpretation: `The ${N} springs act in parallel on the same pressure plate, so their forces add. With the pedal released, this is the axial clamping force W = ${sig(Ft)} N used in the torque and pressure calculations.`,
  };
}

// ── 4. Limiting friction force ──────────────────────────────────────────────
export function solveLimitingFriction(g: GivenLine[], mu: number, W: number, n: number): Solution {
  const per = mu * W;
  const total = n * per;
  return {
    title: 'Limiting friction force',
    given: g,
    required: { sym: 'F_{\\text{limit}}', label: 'Maximum friction force per interface', unit: 'N' },
    formula: 'F_{\\text{limit}} = \\mu \\times F_n, \\qquad F_n = W',
    substitution: `F_{\\text{limit}} = ${texSig(mu, 4)} \\times ${q(W, 'N')}`,
    steps: [`F_{\\text{limit}} = ${texSig(per, 5)}\\ \\text{N} \\quad \\text{(each interface)}`, `n\\,F_{\\text{limit}} = ${n} \\times ${q(per, 'N')} = ${q(total, 'N', 5)} \\quad \\text{(all ${n} interfaces)}`],
    answer: answer('F_{\\text{limit}}', per, 'N', [`${sig(total)} N in total over ${n} interfaces`]),
    interpretation: `Each friction interface carries the full clamping force and can resist up to ${sig(per)} N of sliding force before it slips. This is a force, not a torque: multiply by the mean radius (and by n) to get the torque capacity.`,
  };
}

// ── 5. Annular friction area ────────────────────────────────────────────────
export function solveArea(g: GivenLine[], ro: number, ri: number, mode: 'radius' | 'diameter', outUnit: AreaUnit): Solution {
  const A = annularArea(ro, ri);
  const inUnit = A / AREA_TO_M2[outUnit];
  const radius = mode === 'radius';
  const Do = 2 * ro;
  const Di = 2 * ri;
  return {
    title: 'Annular friction area (one face)',
    given: g,
    required: { sym: 'A_f', label: 'Friction area of one face', unit: 'm²' },
    formula: radius ? 'A_f = \\pi \\left(R_o^2 - R_i^2\\right)' : 'A_f = \\dfrac{\\pi}{4} \\left(D_o^2 - D_i^2\\right)',
    substitution: radius ? `A_f = \\pi \\left(${texSig(ro, 5)}^2 - ${texSig(ri, 5)}^2\\right)` : `A_f = \\dfrac{\\pi}{4} \\left(${texSig(Do, 5)}^2 - ${texSig(Di, 5)}^2\\right)`,
    steps: radius
      ? [`A_f = \\pi \\left(${texSig(ro * ro, 5)} - ${texSig(ri * ri, 5)}\\right)\\ \\text{m}^2`, `A_f = \\pi \\times ${texSig(ro * ro - ri * ri, 5)}\\ \\text{m}^2`, `A_f = ${texSig(A, 5)}\\ \\text{m}^2`]
      : [`A_f = \\dfrac{\\pi}{4} \\left(${texSig(Do * Do, 5)} - ${texSig(Di * Di, 5)}\\right)\\ \\text{m}^2`, `A_f = \\dfrac{\\pi}{4} \\times ${texSig(Do * Do - Di * Di, 5)}\\ \\text{m}^2`, `A_f = ${texSig(A, 5)}\\ \\text{m}^2`],
    answer: { value: A, unit: 'm²', tex: `A_f = ${q(A, 'm²')}${outUnit === 'm²' ? '' : ` = ${q(inUnit, outUnit, 5)}`}`, alt: outUnit === 'mm²' ? undefined : [`${sig(A * 1e6, 5)} mm²`] },
    interpretation: `This is the area of ONE friction face. Use it for the average pressure, because each face carries the full clamping force. Area does not appear in the torque equation, but it sets the surface pressure, wear rate and heat load.`,
  };
}

// ── 6. Mean effective radius ────────────────────────────────────────────────
export function solveMeanRadius(g: GivenLine[], ro: number, ri: number, theory: PressureTheory, mode: 'radius' | 'diameter'): Solution {
  const rp = meanRadiusUniformPressure(ro, ri);
  const rw = meanRadiusUniformWear(ro, ri);
  const rm = theory === 'uniformPressure' ? rp : rw;
  const other = theory === 'uniformPressure' ? rw : rp;
  const Do = 2 * ro;
  const Di = 2 * ri;
  const radius = mode === 'radius';
  let formula: string;
  let substitution: string;
  let steps: string[];
  if (theory === 'uniformPressure') {
    if (radius) {
      formula = 'R_m = \\dfrac{2}{3} \\left[ \\dfrac{R_o^3 - R_i^3}{R_o^2 - R_i^2} \\right]';
      substitution = `R_m = \\dfrac{2}{3} \\left[ \\dfrac{${texSig(ro, 5)}^3 - ${texSig(ri, 5)}^3}{${texSig(ro, 5)}^2 - ${texSig(ri, 5)}^2} \\right]`;
      steps = [`R_m = \\dfrac{2}{3} \\left[ \\dfrac{${texSig(ro ** 3 - ri ** 3, 5)}}{${texSig(ro ** 2 - ri ** 2, 5)}} \\right]`, `R_m = \\dfrac{2}{3} \\times ${texSig((ro ** 3 - ri ** 3) / (ro ** 2 - ri ** 2), 5)}\\ \\text{m}`];
    } else {
      formula = 'R_m = \\dfrac{1}{3} \\left[ \\dfrac{D_o^3 - D_i^3}{D_o^2 - D_i^2} \\right]';
      substitution = `R_m = \\dfrac{1}{3} \\left[ \\dfrac{${texSig(Do, 5)}^3 - ${texSig(Di, 5)}^3}{${texSig(Do, 5)}^2 - ${texSig(Di, 5)}^2} \\right]`;
      steps = [`R_m = \\dfrac{1}{3} \\left[ \\dfrac{${texSig(Do ** 3 - Di ** 3, 5)}}{${texSig(Do ** 2 - Di ** 2, 5)}} \\right]`, `R_m = \\dfrac{1}{3} \\times ${texSig((Do ** 3 - Di ** 3) / (Do ** 2 - Di ** 2), 5)}\\ \\text{m}`];
    }
  } else if (radius) {
    formula = 'R_m = \\dfrac{R_o + R_i}{2}';
    substitution = `R_m = \\dfrac{${texSig(ro, 5)} + ${texSig(ri, 5)}}{2}`;
    steps = [`R_m = \\dfrac{${texSig(ro + ri, 5)}}{2}\\ \\text{m}`];
  } else {
    formula = 'R_m = \\dfrac{D_o + D_i}{4}';
    substitution = `R_m = \\dfrac{${texSig(Do, 5)} + ${texSig(Di, 5)}}{4}`;
    steps = [`R_m = \\dfrac{${texSig(Do + Di, 5)}}{4}\\ \\text{m}`];
  }
  steps.push(`R_m = ${texSig(rm, 5)}\\ \\text{m} = ${texSig(rm * 1000, 5)}\\ \\text{mm}`);
  const name = theory === 'uniformPressure' ? 'uniform-pressure' : 'uniform-wear';
  const otherName = theory === 'uniformPressure' ? 'uniform wear' : 'uniform pressure';
  return {
    title: `Mean effective radius (${theory === 'uniformPressure' ? 'uniform pressure' : 'uniform wear'})`,
    given: g,
    required: { sym: 'R_m', label: 'Mean effective friction radius', unit: 'm' },
    formula,
    substitution,
    steps,
    answer: answer('R_m', rm, 'm', [`${sig(rm * 1000, 5)} mm`]),
    interpretation: `The total friction force can be treated as acting at ${sig(rm * 1000, 4)} mm from the centre (${name} theory). ${otherName[0].toUpperCase() + otherName.slice(1)} would give ${sig(other * 1000, 4)} mm, ${sig((Math.abs(rm - other) / other) * 100, 2)} % ${rm > other ? 'less' : 'more'}. Check: Rm lies between Ri = ${sig(ri * 1000, 4)} mm and Ro = ${sig(ro * 1000, 4)} mm.`,
  };
}

// ── 7. Torque capacity ──────────────────────────────────────────────────────
export function solveTorque(g: GivenLine[], n: number, mu: number, W: number, rm: number): Solution {
  const T = torqueCapacity(n, mu, W, rm);
  return {
    title: 'Clutch torque capacity',
    given: g,
    required: { sym: 'T', label: 'Torque capacity of the clutch', unit: 'N·m' },
    formula: 'T = n \\times \\mu \\times W \\times R_m',
    substitution: `T = ${n} \\times ${texSig(mu, 4)} \\times ${q(W, 'N')} \\times ${q(rm, 'm', 5)}`,
    steps: [`T = ${texSig(n * mu, 5)} \\times ${texSig(W, 5)} \\times ${texSig(rm, 5)}`, `T = ${texSig(T, 5)}\\ \\text{N}\\cdot\\text{m}`, '\\text{N} \\times \\text{m} = \\text{N}\\cdot\\text{m} \\quad (\\mu \\text{ and } n \\text{ have no unit})'],
    answer: answer('T', T, 'N·m'),
    interpretation: `The clutch can transmit up to ${sig(T)} N·m before it slips. Each of the ${n} interfaces contributes ${sig(T / n)} N·m. Torque is proportional to each of n, μ, W and Rm: doubling any one doubles the capacity.`,
  };
}

// ── 8. Average surface pressure ─────────────────────────────────────────────
export function solvePressure(g: GivenLine[], W: number, A: number, outUnit: PressureUnit, theory: PressureTheory, ro: number, ri: number): Solution {
  const p = averagePressure(W, A);
  const out = p / PRESSURE_TO_PA[outUnit];
  const nmm2 = p / 1e6;
  const peak = theory === 'uniformWear' && ri > 0 ? uniformWearMaxPressure(W, ro, ri) : null;
  return {
    title: 'Average surface pressure',
    given: g,
    required: { sym: 'p', label: 'Average contact pressure on one face', unit: 'Pa' },
    formula: 'p = \\dfrac{W}{A_f}',
    substitution: `p = \\dfrac{${q(W, 'N')}}{${q(A, 'm²', 5)}}`,
    steps: [`p = ${texSig(p, 5)}\\ \\text{Pa}`, `p = ${texSig(nmm2, 4)}\\ \\text{N/mm}^2 \\quad (1\\ \\text{N/mm}^2 = 10^6\\ \\text{Pa})`],
    answer: { value: p, unit: 'Pa', tex: `p = ${q(p, 'Pa', 5)}${outUnit === 'Pa' ? '' : ` = ${q(out, outUnit, 4)}`}`, alt: outUnit === 'N/mm²' || outUnit === 'MPa' ? undefined : [`${sig(nmm2, 4)} N/mm²`] },
    interpretation:
      `Average pressure over one face is ${sig(nmm2, 3)} N/mm². ` +
      (peak !== null
        ? `Under uniform-wear theory the local pressure is not constant: it peaks at the inner edge at ${sig(peak / 1e6, 3)} N/mm², which is the value to check against the facing material's limit. `
        : 'Under uniform-pressure theory this is also the pressure at every radius. ') +
      (nmm2 > 0.3 ? 'This is high for an organic dry facing — expect rapid wear and heat; check the material limit.' : 'Compare it with the friction material manufacturer’s permissible pressure.'),
  };
}

// ── 9. Safety factor ────────────────────────────────────────────────────────
export function solveSafetyFactor(g: GivenLine[], Tcap: number, Teng: number): Solution {
  const SF = safetyFactor(Tcap, Teng);
  const state = slipCondition(Teng, Tcap);
  return {
    title: 'Torque safety factor',
    given: g,
    required: { sym: 'SF', label: 'Safety (reserve) factor', unit: '' },
    formula: 'SF = \\dfrac{T_{\\text{capacity}}}{T_{\\text{engine}}}',
    substitution: `SF = \\dfrac{${q(Tcap, 'N·m')}}{${q(Teng, 'N·m')}}`,
    steps: [`SF = ${texSig(SF, 4)}`, '\\text{N}\\cdot\\text{m} \\div \\text{N}\\cdot\\text{m}: \\text{dimensionless}'],
    answer: answer('SF', SF, ''),
    interpretation:
      state === 'slips'
        ? `SF < 1: the engine can produce more torque than the clutch can hold. The clutch will slip at full throttle — increase W, μ, Rm or n.`
        : state === 'limit'
          ? 'SF ≈ 1: the clutch is exactly at its limit with no margin. Any loss of friction (heat, wear, oil) will cause slip.'
          : SF < 1.2
            ? `SF = ${sig(SF, 3)}: the clutch holds, but with little margin for hot or worn facings. Passenger-car clutches are commonly sized at about 1.2–1.6.`
            : SF > 2
              ? `SF = ${sig(SF, 3)}: a large reserve. The clutch will not slip, but the spring is probably stronger than needed — heavier pedal and harsher engagement.`
              : `SF = ${sig(SF, 3)}: the clutch holds full engine torque with a reasonable reserve for loss of friction when hot or worn.`,
  };
}

// ── 10–12. Rearranged torque equation ───────────────────────────────────────
export function solveRequiredClampForce(g: GivenLine[], T: number, n: number, mu: number, rm: number, springs?: { N: number; k: number }): Solution {
  const W = requiredClampForce(T, n, mu, rm);
  const steps = [`W = \\dfrac{${q(T, 'N·m')}}{${texSig(n * mu * rm, 5)}\\ \\text{m}}`, `W = ${texSig(W, 5)}\\ \\text{N}`];
  let extra = '';
  if (springs) {
    const Fs = W / springs.N;
    const x = Fs / springs.k;
    steps.push(`F_s = \\dfrac{W}{N} = \\dfrac{${texSig(W, 5)}}{${springs.N}} = ${q(Fs, 'N', 5)}`, `x = \\dfrac{F_s}{k} = \\dfrac{${texSig(Fs, 5)}}{${texSig(springs.k, 5)}} = ${q(x * 1000, 'mm', 4)}`);
    extra = ` With ${springs.N} springs of the stiffness entered, each must push ${sig(Fs)} N, a compression of ${sig(x * 1000, 3)} mm.`;
  }
  return {
    title: 'Required clamping force',
    given: g,
    required: { sym: 'W', label: 'Clamping force needed', unit: 'N' },
    formula: 'W = \\dfrac{T}{n \\times \\mu \\times R_m}',
    substitution: `W = \\dfrac{${q(T, 'N·m')}}{${n} \\times ${texSig(mu, 4)} \\times ${q(rm, 'm', 5)}}`,
    steps,
    answer: answer('W', W, 'N', [`${sig(W / 1000, 4)} kN`]),
    interpretation: `The springs must clamp with at least ${sig(W)} N to transmit ${sig(T)} N·m without slipping, using the mean radius from the selected theory.${extra}`,
  };
}

export function solveRequiredMu(g: GivenLine[], T: number, n: number, W: number, rm: number): Solution {
  const mu = requiredFrictionCoefficient(T, n, W, rm);
  return {
    title: 'Required coefficient of friction',
    given: g,
    required: { sym: '\\mu', label: 'Friction coefficient needed', unit: '' },
    formula: '\\mu = \\dfrac{T}{n \\times W \\times R_m}',
    substitution: `\\mu = \\dfrac{${q(T, 'N·m')}}{${n} \\times ${q(W, 'N')} \\times ${q(rm, 'm', 5)}}`,
    steps: [`\\mu = \\dfrac{${texSig(T, 5)}}{${texSig(n * W * rm, 5)}}`, `\\mu = ${texSig(mu, 4)}`],
    answer: answer('\\mu', mu, ''),
    interpretation:
      mu > 0.5
        ? `A facing would need μ ≥ ${sig(mu, 3)} — above realistic dry facings (about 0.25–0.45). Increase W, Rm or n instead.`
        : `The facing must provide at least μ = ${sig(mu, 3)}. ${mu <= 0.45 ? 'Dry organic or ceramic facings can achieve this; leave margin for fade when hot.' : 'Only high-friction ceramic facings reach this; there is little margin.'}`,
  };
}

export function solveRequiredInterfaces(g: GivenLine[], T: number, mu: number, W: number, rm: number): Solution {
  const { exact, practical } = requiredInterfaces(T, mu, W, rm);
  const even = practical % 2 === 0 ? practical : practical + 1;
  return {
    title: 'Required number of friction interfaces',
    given: g,
    required: { sym: 'n', label: 'Friction interfaces needed', unit: '' },
    formula: 'n = \\dfrac{T}{\\mu \\times W \\times R_m}',
    substitution: `n = \\dfrac{${q(T, 'N·m')}}{${texSig(mu, 4)} \\times ${q(W, 'N')} \\times ${q(rm, 'm', 5)}}`,
    steps: [`n = \\dfrac{${texSig(T, 5)}}{${texSig(mu * W * rm, 5)}} = ${texSig(exact, 4)}`, `n_{\\text{practical}} = \\lceil ${texSig(exact, 4)} \\rceil = ${practical} \\quad \\text{(always round up)}`],
    answer: { value: practical, unit: '', tex: `n = ${practical}`, alt: [`exact value ${sig(exact, 4)}`] },
    interpretation:
      `${sig(exact, 3)} interfaces would just transmit the torque; interfaces come in whole numbers, so at least ${practical} are needed. ` +
      `A stack with driving members at both ends always has an even number of interfaces (2 per disc), so the practical design is ${even} interfaces = ${even / 2} disc${even / 2 > 1 ? 's' : ''}.`,
  };
}

// ── 13. Slip power ──────────────────────────────────────────────────────────
export function solveSlipPower(g: GivenLine[], T: number, rpmEngine: number, rpmGearbox: number): Solution {
  const we = rpmToRadPerSec(rpmEngine);
  const wg = rpmToRadPerSec(rpmGearbox);
  const dw = Math.abs(we - wg);
  const P = slipPower(T, dw);
  return {
    title: 'Slip power (heat generation rate)',
    given: g,
    required: { sym: 'P', label: 'Rate of heat generation while slipping', unit: 'W' },
    formula: 'P = T \\times \\Delta\\omega, \\qquad \\Delta\\omega = \\left|\\omega_e - \\omega_g\\right|, \\qquad \\omega = \\dfrac{2\\pi N}{60}',
    substitution: `\\Delta\\omega = \\dfrac{2\\pi \\times \\left|${texRaw(rpmEngine)} - ${texRaw(rpmGearbox)}\\right|}{60}`,
    steps: [`\\Delta\\omega = ${q(dw, 'rad/s', 5)}`, `P = ${q(T, 'N·m')} \\times ${q(dw, 'rad/s', 5)}`, `P = ${texSig(P, 5)}\\ \\text{W} = ${texSig(P / 1000, 4)}\\ \\text{kW}`],
    answer: answer('P', P, 'W', [`${sig(P / 1000, 4)} kW`]),
    interpretation:
      dw === 0
        ? 'No speed difference: the clutch is locked, so it transmits torque without generating heat.'
        : `While slipping at this speed difference, the faces turn ${sig(P / 1000, 3)} kW into heat — every second, ${sig(P / 1000, 3)} kJ. This is a heat-generation rate, not a temperature: how hot the clutch gets also depends on plate mass, cooling and slip time.${rpmGearbox > rpmEngine ? ' (Gearbox side faster than the engine: the vehicle is driving the engine, e.g. a downshift.)' : ''}`,
  };
}

