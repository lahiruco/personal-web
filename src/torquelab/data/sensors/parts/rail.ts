import { fmt } from '@/torquelab/lib/format';
import type { PartSpec } from '../partSpec';

export const RAIL_SPEC: PartSpec = {
  id: 'rail',
  slug: 'rail-pressure',
  name: 'Rail pressure sensor',
  abbreviation: 'FRP',
  kind: 'sensor',
  system: 'fuel',
  principles: ['strain-gauge'],
  phase: 1,
  signalType: 'Analogue voltage',
  job: 'Measures fuel pressure in the common rail, so the ECU can control it and calculate every injection.',
  description:
    'See how a strain gauge on a steel diaphragm measures up to 1,800 bar of diesel pressure. Test the three-wire circuit and diagnose P0192 and P0193.',
  compare: {
    beginner: 'Fill a bicycle tyre and its rubber skin stretches. The sensor has a steel skin that stretches a tiny amount under fuel pressure, and it measures that stretch.',
    advanced: 'A metal strain gauge bridge is bonded to a steel diaphragm. Deflection is only a fraction of a millimetre, but the resistance change is proportional to pressure.',
  },
  pins: [
    { tag: 'VCC', note: '5 V', about: 'Supply from the ECU.' },
    { tag: 'GND', about: 'Sensor ground, connected inside the ECU.' },
    { tag: 'Signal', about: 'Rises with fuel pressure.' },
  ],
  labels: [
    { part: 'p1', s: 40, n: -70, text: 'Fuel rail', side: -1 },
    { part: 'p1', s: 142, n: 22, text: 'Steel skin', side: 1 },
    { part: 'p2', s: 156, n: -12, text: 'Strain gauge', side: -1 },
    { part: 'p3', s: 226, n: 22, text: 'Amplifier', side: 1 },
  ],
  faultAt: [141, 0],
  why: [
    {
      part: 'p1',
      title: 'Fuel pushes on a steel skin',
      text: {
        beginner: 'Fuel from the rail presses against a small steel skin. The pressure is hundreds of times higher than in a tyre, so silicon alone would break.',
        advanced: 'A steel diaphragm carries the load. Its stiffness sets the measuring range, here 0–2000 bar.',
      },
    },
    {
      part: 'p2',
      title: 'The gauge stretches with it',
      text: {
        beginner: 'A thin zigzag of metal is fixed to the skin. When it stretches, it gets longer and thinner, and its resistance goes up.',
        advanced: 'Strain changes the length and cross-section of the gauge. Four gauges in a bridge cancel out the effect of temperature.',
      },
    },
    {
      part: 'p3',
      title: 'A chip makes 0.5 to 4.5 V',
      text: {
        beginner: 'At zero pressure the sensor still sends 0.5 V. So 0 V can only mean a fault, never an empty rail.',
        advanced: 'The 0.5 V offset leaves room to detect wiring faults. Anything outside the normal range is rejected as an electrical fault.',
      },
    },
  ],
  controls: { pressure: { label: 'Rail pressure', unit: 'bar' } },
  readouts: { signal: { label: 'Signal at the ECU', unit: 'V' }, true: { label: 'Real pressure', unit: 'bar' }, supply: { label: 'Supply at the sensor', unit: 'V' } },
  lanes: { signal: 'Signal at the ECU' },
  ecu: { label: 'ECU reads', unit: 'bar', decimals: 0 },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the ECU isn’t reading the sensor.', driver: 'Nothing.', action: 'No action' },
    rest: { short: 'No pressure', ecu: 'The engine is off, so it expects a reading close to 0 bar.', driver: 'Nothing.', action: 'Waits for start' },
    offset: { short: 'Not at zero', ecu: 'The engine is off, yet the sensor reports pressure. This example ECU accepts it, but you shouldn’t.', driver: 'Nothing yet.', action: 'Accepts it' },
    building: { short: 'Too low to inject', ecu: 'It believes the rail has too little pressure to inject properly.', driver: 'If the reading is right, the engine cranks but won’t start.', action: 'Holds injection' },
    control: { short: 'In range', ecu: 'It accepts the pressure, compares it with the target and adjusts the metering valve.', driver: 'Normal if the reading is right.', action: 'Controls pressure' },
    low: { short: 'Signal too low', ecu: 'Even an empty rail gives 0.5 V. This is lower, so it knows the circuit is faulty.', driver: 'Engine light on and reduced power. The engine may stop or not start.', action: 'Reduced power' },
    high: { short: 'Signal too high', ecu: 'This is above the sensor’s top voltage, so it knows the circuit is faulty.', driver: 'Engine light on and reduced power. The engine may stop or not start.', action: 'Reduced power' },
  },
  faults: {
    open: { name: 'Broken signal wire', what: 'The signal wire is cut between the connector and the ECU.', reason: 'Nothing drives the ECU’s input, so a resistor inside the ECU pulls it to 0 V.' },
    'short-ground': { name: 'Signal shorted to ground', what: 'The signal wire touches ground.', reason: 'Ground wins over the sensor’s small output, so the signal stays at 0 V.' },
    'short-supply': { name: 'Signal shorted to 5 V', what: 'The signal wire touches the 5 V supply wire.', reason: 'The signal is held at 5 V, above the sensor’s normal top of 4.5 V.' },
    resistance: { name: 'Corroded ground, 150 Ω', what: 'Corrosion has added 150 Ω to the ground wire.', reason: 'The sensor’s current lifts its ground by almost 1 V, so the pressure reads too high. The ECU then lowers a pressure that was already correct.' },
    part: { name: 'Overstretched skin', what: 'Too much pressure has bent the steel skin for good.', reason: 'The skin no longer springs back to its start, so every reading is about 150 bar too high.' },
  },
  curve: { title: 'Pressure and voltage', x: 'Rail pressure, bar', y: 'Signal, V' },
  formula: (c) => ['V = 0.5 + 4 · p / 2000', `V = 0.5 + 4 × ${fmt(c.phys.pressure)} / 2000 = ${fmt(0.5 + (4 * c.phys.pressure) / 2000, 2)} V for a healthy sensor`],
  values: [
    { label: 'At 0 bar', value: 'About 0.5 V' },
    { label: 'At 300 bar', value: '1.10 V' },
    { label: 'At 1800 bar', value: '4.10 V' },
    { label: 'Overstretched skin', value: 'Adds about 150 bar', verify: 'Example amount chosen for teaching.' },
    { label: 'Sensor current', value: 'About 8 mA', verify: 'Example value used to calculate the ground voltage drop.' },
    { label: 'Pressure needed to inject', value: 'About 200 bar', verify: 'Example value. Check the workshop manual.' },
  ],
  codes: [
    { code: 'P0192', title: 'Fuel rail pressure sensor A: circuit low' },
    { code: 'P0193', title: 'Fuel rail pressure sensor A: circuit high' },
  ],
  misdiagnoses: [
    'Replacing the high-pressure pump because the reading is low. Check that 0 bar gives 0.5 V before you doubt the pump.',
    'Reading 0 V as an empty rail. An empty rail gives 0.5 V.',
    'Measuring the ground with the sensor unplugged. Without current even a bad ground reads 0 V.',
  ],
  safety: 'Rail pressure can inject fuel through your skin and cause a serious injury. Never loosen a high-pressure line with the engine running, and follow the manual’s waiting time after you switch off.',
  steps: [
    { title: 'Read the scan data', how: 'Key on, engine off after standing. The rail should be empty.', expect: 'Close to 0 bar.', setup: null },
    { title: 'Check the supply', how: 'Key on, sensor plugged in. Probe + on pin 1, probe − on pin 2.', expect: 'Close to 5 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h1', black: 'h2' }, good: [4.8, 5.2] },
    { title: 'Check the ground under load', how: 'Key on, sensor plugged in. Probe + on pin 2, probe − on chassis ground.', expect: 'Less than 0.1 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h2', black: '0' }, good: [-0.1, 0.1] },
    { title: 'Measure the signal', how: 'Key on, engine off, empty rail. Probe + on pin 3, probe − on pin 2.', expect: 'About 0.5 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h3', black: 'h2' }, good: [0.45, 0.58] },
    { title: 'Test the sensor', how: 'Don’t use the ohmmeter, because the pins lead to electronics. If supply and ground are good but 0 bar doesn’t give 0.5 V, the sensor is at fault.', expect: '0.5 V at 0 bar and a smooth rise with pressure.', setup: null },
    { title: 'Check the signal wire', how: 'Key off, sensor unplugged. Measure from pin 3 on the harness side to chassis ground.', expect: 'About 47 kΩ in this example. OL means a broken wire, and close to 0 Ω means a short.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h3', black: '0' }, good: [40000, 55000] },
  ],
  challenge: {
    question: 'Which pressure gives exactly half of the 5 V supply? Work it out from the curve first, then set it. After that, find where an overstretched sensor gives itself away.',
    steps: ['With no fault, find the pressure that gives 2.5 V', 'Choose the overstretched skin, then set the ignition to On in the Test tab'],
    answer: '1000 bar gives 2.5 V, the middle of the range. An overstretched sensor looks normal while driving. With the engine off, an empty rail should give 0.5 V, and it gives about 0.8 V.',
  },
  lessonIds: ['common-rail', 'ecu-architecture'],
  diagnostics: 'Set a rail pressure sensor fault and find P0192 or P0193 on a running engine.',
};
