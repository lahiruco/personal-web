import { NTC } from '@/torquelab/engine/sensors/formulas';
import { fmt } from '@/torquelab/lib/format';
import type { PartSpec } from '../partSpec';

export const ECT_SPEC: PartSpec = {
  id: 'ect',
  slug: 'coolant-temperature',
  name: 'Coolant temperature sensor',
  abbreviation: 'ECT',
  kind: 'sensor',
  system: 'combustion',
  principles: ['thermistor'],
  phase: 1,
  signalType: 'Analogue voltage',
  job: 'Tells the ECU how warm the engine is, so it can adjust fuel, idle speed and the cooling fan.',
  description:
    'See why an NTC coolant temperature sensor gives a high voltage when cold and a low voltage when hot. Change the temperature, measure the circuit and diagnose P0117 and P0118.',
  compare: {
    beginner: 'Think of a gate that opens wider as it gets warm. In the cold it is nearly shut and little current gets through. When hot it swings open and current passes easily.',
    advanced: 'An NTC thermistor forms the lower half of a voltage divider. The ECU supplies 5 V through a fixed pull-up resistor and reads the voltage between the two.',
  },
  pins: [
    { tag: 'Signal', about: '5 V through a resistor in the ECU. The thermistor pulls it down as the engine warms up.' },
    { tag: 'GND', about: 'Sensor ground, connected inside the ECU.' },
  ],
  labels: [
    { part: 'p1', s: 26, n: -60, text: 'Coolant', side: -1 },
    { part: 'p2', s: 92, n: 14, text: 'Thermistor', side: 1 },
    { part: 'p1', s: 128, n: -26, text: 'Brass tip', side: -1 },
    { part: 'p3', s: 220, n: -12, text: 'Lead wires', side: -1 },
  ],
  faultAt: [93, 0],
  why: [
    {
      part: 'p1',
      title: 'Coolant heats the tip',
      text: {
        beginner: 'Coolant flows round a brass tip. Brass passes heat quickly, so the small bead inside soon reaches the same temperature.',
        advanced: 'The brass housing conducts heat to the element. A tip sitting in an air pocket responds slowly and reads wrong, because air carries heat far less well than liquid.',
      },
    },
    {
      part: 'p2',
      title: 'Heat frees more charge carriers',
      text: {
        beginner: 'The bead is a special ceramic. When it warms up, more electrons come loose to carry current, so its resistance drops.',
        advanced: 'The element is a semiconductor. Heat lifts more carriers into conduction, so resistance falls almost exponentially: R = R25 · exp(B(1/T − 1/298.15)).',
      },
    },
    {
      part: 'p3',
      title: 'The ECU reads the shared voltage',
      text: {
        beginner: 'The ECU sends 5 V through its own resistor. The sensor and that resistor share the 5 V. A cold sensor keeps most of it, and a hot sensor keeps very little.',
        advanced: 'V = 5 · R / (R + 2200). The curve isn’t straight, so the ECU converts voltage to temperature with a stored table.',
      },
    },
  ],
  controls: { temp: { label: 'Coolant temperature', short: 'Coolant', unit: '°C' } },
  readouts: { signal: { label: 'Signal at the ECU', unit: 'V' }, ohm: { label: 'Sensor resistance', unit: 'Ω' }, true: { label: 'Real coolant temperature', unit: '°C' } },
  lanes: { signal: 'Signal at the ECU' },
  ecu: { label: 'ECU reads', unit: '°C', decimals: 0 },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the ECU isn’t reading the sensor.', driver: 'Nothing.', action: 'No action' },
    cold: { short: 'Cold engine', ecu: 'It believes the engine is cold.', driver: 'Slightly higher idle speed. Normal if the engine really is cold.', action: 'Extra warm-up fuel' },
    warm: { short: 'Normal', ecu: 'It believes the engine is at or near working temperature.', driver: 'The engine runs normally.', action: 'Normal fuel' },
    hot: { short: 'Too hot', ecu: 'It believes the engine is overheating.', driver: 'The fan runs at full speed. The temperature warning may appear.', action: 'Fan on, less power' },
    low: {
      short: 'Signal too low',
      ecu: '0 V would mean coolant far hotter than an engine can survive, so it rejects the signal and uses a substitute value.',
      driver: 'Engine light on. The fan often runs all the time as a precaution.',
      action: 'Fan on, default',
    },
    high: {
      short: 'Signal too high',
      ecu: '5 V would mean coolant colder than the Arctic, so it rejects the signal and uses a substitute value.',
      driver: 'Engine light on. Hard starting or rough running when warm, and the fan often runs all the time.',
      action: 'Fan on, default',
    },
  },
  faults: {
    open: { name: 'Broken signal wire', what: 'The signal wire is cut between the connector and the ECU.', reason: 'No current flows, so the ECU’s resistor drops no voltage. The ECU sees the full 5 V.' },
    'short-ground': { name: 'Signal shorted to ground', what: 'The signal wire’s insulation has worn through and it touches ground.', reason: 'Current goes straight to ground and skips the sensor, so the signal falls to 0 V.' },
    'short-supply': { name: 'Signal shorted to 5 V', what: 'The signal wire touches a 5 V supply wire.', reason: 'The wire is held at 5 V whatever the sensor does. To the ECU this looks the same as a broken wire.' },
    resistance: { name: 'Corroded ground, 150 Ω', what: 'Corrosion has added 150 Ω to the ground wire.', reason: 'The extra 150 Ω adds to the sensor’s own resistance, so the engine looks colder than it is. The value is believable, so no code is set.' },
    part: { name: 'Aged sensor', what: 'The sensor’s resistance has drifted 60% too high.', reason: 'Every reading is too cold. The voltage still looks normal, so the ECU has no reason to doubt it.' },
  },
  curve: { title: 'Temperature and voltage', x: 'Coolant temperature, °C', y: 'Signal, V' },
  formula: (c) => [
    'R = R25 · exp(B · (1/T − 1/298.15))',
    `R = ${NTC.r25} × exp(${NTC.b} × (1/${fmt(c.phys.temp + 273.15, 1)} − 1/298.15)) = ${fmt(NTC.r25 * Math.exp(NTC.b * (1 / (c.phys.temp + 273.15) - 1 / 298.15)))} Ω`,
    `V = 5 × ${fmt(c.phys.ohm)} / (${fmt(c.phys.ohm)} + ${NTC.pullUp}) = ${fmt((5 * c.phys.ohm) / (c.phys.ohm + NTC.pullUp), 2)} V`,
  ],
  values: [
    { label: 'At 20 °C', value: 'About 2.5 kΩ and 2.7 V' },
    { label: 'At 80 °C', value: 'About 330 Ω and 0.65 V' },
    { label: 'Open circuit', value: 'About 5 V, read as extremely cold' },
    { label: 'Short to ground', value: '0 V, read as extremely hot' },
    { label: 'Limits for a code', value: 'Below 0.10 V and above 4.85 V', verify: 'Example limits. Every ECU has its own.' },
    { label: 'Aged sensor', value: 'Resistance 60% too high', verify: 'Example drift chosen for teaching.' },
  ],
  codes: [
    { code: 'P0117', title: 'Engine coolant temperature sensor 1: circuit low' },
    { code: 'P0118', title: 'Engine coolant temperature sensor 1: circuit high' },
  ],
  misdiagnoses: [
    'Replacing the sensor for P0118 without checking the plug. An unplugged connector gives the same code.',
    'Trusting a reading because there is no code. A corroded ground or an aged sensor gives a wrong but believable temperature.',
    'Blaming the sensor when the coolant is low. A tip in an air pocket can’t read the coolant.',
  ],
  safety: 'Never open the cooling system or remove this sensor while the engine is hot. Coolant is under pressure and can cause severe burns.',
  steps: [
    { title: 'Read the scan data', how: 'After a night’s rest, coolant and intake air should show nearly the same temperature. A big difference points to this circuit.', expect: 'A believable temperature that rises smoothly as the engine warms.', setup: null },
    { title: 'Check the supply', how: 'Key on, sensor unplugged. Measure across both pins on the harness side.', expect: 'Close to 5 V.', setup: { key: 'on', connected: false, mode: 'dcv', red: 'h1', black: 'h2' }, good: [4.8, 5.2] },
    { title: 'Check the ground under load', how: 'Key on, sensor plugged in. Probe + on pin 2, probe − on chassis ground.', expect: 'Less than 0.05 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h2', black: '0', x: { temp: 80 } }, good: [-0.05, 0.05] },
    { title: 'Measure the signal', how: 'Key on, sensor plugged in, coolant at 80 °C. Probe + on pin 1, probe − on pin 2.', expect: 'About 0.65 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h1', black: 'h2', x: { temp: 80 } }, good: [0.55, 0.75] },
    { title: 'Test the sensor', how: 'Key off, sensor unplugged, at 20 °C. Measure resistance across the two sensor pins.', expect: 'About 2.5 kΩ.', setup: { key: 'off', connected: false, mode: 'ohm', red: 's1', black: 's2', x: { temp: 20 } }, good: [2300, 2750] },
    { title: 'Check the ground wire', how: 'Key off, sensor unplugged. Measure from pin 2 on the harness side to chassis ground.', expect: 'Less than 1 Ω.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h2', black: '0' }, good: [0, 1] },
  ],
  challenge: {
    question: 'The engine is warm at 80 °C. If the signal wire breaks, will the ECU think the coolant is very hot or very cold? And if the wire touches ground? Decide first, then try both.',
    steps: ['Set the coolant to 80 °C with no fault', 'Break the signal wire and read the ECU', 'Short the signal to ground and read the ECU'],
    answer: 'A break gives 5 V, which means extremely cold. A short to ground gives 0 V, which means extremely hot. High resistance means cold for this sensor, and a broken wire is the highest resistance there is.',
  },
  lessonIds: ['ecu-architecture'],
  diagnostics: 'Set a coolant sensor circuit fault and find P0117 or P0118 on a running engine.',
};
