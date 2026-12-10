/**
 * Worked examples. Every solution is produced by the same step engine and
 * tested formulas as the workbench, so the printed numbers cannot drift from
 * the calculations. Hand-checked values are in `__tests__/examples.test.ts`.
 */
import { meanRadiusUniformWear, annularArea, torqueCapacity, identicalSpringsForce } from '../calc/clutch';
import {
  carried,
  given,
  solveArea,
  solveCoefficientOfFriction,
  solveLimitingFriction,
  solveMeanRadius,
  solvePressure,
  solveRequiredClampForce,
  solveRequiredInterfaces,
  solveRequiredMu,
  solveSafetyFactor,
  solveSlipPower,
  solveSpringForce,
  solveTotalSpringForce,
  solveTorque,
  type Solution,
} from '../calc/steps';

export interface ExamplePart {
  /** Short question for this part, e.g. "(a) the mean radius" */
  ask: string;
  solution: Solution;
}

export interface WorkedExample {
  id: string;
  title: string;
  /** Lesson sections this example practises */
  topics: string[];
  /** The problem as it would appear on an exam paper */
  problem: string;
  parts: ExamplePart[];
}

const mm = (v: number) => v / 1000;

// ── Example 1: friction test ────────────────────────────────────────────────
const ex1: WorkedExample = (() => {
  const F = 450;
  const Fn = 1500;
  return {
    id: 'ex-friction-test',
    title: 'Finding μ from a friction test',
    topics: ['Coefficient of friction'],
    problem:
      'A sample of clutch facing is pressed against a cast-iron plate with a normal force of 1500 N. The plate starts to slide when the tangential pull reaches 450 N. Find the coefficient of friction and say whether the material is suitable for a dry clutch.',
    parts: [{ ask: 'The coefficient of friction μ', solution: solveCoefficientOfFriction([given('F', 'Friction force at the start of sliding', F, 'N', F, 'N'), given('F_n', 'Normal force', Fn, 'N', Fn, 'N')], F, Fn) }],
  };
})();

// ── Example 2: coil-spring clutch, then limiting friction ───────────────────
const ex2: WorkedExample = (() => {
  const N = 9;
  const k = 40e3; // N/m
  const x = mm(12);
  const mu = 0.32;
  const W = identicalSpringsForce(N, k, x);
  const gSpring = [given('k', 'Spring stiffness', 40, 'N/mm', k, 'N/m'), given('x', 'Compression when installed', 12, 'mm', x, 'm')];
  return {
    id: 'ex-coil-springs',
    title: 'Coil-spring clamping force and limiting friction',
    topics: ['Spring force', 'Limiting friction'],
    problem:
      'An older single-plate clutch uses nine identical coil springs, each of stiffness 40 N/mm, compressed by 12 mm when the clutch is engaged. The facings have μ = 0.32. Find (a) the force of one spring, (b) the total clamping force, and (c) the limiting friction force at each interface and in total.',
    parts: [
      { ask: '(a) Force of one spring', solution: solveSpringForce(gSpring, k, x) },
      { ask: '(b) Total clamping force', solution: solveTotalSpringForce([given('N', 'Number of springs', N, '', N, ''), ...gSpring], N, k, x) },
      { ask: '(c) Limiting friction force', solution: solveLimitingFriction([given('\\mu', 'Coefficient of friction', mu, '', mu, ''), carried('W', 'Total clamping force', W, 'N'), given('n', 'Friction interfaces (single plate)', 2, '', 2, '')], mu, W, 2) },
    ],
  };
})();

// ── Example 3: full single-plate analysis ───────────────────────────────────
const ex3: WorkedExample = (() => {
  const Do = mm(280);
  const Di = mm(180);
  const ro = Do / 2;
  const ri = Di / 2;
  const W = 5000;
  const mu = 0.35;
  const n = 2;
  const Teng = 250;
  const rm = meanRadiusUniformWear(ro, ri);
  const A = annularArea(ro, ri);
  const T = torqueCapacity(n, mu, W, rm);
  const gDia = [given('D_o', 'Outer diameter of the facing', 280, 'mm', Do, 'm'), given('D_i', 'Inner diameter of the facing', 180, 'mm', Di, 'm')];
  return {
    id: 'ex-single-plate',
    title: 'Complete single-plate clutch check',
    topics: ['Mean radius', 'Area', 'Torque capacity', 'Pressure', 'Safety factor'],
    problem:
      'A single-plate dry clutch has facings of 280 mm outer diameter and 180 mm inner diameter. The diaphragm spring clamps with 5000 N and μ = 0.35. Assuming uniform wear, find (a) the mean radius, (b) the friction area of one face, (c) the torque capacity, (d) the average pressure, and (e) the safety factor for an engine producing 250 N·m.',
    parts: [
      { ask: '(a) Mean radius (uniform wear)', solution: solveMeanRadius(gDia, ro, ri, 'uniformWear', 'diameter') },
      { ask: '(b) Friction area of one face', solution: solveArea(gDia, ro, ri, 'diameter', 'mm²') },
      {
        ask: '(c) Torque capacity',
        solution: solveTorque([given('n', 'Friction interfaces (one disc, two faces)', n, '', n, ''), given('\\mu', 'Coefficient of friction', mu, '', mu, ''), given('W', 'Clamping force', W, 'N', W, 'N'), carried('R_m', 'Mean radius', rm, 'm')], n, mu, W, rm),
      },
      { ask: '(d) Average pressure', solution: solvePressure([given('W', 'Clamping force', W, 'N', W, 'N'), carried('A_f', 'Area of one face', A, 'm²')], W, A, 'N/mm²', 'uniformWear', ro, ri) },
      { ask: '(e) Safety factor', solution: solveSafetyFactor([carried('T_{\\text{capacity}}', 'Torque capacity', T, 'N·m'), given('T_{\\text{engine}}', 'Maximum engine torque', Teng, 'N·m', Teng, 'N·m')], T, Teng) },
    ],
  };
})();

// ── Example 4: uniform pressure from radii ──────────────────────────────────
const ex4: WorkedExample = (() => {
  const ro = mm(120);
  const ri = mm(80);
  return {
    id: 'ex-uniform-pressure',
    title: 'Mean radius of a new clutch (uniform pressure)',
    topics: ['Mean radius'],
    problem:
      'A new clutch disc has facings with an outer radius of 120 mm and an inner radius of 80 mm. Because the disc is new, assume uniform pressure. Find the mean effective radius and compare it with the uniform-wear value.',
    parts: [{ ask: 'Mean radius (uniform pressure)', solution: solveMeanRadius([given('R_o', 'Outer radius', 120, 'mm', ro, 'm'), given('R_i', 'Inner radius', 80, 'mm', ri, 'm')], ro, ri, 'uniformPressure', 'radius') }],
  };
})();

// ── Example 5: design the spring ────────────────────────────────────────────
const ex5: WorkedExample = (() => {
  const Teng = 300;
  const sf = 1.3;
  const T = Teng * sf;
  const n = 2;
  const mu = 0.3;
  const rm = mm(110);
  const N = 6;
  const k = 50e3;
  return {
    id: 'ex-required-clamp',
    title: 'Sizing the springs for an engine',
    topics: ['Required clamping force', 'Spring force'],
    problem:
      'A single-plate clutch with μ = 0.3 and a mean radius of 110 mm must transmit the 300 N·m of an engine with a safety factor of 1.3. Find the clamping force required. If it is supplied by six coil springs of stiffness 50 N/mm, how far must each be compressed?',
    parts: [
      {
        ask: 'Required clamping force and spring compression',
        solution: solveRequiredClampForce(
          [
            given('T_{\\text{engine}}', 'Engine torque', Teng, 'N·m', Teng, 'N·m'),
            given('SF', 'Safety factor', sf, '', sf, ''),
            carried('T', 'Design torque T = SF × T_engine', T, 'N·m'),
            given('n', 'Friction interfaces', n, '', n, ''),
            given('\\mu', 'Coefficient of friction', mu, '', mu, ''),
            given('R_m', 'Mean radius', 110, 'mm', rm, 'm'),
            given('k', 'Stiffness of each spring', 50, 'N/mm', k, 'N/m'),
          ],
          T,
          n,
          mu,
          rm,
          { N, k },
        ),
      },
    ],
  };
})();

// ── Example 6: required μ ───────────────────────────────────────────────────
const ex6: WorkedExample = (() => {
  const T = 330;
  const n = 2;
  const W = 4500;
  const rm = mm(105);
  return {
    id: 'ex-required-mu',
    title: 'Choosing a facing material',
    topics: ['Required coefficient of friction'],
    problem: 'A single-plate clutch clamps with 4500 N at a mean radius of 105 mm. It must transmit 330 N·m. What is the lowest coefficient of friction the facing material may have?',
    parts: [
      {
        ask: 'Minimum μ',
        solution: solveRequiredMu([given('T', 'Torque to transmit', T, 'N·m', T, 'N·m'), given('n', 'Friction interfaces', n, '', n, ''), given('W', 'Clamping force', W, 'N', W, 'N'), given('R_m', 'Mean radius', 105, 'mm', rm, 'm')], T, n, W, rm),
      },
    ],
  };
})();

// ── Example 7: wet multi-plate clutch ───────────────────────────────────────
const ex7: WorkedExample = (() => {
  const T = 120;
  const mu = 0.1;
  const W = 1500;
  const rm = mm(60);
  return {
    id: 'ex-multi-plate',
    title: 'How many plates does a wet clutch need?',
    topics: ['Required number of interfaces'],
    problem:
      'A motorcycle wet multi-plate clutch must transmit 120 N·m. In oil the friction coefficient is only 0.1. The springs clamp the stack with 1500 N and the mean radius is 60 mm. How many friction interfaces, and how many friction discs, are needed?',
    parts: [
      {
        ask: 'Number of interfaces and discs',
        solution: solveRequiredInterfaces([given('T', 'Torque to transmit', T, 'N·m', T, 'N·m'), given('\\mu', 'Coefficient of friction (in oil)', mu, '', mu, ''), given('W', 'Clamping force', W, 'N', W, 'N'), given('R_m', 'Mean radius', 60, 'mm', rm, 'm')], T, mu, W, rm),
      },
    ],
  };
})();

// ── Example 8: slip power ───────────────────────────────────────────────────
const ex8: WorkedExample = (() => {
  const T = 200;
  return {
    id: 'ex-slip-power',
    title: 'Heat generated during a hill start',
    topics: ['Slip power'],
    problem:
      'During a hill start the clutch transmits 200 N·m while the engine turns at 2500 rpm and the gearbox input shaft at 1500 rpm. At what rate is heat generated at the friction faces?',
    parts: [{ ask: 'Slip power', solution: solveSlipPower([given('T', 'Torque transmitted while slipping', T, 'N·m', T, 'N·m'), given('N_e', 'Engine speed', 2500, 'rpm', 2500, 'rpm'), given('N_g', 'Gearbox input speed', 1500, 'rpm', 1500, 'rpm')], T, 2500, 1500) }],
  };
})();

export const WORKED_EXAMPLES: WorkedExample[] = [ex1, ex2, ex3, ex4, ex5, ex6, ex7, ex8];
