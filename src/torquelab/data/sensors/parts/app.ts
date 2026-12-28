import { fmt } from '@/torquelab/lib/format';
import type { PartSpec } from '../partSpec';

export const APP_SPEC: PartSpec = {
  id: 'app',
  slug: 'accelerator-pedal',
  name: 'Accelerator pedal sensor',
  abbreviation: 'APP',
  kind: 'sensor',
  system: 'combustion',
  principles: ['potentiometer'],
  phase: 1,
  signalType: 'Two analogue voltages',
  job: 'Tells the ECU how much power you want, twice, so a single fault can’t make the car speed up.',
  description:
    'See why an accelerator pedal sensor has two tracks and six wires, how the ECU compares them, and what a worn track does. Diagnose P2122, P2123 and P2138.',
  compare: {
    beginner: 'Two people measure the same distance, one in metres and one in half-metres. If their answers don’t agree, you know one of them is wrong. The pedal sensor works like that.',
    advanced: 'Two electrically separate tracks each have their own supply, ground and signal. Track 2 gives half the voltage of track 1, so a short between the signals can’t look plausible.',
  },
  pins: [
    { tag: 'VCC', note: '5 V', about: 'Supply for track 1.' },
    { tag: 'GND', about: 'Ground for track 1.' },
    { tag: 'Signal', note: '1', about: 'Wiper voltage from track 1.' },
    { tag: 'VCC', note: '5 V', about: 'Supply for track 2.' },
    { tag: 'GND', about: 'Ground for track 2.' },
    { tag: 'Signal', note: '2', about: 'Wiper voltage from track 2, half of signal 1.' },
  ],
  labels: [
    { part: 'p1', s: 40, n: 22, text: 'Pedal', side: 1 },
    { part: 'p2', s: 197, n: -34, text: 'Track 1', side: -1 },
    { part: 'p3', s: 181, n: 26, text: 'Track 2', side: 1 },
    { part: 'p2', s: 128, n: 0, text: 'Pivot', side: -1 },
  ],
  faultAt: [204, 8],
  why: [
    {
      part: 'p1',
      title: 'The pedal only turns a shaft',
      text: {
        beginner: 'No cable runs to the engine. Your foot turns a small shaft, and the ECU decides what to do with the information.',
        advanced: 'This is drive by wire. The ECU treats the pedal as a torque request and can reduce it for traction control, gear changes or faults.',
      },
    },
    {
      part: 'p2',
      title: 'A wiper slides along a track',
      text: {
        beginner: 'The shaft moves a contact along a strip of carbon. One end of the strip is at 5 V and the other at 0 V. The contact picks up the voltage where it stands.',
        advanced: 'Each track is a potentiometer. Many newer pedals use contactless Hall or inductive sensors instead, with the same two-signal idea.',
      },
    },
    {
      part: 'p3',
      title: 'The second track checks the first',
      text: {
        beginner: 'Track 2 always gives half the voltage of track 1. The ECU doubles it and compares. If they disagree, it no longer trusts the pedal.',
        advanced: 'The ECU checks |V1 − 2·V2| all the time. Beyond a small tolerance it limits torque and stores a fault code.',
      },
    },
  ],
  controls: { pedal: { label: 'Pedal position', short: 'Pedal', unit: '%' } },
  readouts: { track1: { label: 'Track 1', unit: 'V' }, track2: { label: 'Track 2', unit: 'V' }, difference: { label: 'V1 − 2 × V2', unit: 'V' } },
  lanes: { track1: 'Track 1', track2: 'Track 2' },
  ecu: { label: 'ECU reads', unit: '%', decimals: 0 },
  status: {
    off: { short: 'Asleep', ecu: 'The ignition is off, so the ECU isn’t reading the pedal.', driver: 'Nothing.', action: 'No action' },
    released: { short: 'Released', ecu: 'Both tracks agree that your foot is off the pedal.', driver: 'The engine idles.', action: 'Holds idle' },
    drive: { short: 'Tracks agree', ecu: 'Track 1 equals twice track 2, so it trusts the pedal position.', driver: 'The engine follows your foot.', action: 'Gives torque' },
    mismatch: { short: 'Tracks disagree', ecu: 'Track 1 isn’t twice track 2. It can’t tell which one is right, so it trusts neither.', driver: 'Engine light on. The engine feels very weak or stays near idle.', action: 'Reduced power' },
    low: { short: 'Track 1 too low', ecu: 'Track 1 is below the voltage it gives with the pedal released, so its circuit must be faulty.', driver: 'Engine light on. The engine feels very weak or stays near idle.', action: 'Reduced power' },
    high: { short: 'Track 1 too high', ecu: 'Track 1 is above the voltage it gives at full pedal, so its circuit must be faulty.', driver: 'Engine light on. The engine feels very weak or stays near idle.', action: 'Reduced power' },
  },
  faults: {
    open: { name: 'Broken signal 1 wire', what: 'The wire from track 1 is cut between the connector and the ECU.', reason: 'The ECU’s input falls to 0 V. Track 2 still works, but one good track isn’t enough to trust.' },
    'short-ground': { name: 'Signal 1 shorted to ground', what: 'The wire from track 1 touches ground.', reason: 'Track 1 reads 0 V. A released pedal would still give 0.75 V.' },
    'short-supply': { name: 'Signal 1 shorted to 5 V', what: 'The wire from track 1 touches a 5 V supply wire.', reason: 'Track 1 reads 5 V, as if the pedal were pressed past the floor. Track 2 proves that it isn’t.' },
    resistance: { name: 'Corroded ground 1, 300 Ω', what: 'Corrosion has added 300 Ω to the ground of track 1.', reason: 'The low end of track 1 no longer sits at 0 V, so its voltage is too high. The error is largest with the pedal released and shrinks as you press.' },
    part: { name: 'Worn spot at 35–45%', what: 'The carbon of track 1 is worn through where the pedal is used most.', reason: 'Between 35 and 45% the wiper loses contact and track 1 drops out. Everywhere else it works, so the fault comes and goes.' },
  },
  curve: { title: 'Pedal and track 1 voltage', x: 'Pedal position, %', y: 'Track 1, V' },
  formula: (c) => [
    'V1 = 5 · (0.15 + 0.64 · pedal),  V2 = V1 / 2',
    `V1 = 5 × (0.15 + 0.64 × ${fmt(c.phys.pedal / 100, 2)}) = ${fmt(5 * (0.15 + (0.64 * c.phys.pedal) / 100), 2)} V for a healthy track`,
    `|V1 − 2 · V2| = ${fmt(Math.abs(c.volts.e3[0] - 2 * c.volts.e6[0]), 2)} V now, limit 0.25 V`,
  ],
  values: [
    { label: 'Track 1', value: '0.75 V released, 3.95 V at full pedal', verify: 'Example voltages. They differ between cars.' },
    { label: 'Track 2', value: 'Half of track 1' },
    { label: 'Track resistance', value: '2 kΩ from supply to ground', verify: 'Example value. Contactless sensors can’t be measured this way.' },
    { label: 'Allowed difference', value: '0.25 V', verify: 'Example limit. Every ECU has its own.' },
  ],
  codes: [
    { code: 'P2122', title: 'Pedal position sensor D: circuit low' },
    { code: 'P2123', title: 'Pedal position sensor D: circuit high' },
    { code: 'P2138', title: 'Pedal position sensors D and E: voltages don’t match' },
  ],
  misdiagnoses: [
    'Testing only at rest and full pedal. A worn spot in the middle passes both. Move the pedal slowly and watch the scope.',
    'Replacing the throttle body for reduced power. The codes above belong to the pedal, not the throttle.',
    'Checking one ground only. Each track has its own ground wire.',
  ],
  safety: 'Test with the engine off, key on. A pedal fault with the engine running and a gear engaged could make the car move.',
  steps: [
    { title: 'Read the scan data', how: 'Key on, engine off. Press the pedal slowly and watch both tracks.', expect: 'Both rise smoothly, and track 1 is always twice track 2.', setup: null },
    { title: 'Check the supply', how: 'Key on, plugged in. Probe + on pin 1, probe − on pin 2. Repeat for pins 4 and 5.', expect: 'Close to 5 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h1', black: 'h2' }, good: [4.9, 5.1] },
    { title: 'Check the ground under load', how: 'Key on, plugged in. Probe + on pin 2, probe − on chassis ground.', expect: 'Less than 0.05 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h2', black: '0' }, good: [-0.05, 0.05] },
    { title: 'Measure signal 1', how: 'Key on, plugged in, pedal at 50%. Probe + on pin 3, probe − on pin 2.', expect: 'About 2.35 V.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h3', black: 'h2', x: { pedal: 50 } }, good: [2.25, 2.45] },
    { title: 'Measure signal 2', how: 'Same pedal position. Probe + on pin 6, probe − on pin 5.', expect: 'About 1.18 V, half of signal 1.', setup: { key: 'on', connected: true, mode: 'dcv', red: 'h6', black: 'h5', x: { pedal: 50 } }, good: [1.1, 1.25] },
    { title: 'Test the track', how: 'Key off, unplugged, pedal at 40%. Measure from sensor pin 3 to pin 2, then sweep the pedal.', expect: 'About 820 Ω at 40%, with no jumps.', setup: { key: 'off', connected: false, mode: 'ohm', red: 's3', black: 's2', x: { pedal: 40 } }, good: [750, 900] },
    { title: 'Check the signal wire', how: 'Key off, unplugged. Measure from pin 3 on the harness side to chassis ground.', expect: 'About 100 kΩ in this example. OL means a broken wire, and close to 0 Ω means a short.', setup: { key: 'off', connected: false, mode: 'ohm', red: 'h3', black: '0' }, good: [90000, 110000] },
  ],
  challenge: {
    question: 'A driver says the car loses power only on a gentle cruise, never at full throttle. Which pedal positions would you test? Predict, then find the fault.',
    steps: ['Choose the worn spot and rest the pedal below 35%', 'Press slowly until the ECU stops trusting the pedal', 'Keep pressing until the ECU trusts it again'],
    answer: 'The track is worn only where the driver holds the pedal every day. At rest and at full throttle everything measures well. Only a slow sweep through the whole range finds it.',
  },
  lessonIds: ['ecu-architecture', 'efi-fundamentals'],
};
