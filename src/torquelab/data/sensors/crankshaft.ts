import type { CrankFault, CrankStatus, CrankType, KeyState, MeterMode, NodeId, SensorSpec } from '@/torquelab/engine/sensors';

/** Crankshaft position sensor. All values are typical educational values. */
export const CRANKSHAFT: SensorSpec<CrankType, CrankFault> = {
  slug: 'crankshaft-position',
  name: 'Crankshaft position sensor',
  abbreviation: 'CKP',
  kind: 'sensor',
  system: 'combustion',
  systemLabel: 'Combustion',
  principles: ['inductive', 'hall'],
  phase: 1,
  job: 'Tells the ECU how fast the crankshaft turns and exactly where it is, so fuel arrives at the right moment.',
  description:
    'See how inductive and Hall crankshaft sensors work. Change engine speed and air gap, watch the live signal, take virtual measurements and diagnose P0335 and P0336.',
  compare: {
    beginner:
      'Run a stick along a fence. The rhythm tells you how fast you are walking. If two posts are missing, you know exactly where you are. The sensor reads the wheel in the same way.',
    advanced:
      'The 60-2 target wheel gives 6° per tooth position. The two missing teeth mark a fixed crank angle, so the ECU gets speed from tooth period and position by counting from the gap.',
  },
  variants: {
    inductive: {
      id: 'inductive',
      name: 'Inductive',
      signalType: 'AC voltage',
      pins: [
        { id: '1', number: 1, role: 'signal', tag: 'Signal', about: 'AC voltage made by the coil.' },
        { id: '2', number: 2, role: 'ground', tag: 'GND', about: 'The signal’s way back, grounded inside the ECU. There is no VCC pin, because the coil makes its own voltage.' },
      ],
      why: [
        {
          part: 'magnet',
          title: 'A magnet fills the core with field',
          text: {
            beginner: 'The magnet sends an invisible field through the iron core and out towards the wheel. Iron carries this field far more easily than air does.',
            advanced: 'The permanent magnet drives flux Φ through the core and across the air gap. The gap dominates the reluctance of the magnetic circuit.',
          },
        },
        {
          part: 'tooth',
          title: 'Each tooth makes the field stronger, then weaker',
          text: {
            beginner: 'When a steel tooth comes close, it gives the field an easy path, so the field grows. When the tooth leaves, the field shrinks again.',
            advanced: 'A tooth under the tip lowers the reluctance and Φ rises. Between teeth Φ falls. Over the two missing teeth it stays low for longer.',
          },
        },
        {
          part: 'coil',
          title: 'A changing field makes voltage in the coil',
          text: {
            beginner: 'The coil only reacts to change. A faster wheel changes the field faster, so the voltage gets bigger. Stop the wheel and the voltage is zero.',
            advanced: 'V = −N · dΦ/dt. Voltage follows the rate of change, so amplitude and frequency both rise with speed. At the centre of a tooth Φ is at its peak, its slope is zero, and the voltage crosses zero.',
          },
        },
      ],
      values: [
        { label: 'Coil resistance', value: 'A few hundred Ω to about 2.5 kΩ, depending on the engine' },
        { label: 'Coil in this example', value: '900 Ω' },
        { label: 'Signal in this example', value: '5 V peak at 800 rpm with a 1.0 mm gap', verify: 'Example amplitude chosen for teaching. Compare with a measured trace.' },
        { label: 'Air gap', value: 'About 0.5 to 1.5 mm', verify: 'General range. Check against a trusted source.' },
        { label: 'ECU input in this example', value: '10 kΩ', verify: 'Example value. It differs between ECUs.' },
        { label: 'Supply', value: 'None. The sensor makes its own voltage' },
      ],
    },
    hall: {
      id: 'hall',
      name: 'Hall',
      signalType: 'Digital square wave',
      pins: [
        { id: '1', number: 1, role: 'supply', tag: 'VCC', note: '5 V', about: 'Supply from the ECU.' },
        { id: '2', number: 2, role: 'signal', tag: 'Signal', about: 'Square wave. The ECU lifts it to 5 V and the sensor pulls it to 0 V.' },
        { id: '3', number: 3, role: 'ground', tag: 'GND', about: 'Sensor ground.' },
      ],
      why: [
        {
          part: 'magnet',
          title: 'A magnet sits behind the chip',
          text: {
            beginner: 'The magnet pushes its field through a small chip at the tip. A steel tooth in front pulls more of the field through that chip.',
            advanced: 'The bias magnet sets flux density B at the Hall element. A tooth concentrates the field, so B rises as each tooth passes.',
          },
        },
        {
          part: 'chip',
          title: 'The chip measures the field, not its change',
          text: {
            beginner: 'Current flows through the chip. The field pushes that current to one side, and this makes a tiny voltage. It works even when the wheel stands still.',
            advanced: 'The Hall voltage is proportional to I · B, not dB/dt. That is why its size doesn’t depend on speed and it can work close to zero rpm.',
          },
        },
        {
          part: 'switch',
          title: 'A switch turns it into on and off',
          text: {
            beginner: 'Inside the sensor, a switch pulls the signal wire down to 0 V for a tooth and lets go for a space. The ECU lifts the wire back to 5 V.',
            advanced: 'A trigger with hysteresis drives an open-collector transistor. It switches on and off at different field levels, so noise can’t make it chatter. The ECU’s pull-up resistor supplies the 5 V level.',
          },
        },
      ],
      values: [
        { label: 'Supply in this example', value: '5 V', verify: 'Many real sensors use battery voltage instead. Check the wiring diagram.' },
        { label: 'Signal', value: 'Square wave, close to 0 V and 5 V at any speed' },
        { label: 'Sensor current in this example', value: '10 mA', verify: 'Example value used to calculate the ground voltage drop.' },
        { label: 'Air gap', value: 'About 0.5 to 1.5 mm', verify: 'General range. Check against a trusted source.' },
        { label: 'Resistance', value: 'Not a valid test. The pins lead to electronics, not a coil' },
      ],
    },
  },
  faults: [
    { id: 'open-signal', name: 'Broken signal wire', basic: true, what: 'The signal wire is cut between the connector and the ECU.' },
    { id: 'broken-tooth', name: 'Missing tooth', basic: true, what: 'One tooth has snapped off the wheel, far from the normal gap.' },
    { id: 'open-supply', name: 'Broken supply wire', basic: false, what: 'The 5 V wire is cut between the ECU and the connector.' },
    { id: 'open-ground', name: 'Broken ground wire', basic: false, what: 'The ground or return wire is cut between the connector and the ECU.' },
    { id: 'short-ground', name: 'Signal shorted to ground', basic: false, what: 'The signal wire’s insulation has worn through and it touches ground.' },
    { id: 'short-supply', name: 'Signal shorted to 5 V', basic: false, what: 'The signal wire touches a 5 V supply wire.' },
    { id: 'high-resistance-ground', name: 'Corroded ground, 150 Ω', basic: false, what: 'Corrosion has added 150 Ω to the ground wire.' },
  ],
  codes: [
    { code: 'P0335', title: 'Crankshaft position sensor A: circuit' },
    { code: 'P0336', title: 'Crankshaft position sensor A: range or performance' },
  ],
  misdiagnoses: [
    'Replacing the sensor when the wire or connector is at fault. Measure at the connector and again at the ECU before buying parts.',
    'Testing a Hall sensor with an ohmmeter. The number means nothing, so a good sensor can look bad.',
    'Forgetting the wheel. A damaged tooth or metal dust on the tip can set P0336 with a perfect sensor.',
    'Overlooking slow cranking. A weak battery turns the engine slowly, and an inductive sensor then makes less voltage.',
  ],
  safety: 'Keep hands, clothing and meter leads clear of belts, pulleys and fans whenever the engine cranks or runs.',
  lessonIds: ['ecu-architecture', 'injection-timing'],
};

export const CRANK_FORMULA: Record<CrankType, string> = {
  inductive: 'V = −N · dΦ/dt',
  hall: 'f = 60 · n / 60',
};

/** What the driver notices for each thing the ECU can conclude. */
export const STATUS_TEXT: Record<CrankStatus, { short: string; ecu: string; driver: string; action: string }> = {
  waiting: {
    short: 'Waiting',
    ecu: 'The engine isn’t turning, so the ECU doesn’t expect any pulses yet.',
    driver: 'Nothing yet. Crank the engine to test the signal.',
    action: 'Injection off',
  },
  synchronised: {
    short: 'In sync',
    ecu: 'It counts 58 teeth and one gap per turn, so it knows both speed and position.',
    driver: 'The engine starts and runs normally.',
    action: 'Injection timed',
  },
  irregular: {
    short: 'Pattern wrong',
    ecu: 'Pulses arrive, but they don’t match 58 teeth and one gap. It can’t be sure where the crankshaft is.',
    driver: 'Misfires, jerking or stalling, and often a hard start. The engine light may come on.',
    action: 'Injection unsure',
  },
  'no-signal': {
    short: 'No signal',
    ecu: 'No usable tooth pulses arrive, so it can’t tell that the engine is turning.',
    driver: 'The engine cranks but won’t start, or it cuts out while driving. The rev counter may stay at zero.',
    action: 'Injection off',
  },
};

/** Why each fault gives the signal it does. Written per sensor because the circuits differ. */
export const FAULT_REASON: Record<CrankFault, Record<CrankType, string>> = {
  'open-signal': {
    inductive: 'The coil still makes its voltage, so the connector looks fine. Nothing reaches the ECU, where the trace is a flat 0 V.',
    hall: 'The sensor can no longer pull the wire down. The ECU’s own resistor holds its end at a flat 5 V.',
  },
  'open-supply': {
    inductive: 'An inductive sensor has no supply wire, so this fault can’t happen here.',
    hall: 'With no power, the sensor’s switch never closes. The ECU’s resistor holds the signal at a flat 5 V.',
  },
  'open-ground': {
    inductive: 'Current needs a complete loop. With the return wire cut there is no loop, so the ECU sees 0 V.',
    hall: 'The sensor has no path to ground, so it can’t work or pull the signal down. The ECU sees a flat 5 V.',
  },
  'short-ground': {
    inductive: 'The signal goes straight to ground before it reaches the ECU, so the trace is a flat 0 V.',
    hall: 'Ground wins over the ECU’s resistor. The signal stays at a flat 0 V whatever the sensor does.',
  },
  'short-supply': {
    inductive: 'The 5 V wire holds the signal up, so it never crosses zero and the ECU counts nothing.',
    hall: 'The sensor’s small switch can’t pull against a direct 5 V connection. The signal stays at 5 V.',
  },
  'high-resistance-ground': {
    inductive: 'Hardly anything changes. Only a tiny current flows, so 150 Ω drops almost no voltage. The ECU still reads the wheel.',
    hall: 'The sensor’s current has to push through 150 Ω, which lifts its ground to about 1.7 V. The low level never drops far enough for the ECU to count it.',
  },
  'broken-tooth': {
    inductive: 'The field never rises where the tooth should be. The ECU finds a second, shorter gap in the wrong place.',
    hall: 'The chip sees one long space where a tooth should be. The ECU finds a second, shorter gap in the wrong place.',
  },
};

/** Extra line when the signal is lost through the air gap and not a fault. */
export const GAP_REASON: Record<CrankType, string> = {
  inductive: 'The gap is too wide for this speed. The coil voltage is below what the ECU needs. Try more speed or a smaller gap.',
  hall: 'The gap is too wide. The field at the chip never reaches the switching level, and more speed doesn’t help.',
};

// ── Guided test ───────────────────────────────────────────────────────────
export interface TestSetup {
  key: KeyState;
  connected: boolean;
  mode: MeterMode;
  red: NodeId;
  black: NodeId;
}

export interface TestStep {
  id: 'scan' | 'supply' | 'ground' | 'signal' | 'component' | 'wiring';
  title: string;
  how: string;
  expect: string;
  /** null: nothing to measure at this step for this sensor */
  setup: TestSetup | null;
  /** Healthy range in the meter's unit */
  good?: [number, number];
}

const scan: TestStep = {
  id: 'scan',
  title: 'Read the scan data',
  how: 'Look at the ECU reading while the engine turns. Zero speed while the engine is cranking points to this circuit.',
  expect: 'ECU speed matches the engine speed.',
  setup: null,
};

export const TEST_STEPS: Record<CrankType, TestStep[]> = {
  inductive: [
    scan,
    {
      id: 'supply',
      title: 'Check the supply',
      how: 'Skip this one. An inductive sensor has no supply wire, because it makes its own voltage.',
      expect: 'Nothing to measure.',
      setup: null,
    },
    {
      id: 'ground',
      title: 'Check the return under load',
      how: 'Engine running, sensor plugged in. Probe + on pin 2, probe − on chassis ground.',
      expect: 'Close to 0 V AC.',
      setup: { key: 'running', connected: true, mode: 'acv', red: 'h2', black: 'chassis' },
      good: [0, 0.05],
    },
    {
      id: 'signal',
      title: 'Measure the signal',
      how: 'Engine running, sensor plugged in, meter on AC volts. Probe + on pin 1, probe − on pin 2.',
      expect: 'More than about 0.3 V AC, rising with engine speed. Check the scope too: a meter can’t show a missing tooth.',
      setup: { key: 'running', connected: true, mode: 'acv', red: 'h1', black: 'h2' },
      good: [0.3, 1000],
    },
    {
      id: 'component',
      title: 'Test the coil',
      how: 'Key off and sensor unplugged. Measure resistance across the two sensor pins.',
      expect: 'About 900 Ω for this example coil.',
      setup: { key: 'off', connected: false, mode: 'ohm', red: 's1', black: 's2' },
      good: [700, 1100],
    },
    {
      id: 'wiring',
      title: 'Check the return wire',
      how: 'Key off and sensor unplugged. Measure from pin 2 on the harness side to chassis ground.',
      expect: 'Less than 1 Ω.',
      setup: { key: 'off', connected: false, mode: 'ohm', red: 'h2', black: 'chassis' },
      good: [0, 1],
    },
    {
      id: 'wiring',
      title: 'Check the signal wire',
      how: 'Key off and sensor unplugged. Measure across pins 1 and 2 on the harness side. You are looking along both wires into the ECU.',
      expect: 'About 10 kΩ in this example. OL means a broken wire, and close to 0 Ω means a short to ground.',
      setup: { key: 'off', connected: false, mode: 'ohm', red: 'h1', black: 'h2' },
      good: [9000, 11000],
    },
  ],
  hall: [
    scan,
    {
      id: 'supply',
      title: 'Check the supply',
      how: 'Key on, sensor plugged in. Probe + on pin 1, probe − on pin 3.',
      expect: 'Close to 5 V.',
      setup: { key: 'on', connected: true, mode: 'dcv', red: 'h1', black: 'h3' },
      good: [4.8, 5.2],
    },
    {
      id: 'ground',
      title: 'Check the ground under load',
      how: 'Key on and keep the sensor plugged in, so current flows. Probe + on pin 3, probe − on chassis ground.',
      expect: 'Less than 0.1 V. Unplugged, even a bad ground reads 0 V.',
      setup: { key: 'on', connected: true, mode: 'dcv', red: 'h3', black: 'chassis' },
      good: [-0.1, 0.1],
    },
    {
      id: 'signal',
      title: 'Measure the signal',
      how: 'Engine running, sensor plugged in, meter on frequency. Probe + on pin 2, probe − on pin 3.',
      expect: 'About 58 pulses for every turn: 773 Hz at 800 rpm. Check the scope too: a meter can’t show a missing tooth.',
      setup: { key: 'running', connected: true, mode: 'hz', red: 'h2', black: 'h3' },
      good: [1, 100000],
    },
    {
      id: 'component',
      title: 'Test the sensor',
      how: 'Don’t use the ohmmeter. If supply and ground are good but there is no square wave, and the gap and wheel are fine, suspect the sensor.',
      expect: 'A clean square wave at the connector.',
      setup: null,
    },
    {
      id: 'wiring',
      title: 'Check the signal wire',
      how: 'Key on and sensor unplugged. Probe + on pin 2 of the harness side, probe − on chassis ground. You should see the ECU’s 5 V.',
      expect: 'Close to 5 V.',
      setup: { key: 'on', connected: false, mode: 'dcv', red: 'h2', black: 'chassis' },
      good: [4.8, 5.2],
    },
  ],
};
