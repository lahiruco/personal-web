import { fmt } from '@/torquelab/lib/format';
import type { PartSpec } from '../partSpec';

export const METERING_SPEC: PartSpec = {
  id: 'metering',
  slug: 'rail-metering-valve',
  name: 'Rail metering valve',
  abbreviation: 'MPROP',
  kind: 'actuator',
  system: 'fuel',
  principles: ['solenoid'],
  phase: 1,
  signalType: 'PWM control',
  job: 'Decides how much diesel enters the high-pressure pump, and so controls the pressure in the rail.',
  description:
    'Control rail pressure with the duty cycle of a normally open metering valve. See why more current means less fuel, compare duty and pressure, and diagnose P0087 and P0090.',
  compare: {
    beginner: 'Think of a tap at the inlet of a pump. Open the tap and the pump gets plenty of fuel. Close it and the pump has nothing to squeeze. This tap is open by itself, and electricity closes it.',
    advanced: 'It is a normally open proportional solenoid. Metering the pump’s inlet means that only the fuel needed is compressed, which wastes less power than releasing high pressure later.',
  },
  pins: [
    { tag: 'VCC', note: '12 V', about: 'Battery supply for the coil.' },
    { tag: 'PWM', about: 'The ECU connects this pin to ground in short pulses. There is no separate GND pin.' },
  ],
  labels: [
    { part: 'p2', s: 62, n: -70, text: 'Fuel in', side: -1 },
    { part: 'p2', s: 62, n: 70, text: 'To the pump', side: 1 },
    { part: 'p2', s: 122, n: -8, text: 'Plunger', side: -1 },
    { part: 'p1', s: 214, n: -26, text: 'Coil', side: -1 },
    { part: 'p3', s: 152, n: 16, text: 'Spring', side: 1 },
  ],
  faultAt: [64, -66],
  why: [
    {
      part: 'p1',
      title: 'Short pulses make a steady pull',
      text: {
        beginner: 'The ECU switches the coil on and off 200 times a second. A longer “on” time gives more current on average, and a stronger pull.',
        advanced: 'The coil’s inductance and a diode in the ECU keep current flowing between pulses. The average current follows the duty cycle, with a small ripple.',
      },
    },
    {
      part: 'p2',
      title: 'More current, less fuel',
      text: {
        beginner: 'The magnet pushes a plunger across the fuel passage. The more current, the smaller the opening, and the lower the rail pressure.',
        advanced: 'Plunger position is proportional to current, and the open window sets the flow into the pump. Always compare duty with actual rail pressure.',
      },
    },
    {
      part: 'p3',
      title: 'A spring decides the safe state',
      text: {
        beginner: 'With no electricity, a spring opens the valve fully. So a broken wire gives too much pressure, not too little.',
        advanced: 'This example is normally open. Some systems use a normally closed valve, and then the same fault gives low pressure. Check which type you have.',
      },
    },
  ],
  controls: { duty: { label: 'Duty cycle', short: 'Duty', unit: '%' }, rpm: { label: 'Engine speed', short: 'Speed', unit: 'rpm' } },
  readouts: {
    target: { label: 'Target pressure', unit: 'bar' },
    pressure: { label: 'Actual pressure', unit: 'bar' },
    coilA: { label: 'Average current', unit: 'A' },
    opening: { label: 'Valve opening', unit: '%' },
    coil: { label: 'Coil resistance', unit: 'Ω' },
  },
  lanes: { control: 'Control wire', current: 'Coil current' },
  ecu: { label: 'Rail pressure', unit: 'bar', decimals: 0, tile: false },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the valve has no power and rests open.', driver: 'Nothing.', action: 'No action' },
    waiting: { short: 'Engine off', ecu: 'The engine is off, so the pump isn’t turning.', driver: 'Nothing.', action: 'Waits for start' },
    match: { short: 'On target', ecu: 'Rail pressure matches the target for this engine speed.', driver: 'The engine runs normally.', action: 'Holds the duty' },
    below: { short: 'Below target', ecu: 'Pressure is lower than the target, so the valve needs to open.', driver: 'Weak pulling if it stays like this.', action: 'Lower the duty' },
    above: { short: 'Above target', ecu: 'Pressure is higher than the target, so the valve needs to close.', driver: 'Louder combustion if it stays like this.', action: 'Raise the duty' },
    starved: { short: 'Pressure too low', ecu: 'The valve current is right for a much higher pressure. Fuel must be missing somewhere.', driver: 'Engine light on, reduced power, and stalling when you accelerate.', action: 'Reduced power' },
    open: { short: 'No current', ecu: 'It switches the valve and no current flows, so the circuit must be broken.', driver: 'Engine light on, reduced power and harsh, noisy running.', action: 'Limits the engine' },
    short: { short: 'Current too high', ecu: 'Switching on gave far too much current, so it shut the driver off.', driver: 'Engine light on, reduced power and harsh, noisy running.', action: 'Driver off' },
    grounded: { short: 'Always on', ecu: 'The wire stays at 0 V even when the driver is off, so it must be touching ground.', driver: 'The engine loses power and may stop or not start.', action: 'Stores a code' },
  },
  faults: {
    open: { name: 'Broken control wire', what: 'The control wire is cut between the connector and the ECU.', reason: 'No current flows, so the spring opens the valve fully. The pump gets all the fuel it can take and the pressure climbs.' },
    'short-ground': { name: 'Control wire shorted to ground', what: 'The control wire touches ground.', reason: 'Current flows all the time. The valve closes fully and the pump gets almost no fuel.' },
    'short-supply': { name: 'Control wire shorted to 12 V', what: 'The control wire touches a battery wire.', reason: 'Both ends of the coil are at 12 V, so no current flows through it. The valve stays open, and the ECU’s driver trips when it tries to switch.' },
    resistance: { name: 'Corroded wire, 3 Ω', what: 'Corrosion has added 3 Ω to the control wire.', reason: 'The same duty gives only about half the current. The valve stays too far open and the pressure is too high.' },
    part: { name: 'Blocked inlet screen', what: 'Dirt has blocked most of the fine screen at the valve’s inlet.', reason: 'The valve does as it is told, but the fuel can’t get in. More opening doesn’t help.' },
  },
  curve: { title: 'Duty and rail pressure', x: 'Duty cycle, %', y: 'Rail pressure, bar' },
  formula: (c) => [
    'V average = duty · 12 V',
    `V average = ${fmt(c.state.x.duty / 100, 2)} × 12 = ${fmt((c.state.x.duty / 100) * 12, 1)} V`,
    `opening = 1 − (I − 0.3) / 1.5 = ${fmt(c.phys.open * 100)}%`,
  ],
  values: [
    { label: 'Rest position', value: 'Normally open in this example' },
    { label: 'Coil resistance', value: 'About 3 Ω', verify: 'Example value. Check the manual.' },
    { label: 'Switching frequency', value: '200 Hz', verify: 'Example value. It differs between systems.' },
    { label: 'Current range', value: '0.3 A fully open, 1.8 A fully closed', verify: 'Example range chosen for teaching.' },
    { label: 'Target pressure', value: '400 bar plus 0.3 bar per rpm', verify: 'Example targets chosen for teaching.' },
    { label: 'Relief limit', value: '1,800 bar', verify: 'Example limit.' },
  ],
  codes: [
    { code: 'P0087', title: 'Fuel rail pressure: too low' },
    { code: 'P0090', title: 'Fuel pressure regulator 1: control circuit' },
  ],
  misdiagnoses: [
    'Replacing the pump for P0087 before checking the fuel filter and inlet screen. A pump can’t squeeze fuel that never arrives.',
    'Expecting low pressure from an unplugged valve. A normally open type gives high pressure.',
    'Judging the duty alone. A corroded wire gives the right duty and the wrong current.',
  ],
  safety: 'Rail pressure can inject fuel through your skin and cause a serious injury. Never loosen a high-pressure line with the engine running, and never unplug this valve on a running engine.',
  clamp: 'A',
  keyOffToUnplug: true,
  steps: [
    { title: 'Read the scan data', how: 'Compare target and actual rail pressure at idle and under load, and note the duty.', expect: 'Actual pressure stays close to the target.', setup: null },
    { title: 'Check the supply', how: 'Key on, plugged in. Probe + on pin 1, probe − on chassis ground.', expect: 'Close to battery voltage.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h1', black: '0' }, good: [11.7, 12.3] },
    { title: 'Check the ground under load', how: 'There is no fixed ground. The ECU grounds pin 2 in short pulses, so a bad connection shows up as low current in the next step.', expect: 'Nothing to measure here.', setup: null },
    { title: 'Measure the current', how: 'Engine running, duty at 31%. Put the current clamp round wire 1.', expect: 'About 1.0 A in this example.', setup: { key: 'running', connected: true, mode: 'amp', red: 'h1', black: '0', x: { duty: 31, rpm: 2000 } }, good: [0.85, 1.15] },
    { title: 'Test the coil', how: 'Key off, unplugged. Measure across the two valve pins.', expect: 'About 3 Ω in this example.', setup: { key: 'off', connected: false, mode: 'ohm', red: 's1', black: 's2' }, good: [2.5, 3.5] },
    { title: 'Check the control wire', how: 'Key off, unplugged. Measure from pin 2 on the harness side to chassis ground.', expect: 'More than 90 kΩ in this example. OL means a broken wire, and close to 0 Ω means a short.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h2', black: '0' }, good: [90000, 130000] },
  ],
  challenge: {
    question: 'If the control wire breaks, will the rail pressure go up or down? Decide first. Then act as the ECU and find the right duty at two speeds.',
    steps: ['At 1,200 rpm or less, find the duty that gives the target pressure', 'At 3,000 rpm or more, find it again', 'Break the control wire and watch the pressure'],
    answer: 'The pressure goes up. This valve is normally open, so without current the pump gets all the fuel it can take. With a normally closed valve, the same broken wire would stop the engine.',
  },
  lessonIds: ['common-rail', 'ecu-architecture'],
  diagnostics: 'Set a low rail pressure fault and find P0087 on a running engine.',
};
