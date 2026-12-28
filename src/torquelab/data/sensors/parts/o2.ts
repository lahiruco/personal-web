import { fmt } from '@/torquelab/lib/format';
import type { PartSpec } from '../partSpec';

export const O2_SPEC: PartSpec = {
  id: 'o2',
  slug: 'oxygen-sensor',
  name: 'Oxygen sensor, zirconia',
  abbreviation: 'O₂',
  kind: 'sensor',
  system: 'exhaust',
  principles: ['electrochemical'],
  phase: 1,
  signalType: 'Small voltage, 0–1 V',
  job: 'Tells a petrol engine’s ECU whether the mixture is rich or lean, so the catalytic converter can clean the exhaust.',
  description:
    'See how a zirconia oxygen sensor on a petrol engine makes its own voltage, why it must be hot, and why an exhaust leak fools it. Diagnose P0131, P0132 and P0134.',
  compare: {
    beginner: 'Picture two rooms with a door that only oxygen can pass. One room is full of oxygen, the other nearly empty. The push at the door tells you how big the difference is.',
    advanced: 'Hot zirconia conducts oxygen ions. Different oxygen levels on its two sides create a voltage described by the Nernst equation, so the cell is its own small battery.',
  },
  pins: [
    { tag: 'Heater', note: '12 V', about: 'Supply for the heater only. The sensing cell makes its own voltage.' },
    { tag: 'Heater', note: 'GND', about: 'Heater ground, switched by the ECU.' },
    { tag: 'Signal', about: 'Voltage from the zirconia cell.' },
    { tag: 'GND', about: 'Signal ground.' },
  ],
  labels: [
    { part: 'p1', s: 20, n: -72, text: 'Exhaust gas', side: -1 },
    { part: 'p2', s: 124, n: -26, text: 'Zirconia', side: -1 },
    { part: 'p1', s: 128, n: 14, text: 'Outside air', side: 1 },
    { part: 'p3', s: 196, n: 3, text: 'Heater', side: 1 },
  ],
  faultAt: [147, -72],
  why: [
    {
      part: 'p1',
      title: 'Two gases, one wall between',
      text: {
        beginner: 'Exhaust gas touches the outside of a ceramic finger. Plain air fills the inside. A lean mixture leaves oxygen in the exhaust, and a rich mixture leaves almost none.',
        advanced: 'The platinum surface completes the reactions first. On the rich side the remaining oxygen falls by many powers of ten, which is why the voltage jumps at lambda 1.',
      },
    },
    {
      part: 'p2',
      title: 'Oxygen pushes through the wall',
      text: {
        beginner: 'Oxygen wants to move from the full side to the empty side. It passes through the hot ceramic as charged particles, and that makes a voltage.',
        advanced: 'E = (R·T / 4F) · ln(pO₂ air / pO₂ exhaust). Lean gives under 0.1 V and rich gives 0.8–0.9 V, with a steep step between.',
      },
    },
    {
      part: 'p3',
      title: 'It only works when hot',
      text: {
        beginner: 'Below about 300 °C the ceramic blocks the oxygen. A heater warms it within seconds, so the engine runs clean soon after a start.',
        advanced: 'Ion conduction rises exponentially with temperature. When cold, the cell’s internal resistance is far above the ECU’s input resistance, and only the ECU’s 0.45 V bias remains.',
      },
    },
  ],
  controls: { lambda: { label: 'Mixture, lambda', short: 'Lambda', unit: '' }, temp: { label: 'Sensor temperature', short: 'Sensor', unit: '°C' } },
  readouts: { signal: { label: 'Signal at the ECU', unit: 'V' }, temp: { label: 'Sensor temperature', unit: '°C' }, cell: { label: 'Cell voltage', unit: 'V' }, oxygen: { label: 'Oxygen in the exhaust', unit: '%' } },
  lanes: { signal: 'Signal at the ECU' },
  ecu: { label: 'ECU reads', unit: 'V', decimals: 2 },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the ECU isn’t reading the sensor.', driver: 'Nothing.', action: 'No action' },
    waiting: { short: 'Engine off', ecu: 'There is no exhaust gas to measure yet.', driver: 'Nothing.', action: 'Waits for start' },
    cold: { short: 'Still warming up', ecu: 'The sensor is too cold to answer, so the ECU ignores it and uses stored fuel values.', driver: 'Normal in the first moments after a start.', action: 'Heats the sensor' },
    rich: { short: 'Rich', ecu: 'It believes there is more fuel than the air can burn.', driver: 'Normal for a moment. If it stays, fuel use goes up.', action: 'Reduces fuel' },
    lean: { short: 'Lean', ecu: 'It believes oxygen is left over because there is too little fuel.', driver: 'Normal for a moment. If it stays, the engine may hesitate.', action: 'Adds fuel' },
    silent: { short: 'No activity', ecu: 'The sensor should be hot, but nothing drives the wire. The voltage just rests at the ECU’s own 0.45 V.', driver: 'Engine light on and higher fuel use.', action: 'Uses stored fuel' },
    low: { short: 'Stuck at 0 V', ecu: 'The signal never leaves 0 V, not even when the ECU adds fuel.', driver: 'Engine light on and higher fuel use, if the ECU adds fuel before it notices.', action: 'Uses stored fuel' },
    high: { short: 'Above 1 V', ecu: 'A zirconia cell can’t make this much voltage, so the circuit must be faulty.', driver: 'Engine light on and higher fuel use.', action: 'Uses stored fuel' },
  },
  faults: {
    open: { name: 'Broken signal wire', what: 'The signal wire is cut between the connector and the ECU.', reason: 'Nothing drives the input, so it rests at the ECU’s own 0.45 V. It looks like a perfect mixture that never changes.' },
    'short-ground': { name: 'Signal shorted to ground', what: 'The signal wire touches ground.', reason: 'The signal stays at 0 V, which looks like a very lean mixture.' },
    'short-supply': { name: 'Signal shorted to 5 V', what: 'The signal wire touches a 5 V supply wire.', reason: 'The signal sits at 5 V, several times more than the cell can make.' },
    resistance: { name: 'Corroded signal ground, 150 Ω', what: 'Corrosion has added 150 Ω to the signal ground.', reason: 'Almost nothing changes. Hardly any current flows in this circuit, so 150 Ω drops almost no voltage. The same fault would ruin a pressure sensor’s reading.' },
    part: { name: 'Exhaust leak before the sensor', what: 'A cracked manifold sucks in outside air between exhaust pulses.', reason: 'The extra oxygen hides a rich mixture. The sensor correctly reports oxygen, and the ECU wrongly adds even more fuel.' },
  },
  curve: { title: 'Mixture and voltage', x: 'Lambda, rich to lean', y: 'Signal, V' },
  formula: (c) => [
    'E = (R · T / 4F) · ln(pO₂ air / pO₂ exhaust)',
    `E = (8.314 × ${fmt(c.phys.temp + 273.15)} / (4 × 96485)) × ln(0.209 / ${(10 ** c.phys.oxygen).toExponential(1)}) = ${fmt(((8.314462618 * (c.phys.temp + 273.15)) / (4 * 96485.33212)) * Math.log(0.209 / 10 ** c.phys.oxygen), 3)} V`,
  ],
  values: [
    { label: 'Lean', value: 'About 0.1 V or less' },
    { label: 'Rich', value: 'About 0.8–0.9 V' },
    { label: 'Working temperature', value: 'Above about 300 °C' },
    { label: 'ECU resting voltage', value: '0.45 V', verify: 'Common example. It differs between ECUs.' },
    { label: 'Heater resistance', value: '6 Ω', verify: 'Example value. It rises when the heater is hot.' },
    { label: 'Oxygen left when rich', value: 'About 10⁻²⁰ of an atmosphere at the hot surface', verify: 'Simplified model of the chemistry.' },
  ],
  codes: [
    { code: 'P0131', title: 'Oxygen sensor, bank 1 sensor 1: circuit low' },
    { code: 'P0132', title: 'Oxygen sensor, bank 1 sensor 1: circuit high' },
    { code: 'P0134', title: 'Oxygen sensor, bank 1 sensor 1: no activity' },
  ],
  misdiagnoses: [
    'Replacing the sensor for a lean code when the exhaust leaks. The sensor is telling the truth about the oxygen it meets.',
    'Reading 0.45 V as a perfect mixture. A working sensor swings up and down. A steady 0.45 V means that nothing is driving the wire.',
    'Testing the signal pins with an ohmmeter. The meter’s current can damage the cell, and the number means nothing.',
  ],
  safety: 'The exhaust and the sensor are hot enough to burn you badly. Let them cool, and never run an engine in a closed garage.',
  steps: [
    { title: 'Read the scan data', how: 'Engine warm. Watch the signal for a few seconds.', expect: 'It swings between about 0.1 V and 0.9 V.', setup: null },
    { title: 'Check the heater supply', how: 'Engine running, plugged in. Probe + on pin 1, probe − on pin 2.', expect: 'Close to battery voltage.', setup: { key: 'running', connected: true, mode: 'dcv', red: 'h1', black: 'h2' }, good: [11, 12.3] },
    { title: 'Check the signal ground under load', how: 'Engine running, plugged in. Probe + on pin 4, probe − on chassis ground.', expect: 'Less than 0.05 V. So little current flows here that a poor ground can pass this test.', setup: { key: 'running', connected: true, mode: 'dcv', red: 'h4', black: '0' }, good: [-0.05, 0.05] },
    { title: 'Measure the signal', how: 'Sensor hot, mixture made rich on purpose, lambda 0.90. Probe + on pin 3, probe − on pin 4.', expect: 'About 0.84 V.', setup: { key: 'running', connected: true, mode: 'dcv', red: 'h3', black: 'h4', x: { lambda: 0.9, temp: 600 } }, good: [0.75, 0.95] },
    { title: 'Test the heater', how: 'Key off, unplugged. Measure across sensor pins 1 and 2 only. Never use the ohmmeter on pins 3 and 4.', expect: 'About 6 Ω in this example.', setup: { key: 'off', connected: false, mode: 'ohm', red: 's1', black: 's2' }, good: [5, 7] },
    { title: 'Check the signal wire', how: 'Key on, unplugged. Measure from pin 3 on the harness side to chassis ground. You should see the ECU’s resting voltage.', expect: 'About 0.45 V in this example.', setup: { key: 'on', connected: false, mode: 'dcv', red: 'h3', black: '0' }, good: [0.4, 0.5] },
    { title: 'Check the ground wire', how: 'Key off, unplugged. Measure from pin 4 on the harness side to chassis ground.', expect: 'Less than 1 Ω.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h4', black: '0' }, good: [0, 1] },
  ],
  challenge: {
    question: 'The mixture is rich, but outside air leaks into the exhaust before the sensor. Will the ECU add fuel or take it away? Predict, then try it.',
    steps: ['Make the mixture rich with a hot sensor', 'Cool the sensor until the ECU stops listening to it', 'Add the exhaust leak and make the hot sensor say “lean” while the mixture is still rich'],
    answer: 'The ECU adds fuel to a mixture that is already rich. The sensor measures oxygen, not fuel, and it can’t know that the oxygen came through a crack.',
  },
  lessonIds: ['efi-fundamentals', 'ecu-architecture'],
};
