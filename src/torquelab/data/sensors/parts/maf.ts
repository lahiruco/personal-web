import { fmt } from '@/torquelab/lib/format';
import type { PartSpec } from '../partSpec';

export const MAF_SPEC: PartSpec = {
  id: 'maf',
  slug: 'mass-air-flow',
  name: 'Mass air flow sensor',
  abbreviation: 'MAF',
  kind: 'sensor',
  system: 'air',
  principles: ['hot-film'],
  phase: 1,
  signalType: 'Analogue voltage',
  job: 'Weighs the air going into the engine, so the ECU can match the fuel and control exhaust gas recirculation.',
  description:
    'See how a hot-film mass air flow sensor measures air with heat, why it can detect reverse flow, and why dirt makes it read low. Diagnose P0101, P0102 and P0103.',
  compare: {
    beginner: 'Blow across a hot drink. The side you blow from cools down, and the warm air drifts to the far side. The sensor feels which side is warmer, and by how much.',
    advanced: 'A heated film sits between two temperature sensors. Flow cools the upstream one and carries heat to the downstream one. The difference gives both mass flow and direction.',
  },
  pins: [
    { tag: 'VCC', note: '12 V', about: 'Supply for the heated film and the electronics.' },
    { tag: 'GND', about: 'Sensor ground.' },
    { tag: 'Signal', about: 'Rises with air flow.' },
  ],
  labels: [
    { part: 'p1', s: 24, n: -70, text: 'Intake air', side: -1 },
    { part: 'p2', s: 84, n: 0, text: 'Heated film', side: 1 },
    { part: 'p3', s: 108, n: -26, text: 'Sensors', side: -1 },
    { part: 'p3', s: 220, n: 24, text: 'Electronics', side: 1 },
  ],
  faultAt: [100, 0],
  why: [
    {
      part: 'p1',
      title: 'All the air passes the film',
      text: {
        beginner: 'Air on its way to the engine flows over a thin film in the pipe. More speed or denser air means more air to weigh.',
        advanced: 'Heat transfer depends on mass flow, not volume. The reading already includes the effect of pressure and temperature.',
      },
    },
    {
      part: 'p2',
      title: 'The film is kept hot',
      text: {
        beginner: 'The electronics keep the film much hotter than the air. With no flow, the heat spreads evenly to both sides.',
        advanced: 'A control circuit holds the film at a fixed temperature above the intake air. Dirt insulates it, so less heat moves and the sensor under-reads.',
      },
    },
    {
      part: 'p3',
      title: 'Two sensors feel the difference',
      text: {
        beginner: 'Flow cools the first side and warms the second. When air briefly flows backwards, the sides swap over, and the sensor knows to subtract it.',
        advanced: 'The sign of the temperature difference gives direction. At low speed, intake pulses can reverse the flow, and a sensor that ignored direction would over-read.',
      },
    },
  ],
  controls: { rpm: { label: 'Engine speed', short: 'Speed', unit: 'rpm' }, pulse: { label: 'Intake pulse size', short: 'Pulses', unit: '%' } },
  readouts: { signal: { label: 'Average signal', unit: 'V' }, calculated: { label: 'Calculated air', unit: 'g/s' }, density: { label: 'Air density', unit: 'kg/m³' } },
  lanes: { signal: 'Signal at the ECU' },
  ecu: { label: 'ECU reads', unit: 'g/s', decimals: 1 },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the ECU isn’t reading the sensor.', driver: 'Nothing.', action: 'No action' },
    still: { short: 'No flow', ecu: 'The engine is off, so it expects no air flow.', driver: 'Nothing.', action: 'Waits for start' },
    match: { short: 'Believable', ecu: 'The measured air matches the amount it calculates from engine speed, pressure and temperature.', driver: 'The engine runs normally.', action: 'Matches the fuel' },
    under: { short: 'Reads too low', ecu: 'It measures much less air than it calculates. One of the two must be wrong.', driver: 'Less power, because the ECU limits fuel to the air it can see. The engine light may come on.', action: 'Limits fuel' },
    over: { short: 'Reads too high', ecu: 'It measures much more air than it calculates. One of the two must be wrong.', driver: 'Black smoke or rough running is possible. The engine light may come on.', action: 'Uses a default' },
    low: { short: 'Signal too low', ecu: 'The voltage is below anything the sensor can make, so it rejects the signal.', driver: 'Engine light on, less power and sometimes smoke.', action: 'Uses a default' },
    high: { short: 'Signal too high', ecu: 'The voltage is above anything the sensor can make, so it rejects the signal.', driver: 'Engine light on, less power and sometimes smoke.', action: 'Uses a default' },
  },
  faults: {
    open: { name: 'Broken signal wire', what: 'The signal wire is cut between the connector and the ECU.', reason: 'Nothing drives the ECU’s input, so it falls to 0 V. Even still air should give 1 V.' },
    'short-ground': { name: 'Signal shorted to ground', what: 'The signal wire touches ground.', reason: 'Ground holds the signal at 0 V whatever the air does.' },
    'short-supply': { name: 'Signal shorted to 5 V', what: 'The signal wire touches a 5 V supply wire.', reason: 'The signal is held at 5 V, more than this sensor ever gives.' },
    resistance: { name: 'Corroded ground, 10 Ω', what: 'Corrosion has added 10 Ω to the ground wire.', reason: 'The hot film needs a lot of current. Across 10 Ω it lifts the sensor’s ground by about 0.6 V, and the signal rises by the same amount. A small voltage error is a large air error.' },
    part: { name: 'Dirty film', what: 'Dust and oil cover the heated film.', reason: 'Dirt works like a blanket. The air carries away less heat, so the sensor reports less air than really flows.' },
  },
  curve: { title: 'Air flow and voltage', x: 'Engine speed, rpm', y: 'Average signal, V' },
  formula: (c) => [
    'ṁ = VE · Vd · (rpm / 120) · ρ',
    `ṁ = 0.85 × 1.984 L × (${fmt(c.phys.flow > 0 ? c.state.x.rpm : 0)} / 120) × ${fmt(1.1888, 2)} kg/m³ = ${fmt(c.phys.flow, 1)} g/s`,
    `V = 1 + 0.3 · √ṁ = ${fmt(1 + 0.3 * Math.sqrt(c.phys.flow), 2)} V for steady flow`,
  ],
  values: [
    { label: 'Calculated air at 800 rpm', value: 'About 13.4 g/s at 100 kPa and 20 °C, with no EGR' },
    { label: 'Output', value: '1 V with no flow, rising with air flow. Some sensors send a frequency instead', verify: 'Example curve chosen for teaching. Compare with a measured trace.' },
    { label: 'Dirty film', value: 'Reads about 30% low', verify: 'Example amount chosen for teaching.' },
    { label: 'Sensor current', value: 'About 60 mA', verify: 'Example value used to calculate the ground voltage drop.' },
    { label: 'Believable range', value: 'Within 20–25% of the calculated air', verify: 'Example limits. Every ECU has its own.' },
    { label: 'Engine', value: '1.984 L, no boost in this example' },
  ],
  codes: [
    { code: 'P0101', title: 'Mass air flow sensor A: range or performance' },
    { code: 'P0102', title: 'Mass air flow sensor A: circuit low' },
    { code: 'P0103', title: 'Mass air flow sensor A: circuit high' },
  ],
  misdiagnoses: [
    'Replacing the sensor for P0101 before checking for air leaks. Air that enters after the sensor is never measured.',
    'Forgetting the EGR valve. If it sticks open, less fresh air flows and a perfect sensor reads low.',
    'Cleaning the film with a brush or brake cleaner. That can destroy it.',
  ],
  safety: 'Switch the ignition off before you unplug the sensor. Never touch the film or run the engine with the air filter removed.',
  steps: [
    { title: 'Read the scan data', how: 'Compare the measured air with the calculated air at a steady speed.', expect: 'Within about 20% of each other.', setup: null },
    { title: 'Check the supply', how: 'Key on, sensor plugged in. Probe + on pin 1, probe − on pin 2.', expect: 'Close to battery voltage, 12 V here.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h1', black: 'h2' }, good: [11.7, 12.3] },
    { title: 'Check the ground under load', how: 'Key on, sensor plugged in. Probe + on pin 2, probe − on chassis ground.', expect: 'Less than 0.1 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h2', black: '0' }, good: [-0.1, 0.1] },
    { title: 'Measure the signal', how: 'Key on, engine off, no air moving. Probe + on pin 3, probe − on pin 2.', expect: 'About 1 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h3', black: 'h2' }, good: [0.95, 1.05] },
    { title: 'Test the sensor', how: 'Engine at 1,500 rpm with small pulses. Probe + on pin 3, probe − on pin 2. Resistance tells you nothing here.', expect: 'About 2.5 V.', setup: { key: 'running', connected: true, mode: 'dcv', red: 'h3', black: 'h2', x: { rpm: 1500, pulse: 30 } }, good: [2.4, 2.6] },
    { title: 'Check the signal wire', how: 'Key off, sensor unplugged. Measure from pin 3 on the harness side to chassis ground.', expect: 'About 100 kΩ in this example. OL means a broken wire, and close to 0 Ω means a short.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h3', black: '0' }, good: [90000, 110000] },
  ],
  challenge: {
    question: 'Strong intake pulses can push air backwards past the sensor. Will the ECU’s average reading rise, fall or stay the same? Predict, then make it happen.',
    steps: ['Raise the pulse size until the air briefly flows backwards', 'Cover the film with dirt and see which way the reading moves'],
    answer: 'The average barely moves, because the sensor feels the direction and subtracts the air that flows back. Dirt is different: it weakens the reading in both directions, so the sensor reports too little air.',
  },
  lessonIds: ['efi-fundamentals', 'ecu-architecture'],
  diagnostics: 'Set an air mass fault and find P0101, P0102 or P0103 on a running engine.',
};
