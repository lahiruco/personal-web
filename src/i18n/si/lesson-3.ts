import type { Pairs } from '../translate';

export const siLesson3: Pairs = {
  // data/learning/lessons.ts 3
  'Name the main parts of a common-rail system': 'Common-rail system එකක ප්‍රධාන කොටස් නම් කරන්න',
  'Explain how rail pressure and pulse length set the injected quantity': 'Rail pressure එකෙනුයි pulse length එකෙනුයි inject වෙන ප්‍රමාණය තීරණය වෙන හැටි පැහැදිලි කරන්න',
  'Describe why higher pressure gives finer atomisation': 'Pressure එක වැඩි වෙද්දී fuel එක තව සියුම් අංශු (atomisation) වෙන්නේ ඇයි කියලා විස්තර කරන්න',
  'The parts': 'කොටස්',
  'A **high-pressure pump**, driven by the engine, pushes fuel into the **rail** — a thick steel tube shared by every injector. A **rail pressure sensor** reports the pressure, and a **pressure control valve** or metering unit lets the ECU hold it at a target, typically 250 to over 2000 bar.':
    'එන්ජිමෙන් කරකැවෙන **high-pressure pump** එකක් fuel එක **rail** එකට තල්ලු කරනවා — ඒ කියන්නේ හැම injector එකකටම පොදු, ඝන steel tube එකක්. **Rail pressure sensor** එක pressure එක කියනවා. **Pressure control valve** එකකින් හරි metering unit එකකින් හරි ECU එකට ඒක target එකක තියාගන්න පුළුවන්, සාමාන්‍යයෙන් 250 ඉඳන් 2000 bar ට වැඩි වෙනකම්.',
  'Each **injector** is connected to the rail and opened electrically by the ECU. Because pressure is always waiting in the rail, injection is independent of engine speed: the ECU chooses the timing and quantity of every injection freely.':
    'හැම **injector** එකක්ම rail එකට සම්බන්ධයි, ඒවා විදුලියෙන් අරින්නේ ECU එක. Rail එකේ හැම වෙලාවෙම pressure එක ලෑස්ති නිසා injection එක engine speed එක මත රඳා පවතින්නේ නැහැ: හැම injection එකකම වෙලාවයි ප්‍රමාණයයි ECU එකට නිදහසේ තෝරන්න පුළුවන්.',
  'Pressure is made and stored separately; the ECU just opens the injectors.': 'Pressure එක හදලා තියාගන්නේ වෙනම; ECU එක කරන්නේ injectors අරින එක විතරයි.',
  'Pressure × time = fuel': 'Pressure × වෙලාව = fuel',
  'How much fuel comes out depends on two things the ECU controls: the **rail pressure** (how hard fuel is pushed through the nozzle holes) and the **pulse length** (how long the injector stays open).':
    'කොච්චර fuel එකක් එළියට එනවද කියන එක ECU එක පාලනය කරන දේවල් දෙකක් මත තීරණය වෙනවා: **rail pressure** (nozzle holes හරහා fuel එක තල්ලු වෙන තද) සහ **pulse length** (injector එක ඇරිලා තියෙන වෙලාව).',
  'Try it in the figure. Doubling the pulse roughly doubles the fuel. Raising the pressure also increases it — but only with the square root of the pressure, so four times the pressure gives about twice the flow.':
    'Figure එකේ කරලා බලන්න. Pulse එක දෙගුණ කළාම fuel එකත් දෙගුණයක් විතර වෙනවා. Pressure එක වැඩි කළාමත් වැඩි වෙනවා — ඒත් pressure එකේ square root එකත් එක්ක විතරයි. ඒ නිසා pressure එක හතර ගුණයක් කළාම flow එක දෙගුණයක් විතර.',
  'Because of this, the ECU works backwards: it decides the fuel quantity it wants, looks up the rail pressure target, and calculates the pulse length that delivers that quantity at the measured pressure.':
    'මේ නිසා ECU එක වැඩ කරන්නේ ආපස්සට: ඕන fuel ප්‍රමාණය තීරණය කරලා, rail pressure target එක map එකෙන් බලලා, මැනපු pressure එකේදී ඒ ප්‍රමාණය දෙන්න ඕන pulse length එක ගණනය කරනවා.',
  'Flow through each hole follows Bernoulli: velocity v = √(2Δp/ρ), mass flow ṁ = C_d·A·ρ·v. Δp is rail pressure minus cylinder pressure, ρ ≈ 832 kg/m³ for diesel and C_d ≈ 0.7.':
    'හැම hole එකක් හරහාම flow එක Bernoulli අනුව වෙනවා: velocity v = √(2Δp/ρ), mass flow ṁ = C_d·A·ρ·v. Δp කියන්නේ rail pressure එකෙන් cylinder pressure එක අඩු කළාම එන එක, diesel වලට ρ ≈ 832 kg/m³, C_d ≈ 0.7.',
  'Real injectors have an opening delay: the needle takes around a tenth of a millisecond to lift. Very short pulses deliver almost nothing, which is why tiny pilot injections need careful calibration.':
    'ඇත්ත injectors වලට ඇරෙන්න පොඩි පමාවක් තියෙනවා: needle එක උස්සන්න millisecond එකකින් දහයෙන් පංගුවක් විතර යනවා. ගොඩක් කෙටි pulses වලින් එන්නේ නැති තරම්. පොඩි pilot injections පරිස්සමෙන් calibrate කරන්න ඕන ඒකයි.',
  'Fuel quantity rises with pulse length and with the square root of pressure.':
    'Fuel ප්‍රමාණය වැඩි වෙන්නේ pulse length එකත් එක්ක සහ pressure එකේ square root එකත් එක්ක.',
  'Why such high pressure?': 'මෙච්චර වැඩි pressure එකක් ඇයි?',
  'At 1800 bar fuel leaves the nozzle at over 600 m/s and shatters into droplets around a hundredth of a millimetre across. Small droplets evaporate and mix with air quickly, so the fuel burns fully and cleanly.':
    '1800 bar වලදී fuel එක nozzle එකෙන් පිට වෙන්නේ 600 m/s ටත් වැඩියෙන්. ඒක millimetre එකකින් සියයෙන් පංගුවක් විතර පොඩි droplets වලට කැඩෙනවා. පොඩි droplets ඉක්මනට වාෂ්ප වෙලා වාතයත් එක්ක මිශ්‍ර වෙනවා. ඒ නිසා fuel එක සම්පූර්ණයෙන්, පිරිසිදුව පත්තු වෙනවා.',
  'Low rail pressure gives bigger droplets, slower mixing, more smoke and less power — one reason a weak pressure regulator causes the symptoms you can explore in the Diagnostics module.':
    'Rail pressure එක අඩු වුණාම droplets ලොකුයි, මිශ්‍ර වෙන්නේ හෙමින්, දුම වැඩියි, power එක අඩුයි — දුර්වල pressure regulator එකකින් Diagnostics කොටසේ බලන්න පුළුවන් ලක්ෂණ එන්න එක හේතුවක් මේක.',
  'The ECU raises pressure with load: low at idle (quiet, less pump work), high at full load (clean, fast combustion).':
    'Load එකත් එක්ක ECU එක pressure එක වැඩි කරනවා: idle එකේදී අඩුයි (සද්දය අඩුයි, pump එකට වැඩ අඩුයි), full load එකේදී වැඩියි (පිරිසිදු, වේගවත් combustion).',
  'Higher rail pressure → faster spray → finer droplets → cleaner combustion.': 'Rail pressure එක වැඩියි → spray එක වේගවත් → droplets සියුම් → combustion එක පිරිසිදුයි.',
  'Several injections per cycle': 'එක cycle එකකදී injections කිහිපයක්',
  'Electronic control lets the ECU split each cycle’s fuel into several shots. A small **pilot** injection before the main one softens the combustion knock that makes diesels noisy. Small **post** injections after it can help clean up soot or heat the exhaust after-treatment.':
    'Electronic control එක නිසා ECU එකට එක cycle එකක fuel එක කොටස් කිහිපයකට බෙදන්න පුළුවන්. Main එකට කලින් දෙන පොඩි **pilot** injection එකකින් diesel වල සද්දය හදන combustion knock එක අඩු වෙනවා. ඊට පස්සේ දෙන පොඩි **post** injections වලින් soot අඩු කරන්න, exhaust after-treatment එක රත් කරන්න උදව් වෙනවා.',
  'Common rail enables pilot, main and post injections every cycle.': 'Common rail එක නිසා හැම cycle එකකදීම pilot, main සහ post injections දෙන්න පුළුවන්.',
  'What stores the high-pressure fuel shared by all injectors?': 'හැම injector එකකටම පොදු high-pressure fuel එක තියාගන්නේ මොකේද?',
  'The tank': 'Tank එකේ',
  'The rail': 'Rail එකේ',
  'The lift pump': 'Lift pump එකේ',
  'The return line': 'Return line එකේ',
  'The common rail is the shared high-pressure reservoir — hence the name.': 'Common rail එක කියන්නේ හැමෝටම පොදු high-pressure ගබඩාව — නමත් එන්නේ ඒකෙන්.',
  'Rail pressure is quadrupled with the same pulse length. The fuel delivered roughly…':
    'Pulse length එක එකම තියලා rail pressure එක හතර ගුණයක් කරනවා. එන fuel එක ආසන්න වශයෙන්…',
  'Stays the same': 'එහෙමම තියෙනවා',
  Doubles: 'දෙගුණයක් වෙනවා',
  Quadruples: 'හතර ගුණයක් වෙනවා',
  Halves: 'භාගයක් වෙනවා',
  'Flow follows the square root of pressure difference: √4 = 2.': 'Flow එක යන්නේ pressure වෙනසේ square root එකත් එක්ක: √4 = 2.',
  'Why do very short pulses deliver almost no fuel?': 'ගොඩක් කෙටි pulses වලින් fuel නැති තරම් වෙන්නේ ඇයි?',
  'The rail pressure drops to zero': 'Rail pressure එක බිංදුවට බහිනවා',
  'The injector needle needs time to lift before fuel flows': 'Fuel එක එන්න කලින් injector needle එකට උස්සෙන්න වෙලාවක් යනවා',
  'The ECU ignores short pulses': 'ECU එක කෙටි pulses ගණන් ගන්නේ නැහැ',
  'Diesel is too thick': 'Diesel උකු වැඩියි',
  'The opening delay uses up part of the pulse before the needle lifts.': 'Needle එක උස්සෙන්න කලින්ම pulse එකෙන් කොටසක් opening delay එකට යනවා.',
  'What does higher rail pressure mainly improve?': 'Rail pressure එක වැඩි වුණාම ප්‍රධාන වශයෙන්ම හොඳ වෙන්නේ මොකක්ද?',
  'Atomisation and mixing': 'Atomisation එකයි මිශ්‍ර වෙන එකයි',
  'Turbo spool': 'Turbo spool එක',
  'Battery voltage': 'Battery voltage එක',
  'Faster spray breaks into finer droplets that mix and burn more completely.':
    'Spray එක වේගවත් වෙද්දී තව සියුම් droplets වලට කැඩෙනවා. ඒවා හොඳට මිශ්‍ර වෙලා සම්පූර්ණයෙන් වගේ පත්තු වෙනවා.',
  'What is a pilot injection used for?': 'Pilot injection එකක් පාවිච්චි කරන්නේ මොකටද?',
  'Priming the fuel filter': 'Fuel filter එක prime කරන්න',
  'Softening combustion noise before the main injection': 'Main injection එකට කලින් combustion සද්දය අඩු කරන්න',
  'Cooling the injector': 'Injector එක සීතල කරන්න',
  'Measuring rail pressure': 'Rail pressure එක මනින්න',
  'A small early shot starts combustion gently so the main injection doesn’t burn all at once.':
    'කලින් දෙන පොඩි shot එකකින් combustion එක හෙමින් පටන් ගන්නවා. ඒ නිසා main injection එක එකපාරටම පත්තු වෙන්නේ නැහැ.',
  'Inspect the rail pressure target map.': 'Rail pressure target map එක බලන්න.',
  'Try the weak pressure regulator scenario (P0087).': 'දුර්වල pressure regulator scenario එක (P0087) කරලා බලන්න.',
};
