import type { Pairs } from '../translate';

export const siCommon: Pairs = {
  // components/account/AccountChip.tsx
  'Sign in': 'Sign in',
  'Signed in as {1} — projects are saved to your account': '{1} විදිහට sign in වෙලා — projects ඔයාගේ account එකේ save වෙනවා',
  'Sign in to keep your projects in your account': 'ඔයාගේ projects account එකේ තියාගන්න sign in වෙන්න',

  // components/shell/AppShell.tsx
  'Skip to content': 'කෙළින්ම පිටුවේ විස්තරයට යන්න',
  Navigation: 'Menu එක',
  'Close navigation': 'Menu එක වහන්න',

  // components/shell/ModeSwitch.tsx
  Beginner: 'ආරම්භක',
  'Guided, simplified parameters with explanations': 'පැහැදිලි කිරීම් එක්ක, සරල කරපු parameters',
  Advanced: 'උසස්',
  'Full parameter set, map editors and limiters': 'සම්පූර්ණ parameters, map editors සහ limiters',
  'Operating mode': 'Operating mode',

  // components/shell/Sidebar.tsx
  'TorqueLab dashboard': 'TorqueLab dashboard',
  'TorqueLab modules': 'TorqueLab කොටස්',
  Modules: 'කොටස්',
  'Active engine': 'තෝරපු engine එක',
  'Educational simulator. All figures are simulated estimates — not for real-vehicle calibration.':
    'මේක ඉගෙනගන්න හදපු simulator එකක්. හැම අගයක්ම simulate කරපු ඇස්තමේන්තුවක් — ඇත්ත වාහනවල calibration වලට නෙවෙයි.',

  // components/shell/SimStatusChip.tsx
  'Running · {1} rpm': 'දුවනවා · {1} rpm',
  'Sim ready': 'Sim සූදානම්',
  'Sim standby': 'Sim standby',
  'Simulated engine status': 'Simulate කරන engine එකේ තත්ත්වය',
  'Open the Engine Simulator': 'Engine Simulator එක අරින්න',

  // components/shell/Topbar.tsx
  'Open navigation': 'Menu එක අරින්න',
  'Page not found': 'පිටුව හොයාගන්න බැහැ',

  // data/engines/td20-cr.ts
  '2.0 Common-Rail Turbo Diesel': '2.0 Common-Rail Turbo Diesel',
  'Inline four-cylinder, 16-valve DOHC diesel with a variable-geometry turbocharger, intercooler and high-pressure common-rail injection.':
    'Inline four-cylinder, 16-valve DOHC diesel එකක්. Variable-geometry turbocharger එකක්, intercooler එකක් සහ high-pressure common-rail injection තියෙනවා.',

  // engine/calibration/stock.ts
  'Engine speed': 'Engine speed',
  'Injection quantity': 'Injection quantity',
  '{1} stock': '{1} stock',
  'Injection Quantity': 'Injection Quantity',
  'Driver-demand fuel per injection, from engine speed and accelerator pedal position.':
    'එක injection එකකට රියදුරා ඉල්ලන fuel ප්‍රමාණය. Engine speed එකෙනුයි accelerator pedal position එකෙනුයි තීරණය වෙනවා.',
  'Pedal position': 'Pedal position',
  'Boost Target': 'Boost Target',
  'Requested intake-manifold boost pressure (gauge) for each speed and fuel quantity.':
    'හැම speed එකකටයි fuel ප්‍රමාණයකටයි ඉල්ලන intake manifold boost pressure එක (gauge).',
  'Injection Timing': 'Injection Timing',
  'Start of main injection, in crank degrees before top dead centre.': 'Main injection එක පටන් ගන්න වෙලාව, top dead centre එකට කලින් crank degrees වලින්.',
  'Rail Pressure': 'Rail Pressure',
  'Target common-rail fuel pressure for each speed and fuel quantity.': 'හැම speed එකකටයි fuel ප්‍රමාණයකටයි ඕන common-rail fuel pressure එක.',
  'Torque Limiter': 'Torque Limiter',
  'Maximum brake torque the ECU allows at each engine speed, protecting the driveline.':
    'හැම engine speed එකකදීම ECU එක ඉඩ දෙන උපරිම brake torque එක. මේකෙන් driveline එක ආරක්ෂා වෙනවා.',
  'Smoke Limiter': 'Smoke Limiter',
  'Minimum lambda (air ÷ stoichiometric air) allowed. Fuel is capped to the available air mass.':
    'ඉඩ දෙන අඩුම lambda එක (air ÷ stoichiometric air). තියෙන air mass එකට ගැළපෙන්න fuel එක සීමා කරනවා.',

  // hooks/useAccount.tsx
  'That sign-in link has expired or was already used. Send yourself a new one.': 'ඒ sign-in link එක expire වෙලා, නැත්නම් කලින් පාවිච්චි කරලා. අලුත් එකක් එවාගන්න.',
  'Sign-in didn’t complete: {1}.': 'Sign in වීම සම්පූර්ණ වුණේ නැහැ: {1}.',
  'Accounts aren’t available on this site.': 'මේ site එකේ accounts පාවිච්චි කරන්න බැහැ.',
  'Enter a valid email address.': 'හරි email address එකක් දාන්න.',
  'Couldn’t load sign-in. Check your connection and try again.': 'Sign-in එක load කරගන්න බැරි වුණා. Internet connection එක බලලා ආයෙත් කරන්න.',
  'Too many sign-in emails were sent. Wait a few minutes, then try again.': 'Sign-in emails වැඩි ගාණක් යවලා. විනාඩි කිහිපයක් ඉඳලා ආයෙත් කරන්න.',
  'Couldn’t send the sign-in link.': 'Sign-in link එක යවන්න බැරි වුණා.',
  'Couldn’t reach the sign-in service. Check your connection and try again.': 'Sign-in service එකට සම්බන්ධ වෙන්න බැරි වුණා. Internet connection එක බලලා ආයෙත් කරන්න.',

  // hooks/useStartChecklist.ts
  'Learn what an ECU does': 'ECU එකක් කරන දේ ඉගෙනගන්න',
  'A short lesson on how the engine computer decides fuel, boost and timing.': 'එන්ජිමේ පරිගණකය fuel, boost සහ timing තීරණය කරන හැටි ගැන කෙටි පාඩමක්.',
  'Open lessons': 'පාඩම් අරින්න',
  'Meet your engine': 'ඔයාගේ engine එක අඳුරගන්න',
  "See the {1}'s specification and the limits its hardware sets.": '{1} එකේ specification එකයි, hardware එකෙන් එන සීමායි බලන්න.',
  'Open garage': 'Garage එක අරින්න',
  'Make your own calibration': 'ඔයාගේම calibration එකක් හදන්න',
  'Copy the stock maps and change a few cells — the editor highlights every change.':
    'Stock maps copy කරලා cells කිහිපයක් වෙනස් කරන්න — කරන හැම වෙනසක්ම editor එකෙන් පාටින් පෙන්නනවා.',
  'Open calibration': 'Calibration අරින්න',
  'Run the engine': 'Engine එක දුවවන්න',
  'Start it, add load and watch torque, boost and exhaust temperature respond.': 'Start කරලා, load එක දාලා, torque, boost සහ exhaust temperature වෙනස් වෙන හැටි බලන්න.',
  'Open simulator': 'Simulator එක අරින්න',
  'Measure it on the dyno': 'Dyno එකේ මනින්න',
  'Run a power test, then compare your calibration with stock.': 'Power test එකක් දුවවලා, ඔයාගේ calibration එක stock එකත් එක්ක සසඳන්න.',
  'Open dyno': 'Dyno එක අරින්න',
  'Diagnose a fault': 'දෝෂයක් හොයන්න',
  'Break something on purpose and track it down from the codes and live data.': 'හිතාමතාම මොකක් හරි කඩලා, codes සහ live data වලින් ඒක හොයාගන්න.',
  'Open diagnostics': 'Diagnostics අරින්න',

  // hooks/useTorqueLab.tsx
  '{1} · Variant {2}': '{1} · Variant {2}',
  '{1} map {2}': '{1} map {2}',
  'Dyno run': 'Dyno run',

  // lib/format.ts
  'Fixed geometry': 'Fixed geometry',
  Wastegate: 'Wastegate',
  'Variable geometry (VGT)': 'Variable geometry (VGT)',
  'Common rail': 'Common rail',
  'Unit injector': 'Unit injector',
  'Port injection': 'Port injection',
  'Direct injection': 'Direct injection',
  Diesel: 'Diesel',
  Petrol: 'Petrol',
  Turbocharged: 'Turbocharged',
  'Naturally aspirated': 'Naturally aspirated',

  // lib/navigation.ts
  Dashboard: 'Dashboard',
  'Overview of your workspace, engine and mode.': 'ඔයාගේ workspace එක, engine එක සහ mode එක එක තැනකින් බලන්න.',
  'Virtual Garage': 'Virtual Garage',
  'Select and configure virtual engines.': 'Virtual engines තෝරලා, ඒවායේ settings හදන්න.',
  'ECU Calibration': 'ECU Calibration',
  'Edit fuel, timing, boost, rail-pressure and limiter maps.': 'Fuel, timing, boost, rail pressure සහ limiter maps වෙනස් කරන්න.',
  'Engine Simulator': 'Engine Simulator',
  'Run the virtual engine and watch it respond to calibration.': 'Virtual engine එක දුවවලා, calibration එක අනුව ඒක වෙනස් වෙන හැටි බලන්න.',
  'Virtual Dyno': 'Virtual Dyno',
  'Step and inertia-ramp dyno tests: raw, corrected and wheel power, stock vs modified.':
    'Step සහ inertia-ramp dyno tests: raw, corrected සහ wheel power, stock එකයි වෙනස් කරපු එකයි සසඳලා.',
  Diagnostics: 'Diagnostics',
  'Simulated fault codes, live sensors and actuator status.': 'Simulate කරපු fault codes, live sensors සහ actuators වල තත්ත්වය.',
  'Sensor Lab': 'Sensor Lab',
  'See how sensors and actuators work, test them and break them.': 'Sensors සහ actuators වැඩ කරන හැටි බලන්න, test කරන්න, කඩලා බලන්න.',
  'Learning Centre': 'පාඩම්',
  'Guided lessons on ECUs, diesel systems and calibration.': 'ECU, diesel systems සහ calibration ගැන පියවරෙන් පියවර පාඩම්.',
  'My Projects': 'මගේ Projects',
  'Calibration projects with version history, comparison and optional account sync.':
    'Calibration projects: version history, සැසඳීම සහ කැමති නම් account එකට sync කිරීම.',
  Settings: 'සැකසුම්',
  'Account, operating mode and local workspace data.': 'Account එක, operating mode එක සහ මේ browser එකේ තියෙන workspace දත්ත.',

  // lib/units.ts
  'L/h': 'L/h',
  Metric: 'Metric',
  Imperial: 'Imperial',
  'hp · lb·ft · psi · °F · mph': 'hp · lb·ft · psi · °F · mph',

  // components/shell/NotFoundScreen.tsx
  'Page not found · TorqueLab': 'පිටුව හොයාගන්න බැහැ · TorqueLab',
  'Not found': 'හොයාගන්න බැහැ',
  'No page at this address': 'මේ address එකේ පිටුවක් නැහැ',
  'Go to the Dashboard': 'Dashboard එකට යන්න',
  'Or open a module': 'නැත්නම් මේවායින් එකක් අරින්න',
  'The link may be mistyped, or it points to a lesson or project that doesn’t exist. Projects saved in this browser only open in this browser.':
    'Link එක වැරදියට type වෙලා වෙන්න පුළුවන්, නැත්නම් ඒක නැති පාඩමකට හරි project එකකට හරි යනවා ඇති. මේ browser එකේ save කරපු projects ඇරෙන්නේ මේ browser එකේ විතරයි.',

  // app/error.tsx
  'New version': 'අලුත් version එකක්',
  'Updating TorqueLab…': 'TorqueLab update වෙනවා…',
  'A newer version of TorqueLab was published while this tab was open. Reloading to fetch it — your work is saved.':
    'මේ tab එක ඇරලා තියෙද්දී TorqueLab එකේ අලුත් version එකක් ආවා. ඒක ගන්න reload වෙනවා — ඔයාගේ වැඩ save වෙලා තියෙනවා.',
  'Couldn’t load': 'Load කරගන්න බැරි වුණා',
  'Something went wrong': 'මොකක් හරි වැරදුණා',
  'This page didn’t load': 'මේ පිටුව load වුණේ නැහැ',
  'This page stopped working': 'මේ පිටුව වැඩ කරන එක නැවතුණා',
  'Reload page': 'පිටුව reload කරන්න',
  'Try again': 'ආයෙත් කරන්න',
  'Reference {1}': 'Reference {1}',
  'Part of the app couldn’t be downloaded — usually a dropped connection or a new version being published. Reloading normally fixes it.':
    'App එකෙන් කොටසක් download කරගන්න බැරි වුණා — සාමාන්‍යයෙන් connection එක කැඩුණාම, නැත්නම් අලුත් version එකක් දාද්දී මේක වෙනවා. Reload කළාම බොහෝවිට හරියනවා.',
  'An unexpected error stopped this page. The rest of TorqueLab still works — try again, or open another module from the menu.':
    'බලාපොරොත්තු නොවුණු error එකක් නිසා මේ පිටුව නැවතුණා. TorqueLab එකේ අනිත් කොටස් වැඩ — ආයෙත් කරලා බලන්න, නැත්නම් menu එකෙන් වෙන කොටසක් අරින්න.',
  'Your engines, calibrations, dyno runs and lesson progress are saved in this browser and aren’t affected.':
    'ඔයාගේ engines, calibrations, dyno runs සහ පාඩම්වල ප්‍රගතිය මේ browser එකේ save වෙලා තියෙනවා. ඒවාට කිසි දෙයක් වෙලා නැහැ.',

  // components/ui/Tag.tsx
  'Simulated estimate': 'Simulate කරපු ඇස්තමේන්තුවක්',

  // data/app/modes.ts
  'Automotive students & tuning newcomers': 'Automotive ඉගෙනගන්න අයටයි tuning වලට අලුත් අයටයි',
  'Preconfigured engines, simplified maps and explanations alongside every parameter. Ideal for learning how fuel, air and timing interact.':
    'කලින් හදපු engines, සරල කරපු maps, හැම parameter එකකටම පැහැදිලි කිරීම්. Fuel, air සහ timing එකට වැඩ කරන හැටි ඉගෙනගන්න හොඳයි.',
  'Core engine parameters with inline explanations': 'ප්‍රධාන engine parameters, පැහැදිලි කිරීම් එක්කම',
  'Simplified fuel and ignition adjustments': 'සරල කරපු fuel සහ ignition වෙනස් කිරීම්',
  'Stock vs modified comparison': 'Stock එකයි වෙනස් කරපු එකයි සැසඳීම',
  'Guided learning activities': 'පියවරෙන් පියවර ඉගෙනගන්න වැඩ',
  'Technicians & advanced learners': 'Technicians ලාට සහ ඉදිරියට ඉගෙනගන්න අයට',
  'The full parameter set, multi-dimensional map editors, limiters and protection strategies — with the dependencies between them enforced.':
    'සම්පූර්ණ parameters, multi-dimensional map editors, limiters සහ protection strategies — ඒවා එකිනෙකට බලපාන හැටිත් එක්කම.',
  'Complete engine specification': 'සම්පූර්ණ engine specification එක',
  'Injection, boost, rail-pressure and timing maps (2D & 3D)': 'Injection, boost, rail-pressure සහ timing maps (2D සහ 3D)',
  'Torque, smoke and temperature limiters': 'Torque, smoke සහ temperature limiters',
  'Map comparison and calibration versions': 'Maps සැසඳීම සහ calibration versions',

  // lib/seo.ts
  'TorqueLab — ECU Calibration & Engine Simulation': 'TorqueLab — ECU Calibration & Engine Simulation',
  'Understand. Calibrate. Simulate. Optimise. A free, browser-based learning lab for ECU calibration: edit the maps of a virtual diesel engine, run it, put it on a dyno and diagnose faults. Nothing connects to a real vehicle.':
    'තේරුම් ගන්න. Calibrate කරන්න. Simulate කරන්න. වැඩි දියුණු කරන්න. Browser එකෙන්ම, නොමිලේ ECU calibration ඉගෙනගන්න තැනක්: virtual diesel engine එකක maps වෙනස් කරලා, ඒක දුවවලා, dyno එකට දාලා, දෝෂ හොයන්න. කිසිම දෙයක් ඇත්ත වාහනයකට connect වෙන්නේ නැහැ.',

  // data/engines/specFields.ts
  'Base Engine': 'Base Engine',
  'Air Path': 'Air Path',
  'Fuel System': 'Fuel System',
  'Operating Limits': 'Operating Limits',
  'Hardware Limits': 'Hardware Limits',
  'Rated Output': 'Rated Output',
  Cylinders: 'Cylinders',
  'Number of cylinders. TorqueLab currently models inline layouts only.': 'Cylinders ගාණ. TorqueLab එකේ දැනට තියෙන්නේ inline layouts විතරයි.',
  Bore: 'Bore',
  'Cylinder diameter. Together with stroke and cylinder count it sets the displacement.':
    'Cylinder එකේ විෂ්කම්භය. Stroke එකයි cylinders ගාණයි එක්ක මේකෙන් displacement එක තීරණය වෙනවා.',
  Stroke: 'Stroke',
  'Distance the piston travels from top to bottom dead centre. Longer strokes favour low-speed torque but raise piston speed.':
    'Piston එක top dead centre එකේ ඉඳන් bottom dead centre එකට යන දුර. Stroke එක දිග වෙද්දී low-speed torque එකට හොඳයි, ඒත් piston speed එක වැඩි වෙනවා.',
  'Compression ratio': 'Compression ratio',
  'Ratio of cylinder volume at BDC to TDC. Diesels need high compression so the air gets hot enough to ignite the fuel.':
    'BDC එකේදී cylinder volume එකයි TDC එකේදී cylinder volume එකයි අතර අනුපාතය. Diesel වලට වැඩි compression එකක් ඕන, එතකොටයි fuel එක පත්තු වෙන්න තරම් වාතය රත් වෙන්නේ.',
  'Max boost': 'Max boost',
  'Peak intake manifold pressure above atmospheric. More boost means more air mass — and more fuel can be burned cleanly.':
    'වායුගෝලයට වඩා වැඩි, උපරිම intake manifold pressure එක. Boost එක වැඩි වෙනවා කියන්නේ air mass එක වැඩියි — ඒ කියන්නේ තව fuel පිරිසිදුව පත්තු කරන්න පුළුවන්.',
  'Max rail pressure': 'Max rail pressure',
  'Highest pressure in the common rail. Higher pressure atomises fuel more finely for cleaner, faster combustion.':
    'Common rail එකේ උපරිම pressure එක. Pressure එක වැඩි වෙද්දී fuel එක තව සියුම් අංශු වෙනවා. ඒ නිසා combustion එක පිරිසිදුයි, වේගවත්.',
  'Injection events / cycle': 'Injection events / cycle',
  'Pilot, main and post injections per combustion cycle. Pilots soften combustion noise; posts help after-treatment.':
    'එක combustion cycle එකකට තියෙන pilot, main සහ post injections. Pilots වලින් combustion සද්දය අඩු වෙනවා; posts after-treatment එකට උදව් වෙනවා.',
  'Idle speed': 'Idle speed',
  'Target engine speed with no throttle input when warm.': 'රත් වුණාට පස්සේ, throttle එක අල්ලන්නේ නැතුව තියෙද්දී එන්ජිම දුවන්න ඕන speed එක.',
  Redline: 'Redline',
  'Maximum permitted engine speed. The ECU cuts fuel above this to protect the engine.':
    'ඉඩ දෙන උපරිම engine speed එක. එන්ජිම ආරක්ෂා කරන්න, මීට උඩින් ගියොත් ECU එක fuel එක කපනවා.',
  'EGT protection limit': 'EGT protection limit',
  'Exhaust gas temperature at which the ECU starts reducing fuel to protect the turbine and pistons.':
    'Turbine එකයි pistons ටිකයි ආරක්ෂා කරන්න ECU එක fuel එක අඩු කරන්න පටන් ගන්න exhaust gas temperature එක.',
  'Design torque limit': 'Design torque limit',
  'The torque the crankshaft, pistons, con-rods and driveline are built to carry continuously. The ECU torque limiter should stay below it; above it, mechanical stress passes 100%.':
    'Crankshaft, pistons, con-rods සහ driveline වලට දිගටම දරාගන්න හදලා තියෙන torque එක. ECU torque limiter එක මේකට අඩුවෙන් තියෙන්න ඕන; මේකට උඩින් ගියොත් mechanical stress එක 100% පනිනවා.',
  'Turbo compressor limit': 'Turbo compressor limit',
  'The most boost this compressor can physically produce. A boost target above it is simply never reached. (The rated "Max boost" is what the turbo is specified to run at in service.)':
    'මේ compressor එකට ඇත්තටම හදන්න පුළුවන් උපරිම boost එක. මේකට උඩින් තියෙන boost target එකකට කවදාවත් යන්නේ නැහැ. (Rated "Max boost" කියන්නේ සාමාන්‍ය පාවිච්චියේදී turbo එක දුවන්න නියම කරලා තියෙන අගය.)',
  'Injector capacity': 'Injector capacity',
  'The most fuel each injector can deliver per stroke at full rail pressure. Fuel requested above this is not injected — no calibration value can get past it.':
    'Rail pressure එක උපරිම වෙලාවේ එක injector එකකට stroke එකකට දෙන්න පුළුවන් වැඩිම fuel එක. මීට වඩා ඉල්ලන fuel inject වෙන්නේ නැහැ — කිසිම calibration අගයකට මේක පනින්න බැහැ.',
  'Rated power': 'Rated power',
  'Peak power the engine is specified to produce. Power = torque × engine speed.':
    'එන්ජිමෙන් ගන්න පුළුවන් කියලා නියම කරලා තියෙන උපරිම power එක. Power = torque × engine speed.',
  'Rated power at': 'Rated power at',
  'Engine speed at which rated power is reached.': 'Rated power එක එන engine speed එක.',
  'Peak torque': 'Peak torque',
  'Maximum twisting force at the crankshaft. Turbo-diesels deliver it across a broad low-RPM plateau.':
    'Crankshaft එකේ උපරිම ඇඹරෙන බලය. Turbo-diesels මේක පළල්, low-RPM පරාසයක් පුරා දෙනවා.',
  'Torque plateau from': 'Torque plateau එක පටන් ගන්නේ',
  'Engine speed where peak torque begins.': 'Peak torque එක පටන් ගන්න engine speed එක.',
  'Torque plateau to': 'Torque plateau එක ඉවර වෙන්නේ',
  'Engine speed where peak torque starts to fall away.': 'Peak torque එක අඩු වෙන්න පටන් ගන්න engine speed එක.',

  // components/learning/RelatedLessons.tsx
  'Learn more': 'තව ඉගෙනගන්න',
  'Lesson {1} · {2}': 'පාඩම {1} · {2}',
  '{1} min · interactive figure and quiz': 'මිනිත්තු {1} · වෙනස් කරලා බලන්න පුළුවන් figure එකක් සහ quiz එකක්',

  // components/learning/status.ts
  'Not started': 'පටන් ගත්තේ නැහැ',
  'In progress': 'කරගෙන යනවා',
  Completed: 'ඉවරයි',

  // app/projects/[projectId]/page.tsx
  'Project · My Projects': 'Project · මගේ Projects',

  // Used in several areas
  'Torque limiter': 'Torque limiter',
  'Limp mode': 'Limp mode',
  Torque: 'Torque',
  Power: 'Power',
  Boost: 'Boost',
  Smoke: 'Smoke',
  Stock: 'Stock',
  Modified: 'වෙනස් කරපු',
  'Chart channel': 'Chart එකේ පෙන්නන දේ',
  'No limiter active': 'Limiter එකක් වැඩ කරන්නේ නැහැ',
  'Limited by {1}': 'සීමා කරන්නේ {1}',
  Loss: 'අඩු වීමක්',
  Standard: 'සම්මත',
  'sea level': 'මුහුදු මට්ටම',
  'Hot day': 'රත් දවසක්',
  'Cold day': 'සීතල දවසක්',
  Altitude: 'කඳු උඩ',
  Pedal: 'Pedal',
  'Peak power': 'Peak power',
  Comparison: 'සැසඳීම',
  '{1} unit': '{1} unit එක',
  Fuel: 'Fuel',
  Dismiss: 'වහන්න',
  Active: 'තෝරලා',
  Displacement: 'Displacement',
  'Rail pressure': 'Rail pressure',
  'Stock calibration': 'Stock calibration',
  'Mystery fault': 'අභිරහස් දෝෂය',
  Raw: 'Raw',
  Wheel: 'Wheel',
  'Like for like': 'සමාන තත්ත්ව',
  'Conditions differ': 'තත්ත්ව වෙනස්',
  '{1}/{2} complete': '{1}/{2} ඉවරයි',
  Lessons: 'පාඩම්',
  'All lessons complete': 'ඔක්කොම පාඩම් ඉවරයි',
  Continue: 'දිගටම යන්න',
  Account: 'Account එකේ',
  'Loading projects…': 'Projects load වෙනවා…',
  'New project': 'අලුත් project එකක්',
  'Open My Projects': 'මගේ Projects අරින්න',
  Hide: 'හංගන්න',
  Delete: 'මකන්න',
  Injection: 'Injection',
  None: 'නැහැ',
  'Stock {1}': 'Stock {1}',
  Rename: 'නම වෙනස් කරන්න',
  Keep: 'තියාගන්න',
  'Save as v{1}': 'v{1} විදිහට save කරන්න',
  'Started from {1}': 'පටන් ගත්තේ {1} එකෙන්',
  'Engine off': 'Engine එක off',
  Running: 'දුවනවා',
  Start: 'Start',
  Calibration: 'Calibration',
  'Accelerator pedal': 'Accelerator pedal',
  Load: 'Load',
  Reset: 'Reset',
  Engine: 'Engine',
  Coolant: 'Coolant',
  Rail: 'Rail',
  'Crank angle, ° after top dead centre': 'Crank angle, ° top dead centre එකෙන් පස්සේ',
  Pause: 'Pause',
  Pressure: 'Pressure',
  'Peak pressure': 'Peak pressure',
  'Peak at': 'Peak එක එන්නේ',
  Exhaust: 'Exhaust',
  Lambda: 'Lambda',
  From: 'ඉඳන්',
  To: 'වෙනකම්',
  'Loading workspace…': 'Workspace එක load වෙනවා…',
  Cancel: 'එපා',
  'Open circuit': 'Open circuit',
  'Short to ground': 'Short to ground',
  'ECU reads': 'ECU එක කියවන්නේ',
  'Warning light': 'Warning light',
  Note: 'සටහන',
  'DRV-01': 'DRV-01',
  'Clutch theory & calculations': 'Clutch theory සහ ගණනය කිරීම්',
  '{1} · Learning Centre': '{1} · පාඩම්',
  'You will learn to': 'මේ පාඩමෙන් පස්සේ ඔයාට පුළුවන්',
  'In this lesson': 'මේ පාඩමේ',
  'Check your understanding': 'තේරුණාද බලමු',
  'Correct.': 'හරි.',
  'Not quite.': 'හරියටම හරි නැහැ.',
};
