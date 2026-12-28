import { EGR } from '@/torquelab/engine/sensors/parts/actuators';
import { fmt } from '@/torquelab/lib/format';
import type { PartSpec } from '../partSpec';

export const EGR_SPEC: PartSpec = {
  id: 'egr',
  slug: 'egr-valve',
  name: 'EGR valve',
  abbreviation: 'EGR',
  kind: 'actuator',
  system: 'exhaust',
  principles: ['motor'],
  phase: 1,
  signalType: 'PWM motor and 5 V feedback',
  job: 'Lets a measured amount of exhaust gas back into the intake to cool the combustion and cut NOx.',
  description:
    'See how an electric EGR valve is moved by a motor and checked by a position sensor. Watch fresh air and combustion temperature fall as it opens, and diagnose P0401 and P0403.',
  compare: {
    beginner: 'Mix used air into a fire and it burns cooler, because used air holds little oxygen and soaks up heat. The EGR valve does this on purpose, because very hot combustion makes harmful NOx.',
    advanced: 'Recirculated exhaust lowers the oxygen share and raises the heat capacity of the charge. Peak flame temperature falls, and NOx formation falls steeply with it.',
  },
  pins: [
    { tag: 'Motor', note: '+', about: 'Switched by the ECU to drive the motor.' },
    { tag: 'Motor', note: '−', about: 'The motor’s way back to the ECU.' },
    { tag: 'VCC', note: '5 V', about: 'Supply for the position sensor.' },
    { tag: 'Signal', about: 'Position of the valve.' },
    { tag: 'GND', about: 'Ground for the position sensor.' },
  ],
  labels: [
    { part: 'p2', s: 26, n: -74, text: 'Exhaust', side: -1 },
    { part: 'p2', s: 100, n: 74, text: 'Fresh air', side: 1 },
    { part: 'p2', s: 134, n: 4, text: 'Valve stem', side: -1 },
    { part: 'p1', s: 202, n: -28, text: 'Motor', side: -1 },
    { part: 'p3', s: 250, n: 24, text: 'Position', side: 1 },
  ],
  faultAt: [61, 32],
  why: [
    {
      part: 'p1',
      title: 'A motor pushes against a spring',
      text: {
        beginner: 'The ECU switches the motor’s power on and off a thousand times a second. A longer “on” time gives more force, and the valve opens further against its spring.',
        advanced: 'Average motor voltage is duty × 12 V. The winding’s inductance smooths the current, and steady torque balances the spring at the chosen opening.',
      },
    },
    {
      part: 'p2',
      title: 'Exhaust takes the place of fresh air',
      text: {
        beginner: 'The cylinder can only hold so much gas. Every bit of exhaust that enters leaves less room for fresh air, so the air mass meter reads less.',
        advanced: 'At a constant charge volume and pressure, fresh air mass falls in proportion to the EGR share. The ECU uses the air mass meter to check the real flow.',
      },
    },
    {
      part: 'p3',
      title: 'A sensor reports the true position',
      text: {
        beginner: 'The ECU doesn’t trust its own command. A position sensor tells it how far the valve really moved, and it corrects until the two match.',
        advanced: 'This is closed-loop position control. If full duty still can’t reach the target, the ECU knows that the valve is stuck.',
      },
    },
  ],
  controls: { command: { label: 'Commanded opening', short: 'Command', unit: '%' } },
  readouts: {
    air: { label: 'Fresh air', unit: 'g/s' },
    flame: { label: 'Peak combustion temperature', unit: '°C' },
    actual: { label: 'Real opening', unit: '%' },
    duty: { label: 'Motor duty', unit: '%' },
    motorA: { label: 'Motor current', unit: 'A' },
  },
  lanes: { motor: 'Motor voltage', feedback: 'Position signal' },
  ecu: { label: 'Valve position', unit: '%', decimals: 0 },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the ECU doesn’t drive the valve.', driver: 'Nothing.', action: 'No action' },
    waiting: { short: 'Engine off', ecu: 'The engine is off, so the valve rests closed.', driver: 'Nothing.', action: 'Waits for start' },
    closed: { short: 'Closed', ecu: 'It wants full fresh air, for example at full load, and the valve is closed.', driver: 'Normal. Full power is available.', action: 'Holds it shut' },
    flowing: { short: 'On target', ecu: 'The position matches the command, and the air mass fell by the expected amount.', driver: 'The engine runs normally with less NOx.', action: 'Holds position' },
    stuck: { short: 'Not moving', ecu: 'It uses full motor power, but the position doesn’t reach the command.', driver: 'Engine light on. A valve stuck open also causes black smoke and weak pulling.', action: 'Pushes harder' },
    lowflow: { short: 'Too little flow', ecu: 'The position signal looks right, but the air mass meter shows more fresh air than expected. Less exhaust is flowing than it asked for.', driver: 'Engine light on, often with no other symptom.', action: 'Stores a code' },
    open: { short: 'No current', ecu: 'It drives the motor and no current flows, so the motor circuit must be broken.', driver: 'Engine light on, and possibly reduced power.', action: 'EGR off' },
    short: { short: 'Current too high', ecu: 'The current passed a safe limit, so it switched the driver off.', driver: 'Engine light on, and possibly reduced power.', action: 'Driver off' },
  },
  faults: {
    open: { name: 'Broken motor wire', what: 'The wire to motor pin 1 is cut.', reason: 'No current reaches the motor, so the return spring closes the valve.' },
    'short-ground': { name: 'Motor wire shorted to ground', what: 'The wire to motor pin 1 touches ground.', reason: 'The current goes straight to ground. The ECU’s driver trips and the spring closes the valve.' },
    'short-supply': { name: 'Motor wire shorted to 12 V', what: 'The wire to motor pin 1 touches a battery wire.', reason: 'Each time the ECU pulls the wire to ground, a very large current flows. The driver trips and the spring closes the valve.' },
    resistance: { name: 'Corroded sensor ground, 150 Ω', what: 'Corrosion has added 150 Ω to the ground of the position sensor.', reason: 'The position signal sits too high, so the ECU believes the valve is further open than it is. It stops too early. The position looks perfect, and only the air mass gives the fault away.' },
    part: { name: 'Valve stuck with soot', what: 'Soot has jammed the valve at about 12% open.', reason: 'The motor pushes with full power, but the valve can’t follow. Commanded and actual position no longer match.' },
  },
  curve: { title: 'Valve opening and fresh air', x: 'Commanded opening, %', y: 'Fresh air, g/s' },
  formula: (c) => [
    'ṁ air = VE · Vd · (rpm / 120) · ρ · (1 − EGR share)',
    `EGR share = ${EGR.maxShare} × ${fmt(c.phys.position, 2)} = ${fmt(c.phys.share * 100, 1)}%`,
    `ṁ air = ${fmt(c.phys.share < 1 ? c.phys.air / (1 - c.phys.share) : 0, 1)} × (1 − ${fmt(c.phys.share, 3)}) = ${fmt(c.phys.air, 1)} g/s at ${fmt(EGR.rpm)} rpm`,
  ],
  values: [
    { label: 'Example condition', value: '1,800 rpm, 105 kPa and 40 °C in the manifold' },
    { label: 'EGR share, fully open', value: '45% of the charge', verify: 'Example maximum chosen for teaching.' },
    { label: 'Peak temperature', value: '2,300 °C without EGR, about 1,900 °C at full EGR', verify: 'Simplified estimate. Real values depend on load and timing.' },
    { label: 'Motor resistance', value: 'About 3 Ω', verify: 'Example value. Check the manual.' },
    { label: 'Position signal', value: '0.5 V closed, 4.5 V open', verify: 'Example range. Some valves work the other way round.' },
  ],
  codes: [
    { code: 'P0401', title: 'Exhaust gas recirculation: insufficient flow' },
    { code: 'P0403', title: 'Exhaust gas recirculation: control circuit' },
  ],
  misdiagnoses: [
    'Replacing the valve for P0401 when a cooler or pipe is blocked with soot. The valve can move perfectly and still pass no gas.',
    'Blaming the air mass sensor for a low reading. A valve stuck open lowers the fresh air for real.',
    'Checking only the position signal. Compare it with the change in air mass too.',
  ],
  safety: 'The valve and its pipes carry hot exhaust gas. Let the engine cool. Keep your fingers out of the valve, because the motor can close it without warning.',
  clamp: 'A',
  steps: [
    { title: 'Read the scan data', how: 'Compare commanded and actual position, then open the valve and watch the fresh air fall.', expect: 'Commanded and actual position stay within a few percent.', setup: null },
    { title: 'Check the sensor supply', how: 'Key on, plugged in. Probe + on pin 3, probe − on pin 5.', expect: 'Close to 5 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h3', black: 'h5' }, good: [4.8, 5.2] },
    { title: 'Check the ground under load', how: 'Key on, plugged in. Probe + on pin 5, probe − on chassis ground.', expect: 'Less than 0.1 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h5', black: '0' }, good: [-0.1, 0.1] },
    { title: 'Measure the position signal', how: 'Engine running, command at 50%. Probe + on pin 4, probe − on pin 5.', expect: 'About 2.5 V.', setup: { key: 'running', connected: true, mode: 'dcv', red: 'h4', black: 'h5', x: { command: 50 } }, good: [2.35, 2.65] },
    { title: 'Measure the motor current', how: 'Engine running, command at 50%. Put the current clamp round wire 1.', expect: 'About 0.8 A in this example.', setup: { key: 'running', connected: true, mode: 'amp', red: 'h1', black: '0', x: { command: 50 } }, good: [0.6, 1.0] },
    { title: 'Test the motor', how: 'Key off, unplugged. Measure across component pins 1 and 2.', expect: 'About 3 Ω in this example.', setup: { key: 'off', connected: false, mode: 'ohm', red: 's1', black: 's2' }, good: [2.5, 3.5] },
    { title: 'Check the motor wire', how: 'Key off, unplugged. Measure from pin 1 on the harness side to chassis ground.', expect: 'About 10 kΩ through the ECU in this example. OL means a broken wire, and close to 0 Ω means a short.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h1', black: '0' }, good: [8000, 12000] },
  ],
  challenge: {
    question: 'The ECU wants to cut the fresh air by about 32%. How far must the valve open? Guess from the curve, then try it.',
    steps: ['Close the valve and note the fresh air', 'Open it until about 20 g/s of fresh air is left', 'Jam the valve with soot and command it far open'],
    answer: 'The valve needs to open about 70%. With the jammed valve the motor uses full power, yet the fresh air hardly changes. Commanded against actual is the first thing to compare on any valve with feedback.',
  },
  lessonIds: ['ecu-architecture', 'efi-fundamentals'],
};
