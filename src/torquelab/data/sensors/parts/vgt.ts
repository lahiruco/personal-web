import { vgtBoost } from '@/torquelab/engine/sensors/parts/actuators';
import { fmt } from '@/torquelab/lib/format';
import type { PartSpec } from '../partSpec';

export const VGT_SPEC: PartSpec = {
  id: 'vgt',
  slug: 'vgt-turbo-actuator',
  name: 'Variable turbo actuator',
  abbreviation: 'VGT',
  kind: 'actuator',
  system: 'air',
  principles: ['motor'],
  phase: 1,
  signalType: 'PWM motor and 5 V feedback',
  job: 'Turns the vanes inside the turbo, so it gives strong boost at low speed and safe boost at high speed.',
  description:
    'Move the vanes of a variable geometry turbo and compare target and actual boost. See why closed vanes help at low speed, what sticking vanes do, and diagnose P0045 and P0299.',
  compare: {
    beginner: 'Put your thumb over the end of a garden hose and the water shoots out faster. The vanes do that to exhaust gas, so even a little gas can spin the turbo quickly.',
    advanced: 'Closing the vanes reduces the turbine’s flow area. Gas speeds up and strikes the wheel at a better angle, which raises turbine work at low exhaust flow.',
  },
  pins: [
    { tag: 'Motor', note: '+', about: 'Switched by the ECU to drive the motor.' },
    { tag: 'Motor', note: '−', about: 'The motor’s way back to the ECU.' },
    { tag: 'VCC', note: '5 V', about: 'Supply for the position sensor.' },
    { tag: 'Signal', about: 'Position of the vanes.' },
    { tag: 'GND', about: 'Ground for the position sensor.' },
  ],
  labels: [
    { part: 'p2', s: 55, n: -37, text: 'Vanes', side: -1 },
    { part: 'p2', s: 100, n: 20, text: 'Turbine', side: 1 },
    { part: 'p1', s: 176, n: 34, text: 'Lever', side: 1 },
    { part: 'p1', s: 214, n: -28, text: 'Motor', side: -1 },
    { part: 'p3', s: 258, n: 24, text: 'Position', side: 1 },
  ],
  faultAt: [140, -20],
  why: [
    {
      part: 'p1',
      title: 'A motor turns the vane ring',
      text: {
        beginner: 'The motor moves a lever, and the lever turns a ring. All the vanes swing together, like a camera’s aperture.',
        advanced: 'An electric actuator holds position with PWM against a return spring. In this example the spring opens the vanes, the safe direction for the engine.',
      },
    },
    {
      part: 'p2',
      title: 'Narrow gaps make fast gas',
      text: {
        beginner: 'At low engine speed there is little exhaust, so the vanes close and speed it up. At high speed there is plenty, so they open to avoid too much boost.',
        advanced: 'Turbine power depends on mass flow and pressure ratio. Too much closing at high flow over-speeds the turbo and raises back pressure.',
      },
    },
    {
      part: 'p3',
      title: 'Two checks: position and boost',
      text: {
        beginner: 'The ECU knows where the vanes are and how much boost it gets. If the position is right but the boost is wrong, the problem is somewhere else.',
        advanced: 'Position feedback closes the inner loop and the boost sensor closes the outer one. Comparing them separates an actuator fault from an air leak or a worn turbo.',
      },
    },
  ],
  controls: { command: { label: 'Commanded vane closing', short: 'Vanes', unit: '%' }, rpm: { label: 'Engine speed', short: 'Speed', unit: 'rpm' } },
  readouts: {
    target: { label: 'Target boost', unit: 'kPa' },
    boost: { label: 'Actual boost', unit: 'kPa' },
    actual: { label: 'Real vane closing', unit: '%' },
    read: { label: 'Position the ECU reads', unit: '%' },
    duty: { label: 'Motor duty', unit: '%' },
  },
  lanes: { motor: 'Motor voltage', feedback: 'Position signal' },
  ecu: { label: 'Boost', unit: 'kPa', decimals: 0, tile: false },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the ECU doesn’t drive the vanes.', driver: 'Nothing.', action: 'No action' },
    waiting: { short: 'Engine off', ecu: 'The engine is off, so there is no exhaust to use.', driver: 'Nothing.', action: 'Waits for start' },
    match: { short: 'On target', ecu: 'Actual boost matches the target for this engine speed.', driver: 'Strong, smooth pull.', action: 'Holds the vanes' },
    below: { short: 'Below target', ecu: 'Boost is lower than the target, so the vanes need to close more.', driver: 'The car feels lazy until the boost arrives.', action: 'Close the vanes' },
    above: { short: 'Above target', ecu: 'Boost is higher than the target, so the vanes need to open.', driver: 'Nothing unusual yet.', action: 'Open the vanes' },
    over: { short: 'Too much boost', ecu: 'Boost is far above the target, which can damage the engine and the turbo.', driver: 'Engine light on, then a sudden loss of power as the ECU protects the engine.', action: 'Reduced power' },
    under: { short: 'Boost missing', ecu: 'The vanes should give much more boost than it measures.', driver: 'Engine light on, reduced power and slow acceleration, worst from low speed.', action: 'Reduced power' },
    open: { short: 'No current', ecu: 'It drives the motor and no current flows, so the motor circuit must be broken.', driver: 'Engine light on, reduced power and hardly any pull at low speed.', action: 'Reduced power' },
    short: { short: 'Current too high', ecu: 'The current passed a safe limit, so it switched the driver off.', driver: 'Engine light on, reduced power and hardly any pull at low speed.', action: 'Driver off' },
  },
  faults: {
    open: { name: 'Broken motor wire', what: 'The wire to motor pin 1 is cut.', reason: 'No current reaches the motor, so the return spring opens the vanes.' },
    'short-ground': { name: 'Motor wire shorted to ground', what: 'The wire to motor pin 1 touches ground.', reason: 'The current goes straight to ground. The ECU’s driver trips and the spring opens the vanes.' },
    'short-supply': { name: 'Motor wire shorted to 12 V', what: 'The wire to motor pin 1 touches a battery wire.', reason: 'Each time the ECU pulls the wire to ground, a very large current flows. The driver trips and the spring opens the vanes.' },
    resistance: { name: 'Corroded sensor ground, 150 Ω', what: 'Corrosion has added 150 Ω to the ground of the position sensor.', reason: 'The position signal sits too high, so the ECU believes the vanes are more closed than they are. It stops too early, and boost ends up lower than the command should give.' },
    part: { name: 'Vanes stuck with soot', what: 'Soot and rust have jammed the vane ring at about 15% closed.', reason: 'The motor pushes with full power, but the ring can’t turn. At low speed the gas is too slow to make boost.' },
  },
  curve: { title: 'Vane closing and boost', x: 'Commanded vane closing, %', y: 'Boost, kPa' },
  formula: (c) => [
    'boost = 150 · [flow · (0.35 + 1.9 · closing)]^1.1',
    `flow = ${fmt(c.state.x.rpm)} / 4000 = ${fmt(c.state.x.rpm / 4000, 2)}`,
    `boost = 150 × [${fmt(c.state.x.rpm / 4000, 2)} × (0.35 + 1.9 × ${fmt(c.phys.position, 2)})]^1.1 = ${fmt(vgtBoost(c.state.x.rpm, c.phys.position))} kPa above atmospheric`,
  ],
  values: [
    { label: 'Boost shown', value: 'Pressure above atmospheric, in kPa' },
    { label: 'Boost formula', value: 'A simplified fit, limited to 250 kPa', verify: 'Made for teaching. A real turbo needs its own turbine map.' },
    { label: 'Target boost', value: '60 kPa at 1,000 rpm, rising to 130 kPa', verify: 'Example targets chosen for teaching.' },
    { label: 'Motor resistance', value: 'About 3 Ω', verify: 'Example value. Check the manual.' },
    { label: 'Position signal', value: '0.5 V open, 4.5 V closed', verify: 'Example range. Some actuators work the other way round.' },
  ],
  codes: [
    { code: 'P0045', title: 'Turbocharger boost control: circuit open' },
    { code: 'P0299', title: 'Turbocharger: underboost' },
    { code: 'P0234', title: 'Turbocharger: overboost' },
  ],
  misdiagnoses: [
    'Replacing the turbo for P0299 when a boost hose has split. Compare the position with the command first. If they match, look for a leak.',
    'Replacing the actuator when the vane ring is jammed. Disconnect the rod and check that the lever moves freely by hand.',
    'Testing only at high speed. Sticking vanes show most clearly when you pull away from low speed.',
  ],
  safety: 'The turbo stays extremely hot long after the engine stops. Never put your hand near the open compressor inlet of a running engine.',
  clamp: 'A',
  steps: [
    { title: 'Read the scan data', how: 'Compare target and actual boost, then commanded and actual vane position.', expect: 'Commanded and actual position stay within a few percent.', setup: null },
    { title: 'Check the sensor supply', how: 'Key on, plugged in. Probe + on pin 3, probe − on pin 5.', expect: 'Close to 5 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h3', black: 'h5' }, good: [4.8, 5.2] },
    { title: 'Check the ground under load', how: 'Key on, plugged in. Probe + on pin 5, probe − on chassis ground.', expect: 'Less than 0.1 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h5', black: '0' }, good: [-0.1, 0.1] },
    { title: 'Measure the position signal', how: 'Engine running, command at 50%. Probe + on pin 4, probe − on pin 5.', expect: 'About 2.5 V.', setup: { key: 'running', connected: true, mode: 'dcv', red: 'h4', black: 'h5', x: { command: 50 } }, good: [2.35, 2.65] },
    { title: 'Measure the motor current', how: 'Engine running, command at 50%. Put the current clamp round wire 1.', expect: 'About 0.8 A in this example.', setup: { key: 'running', connected: true, mode: 'amp', red: 'h1', black: '0', x: { command: 50 } }, good: [0.6, 1.0] },
    { title: 'Test the motor', how: 'Key off, unplugged. Measure across component pins 1 and 2.', expect: 'About 3 Ω in this example.', setup: { key: 'off', connected: false, mode: 'ohm', red: 's1', black: 's2' }, good: [2.5, 3.5] },
    { title: 'Check the motor wire', how: 'Key off, unplugged. Measure from pin 1 on the harness side to chassis ground.', expect: 'About 10 kΩ through the ECU in this example. OL means a broken wire, and close to 0 Ω means a short.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h1', black: '0' }, good: [8000, 12000] },
  ],
  challenge: {
    question: 'You are the ECU. At 1,500 rpm the vanes must be well closed to reach the target. What happens if you leave them there and the driver revs to 3,500 rpm? Predict, then try it.',
    steps: ['At 1,600 rpm or less, move the vanes until boost is on target', 'Leave the vanes alone and raise the speed above 3,400 rpm', 'Open the vanes until boost is on target again'],
    answer: 'More exhaust through the same narrow gaps gives far too much boost. That is why the vanes must open as speed rises, and why vanes stuck closed are more dangerous than vanes stuck open.',
  },
  lessonIds: ['turbocharging', 'ecu-architecture'],
  diagnostics: 'Compare target and actual boost on a running engine and find P0299.',
};
