import type { Pairs } from '../translate';

export const siSimulator: Pairs = {
  // components/simulator/ControlPanel.tsx
  Neutral: 'Neutral',
  'Free revving, no load': 'Load එකක් නැතුව rev කරනවා',
  Road: 'පාර',
  'Vehicle in gear on a flat road': 'Gear එක දාලා, සමතල පාරක',
  Heavy: 'බර',
  'Towing or climbing a steep hill': 'යමක් ඇදගෙන යනවා, නැත්නම් දරුණු කන්දක් නගිනවා',
  Dyno: 'Dyno',
  'Dyno holds a fixed engine speed': 'Dyno එකෙන් engine speed එක එකම අගයක තියාගන්නවා',
  Cranking: 'Crank වෙනවා',
  Controls: 'Controls',
  Stop: 'නවත්තන්න',
  'Modified calibration': 'වෙනස් කරපු calibration එක',
  'Dyno speed': 'Dyno speed',
  'Reset with coolant at ambient temperature': 'Coolant එක පිටත temperature එකට ගෙනල්ලා reset කරන්න',
  'Cold start': 'Cold start',
  'Keys: <1>I</1> ignition · <2>↑ ↓</2> pedal ±10% · <3>0</3> release · <4>F</4> full':
    'Keys: <1>I</1> ignition · <2>↑ ↓</2> pedal ±10% · <3>0</3> අතහරින්න · <4>F</4> සම්පූර්ණයෙන්',

  // components/simulator/EventLog.tsx
  'ECU event log': 'ECU event log',
  'Start the engine and press the pedal. Whenever the ECU limits fuel or protects the engine, it is explained here.':
    'Engine එක start කරලා pedal එක ඔබන්න. ECU එක fuel එක සීමා කරන හැම වෙලාවකම, එන්ජිම ආරක්ෂා කරන හැම වෙලාවකම, ඒ ගැන මෙතන පැහැදිලි කරනවා.',
  'Engine started': 'Engine එක start වුණා',
  'Engine stopped': 'Engine එක නැවතුණා',

  // components/simulator/LimiterPanel.tsx
  Mechanical: 'Mechanical',
  'Cylinder pressure (BMEP, timing advance) and engine speed vs design limits': 'Cylinder pressure (BMEP, timing advance) සහ engine speed, design limits එක්ක සසඳලා',
  Thermal: 'Thermal',
  'Exhaust gas temperature vs protection limit': 'Exhaust gas temperature එක protection limit එකත් එක්ක සසඳලා',
  Turbo: 'Turbo',
  'Boost vs turbocharger specification': 'Boost එක turbocharger specification එකත් එක්ක සසඳලා',
  'Estimated exhaust opacity': 'Exhaust එකේ දුම ගැන ඇස්තමේන්තුවක් (opacity)',
  'ECU limiters & stress': 'ECU limiters සහ stress',
  '100% = design limit (red mark). Indicators are simulated estimates.': '100% = design limit (රතු ලකුණ). මේ අගයන් simulate කරපු ඇස්තමේන්තු.',

  // components/simulator/LimitingFactors.tsx
  'Limiting factors': 'සීමා කරන දේවල්',
  'Start the engine to see what limits its torque.': 'Torque එක සීමා කරන්නේ මොකක්ද බලන්න engine එක start කරන්න.',
  "Torque the calibration's fuel request would make right now, before any limiter":
    'Calibration එක ඉල්ලන fuel එකෙන් දැන් හැදෙන්න තිබුණු torque එක, කිසිම limiter එකකට කලින්',
  Requested: 'ඉල්ලපු',
  Delivered: 'ලැබුණු',
  Withheld: 'අඩු කරපු',
  'Torque restricted by': 'Torque එක සීමා කරන්නේ',
  'No limiter is restricting torque — the engine makes what the calibration asks for.':
    'කිසිම limiter එකක් torque එක සීමා කරන්නේ නැහැ — calibration එක ඉල්ලන දේ එන්ජිම දෙනවා.',
  Timing: 'Timing',
  Asked: 'ඉල්ලුවේ',
  '−{1} mg fuel': '−{1} mg fuel',
  'Simulated estimate. “Indirect” factors limit air or efficiency rather than removing fuel.':
    'Simulate කරපු ඇස්තමේන්තුවක්. “Indirect” කියන ඒවා fuel එක අඩු කරන්නේ නැහැ, වාතය හරි efficiency එක හරි සීමා කරනවා.',

  // components/simulator/OperatingPointPanel.tsx
  'Operating point · map lookups': 'Operating point · map lookups',
  'Pedal demand fuel': 'Pedal එකෙන් ඉල්ලන fuel',
  'Injection quantity map': 'Injection quantity map එක',
  'Idle governor fuel': 'Idle governor fuel',
  'Closed-loop idle control': 'Closed-loop idle control',
  'Smoke-limit fuel': 'Smoke-limit fuel',
  'Air ÷ (14.5 × λmin {1})': 'Air ÷ (14.5 × λmin {1})',
  'Injected fuel': 'Inject කරපු fuel',
  'After all limiters': 'ඔක්කොම limiters වලට පස්සේ',
  'Air mass': 'Air mass',
  'Boost target / capacity': 'Boost target / capacity',
  'Boost map / turbo limit': 'Boost map / turbo limit',
  'Injection timing': 'Injection timing',
  'Optimum {1}°': 'Optimum {1}°',
  'Rail target / actual': 'Rail target / actual',
  'Rail pressure map': 'Rail pressure map එක',
  'Torque limit / actual': 'Torque limit / actual',

  // components/simulator/SimulatorView.tsx
  'Run the {1} on the calibration “{2}”.': '{1} එක “{2}” calibration එකෙන් දුවවන්න.',
  'Run the {1} on its stock calibration.': '{1} එක ඒකේ stock calibration එකෙන් දුවවන්න.',
  'Every output comes from a simplified physical model and is a <1>simulated estimate</1>, not a measurement.':
    'හැම output එකක්ම එන්නේ සරල කරපු physical model එකකින්. ඒවා <1>simulate කරපු ඇස්තමේන්තු</1>, මිනුම් නෙවෙයි.',
  Instruments: 'Instruments',
  '× 1000 on scale': 'Scale එකේ × 1000',
  'Target {1}': 'Target {1}',
  'Limit {1}': 'Limit {1}',
  '{1} mg/stroke': '{1} mg/stroke',
  'Cold — idle raised': 'සීතලයි — idle එක වැඩි කරලා',
  'Thermostat {1}': 'Thermostat {1}',
  'g/kWh': 'g/kWh',
  'Lower is better': 'අඩු වෙන තරමට හොඳයි',
  'Opacity estimate': 'Opacity ඇස්තමේන්තුවක්',
  'Common-rail fuel pressure — actual vs map target.': 'Common-rail fuel pressure — ඇත්ත අගය සහ map target එක.',
  'Live trends · last 30 s': 'Live trends · අන්තිම 30 s',
  Simulated: 'Simulate කරපු',
  'Drive the engine with faults and read the codes the ECU sets.': 'දෝෂ එක්ක engine එක දුවවලා, ECU එක දාන codes කියවන්න.',
  'The readouts above — lambda, boost, timing, EGT — are explained step by step in these lessons.':
    'උඩ තියෙන අගයන් — lambda, boost, timing, EGT — මේ පාඩම්වල පියවරෙන් පියවර පැහැදිලි කරනවා.',
  'TorqueLab uses a simplified, educational engine model. Values are internally consistent estimates for learning how calibration parameters interact — they are not predictions for any real engine and must not be used to calibrate a vehicle.':
    'TorqueLab එක පාවිච්චි කරන්නේ ඉගෙනගන්න සරල කරපු engine model එකක්. අගයන් එකිනෙකට ගැළපෙන ඇස්තමේන්තු, calibration parameters එකිනෙකට බලපාන හැටි ඉගෙනගන්න. ඒවා කිසිම ඇත්ත එන්ජිමක් ගැන අනාවැකි නෙවෙයි, වාහනයක් calibrate කරන්න පාවිච්චි කරන්නම එපා.',

  // components/simulator/TrendChart.tsx
  'Trend of the last {1} seconds, sampled at {2} Hz': 'අන්තිම තත්පර {1} ගැන trend එක, {2} Hz වලින් අරගත්තු',

  // components/simulator/cylinder/CycleChart.tsx
  'Cylinder volume, cm³': 'Cylinder volume, cm³',
  'Typical limit': 'සාමාන්‍ය සීමාව',
  'Burn starts': 'පත්තු වෙන්න පටන් ගන්නවා',
  'Shaded area = work per cycle': 'පාට කරපු කොටස = එක cycle එකක වැඩ',
  'Heat release, J/°': 'Heat release, J/°',
  'Cylinder pressure against {1}. Peak {2} at {3}° after top dead centre.': 'Cylinder pressure එක, {1} අනුව. උපරිමය {2}, top dead centre එකෙන් {3}° කට පස්සේ.',
  'crank angle': 'crank angle',
  'Cylinder pressure chart. The engine is stopped.': 'Cylinder pressure chart එක. Engine එක නවත්තලා.',

  // components/simulator/cylinder/CylinderAnimation.tsx
  'Cutaway of one cylinder on the {1} stroke': 'එක cylinder එකක ඇතුළ, {1} stroke එකේදී',

  // components/simulator/cylinder/CylinderPanel.tsx
  'Inside the cylinder': 'Cylinder එක ඇතුළේ',
  'Turn the crank by hand': 'Crank එක අතින් කරකවන්න',
  '{1} stroke, {2} degrees from firing top dead centre': '{1} stroke එක, firing top dead centre එකෙන් degrees {2}',
  Play: 'Play',
  'Play at {1} of real speed': 'ඇත්ත වේගයෙන් {1} කින් play කරන්න',
  '{1} speed': 'වේගය {1}',
  'Your calibration': 'ඔයාගේ calibration එක',
  'Stock, same speed and pedal': 'Stock, එකම speed එක සහ pedal එක',
  'Compression only': 'Compression විතරයි',
  'Compare stock': 'Stock එකත් එක්ක සසඳන්න',
  'Crank angle': 'Crank angle',
  'p–V loop': 'p–V loop',
  'Injection starts': 'Injection එක පටන් ගන්නේ',
  'Work per cycle': 'එක cycle එකක වැඩ',
  'Half burned at': 'භාගයක් පත්තු වෙලා ඉවර',
  'Peak gas temp': 'Peak gas temp',
  'Pressure rise': 'Pressure rise',
  'Heat kept in gas': 'Gas එකේ ඉතුරු වෙන රස්නෙ',

  // data/simulator/cylinder.ts
  'Start the engine to see the pressure curve': 'Pressure curve එක බලන්න engine එක start කරන්න',
  'Every push on the piston comes from gas pressure. Once the engine turns, this shows how that pressure builds and falls.':
    'Piston එකට එන හැම තල්ලුවක්ම එන්නේ gas pressure එකෙන්. එන්ජිම කැරකෙන්න පටන් ගත්තාම ඒ pressure එක වැඩි වෙලා අඩු වෙන හැටි මෙතන පේනවා.',
  'No fuel: the air is only being squeezed': 'Fuel නැහැ: වාතය තද වෙනවා විතරයි',
  'The piston compresses the air, and the air pushes back almost as hard on the way down. The pushes cancel out, so the engine makes no torque.':
    'Piston එක වාතය තද කරනවා, පහළට යද්දී වාතයත් ඒ වගේම බලයකින් ආපහු තල්ලු කරනවා. තල්ලු දෙක එකිනෙකට කැපෙනවා, ඒ නිසා එන්ජිමෙන් torque එකක් එන්නේ නැහැ.',
  'The push lands at the right moment': 'තල්ලුව එන්නේ හරියටම හරි වෙලාවට',
  'Pressure peaks just after top dead centre. The piston has started to move down and the crank has some leverage, so more of the heat becomes torque.':
    'Pressure එක උපරිම වෙන්නේ top dead centre එකෙන් පොඩ්ඩක් පස්සේ. Piston එක පහළට යන්න පටන් අරගෙන, crank එකට leverage එකක් තියෙනවා. ඒ නිසා රස්නෙන් වැඩි කොටසක් torque වෙනවා.',
  'Burning too early': 'ඕනවට වඩා කලින් පත්තු වෙනවා',
  'Pressure climbs while the piston is still coming up, so the gas fights the crank. The peak is higher and hotter, but torque falls. The engine works harder for less.':
    'Piston එක තාම උඩට එද්දීම pressure එක වැඩි වෙනවා. ඒ නිසා gas එක crank එකට විරුද්ධව තල්ලු කරනවා. Peak එක වැඩියි, රස්නෙත් වැඩියි, ඒත් torque එක අඩු වෙනවා. එන්ජිම වැඩිපුර මහන්සි වෙලා අඩුවෙන් දෙනවා.',
  'Burning too late': 'ඕනවට වඩා පරක්කු වෙලා පත්තු වෙනවා',
  'The piston is already moving away when the fuel burns. The gas has more room, so pressure stays low. Torque falls and more heat leaves through the exhaust.':
    'Fuel එක පත්තු වෙද්දී piston එක දැනටමත් පහළට යනවා. Gas එකට ඉඩ වැඩියි, ඒ නිසා pressure එක අඩුවෙන්ම තියෙනවා. Torque එක අඩු වෙනවා, වැඩිපුර රස්නෙ exhaust එකෙන් පිට වෙනවා.',
  Intake: 'Intake',
  'The intake valve is open and the piston draws in fresh air.': 'Intake valve එක ඇරිලා, piston එක අලුත් වාතය ඇතුළට අදිනවා.',
  Compression: 'Compression',
  'Both valves are shut. Squeezing the air makes it hot enough to light diesel.': 'Valves දෙකම වහලා. වාතය තද කළාම diesel පත්තු වෙන්න තරම් රත් වෙනවා.',
  'Burning fuel raises the pressure and pushes the piston down.': 'Fuel එක පත්තු වෙලා pressure එක වැඩි වෙනවා, piston එක පහළට තල්ලු වෙනවා.',
  'The exhaust valve is open and the piston pushes the burnt gas out.': 'Exhaust valve එක ඇරිලා, piston එක පිච්චුණු gas එක එළියට තල්ලු කරනවා.',
  'Highest gas pressure in the cylinder during one cycle.': 'එක cycle එකකදී cylinder එකේ එන වැඩිම gas pressure එක.',
  'Where the highest pressure falls. A little after top dead centre gives the most torque.':
    'වැඩිම pressure එක එන තැන. Top dead centre එකෙන් පොඩ්ඩක් පස්සේ ආවොත් වැඩියෙන්ම torque එනවා.',
  'When the injector opens, from the injection timing map.': 'Injector එක ඇරෙන වෙලාව, injection timing map එකෙන්.',
  'When the fuel starts to burn. It takes about half a millisecond to heat up and light.':
    'Fuel එක පත්තු වෙන්න පටන් ගන්න වෙලාව. රත් වෙලා පත්තු වෙන්න millisecond භාගයක් විතර යනවා.',
  'Energy the gas gives the piston in one cycle. It equals the area inside the pressure–volume loop.':
    'එක cycle එකකදී gas එකෙන් piston එකට දෙන energy එක. Pressure–volume loop එක ඇතුළේ කොටසට සමානයි.',
  'Angle by which half of the heat has been released.': 'රස්නෙන් භාගයක් පිට වෙලා ඉවර වෙන angle එක.',
  'Highest average gas temperature. The flame itself is hotter. Higher means more NOx.':
    'Gas එකේ වැඩිම සාමාන්‍ය temperature එක. ගින්දර ඊටත් වඩා රත්. වැඩි වෙන්න වෙන්න NOx වැඩියි.',
  'Fastest pressure rise. A steeper rise makes the diesel knock louder.': 'Pressure එක වේගයෙන්ම වැඩි වෙන තැන. ඒක වේගවත් වෙන්න වෙන්න diesel එකේ knock සද්දය වැඩියි.',
  'Share of the fuel’s energy that stays in the gas. The rest is lost to the cylinder walls or never burns.':
    'Fuel එකේ energy එකෙන් gas එකේ ඉතුරු වෙන කොටස. ඉතුරු ටික cylinder walls වලට යනවා, නැත්නම් පත්තු වෙන්නේම නැහැ.',
};
