import { fmt } from '@/torquelab/lib/format';
import { WHEEL_SPEED } from '@/torquelab/engine/sensors/parts/sensors';
import type { PartSpec } from '../partSpec';

export const WHEEL_SPEC: PartSpec = {
  id: 'wheel',
  slug: 'wheel-speed',
  name: 'Wheel speed sensor',
  abbreviation: 'WSS',
  kind: 'sensor',
  system: 'chassis',
  principles: ['hall'],
  phase: 1,
  signalType: 'Current, 7 or 14 mA',
  job: 'Reports how fast one wheel turns, so the brakes and stability control can stop it from locking or spinning.',
  description:
    'See how an active two-wire wheel speed sensor sends its signal as current, 7 or 14 mA. Lock a wheel, watch ABS react, test the circuit and diagnose C0035.',
  compare: {
    beginner: 'Imagine a lamp on a long cable that switches between dim and bright. You can count the flashes at the far end by the current it uses, with no extra signal wire.',
    advanced: 'The sensor modulates its own supply current. The ECU turns that current into voltage across a resistor, so two wires carry both power and signal.',
  },
  pins: [
    { tag: 'VCC', note: '12 V', about: 'Supply from the control unit.' },
    { tag: 'Signal', about: 'Also the way back for the current. This sensor has no separate GND pin.' },
  ],
  labels: [
    { part: 'p1', s: 108, n: -52, text: 'Pole ring', side: -1 },
    { part: 'p2', s: 146, n: 12, text: 'Sensor chip', side: 1 },
    { part: 'p3', s: 212, n: -24, text: 'Switch', side: -1 },
  ],
  faultAt: [108, 40],
  why: [
    {
      part: 'p1',
      title: 'Magnetic poles pass the tip',
      text: {
        beginner: 'A ring with 48 pairs of tiny magnets turns with the wheel. North and south poles pass the sensor one after the other.',
        advanced: 'A multipole encoder is often built into the wheel bearing seal. One pole pair gives one pulse, so frequency is proportional to wheel speed.',
      },
    },
    {
      part: 'p2',
      title: 'A chip feels the poles',
      text: {
        beginner: 'The chip has power all the time and senses the magnet itself, not its movement. So it still works at walking pace.',
        advanced: 'A Hall or magnetoresistive element reads field direction. Amplitude doesn’t depend on speed, unlike a passive inductive sensor.',
      },
    },
    {
      part: 'p3',
      title: 'It answers with current',
      text: {
        beginner: 'On one pole it draws 7 mA, on the other 14 mA. The ECU counts the changes. If the wheel stops, the current stays at one level, so the ECU knows the sensor is still alive.',
        advanced: 'Across a 115 Ω resistor in the ECU, 7 and 14 mA give about 0.8 and 1.6 V. A current signal is hard to disturb with electrical noise.',
      },
    },
  ],
  controls: { speed: { label: 'Vehicle speed', short: 'Car', unit: 'km/h' }, slip: { label: 'Wheel slip while braking', short: 'Wheel slip', unit: '%' } },
  readouts: {
    current: { label: 'Highest current', unit: 'mA' },
    vehicle: { label: 'Vehicle speed', unit: 'km/h' },
    frequency: { label: 'Pulse frequency', unit: 'Hz' },
    signal: { label: 'Highest voltage at the ECU', unit: 'V' },
  },
  lanes: { signal: 'Voltage in the ECU' },
  ecu: { label: 'ECU reads', unit: 'km/h', decimals: 0 },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the sensor has no power.', driver: 'Nothing.', action: 'No action' },
    rolling: { short: 'Wheel rolling', ecu: 'This wheel turns at the same speed as the car.', driver: 'Normal driving.', action: 'No ABS needed' },
    slipping: { short: 'Wheel slipping', ecu: 'This wheel turns slower than the car, so the tyre is starting to slide.', driver: 'The brake pedal pulses and you may hear the ABS pump.', action: 'Eases the brake' },
    locked: { short: 'Wheel locked', ecu: 'The current is normal but never changes, so the sensor works and the wheel has stopped while the car moves.', driver: 'The tyre slides and steering is lost until ABS releases the brake.', action: 'Releases brake' },
    pattern: { short: 'Pulses missing', ecu: 'Some pulses are missing in every turn. The speed drops and jumps back in a regular pattern.', driver: 'ABS light on. ABS may act for no reason at low speed.', action: 'ABS switched off' },
    low: { short: 'No current', ecu: 'A working sensor always draws at least 7 mA. Less than that means the circuit is faulty.', driver: 'ABS and stability control lights on. Normal brakes still work.', action: 'ABS switched off' },
    high: { short: 'Too much current', ecu: 'Far more current arrives than any sensor draws, so the circuit is faulty.', driver: 'ABS and stability control lights on. Normal brakes still work.', action: 'ABS switched off' },
  },
  faults: {
    open: { name: 'Broken signal wire', what: 'The return wire is cut between the connector and the ECU.', reason: 'Current needs a complete loop. With the wire cut, no current reaches the ECU at all.' },
    'short-ground': { name: 'Signal shorted to ground', what: 'The return wire touches ground.', reason: 'The sensor still draws current, but it goes to ground before it reaches the ECU’s resistor. The ECU sees almost nothing.' },
    'short-supply': { name: 'Signal shorted to 12 V', what: 'The return wire touches a 12 V wire.', reason: 'Full battery voltage reaches the ECU’s resistor and pushes about 100 mA through it.' },
    resistance: { name: 'Corroded wire, 150 Ω', what: 'Corrosion has added 150 Ω to the return wire.', reason: 'Both levels drop a little, but they stay far enough apart to count. Current signals forgive a poor wire better than voltage signals do.' },
    part: { name: 'Damaged pole ring', what: 'Five pole pairs are damaged or covered in metal dust.', reason: 'The chip feels no change over the damaged part, so 5 of 48 pulses are missing every turn. A meter still looks almost normal.' },
  },
  curve: { title: 'Speed and frequency', x: 'Vehicle speed, km/h', y: 'Pulse frequency, Hz' },
  formula: (c) => [
    'f = N · v / C',
    `f = ${WHEEL_SPEED.poles} × ${fmt(c.phys.wheelKmh / 3.6, 2)} m/s / ${WHEEL_SPEED.circumferenceM} m = ${fmt((WHEEL_SPEED.poles * c.phys.wheelKmh) / 3.6 / WHEEL_SPEED.circumferenceM)} Hz`,
    `slip = 1 − ${fmt(c.phys.wheelKmh)} / ${fmt(c.phys.speed)} = ${fmt((1 - c.phys.wheelKmh / c.phys.speed) * 100)}%`,
  ],
  values: [
    { label: 'Current', value: '7 mA and 14 mA' },
    { label: 'At 50 km/h', value: 'About 342 Hz with 48 pole pairs and a 1.95 m tyre' },
    { label: 'Supply', value: '12 V from the ABS control unit' },
    { label: 'Resistor in the ECU', value: '115 Ω', verify: 'Example value. It differs between control units.' },
    { label: 'Resistance', value: 'Not a valid test. The pins lead to electronics' },
  ],
  codes: [{ code: 'C0035', title: 'Left front wheel speed sensor circuit' }],
  misdiagnoses: [
    'Testing an active sensor with an ohmmeter as if it had a coil. The number means nothing.',
    'Fitting a wheel bearing back to front. The magnetic ring then faces away and the sensor sees no poles.',
    'Trusting the average speed. A damaged ring still gives a nearly normal reading. Look for gaps on the scope.',
  ],
  safety: 'Support the car on stands before you spin a wheel by hand, and never work under a car held only by a jack.',
  clamp: 'mA',
  steps: [
    { title: 'Read the scan data', how: 'Drive slowly in a straight line and compare all four wheel speeds.', expect: 'All four agree, with no sudden drops.', setup: null },
    { title: 'Check the supply', how: 'Key on, plugged in. Probe + on pin 1, probe − on chassis ground.', expect: 'Close to 12 V in this example.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h1', black: '0' }, good: [11.7, 12.3] },
    { title: 'Check the current', how: 'Wheel turning, plugged in. Put the current clamp round wire 1.', expect: 'About 10.5 mA, the average of 7 and 14.', setup: { key: 'running', connected: true, mode: 'amp', red: 'h1', black: '0', x: { speed: 50, slip: 0 } }, good: [0.0098, 0.0112] },
    { title: 'Measure the signal', how: 'Wheel turning at 50 km/h, plugged in, meter on frequency. Probe + on pin 2, probe − on chassis ground.', expect: 'About 342 Hz.', setup: { key: 'running', connected: true, mode: 'hz', red: 'h2', black: '0', x: { speed: 50, slip: 0 } }, good: [330, 352] },
    { title: 'Test the sensor', how: 'Don’t use the ohmmeter. If supply and wiring are good but the current never changes, check the gap and the ring before you replace the sensor.', expect: 'The current switches cleanly between two levels.', setup: null },
    { title: 'Check the return wire', how: 'Key off, unplugged. Measure from pin 2 on the harness side to chassis ground. You see the resistor inside the ECU.', expect: 'About 115 Ω in this example.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h2', black: '0' }, good: [108, 122] },
  ],
  challenge: {
    question: 'How can the ECU tell a locked wheel from a broken wire? In both cases the pulses stop. Predict the difference, then lock the wheel.',
    steps: ['Drive at 80 km/h or more with no slip', 'Brake until the wheel starts to slip', 'Lock the wheel completely and look at the current'],
    answer: 'A locked wheel still draws 7 or 14 mA, because the sensor is alive. A broken wire gives 0 mA. A passive coil sensor gives 0 V in both cases, so it can’t show the difference.',
  },
  lessonIds: ['ecu-architecture'],
};
