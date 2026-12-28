import { INJECTOR } from '@/torquelab/engine/sensors/parts/actuators';
import { fmt } from '@/torquelab/lib/format';
import type { PartSpec } from '../partSpec';

export const INJECTOR_SPEC: PartSpec = {
  id: 'injector',
  slug: 'common-rail-injector',
  name: 'Common rail injector, solenoid',
  abbreviation: 'INJ',
  kind: 'actuator',
  system: 'fuel',
  principles: ['solenoid'],
  phase: 1,
  signalType: 'Peak and hold current',
  job: 'Sprays an exact amount of diesel into the cylinder, several times per cycle, on the ECU’s command.',
  description:
    'See inside a common rail solenoid injector: a small valve releases pressure and the fuel itself lifts the needle. Follow the peak and hold current, pilot and main injection, and diagnose P0201.',
  compare: {
    beginner: 'You can’t push a heavy door open against a crowd. But if you let the people on one side leave, the crowd on the other side opens it for you. The injector uses fuel pressure like that.',
    advanced: 'The solenoid only opens a tiny control valve. Pressure above the needle drops, and rail pressure acting below it lifts the needle. The coil never has to fight rail pressure directly.',
  },
  pins: [
    { tag: 'High', note: 'side', about: 'Driven by the ECU: 65 V to open, then 12 V to hold. Not a normal supply pin.' },
    { tag: 'Low', note: 'side', about: 'The way back to the ECU, which switches it. Not a normal ground pin.' },
  ],
  labels: [
    { part: 'p3', s: 62, n: -14, text: 'Nozzle', side: -1 },
    { part: 'p3', s: 116, n: 5, text: 'Needle', side: 1 },
    { part: 'p2', s: 184, n: 9, text: 'Chamber', side: 1 },
    { part: 'p2', s: 201, n: -4, text: 'Valve', side: -1 },
    { part: 'p1', s: 250, n: 24, text: 'Coil', side: 1 },
  ],
  faultAt: [201, 0],
  why: [
    {
      part: 'p1',
      title: 'A strong pulse pulls the armature',
      text: {
        beginner: 'The ECU stores up 65 V and releases it into the coil. The current jumps to 20 A in less than a tenth of a millisecond, and the magnet pulls.',
        advanced: 'dI/dt = V/L, so a high voltage gives a fast rise. After the peak, the ECU switches battery voltage on and off to hold about 12 A, which is enough to keep the valve open.',
      },
    },
    {
      part: 'p2',
      title: 'A small valve lets pressure escape',
      text: {
        beginner: 'The valve opens a tiny drain. The pressure above the needle drops, while the pressure below stays high.',
        advanced: 'Fuel leaves the control chamber faster than its inlet hole can refill it. The balance of forces on the needle reverses.',
      },
    },
    {
      part: 'p3',
      title: 'Fuel pressure lifts the needle',
      text: {
        beginner: 'Now the fuel pushes the needle up and sprays out. When the current stops, pressure builds up again above the needle and shuts it.',
        advanced: 'Needle speed depends on rail pressure. Fuel quantity depends on open time and on the square root of pressure, so the ECU needs both.',
      },
    },
  ],
  controls: { duration: { label: 'Main injection time', short: 'Main', unit: 'ms' }, pressure: { label: 'Rail pressure', short: 'Rail', unit: 'bar' } },
  readouts: {
    quantity: { label: 'Fuel per cycle', unit: 'mg' },
    peak: { label: 'Peak current', unit: 'A' },
    hold: { label: 'Holding current', unit: 'A' },
    open: { label: 'Needle open', unit: 'ms' },
    coil: { label: 'Coil resistance', unit: 'Ω' },
  },
  lanes: { current: 'Coil current', voltage: 'Voltage across the coil' },
  ecu: { label: 'Peak current', unit: 'A', decimals: 1, tile: false },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the ECU doesn’t drive the injector.', driver: 'Nothing.', action: 'No injection' },
    waiting: { short: 'Engine off', ecu: 'The engine isn’t turning, so there is nothing to inject.', driver: 'Nothing.', action: 'No injection' },
    fired: { short: 'Current correct', ecu: 'The current rose and held as expected. The ECU only sees the current, not the fuel.', driver: 'The engine runs normally, as long as the needle really opened.', action: 'Keeps firing' },
    open: { short: 'No current', ecu: 'It applied voltage and no current flowed, so the circuit must be broken.', driver: 'Engine light on. The engine runs on three cylinders and shakes.', action: 'Cylinder 1 off' },
    short: { short: 'Current too high', ecu: 'Current passed a safe limit almost at once, so it switched the driver off to protect itself.', driver: 'Engine light on. The engine runs on three cylinders, or stops if the ECU shuts down the whole group.', action: 'Driver off' },
    weak: { short: 'Can’t hold', ecu: 'The peak looks right, but battery voltage can’t keep the holding current up.', driver: 'Rough idle and less power from cylinder 1. The engine light may come on.', action: 'Stores a code' },
  },
  faults: {
    open: { name: 'Broken high-side wire', what: 'The wire from the ECU to pin 1 is cut.', reason: 'There is no loop for the current, so the coil makes no magnetic pull.' },
    'short-ground': { name: 'High side shorted to ground', what: 'The wire to pin 1 touches ground.', reason: 'The current goes straight to ground and skips the coil. The ECU’s driver trips at once.' },
    'short-supply': { name: 'High side shorted to 12 V', what: 'The wire to pin 1 touches a battery wire.', reason: 'The 65 V pulse rushes into the 12 V system. The driver sees far too much current and trips.' },
    resistance: { name: 'Corroded low-side pin, 2 Ω', what: 'Corrosion has added 2 Ω to the return wire.', reason: '65 V can still force the peak through, but 12 V can’t hold it. The valve closes early and the main injection is cut short.' },
    part: { name: 'Stuck control valve', what: 'Deposits hold the small valve shut.', reason: 'The coil pulls and the current looks perfect, but the valve can’t move. The needle stays closed. Electrical tests can’t find this one.' },
  },
  curve: { title: 'Injection time and fuel', x: 'Main injection time, ms', y: 'Fuel per cycle, mg' },
  formula: (c) => [
    'I(t) = (V / R) · (1 − e^(−R·t / L))',
    `At 65 V the first rise is V/L = 65 / 150 µH = ${fmt(65 / 150, 2)} A per µs`,
    `Fuel = ${INJECTOR.flow} × open time × √p = ${INJECTOR.flow} × ${fmt(c.phys.quantity / INJECTOR.flow / Math.sqrt(c.phys.pressure), 2)} × √${fmt(c.phys.pressure)} = ${fmt(c.phys.quantity, 1)} mg`,
  ],
  values: [
    { label: 'Coil resistance', value: 'About 0.3 Ω', verify: 'Example value for a solenoid type. Check the manual.' },
    { label: 'Coil inductance', value: '150 µH', verify: 'Example value chosen to give a realistic rise.' },
    { label: 'Opening voltage', value: 'About 65 V, made inside the ECU' },
    { label: 'Peak and hold', value: '20 A, then about 12 A', verify: 'Example currents. They differ between systems.' },
    { label: 'Pilot injection', value: '0.25 ms, starting 1.5 ms before the main injection', verify: 'Example timing for teaching.' },
    { label: 'Fuel flow', value: '1.1 mg per ms per √bar', verify: 'Example flow. It depends on the nozzle.' },
  ],
  codes: [
    { code: 'P0201', title: 'Injector circuit, cylinder 1' },
    { code: 'P0202', title: 'Injector circuit, cylinder 2' },
    { code: 'P0203', title: 'Injector circuit, cylinder 3' },
    { code: 'P0204', title: 'Injector circuit, cylinder 4' },
  ],
  misdiagnoses: [
    'Calling an injector good because its resistance and current are right. That proves the coil, not the valve or the nozzle.',
    'Using a cheap meter’s 0.3 Ω reading without subtracting its leads. The leads alone can add 0.2 Ω.',
    'Swapping injectors without entering the new correction codes where the car needs them.',
  ],
  safety:
    'Rail pressure can inject fuel through your skin and cause a serious injury. Never loosen a line with the engine running. Injector drivers use 65 V or more, and piezo types well over 100 V. Never unplug an injector while the engine runs.',
  clamp: 'A',
  keyOffToUnplug: true,
  steps: [
    { title: 'Read the scan data', how: 'Look at the cylinder balance or correction values at idle. One cylinder far from the others is your starting point.', expect: 'All four cylinders close together.', setup: null },
    { title: 'Check the supply', how: 'Skip this with a meter. The 65 V pulse comes from the ECU, is dangerous and lasts less than 0.1 ms.', expect: 'Use the current clamp in step 4 instead.', setup: null },
    { title: 'Check the ground under load', how: 'There is no direct ground. The ECU switches the low side, so a bad connection shows up as low current in the next step.', expect: 'Nothing to measure here.', setup: null },
    { title: 'Measure the current', how: 'Engine running, 1 ms at 1,000 bar. Put the current clamp round wire 1. It stays outside the insulation, so it is safe. Then compare the shape on the scope.', expect: 'About 3 A on average, with a 20 A peak and a flat hold on the scope.', setup: { key: 'running', connected: true, mode: 'amp', red: 'h1', black: '0', x: { duration: 1, pressure: 1000 } }, good: [2.6, 3.6] },
    { title: 'Test the coil', how: 'Key off, unplugged. Measure across the two injector pins.', expect: 'About 0.3 Ω in this example.', setup: { key: 'off', connected: false, mode: 'ohm', red: 's1', black: 's2' }, good: [0.2, 0.5] },
    { title: 'Check the high-side wire', how: 'Key off, unplugged. Measure from pin 1 on the harness side to chassis ground.', expect: 'About 10 kΩ through the ECU in this example. OL means a broken wire, and close to 0 Ω means a short.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h1', black: '0' }, good: [8000, 12000] },
  ],
  challenge: {
    question: 'The ECU needs 45 mg of fuel per cycle. How much shorter can the injection be at 1,700 bar than at 700 bar? Guess the two times, then find them.',
    steps: ['At 800 bar or less, set the time that gives 45 mg', 'At 1,600 bar or more, find the new time for 45 mg'],
    answer: 'Higher pressure pushes the same fuel through in much less time, and in finer drops. That is why the ECU must know the rail pressure before every injection.',
  },
  lessonIds: ['common-rail', 'injection-timing'],
};
