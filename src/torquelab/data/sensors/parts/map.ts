import { fmt } from '@/torquelab/lib/format';
import type { PartSpec } from '../partSpec';

export const MAP_SPEC: PartSpec = {
  id: 'map',
  slug: 'boost-pressure',
  name: 'Boost pressure sensor',
  abbreviation: 'MAP',
  kind: 'sensor',
  system: 'air',
  principles: ['piezoresistive'],
  phase: 1,
  signalType: 'Analogue voltage',
  job: 'Measures the pressure in the intake manifold, so the ECU knows how much air is packed into the cylinders.',
  description:
    'See how a piezoresistive boost pressure (MAP) sensor turns a bending diaphragm into a voltage. Check it with key on, engine off, measure the circuit and diagnose P0237 and P0238.',
  compare: {
    beginner: 'Press on the skin of a drum and it bends. The sensor has a tiny drum skin made of silicon. The harder the air pushes, the more it bends, and the sensor measures the bend.',
    advanced: 'Four piezoresistors on a silicon diaphragm form a Wheatstone bridge. Bending unbalances the bridge, and an amplifier in the sensor scales the result to 0.5–4.5 V.',
  },
  pins: [
    { tag: 'VCC', note: '5 V', about: 'Supply from the ECU.' },
    { tag: 'GND', about: 'Sensor ground, connected inside the ECU.' },
    { tag: 'Signal', about: 'Rises with pressure.' },
  ],
  labels: [
    { part: 'p1', s: 22, n: 8, text: 'Air port', side: 1 },
    { part: 'p1', s: 128, n: -42, text: 'Diaphragm', side: -1 },
    { part: 'p2', s: 134, n: 38, text: 'Resistors', side: 1 },
    { part: 'p3', s: 226, n: -24, text: 'Amplifier', side: -1 },
  ],
  faultAt: [42, 0],
  why: [
    {
      part: 'p1',
      title: 'Air pressure bends a diaphragm',
      text: {
        beginner: 'Manifold air pushes on one side of a thin silicon skin. The other side has a sealed space with no air, so the skin always bends towards it.',
        advanced: 'The reference side is a sealed vacuum, so the sensor reads absolute pressure. With the engine off it must show atmospheric pressure, not zero.',
      },
    },
    {
      part: 'p2',
      title: 'Bending changes four resistors',
      text: {
        beginner: 'Four tiny resistors sit on the skin. As it bends, two are stretched and two are squeezed, and their resistance changes.',
        advanced: 'Stretched and squeezed resistors sit in opposite arms of the bridge. Their changes add up, while temperature affects all four equally and cancels out.',
      },
    },
    {
      part: 'p3',
      title: 'A chip makes a clean voltage',
      text: {
        beginner: 'The change is tiny, so a chip inside the sensor makes it bigger. More pressure gives more voltage, in a straight line.',
        advanced: 'The output is ratiometric: a fixed share of the supply. That is why the 5 V supply and the ground must both be good before you judge the signal.',
      },
    },
  ],
  controls: { pressure: { label: 'Manifold pressure, absolute', short: 'Pressure', unit: 'kPa' } },
  readouts: { signal: { label: 'Signal at the ECU', unit: 'V' }, true: { label: 'Real pressure', unit: 'kPa' }, supply: { label: 'Supply at the sensor', unit: 'V' } },
  lanes: { signal: 'Signal at the ECU' },
  ecu: { label: 'ECU reads', unit: 'kPa', decimals: 0 },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the ECU isn’t reading the sensor.', driver: 'Nothing.', action: 'No action' },
    atmospheric: { short: 'Engine off', ecu: 'The engine is off, so it expects atmospheric pressure, about 100 kPa at sea level.', driver: 'Nothing.', action: 'Compares with air' },
    light: { short: 'Little boost', ecu: 'It believes the turbo is adding little or no pressure.', driver: 'Normal at light load. If you are accelerating hard, the engine feels flat.', action: 'Limits fuel' },
    boost: { short: 'Boost', ecu: 'It believes the turbo is packing extra air into the cylinders.', driver: 'Normal pull if the reading is right.', action: 'Allows more fuel' },
    low: { short: 'Signal too low', ecu: 'This voltage is below anything the sensor can make, so it rejects the signal.', driver: 'Engine light on, reduced power and slow acceleration.', action: 'Reduced power' },
    high: { short: 'Signal too high', ecu: 'This voltage is above anything the sensor can make, so it rejects the signal.', driver: 'Engine light on, reduced power and slow acceleration.', action: 'Reduced power' },
  },
  faults: {
    open: { name: 'Broken signal wire', what: 'The signal wire is cut between the connector and the ECU.', reason: 'Nothing drives the ECU’s input, so a resistor inside the ECU pulls it to 0 V.' },
    'short-ground': { name: 'Signal shorted to ground', what: 'The signal wire touches ground.', reason: 'Ground wins over the sensor’s small output, so the signal stays at 0 V.' },
    'short-supply': { name: 'Signal shorted to 5 V', what: 'The signal wire touches the 5 V supply wire.', reason: 'The signal is held at 5 V, above the sensor’s normal top of about 4.5 V.' },
    resistance: { name: 'Corroded ground, 150 Ω', what: 'Corrosion has added 150 Ω to the ground wire.', reason: 'The sensor’s own current lifts its ground by almost 1 V. The signal sits on top of that, so the pressure reads too high, most of all at low pressure. No code is set.' },
    part: { name: 'Blocked air port', what: 'Oil and soot have sealed the small port.', reason: 'The diaphragm still feels the old trapped air, so the reading stays near 100 kPa while the real boost changes.' },
  },
  curve: { title: 'Pressure and voltage', x: 'Absolute pressure, kPa', y: 'Signal, V' },
  formula: (c) => ['V = 0.5 + 4 · (p − 20) / 280', `V = 0.5 + 4 × (${fmt(c.phys.felt)} − 20) / 280 = ${fmt(0.5 + (4 * (c.phys.felt - 20)) / 280, 2)} V at the sensor`],
  values: [
    { label: 'Example range', value: '20–300 kPa absolute, 0.5–4.5 V' },
    { label: 'At 100 kPa', value: 'About 1.64 V' },
    { label: 'At 250 kPa', value: 'About 3.79 V' },
    { label: 'Key on, engine off', value: 'Must equal atmospheric pressure' },
    { label: 'Sensor current', value: 'About 8 mA', verify: 'Example value used to calculate the ground voltage drop.' },
    { label: 'Limits for a code', value: 'Below 0.25 V and above 4.75 V', verify: 'Example limits. Every ECU has its own.' },
  ],
  codes: [
    { code: 'P0237', title: 'Turbocharger boost sensor A: circuit low' },
    { code: 'P0238', title: 'Turbocharger boost sensor A: circuit high' },
  ],
  misdiagnoses: [
    'Replacing the turbo for low power when the sensor’s port is blocked. Compare the sensor with a separate gauge first.',
    'Reading gauge pressure as absolute. 150 kPa absolute is only about 50 kPa of boost.',
    'Skipping the key-on check. With the engine off, the reading must match the weather, about 100 kPa at sea level and less in the hills.',
  ],
  safety: 'Hot engine parts and the turbo can burn you. Let them cool before you work near the intake hoses.',
  steps: [
    { title: 'Read the scan data', how: 'Key on, engine off. Compare the reading with atmospheric pressure, then watch it rise under load.', expect: 'About 100 kPa at sea level with the engine off.', setup: null },
    { title: 'Check the supply', how: 'Key on, sensor plugged in. Probe + on pin 1, probe − on pin 2.', expect: 'Close to 5 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h1', black: 'h2' }, good: [4.8, 5.2] },
    { title: 'Check the ground under load', how: 'Key on, sensor plugged in. Probe + on pin 2, probe − on chassis ground.', expect: 'Less than 0.1 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h2', black: '0' }, good: [-0.1, 0.1] },
    { title: 'Measure the signal', how: 'Key on, engine off, sensor plugged in. Probe + on pin 3, probe − on pin 2.', expect: 'About 1.64 V at 100 kPa.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h3', black: 'h2' }, good: [1.55, 1.75] },
    { title: 'Test the sensor', how: 'Give it a known pressure and compare. Here the manifold is at 180 kPa. Resistance tells you nothing, because the pins lead to electronics.', expect: 'About 2.79 V.', setup: { key: 'running', connected: true, mode: 'dcv', red: 'h3', black: 'h2', x: { pressure: 180 } }, good: [2.65, 2.95] },
    { title: 'Check the signal wire', how: 'Key off, sensor unplugged. Measure from pin 3 on the harness side to chassis ground. You are looking along the wire into the ECU.', expect: 'About 47 kΩ in this example. OL means a broken wire, and close to 0 Ω means a short.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h3', black: '0' }, good: [40000, 55000] },
  ],
  challenge: {
    question: 'A corroded ground makes this sensor read too high, but no code appears. Which simple check, with the engine off, would expose it? Predict the reading, then try it.',
    steps: ['Add the corroded ground with the engine running', 'Open the Test tab and set the ignition to On, engine off', 'Remove the fault and compare the reading with the ignition still On'],
    answer: 'With the engine off the manifold holds plain outside air, so the reading must be about 100 kPa. The bad ground shows far more. A known pressure is the quickest test of any pressure sensor.',
  },
  lessonIds: ['turbocharging', 'ecu-architecture'],
  diagnostics: 'Set a boost sensor circuit fault and find P0237 or P0238 on a running engine.',
};
