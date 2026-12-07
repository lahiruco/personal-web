/**
 * Learning Centre content. Plain data: the page renders it, the figures named
 * here are interactive components, and the quizzes are scored by the engine
 * layer. Text may use **bold** for key terms.
 */
import type { QuizQuestion } from '@/torquelab/engine/learning';
import type { MapId } from '@/torquelab/types';
import { TL_BASE } from '@/torquelab/lib/navigation';

export type FigureId = 'ecuLoop' | 'mixture' | 'commonRail' | 'turbo' | 'timing' | 'mapLookup';

export interface LessonSection {
  id: string;
  heading: string;
  body: string[];
  /** Extra depth shown in Advanced mode */
  advanced?: string[];
  figure?: FigureId;
  /** One-sentence takeaway */
  keyPoint?: string;
}

export interface TryIt {
  label: string;
  href: string;
  text: string;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  summary: string;
  minutes: number;
  objectives: string[];
  sections: LessonSection[];
  quiz: QuizQuestion[];
  tryIt: TryIt[];
}

export const LESSONS: Lesson[] = [
  // ── 1 ────────────────────────────────────────────────────────────────────
  {
    id: 'ecu-architecture',
    number: 1,
    title: 'ECU architecture',
    summary: 'What an engine control unit is, how it reads sensors, decides and drives actuators — and how it protects itself when a signal goes wrong.',
    minutes: 12,
    objectives: [
      'Describe the input → decision → output loop an ECU runs many times a second',
      'Explain how a sensor turns a temperature or pressure into a voltage',
      'Recognise how an ECU spots a broken circuit and what it does next',
    ],
    sections: [
      {
        id: 'what',
        heading: 'A computer that runs the engine',
        body: [
          'The **engine control unit (ECU)** is a small, rugged computer bolted somewhere near the engine. It decides how much fuel to inject, when to inject it, how much boost the turbo should make and dozens of other things — continuously, while the engine runs.',
          'Inside are the same building blocks as any computer: a **microcontroller** that runs the software, **memory** that holds the program and the calibration tables, **input circuits** that read sensors, and **output drivers** strong enough to switch injectors, valves and relays.',
          'Every modern engine depends on it. Without the ECU a common-rail diesel would not run at all: nothing would open the injectors.',
        ],
        advanced: [
          'Program and calibration usually live in separate flash regions. The program is the logic (the "how"); the calibration is thousands of numbers — maps, curves and constants — that tune that logic to one engine (the "how much"). Calibration engineers change the second without touching the first.',
          'Injector drivers are a special case: a solenoid injector needs a high-voltage boost phase (often 48–90 V) to open fast, then a lower hold current. The ECU generates this itself.',
        ],
        keyPoint: 'The ECU is software (logic) plus calibration (numbers) running on rugged hardware.',
      },
      {
        id: 'loop',
        heading: 'Read, decide, act — over and over',
        body: [
          'The ECU runs a loop. It **reads** its sensors (pedal, air pressure, temperatures, engine speed), **decides** what the engine needs using its calibration tables, and **acts** through actuators (injectors, the turbo’s vanes, the rail pressure valve, the cooling fan).',
          'Fast tasks — like timing each injection to the crankshaft — run every engine cycle. Slower ones, like checking the coolant temperature, run every few milliseconds. Either way, it is far faster than anything you would notice.',
          'Move the coolant temperature in the figure and watch the ECU’s decisions change: a cold engine gets a higher idle speed and earlier injection; a hot one gets the fan.',
        ],
        figure: 'ecuLoop',
        keyPoint: 'Sensors in, tables consulted, actuators out — many times a second.',
      },
      {
        id: 'sensors',
        heading: 'How a sensor talks to the ECU',
        body: [
          'Most engine sensors send a **voltage** between 0 and 5 V. The ECU supplies a steady 5 V reference; the sensor turns its measurement into a share of it. A pressure sensor might give 0.5 V at its lowest reading and 4.5 V at its highest.',
          'Temperature sensors are usually **NTC thermistors**: their resistance falls as they get hotter. Wired under a pull-up resistor, a cold sensor gives a high voltage and a hot one a low voltage — the opposite of what you might expect.',
          'The ECU knows each sensor’s **transfer function** — the rule linking voltage to temperature or pressure — and converts the voltage back into a value.',
        ],
        advanced: [
          'Keeping the useful signal between about 0.5 and 4.5 V is deliberate: it leaves room at both ends to detect faults. A reading near 0 V or 5 V cannot be a real measurement, so it must be a wiring problem.',
          'Fast signals such as crankshaft and camshaft position come from toothed wheels and are read as pulse timing, not voltage level.',
        ],
        keyPoint: 'A sensor reports a voltage; the ECU converts it back with a known rule.',
      },
      {
        id: 'protect',
        heading: 'When a signal goes wrong',
        body: [
          'Set the wiring in the figure to **Open circuit**. The voltage jumps to almost 5 V — outside the range a working sensor can produce. The ECU flags the circuit as faulty, stops trusting the reading and uses a **substitute value** instead (here 80 °C). It switches the fan on to be safe and lights the warning lamp.',
          'This is the core of on-board diagnostics: every input is checked for plausibility, every fault gets a code, and the ECU keeps the engine running safely with what it has. The Diagnostics module lets you break sensors and watch exactly this happen.',
        ],
        keyPoint: 'Out-of-range voltage → fault code → substitute value → safe operation.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the difference between an ECU’s program and its calibration?',
        options: [
          'There is none — they are the same file',
          'The program is the logic; the calibration is the numbers that tune that logic to an engine',
          'The calibration runs on a separate computer',
          'The program is only used during start-up',
        ],
        answer: 1,
        explain: 'The software holds the logic; maps, curves and constants (the calibration) adapt it to one engine.',
      },
      {
        id: 'q2',
        prompt: 'A healthy NTC coolant sensor on a cold engine gives…',
        options: ['A low voltage', 'Exactly 2.5 V', 'A high voltage', 'No voltage at all'],
        answer: 2,
        explain: 'NTC resistance is high when cold, so under a pull-up the voltage is high. It falls as the engine warms.',
      },
      {
        id: 'q3',
        prompt: 'The coolant sensor suddenly reads 4.95 V. What is the most likely cause?',
        options: ['The engine is extremely cold', 'An open circuit in the sensor wiring', 'The engine is overheating', 'The fan has failed'],
        answer: 1,
        explain: 'A working sensor stays inside about 0.5–4.5 V. Nearly 5 V means the pull-up sees no sensor — an open circuit.',
      },
      {
        id: 'q4',
        prompt: 'What does the ECU do once it decides a sensor can’t be trusted?',
        options: [
          'Stops the engine immediately',
          'Keeps using the last reading forever without telling anyone',
          'Stores a fault code, uses a substitute value and runs in a safe way',
          'Asks the driver to enter the temperature',
        ],
        answer: 2,
        explain: 'Substituting a safe value keeps the engine running while the code and warning light tell you something is wrong.',
      },
      {
        id: 'q5',
        prompt: 'Which of these is an actuator rather than a sensor?',
        options: ['Manifold pressure sensor', 'Accelerator pedal sensor', 'Fuel injector', 'Coolant temperature sensor'],
        answer: 2,
        explain: 'Actuators carry out the ECU’s decisions. The injector is driven by the ECU; the others report to it.',
      },
    ],
    tryIt: [
      { label: 'Diagnostics', href: `${TL_BASE}/diagnostics`, text: 'Break a sensor’s wiring and watch the code, substitute value and fan.' },
      { label: 'ECU Calibration', href: `${TL_BASE}/calibration`, text: 'See the calibration tables the ECU reads in its loop.' },
    ],
  },

  // ── 2 ────────────────────────────────────────────────────────────────────
  {
    id: 'efi-fundamentals',
    number: 2,
    title: 'EFI fundamentals',
    summary: 'Electronic fuel injection: measuring air, metering fuel, and why the air–fuel ratio (lambda) decides power, smoke and temperature.',
    minutes: 12,
    objectives: [
      'Explain why an engine’s power is limited by the air it can trap',
      'Calculate air–fuel ratio and lambda',
      'Describe how a diesel ECU’s smoke limiter caps fuel',
    ],
    sections: [
      {
        id: 'why',
        heading: 'Why fuel injection is electronic',
        body: [
          '**Electronic fuel injection (EFI)** means the ECU decides how much fuel each cylinder gets and opens an injector for exactly that long. Older engines used mechanical pumps and carburettors; electronics made fuelling precise, adaptable and checkable.',
          'Precision matters because burning fuel needs oxygen. Too little fuel wastes the air you have; too much leaves fuel with nothing to burn with — it comes out as smoke, heat and wasted money.',
        ],
        keyPoint: 'EFI lets the ECU match fuel to air precisely, every injection.',
      },
      {
        id: 'air',
        heading: 'Air is the real limit',
        body: [
          'Each cylinder can only trap so much air per cycle — set by its size, how well it fills (**volumetric efficiency**), and the pressure and temperature of the air going in.',
          'The ECU estimates that air from its sensors: engine speed, manifold pressure (MAP), intake air temperature and the air-flow meter (MAF). In the figure, raise the boost and watch the air mass grow.',
        ],
        figure: 'mixture',
        keyPoint: 'More trapped air allows more fuel — and more power.',
      },
      {
        id: 'lambda',
        heading: 'Air–fuel ratio and lambda',
        body: [
          'The **air–fuel ratio (AFR)** is the mass of air divided by the mass of fuel. Diesel needs about **14.5 kg of air for every kg of fuel** to burn completely — the stoichiometric ratio.',
          '**Lambda (λ)** is the actual AFR divided by that ideal: λ = 1 means exactly enough air, λ = 2 means twice as much as needed, λ below 1 means not enough.',
          'Petrol engines run close to λ = 1 so their catalytic converter works. Diesels always run lean (λ well above 1) and control power by the amount of fuel alone — there is no throttle restricting the air.',
        ],
        advanced: [
          'λ = m_air / (m_fuel × 14.5). With 900 mg of air and 40 mg of fuel: 900 / (40 × 14.5) = 1.55.',
          'Diesel fuel is injected into hot compressed air and burns as it mixes. Some pockets are always rich even when the overall λ is lean, which is why a diesel starts to smoke at λ ≈ 1.2–1.4, well before λ = 1.',
        ],
        keyPoint: 'Lambda compares the air you have with the air the fuel needs.',
      },
      {
        id: 'smoke',
        heading: 'The smoke limiter',
        body: [
          'Push the fuel slider up with low boost. λ drops, smoke rises and exhaust temperature climbs. This is the black smoke you see from an old truck pulling away.',
          'A diesel ECU prevents it with a **smoke limiter**: a minimum lambda for each engine speed. Whatever the driver asks for, the ECU never injects more fuel than the measured air allows at that minimum λ. In the figure, "after smoke limiter" shows the fuel it would really inject.',
        ],
        keyPoint: 'The smoke limiter caps fuel to the air available.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'An engine traps 1000 mg of air and injects 50 mg of diesel. What is lambda (stoichiometric AFR 14.5)?',
        options: ['About 0.73', 'About 1.38', 'About 2.0', 'Exactly 14.5'],
        answer: 1,
        explain: 'AFR = 1000 / 50 = 20; λ = 20 / 14.5 ≈ 1.38.',
      },
      {
        id: 'q2',
        prompt: 'How does a diesel engine mainly control its power output?',
        options: [
          'By closing a throttle to restrict air',
          'By changing the amount of fuel injected',
          'By changing the spark timing',
          'By keeping λ at exactly 1',
        ],
        answer: 1,
        explain: 'A diesel takes in all the air it can and varies the fuel — quantity control rather than throttling.',
      },
      {
        id: 'q3',
        prompt: 'Why does a diesel smoke before λ reaches 1?',
        options: [
          'Its sensors are less accurate',
          'Fuel and air are never perfectly mixed, so rich pockets form',
          'Diesel needs less air than petrol',
          'The turbo stops working',
        ],
        answer: 1,
        explain: 'Fuel burns as it mixes into the air; locally rich zones produce soot even with spare air overall.',
      },
      {
        id: 'q4',
        prompt: 'What does the smoke limiter do?',
        options: [
          'Limits fuel so lambda never drops below a set minimum',
          'Filters smoke out of the exhaust',
          'Raises boost when smoke appears',
          'Turns on the warning light',
        ],
        answer: 0,
        explain: 'It caps injection quantity to the measured air at a calibrated minimum λ.',
      },
      {
        id: 'q5',
        prompt: 'Raising boost pressure at the same fuel quantity will…',
        options: ['Lower lambda', 'Raise lambda', 'Not change lambda', 'Make the mixture rich'],
        answer: 1,
        explain: 'More boost traps more air; with the same fuel, λ goes up.',
      },
    ],
    tryIt: [
      { label: 'Engine Simulator', href: `${TL_BASE}/simulator`, text: 'Watch lambda, smoke and EGT respond as you press the pedal.' },
      { label: 'ECU Calibration', href: `${TL_BASE}/calibration?map=smokeLimiter`, text: 'Open the smoke limiter curve.' },
    ],
  },

  // ── 3 ────────────────────────────────────────────────────────────────────
  {
    id: 'common-rail',
    number: 3,
    title: 'Common-rail diesel systems',
    summary: 'How a common-rail system stores fuel at very high pressure and lets the ECU decide exactly when and how much to inject.',
    minutes: 13,
    objectives: [
      'Name the main parts of a common-rail system',
      'Explain how rail pressure and pulse length set the injected quantity',
      'Describe why higher pressure gives finer atomisation',
    ],
    sections: [
      {
        id: 'parts',
        heading: 'The parts',
        body: [
          'A **high-pressure pump**, driven by the engine, pushes fuel into the **rail** — a thick steel tube shared by every injector. A **rail pressure sensor** reports the pressure, and a **pressure control valve** or metering unit lets the ECU hold it at a target, typically 250 to over 2000 bar.',
          'Each **injector** is connected to the rail and opened electrically by the ECU. Because pressure is always waiting in the rail, injection is independent of engine speed: the ECU chooses the timing and quantity of every injection freely.',
        ],
        keyPoint: 'Pressure is made and stored separately; the ECU just opens the injectors.',
      },
      {
        id: 'quantity',
        heading: 'Pressure × time = fuel',
        body: [
          'How much fuel comes out depends on two things the ECU controls: the **rail pressure** (how hard fuel is pushed through the nozzle holes) and the **pulse length** (how long the injector stays open).',
          'Try it in the figure. Doubling the pulse roughly doubles the fuel. Raising the pressure also increases it — but only with the square root of the pressure, so four times the pressure gives about twice the flow.',
          'Because of this, the ECU works backwards: it decides the fuel quantity it wants, looks up the rail pressure target, and calculates the pulse length that delivers that quantity at the measured pressure.',
        ],
        figure: 'commonRail',
        advanced: [
          'Flow through each hole follows Bernoulli: velocity v = √(2Δp/ρ), mass flow ṁ = C_d·A·ρ·v. Δp is rail pressure minus cylinder pressure, ρ ≈ 832 kg/m³ for diesel and C_d ≈ 0.7.',
          'Real injectors have an opening delay: the needle takes around a tenth of a millisecond to lift. Very short pulses deliver almost nothing, which is why tiny pilot injections need careful calibration.',
        ],
        keyPoint: 'Fuel quantity rises with pulse length and with the square root of pressure.',
      },
      {
        id: 'atomise',
        heading: 'Why such high pressure?',
        body: [
          'At 1800 bar fuel leaves the nozzle at over 600 m/s and shatters into droplets around a hundredth of a millimetre across. Small droplets evaporate and mix with air quickly, so the fuel burns fully and cleanly.',
          'Low rail pressure gives bigger droplets, slower mixing, more smoke and less power — one reason a weak pressure regulator causes the symptoms you can explore in the Diagnostics module.',
          'The ECU raises pressure with load: low at idle (quiet, less pump work), high at full load (clean, fast combustion).',
        ],
        keyPoint: 'Higher rail pressure → faster spray → finer droplets → cleaner combustion.',
      },
      {
        id: 'multi',
        heading: 'Several injections per cycle',
        body: [
          'Electronic control lets the ECU split each cycle’s fuel into several shots. A small **pilot** injection before the main one softens the combustion knock that makes diesels noisy. Small **post** injections after it can help clean up soot or heat the exhaust after-treatment.',
        ],
        keyPoint: 'Common rail enables pilot, main and post injections every cycle.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What stores the high-pressure fuel shared by all injectors?',
        options: ['The tank', 'The rail', 'The lift pump', 'The return line'],
        answer: 1,
        explain: 'The common rail is the shared high-pressure reservoir — hence the name.',
      },
      {
        id: 'q2',
        prompt: 'Rail pressure is quadrupled with the same pulse length. The fuel delivered roughly…',
        options: ['Stays the same', 'Doubles', 'Quadruples', 'Halves'],
        answer: 1,
        explain: 'Flow follows the square root of pressure difference: √4 = 2.',
      },
      {
        id: 'q3',
        prompt: 'Why do very short pulses deliver almost no fuel?',
        options: [
          'The rail pressure drops to zero',
          'The injector needle needs time to lift before fuel flows',
          'The ECU ignores short pulses',
          'Diesel is too thick',
        ],
        answer: 1,
        explain: 'The opening delay uses up part of the pulse before the needle lifts.',
      },
      {
        id: 'q4',
        prompt: 'What does higher rail pressure mainly improve?',
        options: ['Atomisation and mixing', 'Coolant temperature', 'Turbo spool', 'Battery voltage'],
        answer: 0,
        explain: 'Faster spray breaks into finer droplets that mix and burn more completely.',
      },
      {
        id: 'q5',
        prompt: 'What is a pilot injection used for?',
        options: [
          'Priming the fuel filter',
          'Softening combustion noise before the main injection',
          'Cooling the injector',
          'Measuring rail pressure',
        ],
        answer: 1,
        explain: 'A small early shot starts combustion gently so the main injection doesn’t burn all at once.',
      },
    ],
    tryIt: [
      { label: 'ECU Calibration', href: `${TL_BASE}/calibration?map=railPressure`, text: 'Inspect the rail pressure target map.' },
      { label: 'Diagnostics', href: `${TL_BASE}/diagnostics`, text: 'Try the weak pressure regulator scenario (P0087).' },
    ],
  },

  // ── 4 ────────────────────────────────────────────────────────────────────
  {
    id: 'turbocharging',
    number: 4,
    title: 'Turbocharger operation',
    summary: 'Using exhaust energy to push more air into the engine: boost, charge temperature, intercooling, lag and how the ECU controls it.',
    minutes: 12,
    objectives: [
      'Explain how a turbocharger turns exhaust energy into boost',
      'Describe why compressed air gets hot and what an intercooler does',
      'Explain turbo lag and how variable geometry reduces it',
    ],
    sections: [
      {
        id: 'how',
        heading: 'Exhaust in, air out',
        body: [
          'A turbocharger has two wheels on one shaft. Hot exhaust gas spins the **turbine**; the turbine drives the **compressor**, which squeezes fresh air into the intake. The extra pressure above atmospheric is called **boost**.',
          'More pressure packs more air into each cylinder, so the ECU can add more fuel without smoke — that is where the extra power comes from.',
        ],
        keyPoint: 'Exhaust drives the turbine; the compressor packs in more air.',
      },
      {
        id: 'heat',
        heading: 'Compressing air heats it',
        body: [
          'Squeezing air makes it hot. At 1.5 bar of boost the air can leave the compressor at well over 100 °C. Hot air is less dense, which cancels some of the benefit.',
          'An **intercooler** — a radiator for the intake air — cools it again before it enters the engine. Switch the intercooler off in the figure and compare the charge temperature and density.',
        ],
        figure: 'turbo',
        advanced: [
          'The temperature rise follows the isentropic relation T₂ = T₁·(1 + (PR^0.286 − 1)/η_c), where PR is the pressure ratio and η_c the compressor efficiency (about 0.72 here).',
          'Density gain = pressure ratio × (ambient temperature / charge temperature), both in kelvin. The intercooler improves the second term.',
        ],
        keyPoint: 'Boost raises pressure and temperature; the intercooler wins back density.',
      },
      {
        id: 'lag',
        heading: 'Turbo lag',
        body: [
          'At low engine speed there is little exhaust energy, so the turbine can’t spin fast enough to make full boost. The curve in the figure shows how available boost builds with engine speed.',
          'Even above that speed, the rotor takes a moment to accelerate when you press the pedal. Both effects are called **turbo lag**.',
        ],
        keyPoint: 'Low exhaust energy and rotor inertia delay boost.',
      },
      {
        id: 'control',
        heading: 'How the ECU controls boost',
        body: [
          'The ECU sets a **boost target** from its map (engine speed × fuel quantity), measures actual boost with the MAP sensor and adjusts the turbo until they match.',
          'A **wastegate** turbo lets some exhaust bypass the turbine. A **variable-geometry turbo (VGT)** instead moves vanes around the turbine: nearly closed at low speed to speed up the gas and spool quickly, opened at high speed to avoid overboost.',
          'If actual boost stays well below target, the ECU sets an underboost code; well above, an overboost code — and it may enter limp mode to protect the engine.',
        ],
        keyPoint: 'Target vs measured boost, closed by wastegate or VGT vanes.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What drives a turbocharger’s compressor?',
        options: ['A belt from the crankshaft', 'An electric motor', 'The exhaust-driven turbine on the same shaft', 'The fuel pump'],
        answer: 2,
        explain: 'Turbine and compressor share a shaft; exhaust energy spins both.',
      },
      {
        id: 'q2',
        prompt: 'Why is an intercooler fitted?',
        options: [
          'To cool the exhaust',
          'To cool compressed air so it is denser',
          'To cool the turbo bearings',
          'To lower rail pressure',
        ],
        answer: 1,
        explain: 'Compression heats the air; cooling it back increases density and the air mass per cylinder.',
      },
      {
        id: 'q3',
        prompt: 'At 1 bar of boost (pressure ratio 2) with no intercooler, the air density is…',
        options: ['Exactly double ambient', 'Less than double, because the air is hotter', 'More than double', 'The same as ambient'],
        answer: 1,
        explain: 'Double the pressure, but the higher temperature lowers density, so the gain is less than 2×.',
      },
      {
        id: 'q4',
        prompt: 'At low engine speed, a VGT’s vanes are mostly…',
        options: ['Fully open', 'Closed down, to speed up the exhaust onto the turbine', 'Removed', 'Locked in the middle'],
        answer: 1,
        explain: 'Narrowing the passage accelerates the gas so the turbo spools sooner.',
      },
      {
        id: 'q5',
        prompt: 'The ECU sees measured boost far below target for several seconds under load. What happens?',
        options: [
          'Nothing — this is normal',
          'It stores an underboost code and may limit power',
          'It raises the fuel quantity',
          'It switches the fan on',
        ],
        answer: 1,
        explain: 'Underboost (e.g. P0299) is a monitored fault; limp mode protects the engine.',
      },
    ],
    tryIt: [
      { label: 'ECU Calibration', href: `${TL_BASE}/calibration?map=boostTarget`, text: 'Open the boost target map.' },
      { label: 'Diagnostics', href: `${TL_BASE}/diagnostics`, text: 'Diagnose a boost leak or a stuck VGT.' },
      { label: 'Virtual Dyno', href: `${TL_BASE}/dyno`, text: 'See where boost builds on a full-load pull.' },
    ],
  },

  // ── 5 ────────────────────────────────────────────────────────────────────
  {
    id: 'injection-timing',
    number: 5,
    title: 'Fuel injection & ignition timing',
    summary: 'When fuel is injected decides when it burns. See how timing shapes cylinder pressure, efficiency, exhaust temperature and emissions.',
    minutes: 14,
    objectives: [
      'Explain how a diesel’s injection timing sets its ignition timing',
      'Read a cylinder pressure trace',
      'Describe the trade-off between advanced and retarded timing',
    ],
    sections: [
      {
        id: 'ignite',
        heading: 'Spark versus compression',
        body: [
          'A petrol engine has a spark plug, and its **ignition timing** is when the spark fires. A diesel has no spark: the air is compressed so much (around 16:1) that it reaches several hundred °C, and fuel ignites by itself shortly after it is injected.',
          'So in a diesel, **injection timing is ignition timing**. The ECU chooses the start of injection, measured in crank degrees **before top dead centre (°BTDC)** — before the piston reaches the top of its stroke.',
          'There is a short **ignition delay** between the start of injection and the start of combustion while the fuel evaporates and mixes.',
        ],
        keyPoint: 'In a diesel, when you inject decides when it burns.',
      },
      {
        id: 'trace',
        heading: 'Reading a cylinder pressure trace',
        body: [
          'The figure shows pressure inside one cylinder over a full turn of the crank, from bottom dead centre through top dead centre (0°) and back. The grey line is the engine **motored** — compression and expansion with no fuel. The coloured line is the engine **firing**.',
          'Pressure rises as the piston compresses the air, then jumps when combustion starts. For the best work, the peak should sit a little **after** top dead centre — usually around 5–15° — so the pressure pushes the piston down as it moves.',
        ],
        figure: 'timing',
        advanced: [
          'The model is single-zone: one gas temperature and pressure for the whole cylinder. Heat release follows a Wiebe curve, x = 1 − exp(−5·((θ − θ_soc)/Δθ)²), with a 40° burn and 20% of the fuel’s energy lost to the walls.',
          'Gross indicated efficiency is the work done on the piston (∮p·dV over compression and expansion) divided by the fuel energy. Pumping and friction losses come on top.',
        ],
        keyPoint: 'Peak pressure a little after TDC turns heat into the most work.',
      },
      {
        id: 'advance',
        heading: 'Too early, too late',
        body: [
          '**Advanced** timing (injecting earlier) burns more fuel before TDC. Peak pressure and temperature climb sharply. Efficiency improves up to a point — but high peak temperature creates more **nitrogen oxides (NOx)**, and very high pressure stresses the engine. Combustion also gets louder.',
          '**Retarded** timing (injecting later) burns more fuel while the piston is already moving down. Peak pressure falls and NOx drops, but less heat becomes work: efficiency falls, and the unused heat leaves as hotter exhaust. Fuel burning late also makes more soot.',
          'Move the timing slider from one end to the other and watch peak pressure, efficiency and exhaust temperature trade against each other.',
        ],
        keyPoint: 'Advance: more efficiency, pressure and NOx. Retard: hotter exhaust, less efficiency.',
      },
      {
        id: 'ecu',
        heading: 'How the ECU picks timing',
        body: [
          'The timing map gives a base value for each engine speed and fuel quantity. At higher speed there is less time for the same ignition delay, so timing advances with RPM. The ECU then adds corrections — more advance when the engine is cold, for example, to help it start and run smoothly.',
          'The calibration engineer balances efficiency, noise, peak pressure, exhaust temperature and emissions limits. Those limits are part of the engine’s legal approval, so in the real world timing is never a free choice.',
        ],
        keyPoint: 'Timing is mapped by speed and load, with corrections, within emissions limits.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What starts combustion in a diesel engine?',
        options: ['A spark plug', 'A glow plug, every cycle', 'The heat of compressed air', 'The turbocharger'],
        answer: 2,
        explain: 'Compression heats the air enough for injected fuel to self-ignite. Glow plugs only help cold starts.',
      },
      {
        id: 'q2',
        prompt: '“12° BTDC” means injection starts…',
        options: [
          '12° of crank rotation before the piston reaches the top',
          '12 ms before the spark',
          '12° after the piston reaches the top',
          'At 12% pedal',
        ],
        answer: 0,
        explain: 'BTDC = before top dead centre, measured in crankshaft degrees.',
      },
      {
        id: 'q3',
        prompt: 'Where should peak cylinder pressure ideally occur?',
        options: ['Well before TDC', 'Exactly at BDC', 'A little after TDC', 'When the exhaust valve opens'],
        answer: 2,
        explain: 'A few degrees after TDC lets the pressure push the piston down effectively.',
      },
      {
        id: 'q4',
        prompt: 'Retarding injection timing typically…',
        options: [
          'Raises peak pressure and NOx',
          'Lowers efficiency and raises exhaust temperature',
          'Has no effect on a diesel',
          'Lowers exhaust temperature',
        ],
        answer: 1,
        explain: 'Late burning does less work on the piston; the leftover heat goes out with the exhaust.',
      },
      {
        id: 'q5',
        prompt: 'Why does timing usually advance as engine speed rises?',
        options: [
          'The ignition delay takes more crank degrees at higher speed',
          'The fuel gets thicker',
          'Boost falls at high speed',
          'To make the engine louder',
        ],
        answer: 0,
        explain: 'A similar delay in milliseconds covers more degrees when the crank turns faster, so injection starts earlier.',
      },
    ],
    tryIt: [
      { label: 'ECU Calibration', href: `${TL_BASE}/calibration?map=injectionTiming`, text: 'Open the injection timing map.' },
      { label: 'Engine Simulator', href: `${TL_BASE}/simulator`, text: 'Change timing and watch EGT and efficiency respond.' },
    ],
  },

  // ── 6 ────────────────────────────────────────────────────────────────────
  {
    id: 'calibration-fundamentals',
    number: 6,
    title: 'ECU calibration fundamentals',
    summary: 'Maps, axes and interpolation; how the ECU’s tables work together; limiters; and how calibration is done responsibly.',
    minutes: 14,
    objectives: [
      'Read a 2D calibration map and its axes',
      'Explain how the ECU interpolates between map cells',
      'Describe how limiters protect the engine and why changes must be tested',
    ],
    sections: [
      {
        id: 'maps',
        heading: 'Maps, curves and constants',
        body: [
          'A calibration is mostly tables. A **constant** is a single number (idle speed). A **curve** (1D map) gives a value for each point on one axis — the torque limiter by engine speed. A **map** (2D) gives a value for every combination of two axes — injection quantity by engine speed and pedal position.',
          'The values on each axis are called **breakpoints**. The engine rarely sits exactly on one, so the ECU interpolates.',
        ],
        keyPoint: 'Constants, curves (1D) and maps (2D) make up a calibration.',
      },
      {
        id: 'interp',
        heading: 'Interpolation: reading between the cells',
        body: [
          'Move the operating point in the figure. The ECU finds the four cells around it and blends them, giving more weight to the nearer cells. This is **bilinear interpolation** — first along one axis, then along the other.',
          'Interpolation is why smooth maps matter: a single odd cell affects a whole region around it, and a step between neighbours becomes a step the driver can feel.',
          'Outside the axes, the ECU holds the edge value rather than guessing beyond the table.',
        ],
        figure: 'mapLookup',
        advanced: [
          'With fractional positions t_x and t_y between breakpoints, the result is v = (1−t_x)(1−t_y)·v₀₀ + t_x(1−t_y)·v₁₀ + (1−t_x)t_y·v₀₁ + t_x·t_y·v₁₁. The four weights always add up to 1.',
          'Real ECUs store axes and values as integers with scaling factors to save memory and time; the calibration tool converts them to engineering units for you.',
        ],
        keyPoint: 'Four surrounding cells, weighted by distance, give the value.',
      },
      {
        id: 'chain',
        heading: 'Maps work as a chain',
        body: [
          'No map acts alone. The pedal and speed give a **driver-demand fuel** quantity. That quantity selects the **boost target**, **rail pressure** and **injection timing** from their maps. Then the **smoke limiter** caps fuel to the measured air and the **torque limiter** caps it to what the drivetrain can take.',
          'Change one map and the others respond. Ask for more fuel without more air, and the smoke limiter simply takes it away again.',
        ],
        keyPoint: 'Demand → targets → limiters: every change ripples through the chain.',
      },
      {
        id: 'responsible',
        heading: 'Calibrating responsibly',
        body: [
          'Limiters exist to protect hardware and people: peak cylinder pressure, turbo speed, exhaust temperature, gearbox torque. A calibration that ignores them can break an engine.',
          'Real calibration work is done by trained engineers with test benches, measured data and a lot of time. Every change is validated across temperatures, altitudes and ageing parts. Production calibrations are also part of a vehicle’s emissions approval: changing them on a road vehicle can be illegal and can disable emissions or safety systems.',
          'TorqueLab is a safe place to learn these ideas. Everything here is simulated, nothing is written to a real ECU, and the results are estimates for learning — not settings to copy to a vehicle.',
        ],
        keyPoint: 'Limiters protect the engine; real calibration is validated, regulated engineering.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'The engine runs between two breakpoints of a map. What does the ECU do?',
        options: [
          'Uses the nearest cell only',
          'Interpolates between the surrounding cells',
          'Stops injecting until it reaches a breakpoint',
          'Uses the largest of the cells',
        ],
        answer: 1,
        explain: 'It blends the surrounding cells by distance — bilinear interpolation for a 2D map.',
      },
      {
        id: 'q2',
        prompt: 'In bilinear interpolation, the four cell weights always add up to…',
        options: ['0', '1', '4', 'The cell value'],
        answer: 1,
        explain: 'The weights share out 100% of the result between the four cells.',
      },
      {
        id: 'q3',
        prompt: 'What happens when the operating point is beyond the last breakpoint?',
        options: ['The ECU extrapolates the trend', 'The ECU holds the edge value', 'The engine stalls', 'The value becomes zero'],
        answer: 1,
        explain: 'Lookups are clamped at the edges, so the table never produces untested values.',
      },
      {
        id: 'q4',
        prompt: 'You increase the driver-demand fuel map but not the boost target. What is likely?',
        options: [
          'Power rises by the full amount',
          'The smoke limiter caps fuel to the available air, so little changes at full load',
          'Rail pressure falls',
          'The engine runs leaner',
        ],
        answer: 1,
        explain: 'Without more air the smoke limiter takes the extra fuel away again.',
      },
      {
        id: 'q5',
        prompt: 'Why can changing a road vehicle’s production calibration be a problem?',
        options: [
          'Calibrations can’t be changed',
          'It is part of the emissions approval and can disable protection or emissions systems',
          'It only affects the radio',
          'It always voids the tyres',
        ],
        answer: 1,
        explain: 'Production calibrations are validated and approved; unvalidated changes can be illegal and unsafe.',
      },
    ],
    tryIt: [
      { label: 'ECU Calibration', href: `${TL_BASE}/calibration`, text: 'Edit a map and watch the live operating point move across it.' },
      { label: 'Virtual Dyno', href: `${TL_BASE}/dyno`, text: 'Compare your calibration against stock.' },
    ],
  },
];

export const LESSON_IDS = LESSONS.map((l) => l.id);

export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

export const FIGURE_TITLE: Record<FigureId, string> = {
  ecuLoop: 'The ECU loop: coolant sensor',
  mixture: 'Air, fuel and lambda',
  commonRail: 'Rail pressure and pulse length',
  turbo: 'Boost and charge air',
  timing: 'Injection timing and cylinder pressure',
  mapLookup: 'Reading a map',
};

export const LEARNING_DISCLAIMER =
  'Lessons explain general principles with simplified models. Figures show simulated estimates for one virtual engine — not data for any real vehicle.';

/** The lesson that explains each calibration map. */
export const LESSON_FOR_MAP: Record<MapId, string> = {
  injectionQuantity: 'calibration-fundamentals',
  boostTarget: 'turbocharging',
  injectionTiming: 'injection-timing',
  railPressure: 'common-rail',
  torqueLimiter: 'calibration-fundamentals',
  smokeLimiter: 'efi-fundamentals',
};

export const lessonHref = (id: string) => `${TL_BASE}/learning/${id}`;
