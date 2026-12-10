/** Explanations shown when a part of the interactive clutch model is selected. */

export type PartId =
  | 'flywheel'
  | 'disc'
  | 'facings'
  | 'pressurePlate'
  | 'diaphragm'
  | 'cover'
  | 'bearing'
  | 'damper'
  | 'shaft'
  | 'clampForce'
  | 'frictionForce'
  | 'radii'
  | 'meanRadius';

export interface PartInfo {
  name: string;
  /** "Engine", "Gearbox input shaft", "Stationary" or a quantity label */
  turnsWith?: string;
  what: string;
  /** How it appears in the calculations, TeX allowed between $…$ is not used: plain text with symbols */
  inCalculation: string;
  kind: 'part' | 'quantity';
}

export const PARTS: Record<PartId, PartInfo> = {
  flywheel: {
    name: 'Flywheel',
    turnsWith: 'Engine (bolted to the crankshaft)',
    what: 'A heavy disc on the end of the crankshaft. Its machined rear face is the first friction surface the disc is clamped against. It also smooths engine speed between firing strokes and carries the starter ring gear.',
    inCalculation: 'Provides one of the two friction interfaces of a single-plate clutch (n = 2). It absorbs much of the heat generated while the clutch slips.',
    kind: 'part',
  },
  disc: {
    name: 'Friction disc (driven plate)',
    turnsWith: 'Gearbox input shaft',
    what: 'A thin steel carrier plate with friction facings on both sides and a splined hub in the centre. It slides along the input-shaft splines so it can be clamped, but must turn with the shaft.',
    inCalculation: 'Each side of the disc is one friction interface. One disc between two driving surfaces gives n = 2. The facing size sets Ro, Ri, the area A and the mean radius Rm.',
    kind: 'part',
  },
  facings: {
    name: 'Friction surfaces (facings)',
    turnsWith: 'Gearbox input shaft (with the disc)',
    what: 'Rings of friction material riveted or bonded to both sides of the disc. Their contact with the flywheel and the pressure plate is where torque is transmitted by friction.',
    inCalculation: 'The facing material sets μ. Each facing is an annulus: A = π(Ro² − Ri²) for one face, used for the average pressure p = W / A.',
    kind: 'part',
  },
  pressurePlate: {
    name: 'Pressure plate',
    turnsWith: 'Engine (driven by the cover through drive straps)',
    what: 'A heavy cast-iron ring that the spring pushes towards the flywheel. Its flat face is the second friction surface. Drive straps let it move axially while turning with the cover.',
    inCalculation: 'Transmits the clamping force W to the disc and provides the second friction interface. Watch it move away from the disc when you disengage the clutch.',
    kind: 'part',
  },
  diaphragm: {
    name: 'Diaphragm spring',
    turnsWith: 'Engine (held in the cover)',
    what: 'A conical (Belleville) steel spring with radial fingers. It pivots on rings in the cover: its outer rim presses on the pressure plate; pressing its fingers inwards levers the rim away and releases the clamp.',
    inCalculation: 'Produces the axial clamping force W. Its force–deflection curve is non-linear, so W is read from the spring curve at the installed height rather than from F = k·x.',
    kind: 'part',
  },
  cover: {
    name: 'Clutch cover',
    turnsWith: 'Engine (bolted to the flywheel)',
    what: 'A pressed-steel housing bolted to the flywheel. It carries the diaphragm spring pivots and the drive straps for the pressure plate.',
    inCalculation: 'Reacts the spring force: the spring pushes against the cover on one side and the pressure plate on the other, so W acts between pressure plate and flywheel.',
    kind: 'part',
  },
  bearing: {
    name: 'Release (throw-out) bearing',
    turnsWith: 'Inner race turns with the spring fingers; outer race is stationary',
    what: 'Pushed by the release fork or a concentric slave cylinder when the pedal is pressed. It presses on the diaphragm-spring fingers to disengage the clutch.',
    inCalculation: 'When it presses the fingers, the clamping force on the disc falls towards zero, and with it the torque capacity T = n·μ·W·Rm.',
    kind: 'part',
  },
  damper: {
    name: 'Torsional damper springs',
    turnsWith: 'Between the disc carrier and the hub',
    what: 'Coil springs in windows of the disc that let the facings twist slightly relative to the hub. They absorb torsional vibration from the engine and soften take-up.',
    inCalculation: 'They do not change the torque capacity; they reduce vibration and noise in the driveline.',
    kind: 'part',
  },
  shaft: {
    name: 'Gearbox input shaft',
    turnsWith: 'Gearbox',
    what: 'The splined shaft that carries the disc hub. Its nose is supported in a pilot bearing in the crankshaft or flywheel.',
    inCalculation: 'Receives the clutch output torque. When the clutch slips, it turns slower than the engine: the speed difference Δω produces heat P = T·Δω.',
    kind: 'part',
  },
  clampForce: {
    name: 'Axial clamping force W',
    turnsWith: 'Quantity · newtons (N)',
    what: 'The force, parallel to the shaft, with which the spring squeezes pressure plate, disc and flywheel together. It is the normal force at each friction interface.',
    inCalculation: 'Each interface carries the full W (it passes through the stack in series). F_limit = μ·W per interface; T = n·μ·W·Rm. Drag the W slider and watch the torque change in proportion.',
    kind: 'quantity',
  },
  frictionForce: {
    name: 'Friction force F',
    turnsWith: 'Quantity · newtons (N)',
    what: 'Friction acts along the faces, tangentially — in the direction of rotation on the driven disc. In the side view it points into or out of the page (⊙ and ⊗); in the face view it is drawn around the mean-radius circle.',
    inCalculation: 'Maximum per interface: F_limit = μ·W. Acting at the mean radius Rm on n interfaces, it gives the torque capacity T = n·F_limit·Rm.',
    kind: 'quantity',
  },
  radii: {
    name: 'Inner and outer radius',
    turnsWith: 'Quantity · metres (m)',
    what: 'Ro is from the centre to the outer edge of the facing; Ri to the inner edge. They are half of the outer and inner diameters Do and Di.',
    inCalculation: 'A = π(Ro² − Ri²). Uniform wear: Rm = (Ro + Ri)/2. Uniform pressure: Rm = ⅔(Ro³ − Ri³)/(Ro² − Ri²). Convert mm to m before calculating torque.',
    kind: 'quantity',
  },
  meanRadius: {
    name: 'Mean effective radius Rm',
    turnsWith: 'Quantity · metres (m)',
    what: 'The single radius at which the total friction force can be imagined to act. It always lies between Ri and Ro.',
    inCalculation: 'T = n·μ·W·Rm. Switch the theory to see that uniform pressure gives a slightly larger Rm (and torque) than uniform wear.',
    kind: 'quantity',
  },
};

export const PART_ORDER: PartId[] = ['flywheel', 'disc', 'facings', 'pressurePlate', 'diaphragm', 'cover', 'bearing', 'damper', 'shaft', 'clampForce', 'frictionForce', 'radii', 'meanRadius'];
