/**
 * Quiz bank. Numeric answers and the "trap" values (what a specific mistake
 * gives) are computed with the tested formulas, never typed in by hand.
 */
import { annularArea, identicalSpringsForce, meanRadiusUniformWear, requiredInterfaces, safetyFactor, slipPower, torqueCapacity } from '../calc/clutch';
import type { QuizQuestion } from '../calc/quiz';
import { rpmToRadPerSec } from '../calc/units';

const mm = (v: number) => v / 1000;

// Numeric question data
const springs = { N: 8, k: 45e3, x: mm(9) };
const springTotal = identicalSpringsForce(springs.N, springs.k, springs.x);

const rmQ = { Do: 300, Di: 200 };
const rmAns = meanRadiusUniformWear(mm(rmQ.Do / 2), mm(rmQ.Di / 2)) * 1000;

const tq = { n: 2, mu: 0.3, W: 4000, Do: 250, Di: 150 };
const tqRm = meanRadiusUniformWear(mm(tq.Do / 2), mm(tq.Di / 2));
const tqAns = torqueCapacity(tq.n, tq.mu, tq.W, tqRm);

const pq = { W: 3000, Ro: 110, Ri: 70 };
const pqA = annularArea(mm(pq.Ro), mm(pq.Ri));
const pqAns = pq.W / pqA / 1e6; // N/mm²

const sfq = { Tcap: 330, Teng: 275 };

const nq = { T: 150, mu: 0.12, W: 1800, Rm: 70 };
const nqRes = requiredInterfaces(nq.T, nq.mu, nq.W, mm(nq.Rm));

const spq = { T: 150, rpmE: 2200, rpmG: 1200 };
const spqAns = slipPower(spq.T, rpmToRadPerSec(spq.rpmE - spq.rpmG)) / 1000; // kW

const mpq = { mu: 0.12, W: 2000, Rm: 75, discs: 4 };
const mpqN = mpq.discs * 2;
const mpqAns = torqueCapacity(mpqN, mpq.mu, mpq.W, mm(mpq.Rm));

export const QUIZ: QuizQuestion[] = [
  // ── Concepts ──────────────────────────────────────────────────────────────
  {
    kind: 'choice',
    id: 'q-n-meaning',
    category: 'Concepts',
    prompt: 'In the torque equation T = n·μ·W·Rm, what does n count?',
    options: [
      { id: 'a', text: 'The number of plates in the clutch', why: 'Plates are not the same as friction surfaces. A single-plate clutch has one disc but two friction interfaces.' },
      { id: 'b', text: 'The number of friction interfaces (pairs of surfaces in contact)', correct: true, why: 'Correct: each interface where a driving and a driven surface touch transmits μ·W·Rm of torque.' },
      { id: 'c', text: 'The number of springs', why: 'The springs set W. Their number is already included in the total clamping force.' },
      { id: 'd', text: 'The number of friction facings divided by two', why: 'Each facing gives one interface, so dividing by two would halve the torque.' },
    ],
    explanation: 'n is the number of effective friction interfaces. For a stack, n = (driving members + driven members) − 1.',
  },
  {
    kind: 'choice',
    id: 'q-n-multi',
    category: 'Concepts',
    prompt: 'A clutch stack, from the engine side, is: flywheel – disc – intermediate plate – disc – pressure plate. What is n?',
    options: [
      { id: 'a', text: '2', why: 'That is a single-plate clutch. This stack has two discs.' },
      { id: 'b', text: '3', why: 'Count the contacts between neighbours: there is one more than 3.' },
      { id: 'c', text: '4', correct: true, why: 'Correct: 5 members in a row touch at 4 places. Equally, 2 discs × 2 faces = 4.' },
      { id: 'd', text: '5', why: '5 is the number of members, not the number of contacts between them.' },
    ],
    explanation: 'n = driving (3) + driven (2) − 1 = 4. Each disc has two faces, so two discs give four interfaces.',
  },
  {
    kind: 'choice',
    id: 'q-area-face',
    category: 'Concepts',
    prompt: 'When calculating the average surface pressure p = W / A of a single-plate clutch, which area should you use?',
    options: [
      { id: 'a', text: 'The area of one friction face', correct: true, why: 'Correct: the clamping force passes through every face in series, so each face carries the full W.' },
      { id: 'b', text: 'The area of both faces added together', why: 'This halves the pressure. The faces are in series, not side by side: each carries the whole force.' },
      { id: 'c', text: 'The full disc area π·Ro²', why: 'Friction material only covers the annulus between Ri and Ro.' },
      { id: 'd', text: 'Area × n', why: 'n multiplies the torque, because each interface adds its own friction. It does not spread the force over more area.' },
    ],
    explanation: 'Force in series: the same W acts on each face. Use A = π(Ro² − Ri²) for one face.',
  },
  {
    kind: 'choice',
    id: 'q-theory',
    category: 'Concepts',
    prompt: 'For the same Ro and Ri, which statement about the two mean-radius theories is true?',
    options: [
      { id: 'a', text: 'Uniform wear gives the larger Rm, so it is the optimistic assumption', why: 'It is the other way round: uniform wear gives the smaller Rm.' },
      { id: 'b', text: 'Uniform pressure gives the larger Rm; uniform wear is the safer (more conservative) assumption', correct: true, why: 'Correct: after running in, wear concentrates pressure at the inner edge, which lowers Rm. Designing with uniform wear is safer.' },
      { id: 'c', text: 'Both give exactly the same Rm', why: 'They differ, although only slightly for narrow rings (a few per cent).' },
      { id: 'd', text: 'Uniform pressure always gives Rm = Ro', why: 'Rm is always between Ri and Ro, never at the edge.' },
    ],
    explanation: 'Uniform pressure suits a new clutch; uniform wear suits a run-in clutch and is the usual design assumption.',
  },
  {
    kind: 'choice',
    id: 'q-double-w',
    category: 'Concepts',
    prompt: 'The clamping force W is doubled and nothing else changes. What happens?',
    options: [
      { id: 'a', text: 'Torque capacity doubles; average pressure is unchanged', why: 'p = W / A, so the pressure rises too.' },
      { id: 'b', text: 'Torque capacity and average pressure both double', correct: true, why: 'Correct: T ∝ W and p ∝ W.' },
      { id: 'c', text: 'Torque doubles, pressure halves', why: 'Pressure is force divided by area. More force on the same area means more pressure.' },
      { id: 'd', text: 'μ doubles', why: 'μ is a property of the two materials in contact. It does not depend on W (for this model).' },
    ],
    explanation: 'Raising W is the simplest way to gain torque, but it raises the pressure, wear and pedal effort in proportion.',
  },
  {
    kind: 'choice',
    id: 'q-mu-unit',
    category: 'Concepts',
    prompt: 'What is the unit of the coefficient of friction μ?',
    options: [
      { id: 'a', text: 'N', why: 'μ = F / Fn is a force divided by a force.' },
      { id: 'b', text: 'N/m', why: 'That is a stiffness unit, like k for a spring.' },
      { id: 'c', text: 'It has no unit (dimensionless)', correct: true, why: 'Correct: N ÷ N cancels.' },
      { id: 'd', text: 'N·m', why: 'That is torque.' },
    ],
    explanation: 'μ is a ratio of two forces, so it has no unit. Typical dry facings: about 0.25–0.45.',
  },

  // ── Formula identification ────────────────────────────────────────────────
  {
    kind: 'choice',
    id: 'q-f-wear',
    category: 'Formula identification',
    prompt: 'Which is the mean radius under the uniform-wear assumption?',
    options: [
      { id: 'a', tex: 'R_m = \\dfrac{R_o + R_i}{2}', correct: true, why: 'Correct: under uniform wear, p·r is constant and Rm is the simple average of the radii.' },
      { id: 'b', tex: 'R_m = \\dfrac{2}{3}\\left[\\dfrac{R_o^3 - R_i^3}{R_o^2 - R_i^2}\\right]', why: 'That is the uniform-pressure formula.' },
      { id: 'c', tex: 'R_m = \\dfrac{D_o + D_i}{2}', why: 'With diameters this gives twice Rm: it is the mean diameter. Use (Do + Di)/4.' },
      { id: 'd', tex: 'R_m = \\pi\\left(R_o^2 - R_i^2\\right)', why: 'That is the area of the annulus, in m², not a radius.' },
    ],
    explanation: 'Uniform wear: Rm = (Ro + Ri)/2 = (Do + Di)/4.',
  },
  {
    kind: 'choice',
    id: 'q-f-area',
    category: 'Formula identification',
    prompt: 'Which expression gives the friction area of one face from the diameters?',
    options: [
      { id: 'a', tex: 'A = \\pi\\left(D_o^2 - D_i^2\\right)', why: 'With diameters you need π/4: this is four times too big.' },
      { id: 'b', tex: 'A = \\dfrac{\\pi}{4}\\left(D_o^2 - D_i^2\\right)', correct: true, why: 'Correct: R = D/2, so R² = D²/4.' },
      { id: 'c', tex: 'A = \\dfrac{\\pi}{4}\\left(D_o - D_i\\right)^2', why: 'Squaring the difference is not the same as the difference of the squares.' },
      { id: 'd', tex: 'A = 2\\pi\\left(R_o - R_i\\right)', why: 'This has units of length, not area.' },
    ],
    explanation: 'A = π(Ro² − Ri²) = (π/4)(Do² − Di²).',
  },
  {
    kind: 'choice',
    id: 'q-f-slip',
    category: 'Formula identification',
    prompt: 'Which equation gives the rate of heat generated while the clutch slips?',
    options: [
      { id: 'a', tex: 'P = T \\times \\Delta\\omega', correct: true, why: 'Correct: power lost = torque × speed difference (in rad/s).' },
      { id: 'b', tex: 'P = T \\times \\omega_e', why: 'This is the power the engine delivers, not the power lost in the clutch.' },
      { id: 'c', tex: 'P = \\mu \\times W \\times \\Delta\\omega', why: 'μW is a force; it needs a radius (and n) to become a torque.' },
      { id: 'd', tex: 'P = T \\times \\Delta N', why: 'Speed must be in rad/s. Using rpm directly gives a value 9.55 times too big.' },
    ],
    explanation: 'P = T·Δω with Δω = 2π·ΔN/60. It is a heat generation rate, not a temperature.',
  },

  // ── Radius vs diameter ────────────────────────────────────────────────────
  {
    kind: 'choice',
    id: 'q-rd-student',
    category: 'Radius vs diameter',
    prompt: 'A facing has Do = 250 mm and Di = 150 mm. A student writes Rm = (250 + 150)/2 = 200 mm. What is wrong?',
    options: [
      { id: 'a', text: 'Nothing — 200 mm is correct', why: 'Rm must be less than Ro = 125 mm, so 200 mm is impossible.' },
      { id: 'b', text: 'Diameters were used in the radius formula; Rm = 100 mm', correct: true, why: 'Correct: (Do + Di)/4 = 400/4 = 100 mm.' },
      { id: 'c', text: 'The uniform-pressure formula should have been used', why: 'Either theory is acceptable if stated. The error is using diameters as radii.' },
      { id: 'd', text: 'The answer should be in metres: 0.2 m', why: 'Changing the unit does not fix a value that is twice too big.' },
    ],
    explanation: 'Quick check: Rm must lie between Ri and Ro. Here Ri = 75 mm and Ro = 125 mm.',
  },
  {
    kind: 'numeric',
    id: 'q-rd-rm',
    category: 'Radius vs diameter',
    prompt: 'A clutch facing has an outer diameter of 300 mm and an inner diameter of 200 mm. Using uniform-wear theory, find the mean radius in mm.',
    unit: 'mm',
    answer: rmAns,
    decimals: 1,
    traps: [{ value: rmAns * 2, why: 'This is the mean diameter. You averaged the diameters: divide the sum by 4, not 2.' }],
    working: ['R_m = \\dfrac{D_o + D_i}{4} = \\dfrac{300 + 200}{4}', `R_m = ${rmAns}\\ \\text{mm}`],
    explanation: 'Check: Ri = 100 mm < 125 mm < Ro = 150 mm.',
  },

  // ── Calculation ───────────────────────────────────────────────────────────
  {
    kind: 'numeric',
    id: 'q-springs',
    category: 'Calculation',
    prompt: 'Eight identical coil springs, each of stiffness 45 N/mm, are compressed 9 mm. Find the total clamping force in N.',
    unit: 'N',
    answer: springTotal,
    decimals: 0,
    traps: [
      { value: springTotal / springs.N, why: 'That is the force of one spring. Eight springs act in parallel, so multiply by 8.' },
      { value: springTotal / 1000, why: 'Check the units: 45 N/mm × 9 mm = 405 N for each spring. Do not mix N/mm with metres.' },
    ],
    working: ['F_s = k\\,x = 45\\ \\text{N/mm} \\times 9\\ \\text{mm} = 405\\ \\text{N}', `F_{\\text{total}} = 8 \\times 405 = ${springTotal.toFixed(0)}\\ \\text{N}`],
    explanation: 'N/mm × mm = N, so you can stay in mm here without converting.',
  },
  {
    kind: 'numeric',
    id: 'q-pressure',
    category: 'Calculation',
    prompt: 'A single-plate clutch clamps with 3000 N. Its facings have Ro = 110 mm and Ri = 70 mm. Find the average pressure on a face in N/mm².',
    unit: 'N/mm²',
    answer: pqAns,
    decimals: 4,
    traps: [
      { value: pqAns / 2, why: 'You used the area of both faces. Each face carries the full 3000 N, so use one face.' },
      { value: pq.W / (Math.PI * (pq.Ro - pq.Ri) ** 2), why: 'π(Ro − Ri)² is not the annulus area. Use π(Ro² − Ri²).' },
    ],
    working: [`A = \\pi\\left(110^2 - 70^2\\right) = ${(pqA * 1e6).toFixed(0)}\\ \\text{mm}^2`, `p = \\dfrac{3000}{${(pqA * 1e6).toFixed(0)}} = ${pqAns.toFixed(4)}\\ \\text{N/mm}^2`],
    explanation: 'N ÷ mm² gives N/mm² (= MPa) directly.',
  },
  {
    kind: 'numeric',
    id: 'q-sf',
    category: 'Calculation',
    prompt: 'A clutch can transmit 330 N·m. The engine produces at most 275 N·m. Find the safety factor.',
    unit: '',
    answer: safetyFactor(sfq.Tcap, sfq.Teng),
    decimals: 2,
    traps: [{ value: sfq.Teng / sfq.Tcap, why: 'Inverted: SF = clutch capacity ÷ engine torque, so it is greater than 1 when the clutch holds.' }],
    working: ['SF = \\dfrac{T_{\\text{capacity}}}{T_{\\text{engine}}} = \\dfrac{330}{275} = 1.2'],
    explanation: 'An SF of 1.2 is at the low end of the usual 1.2–1.6 for passenger cars.',
  },
  {
    kind: 'numeric',
    id: 'q-slip',
    category: 'Calculation',
    prompt: 'A clutch slips while transmitting 150 N·m. The engine turns at 2200 rpm and the gearbox input at 1200 rpm. Find the slip power in kW.',
    unit: 'kW',
    answer: spqAns,
    decimals: 2,
    traps: [{ value: (spq.T * (spq.rpmE - spq.rpmG)) / 1000, why: 'You used rpm directly. Convert the speed difference to rad/s: Δω = 2π × 1000 / 60.' }],
    working: ['\\Delta\\omega = \\dfrac{2\\pi \\times (2200 - 1200)}{60} = 104.72\\ \\text{rad/s}', `P = 150 \\times 104.72 = ${(spqAns * 1000).toFixed(0)}\\ \\text{W} = ${spqAns.toFixed(2)}\\ \\text{kW}`],
    explanation: 'This is the rate at which heat is generated at the faces, not their temperature.',
  },

  // ── Torque problems ───────────────────────────────────────────────────────
  {
    kind: 'numeric',
    id: 'q-torque',
    category: 'Torque problems',
    prompt: 'A single-plate clutch has Do = 250 mm, Di = 150 mm, μ = 0.3 and a clamping force of 4000 N. Using uniform wear, find the torque capacity in N·m.',
    unit: 'N·m',
    answer: tqAns,
    decimals: 1,
    traps: [
      { value: tqAns / 2, why: 'You used n = 1. A single plate has two friction faces, so n = 2.' },
      { value: tqAns * 2, why: 'Your mean radius was 200 mm — the mean diameter. Rm = (Do + Di)/4 = 100 mm.' },
      { value: tqAns * 1000, why: 'The radius must be in metres (0.1 m), not millimetres. Otherwise the answer is in N·mm.' },
    ],
    working: ['R_m = \\dfrac{250 + 150}{4} = 100\\ \\text{mm} = 0.1\\ \\text{m}', `T = 2 \\times 0.3 \\times 4000 \\times 0.1 = ${tqAns.toFixed(0)}\\ \\text{N}\\cdot\\text{m}`],
    explanation: 'Check n (interfaces, not plates), Rm (radius, not diameter) and units (metres).',
  },
  {
    kind: 'numeric',
    id: 'q-multi',
    category: 'Torque problems',
    prompt: 'A wet multi-plate clutch has 4 friction discs, each sandwiched between steel plates. μ = 0.12, W = 2000 N and Rm = 75 mm. Find the torque capacity in N·m.',
    unit: 'N·m',
    answer: mpqAns,
    decimals: 0,
    traps: [
      { value: torqueCapacity(mpq.discs, mpq.mu, mpq.W, mm(mpq.Rm)), why: 'You used n = 4, the number of discs. Each disc has two faces: n = 8.' },
      { value: torqueCapacity(mpqN - 1, mpq.mu, mpq.W, mm(mpq.Rm)), why: 'n = 7 would be correct only if a disc were missing a facing. 4 discs between plates give 8 interfaces.' },
    ],
    working: ['n = 4 \\times 2 = 8', `T = 8 \\times 0.12 \\times 2000 \\times 0.075 = ${mpqAns.toFixed(0)}\\ \\text{N}\\cdot\\text{m}`],
    explanation: 'Multi-plate clutches make up for low μ in oil by multiplying the number of interfaces.',
  },
  {
    kind: 'numeric',
    id: 'q-required-n',
    category: 'Torque problems',
    prompt: 'A clutch must transmit 150 N·m with μ = 0.12, W = 1800 N and Rm = 70 mm. What is the minimum whole number of friction interfaces?',
    unit: '',
    answer: nqRes.practical,
    integer: true,
    decimals: 0,
    traps: [
      { value: Math.floor(nqRes.exact), why: `n = ${nqRes.exact.toFixed(2)} must be rounded UP. With ${Math.floor(nqRes.exact)} interfaces the clutch would slip.` },
      { value: Math.ceil(nqRes.exact / 2), why: 'That is the number of discs (two faces each), not the number of interfaces.' },
    ],
    working: [`n = \\dfrac{T}{\\mu\\,W\\,R_m} = \\dfrac{150}{0.12 \\times 1800 \\times 0.07} = ${nqRes.exact.toFixed(2)}`, `n = \\lceil ${nqRes.exact.toFixed(2)} \\rceil = ${nqRes.practical}`],
    explanation: `Always round the number of interfaces up. ${nqRes.practical} interfaces = ${nqRes.practical / 2} discs.`,
  },
];
