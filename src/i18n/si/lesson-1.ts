import type { Pairs } from '../translate';

export const siLesson1: Pairs = {
  // data/learning/lessons.ts 1
  'Describe the input → decision → output loop an ECU runs many times a second': 'ECU එකක් තත්පරයකට වාර ගාණක් කරන input → තීරණය → output loop එක විස්තර කරන්න',
  'Explain how a sensor turns a temperature or pressure into a voltage':
    'Sensor එකක් temperature එකක් හරි pressure එකක් හරි voltage එකක් කරන්නේ කොහොමද කියලා පැහැදිලි කරන්න',
  'Recognise how an ECU spots a broken circuit and what it does next': 'කැඩුණු circuit එකක් ECU එක අඳුරගන්නේ කොහොමද, ඊට පස්සේ මොකද කරන්නේ කියලා හඳුනාගන්න',
  'A computer that runs the engine': 'එන්ජිම දුවවන පරිගණකය',
  'The **engine control unit (ECU)** is a small, rugged computer bolted somewhere near the engine. It decides how much fuel to inject, when to inject it, how much boost the turbo should make and dozens of other things — continuously, while the engine runs.':
    '**Engine control unit (ECU)** එක කියන්නේ එන්ජිම ළඟ කොහේ හරි සවි කරලා තියෙන පොඩි, ශක්තිමත් පරිගණකයක්. කොච්චර fuel එකක් inject කරන්න ඕනද, ඒක කොයි වෙලාවෙද කරන්න ඕන, turbo එකෙන් කොච්චර boost එකක් හදන්න ඕනද කියලා තීරණය කරන්නේ මේකෙන්. එන්ජිම දුවන මුළු කාලෙම, නවතින්නේ නැතුව, තව දේවල් දුසිම් ගාණක් ගැනත් ඒක තීරණ ගන්නවා.',
  'Inside are the same building blocks as any computer: a **microcontroller** that runs the software, **memory** that holds the program and the calibration tables, **input circuits** that read sensors, and **output drivers** strong enough to switch injectors, valves and relays.':
    'ඇතුළේ තියෙන්නේ ඕනම පරිගණකයක තියෙන කොටස්මයි: software එක දුවවන **microcontroller** එකක්, program එකයි calibration tables ටිකයි තියාගන්න **memory** එකක්, sensors කියවන **input circuits**, සහ injectors, valves, relays on/off කරන්න තරම් ශක්තිමත් **output drivers**.',
  'Every modern engine depends on it. Without the ECU a common-rail diesel would not run at all: nothing would open the injectors.':
    'අද තියෙන හැම එන්ජිමක්ම රඳා පවතින්නේ මේක උඩ. ECU එක නැතුව common-rail diesel එකක් කොහෙත්ම දුවන්නේ නැහැ. මොකද injectors අරින්න වෙන කිසි දෙයක් නැහැ.',
  'Program and calibration usually live in separate flash regions. The program is the logic (the "how"); the calibration is thousands of numbers — maps, curves and constants — that tune that logic to one engine (the "how much"). Calibration engineers change the second without touching the first.':
    'Program එකයි calibration එකයි සාමාන්‍යයෙන් තියෙන්නේ flash memory එකේ වෙන වෙනම කොටස් දෙකක. Program එක කියන්නේ logic එක ("කොහොමද" කියන එක). Calibration එක කියන්නේ ඒ logic එක එක එන්ජිමකට ගළපන ඉලක්කම් දහස් ගාණක් — maps, curves සහ constants ("කොච්චරද" කියන එක). Calibration engineers ලා පළවෙනි එකට අත තියන්නේ නැතුව දෙවෙනි එක වෙනස් කරනවා.',
  'Injector drivers are a special case: a solenoid injector needs a high-voltage boost phase (often 48–90 V) to open fast, then a lower hold current. The ECU generates this itself.':
    'Injector drivers ටිකක් විශේෂයි. Solenoid injector එකක් ඉක්මනට ඇරෙන්න නම් high-voltage boost phase එකක් (බොහෝවිට 48–90 V) ඕන. ඊට පස්සේ ඇරිලා තියාගන්න ඊට වඩා අඩු hold current එකක් ඇති. මේක හදාගන්නෙත් ECU එකෙන්මයි.',
  'The ECU is software (logic) plus calibration (numbers) running on rugged hardware.':
    'ECU එක කියන්නේ ශක්තිමත් hardware එකක දුවන software (logic) සහ calibration (ඉලක්කම්).',
  'Read, decide, act — over and over': 'කියවනවා, තීරණය කරනවා, ක්‍රියා කරනවා — ආයෙත් ආයෙත්',
  'The ECU runs a loop. It **reads** its sensors (pedal, air pressure, temperatures, engine speed), **decides** what the engine needs using its calibration tables, and **acts** through actuators (injectors, the turbo’s vanes, the rail pressure valve, the cooling fan).':
    'ECU එක දුවවන්නේ loop එකක්. ඒක sensors (pedal, air pressure, temperatures, engine speed) **කියවනවා**. Calibration tables බලලා එන්ජිමට මොනවද ඕන කියලා **තීරණය කරනවා**. ඊට පස්සේ actuators (injectors, turbo එකේ vanes, rail pressure valve එක, cooling fan එක) හරහා **ක්‍රියා කරනවා**.',
  'Fast tasks — like timing each injection to the crankshaft — run every engine cycle. Slower ones, like checking the coolant temperature, run every few milliseconds. Either way, it is far faster than anything you would notice.':
    'වේගවත් වැඩ, උදාහරණයක් විදිහට හැම injection එකක්ම crankshaft එකට ගළපලා timing කරන එක, හැම engine cycle එකකදීම වෙනවා. Coolant temperature එක බලනවා වගේ හෙමින් කරන වැඩ milliseconds කිහිපයකට සැරයක් වෙනවා. කොහොම වුණත් මේ ඔක්කොම වෙන්නේ අපිට දැනෙනවටත් වඩා ගොඩක් වේගයෙන්.',
  'Move the coolant temperature in the figure and watch the ECU’s decisions change: a cold engine gets a higher idle speed and earlier injection; a hot one gets the fan.':
    'Figure එකේ coolant temperature එක වෙනස් කරලා, ECU එකේ තීරණ වෙනස් වෙන හැටි බලන්න. එන්ජිම සීතල නම් idle speed එක වැඩි කරනවා, injection එකත් කලින් කරනවා. රත් වෙලා නම් fan එක දානවා.',
  'Sensors in, tables consulted, actuators out — many times a second.': 'Sensors කියවනවා, tables බලනවා, actuators වැඩ කරවනවා — තත්පරයකට වාර ගාණක්.',
  'How a sensor talks to the ECU': 'Sensor එකක් ECU එකත් එක්ක කතා කරන්නේ කොහොමද?',
  'Most engine sensors send a **voltage** between 0 and 5 V. The ECU supplies a steady 5 V reference; the sensor turns its measurement into a share of it. A pressure sensor might give 0.5 V at its lowest reading and 4.5 V at its highest.':
    'එන්ජිමේ තියෙන sensors වැඩි හරියක් එවන්නේ 0 ත් 5 V ත් අතර **voltage** එකක්. ECU එකෙන් වෙනස් නොවෙන 5 V reference එකක් දෙනවා. Sensor එක තමන් මනින අගය අනුව ඒකෙන් කොටසක් ආපහු එවනවා. උදාහරණයක් විදිහට, pressure sensor එකක් අඩුම අගයේදී 0.5 V ත්, වැඩිම අගයේදී 4.5 V ත් දෙන්න පුළුවන්.',
  'Temperature sensors are usually **NTC thermistors**: their resistance falls as they get hotter. Wired under a pull-up resistor, a cold sensor gives a high voltage and a hot one a low voltage — the opposite of what you might expect.':
    'Temperature sensors සාමාන්‍යයෙන් **NTC thermistors**. ඒවා රත් වෙද්දී resistance එක අඩු වෙනවා. Pull-up resistor එකක් යටින් wire කරලා තියෙන නිසා, සීතල sensor එකකින් වැඩි voltage එකකුත්, රත් වුණු එකකින් අඩු voltage එකකුත් එනවා — අපි හිතන එකේ අනිත් පැත්ත.',
  'The ECU knows each sensor’s **transfer function** — the rule linking voltage to temperature or pressure — and converts the voltage back into a value.':
    'ECU එක හැම sensor එකකම **transfer function** එක දන්නවා. ඒ කියන්නේ voltage එකයි, temperature එක හරි pressure එක හරි අතර තියෙන සම්බන්ධය. ඒකෙන් තමයි voltage එක ආයෙත් අගයකට හරවගන්නේ.',
  'Keeping the useful signal between about 0.5 and 4.5 V is deliberate: it leaves room at both ends to detect faults. A reading near 0 V or 5 V cannot be a real measurement, so it must be a wiring problem.':
    'ඇත්ත signal එක 0.5 ත් 4.5 V ත් අතර විතර තියාගන්නේ හිතාමතාමයි. එතකොට දෝෂ අඳුරගන්න දෙපැත්තෙම ඉඩක් ඉතුරු වෙනවා. 0 V ළඟ හරි 5 V ළඟ හරි reading එකක් ඇත්ත මිනුමක් වෙන්න බැහැ, ඒ නිසා ඒක wiring ප්‍රශ්නයක් වෙන්නම ඕන.',
  'Fast signals such as crankshaft and camshaft position come from toothed wheels and are read as pulse timing, not voltage level.':
    'Crankshaft සහ camshaft position වගේ වේගවත් signals එන්නේ දැති තියෙන රෝදවලින් (toothed wheels). ඒවා කියවන්නේ voltage level එකෙන් නෙවෙයි, pulse timing එකෙන්.',
  'A sensor reports a voltage; the ECU converts it back with a known rule.': 'Sensor එක එවන්නේ voltage එකක්. ECU එක තමන් දන්න නීතියකින් ඒක ආයෙත් අගයකට හරවනවා.',
  'When a signal goes wrong': 'Signal එකක් වැරදුණාම මොකද වෙන්නේ?',
  'Set the wiring in the figure to **Open circuit**. The voltage jumps to almost 5 V — outside the range a working sensor can produce. The ECU flags the circuit as faulty, stops trusting the reading and uses a **substitute value** instead (here 80 °C). It switches the fan on to be safe and lights the warning lamp.':
    'Figure එකේ wiring එක **Open circuit** වලට දාන්න. Voltage එක එකපාරටම 5 V ළඟටම පනිනවා. වැඩ කරන sensor එකකට දෙන්න පුළුවන් පරාසයෙන් ඒක පිට. ECU එක ඒ circuit එකේ දෝෂයක් තියෙනවා කියලා සලකුණු කරනවා, reading එක විශ්වාස කරන එක නවත්තනවා, ඒ වෙනුවට **substitute value** එකක් (මෙතන 80 °C) පාවිච්චි කරනවා. ආරක්ෂාවට fan එක දානවා, warning lamp එකත් පත්තු කරනවා.',
  'This is the core of on-board diagnostics: every input is checked for plausibility, every fault gets a code, and the ECU keeps the engine running safely with what it has. The Diagnostics module lets you break sensors and watch exactly this happen.':
    'On-board diagnostics වල හරය මේක තමයි: හැම input එකක්ම ඇත්ත වෙන්න පුළුවන් එකක්ද කියලා බලනවා, හැම දෝෂයකටම code එකක් දෙනවා, තියෙන දේවලින් ECU එක එන්ජිම ආරක්ෂිතව දිගටම දුවවනවා. Diagnostics කොටසේදී sensors කඩලා, හරියටම මේක වෙන හැටි බලන්න පුළුවන්.',
  'Out-of-range voltage → fault code → substitute value → safe operation.': 'පරාසයෙන් පිට voltage එකක් → fault code එකක් → substitute value එකක් → ආරක්ෂිතව දුවනවා.',
  'What is the difference between an ECU’s program and its calibration?': 'ECU එකක program එකයි calibration එකයි අතර වෙනස මොකක්ද?',
  'There is none — they are the same file': 'වෙනසක් නැහැ — දෙකම එකම file එක',
  'The program is the logic; the calibration is the numbers that tune that logic to an engine':
    'Program එක තමයි logic එක. Calibration එක තමයි ඒ logic එක එන්ජිමකට ගළපන ඉලක්කම්',
  'The calibration runs on a separate computer': 'Calibration එක දුවන්නේ වෙනම පරිගණකයක',
  'The program is only used during start-up': 'Program එක පාවිච්චි වෙන්නේ start කරද්දී විතරයි',
  'The software holds the logic; maps, curves and constants (the calibration) adapt it to one engine.':
    'Logic එක තියෙන්නේ software එකේ. Maps, curves සහ constants (calibration එක) ඒක එක එන්ජිමකට ගළපනවා.',
  'A healthy NTC coolant sensor on a cold engine gives…': 'සීතල එන්ජිමක, හොඳට වැඩ කරන NTC coolant sensor එකකින් එන්නේ…',
  'A low voltage': 'අඩු voltage එකක්',
  'Exactly 2.5 V': 'හරියටම 2.5 V',
  'A high voltage': 'වැඩි voltage එකක්',
  'No voltage at all': 'කිසිම voltage එකක් නැහැ',
  'NTC resistance is high when cold, so under a pull-up the voltage is high. It falls as the engine warms.':
    'NTC එකක resistance එක සීතල වෙලාවට වැඩියි. ඒ නිසා pull-up එකක් යටතේ voltage එකත් වැඩියි. එන්ජිම රත් වෙද්දී ඒක අඩු වෙනවා.',
  'The coolant sensor suddenly reads 4.95 V. What is the most likely cause?': 'Coolant sensor එක එකපාරටම 4.95 V පෙන්නනවා. වැඩියෙන්ම වෙන්න පුළුවන් හේතුව මොකක්ද?',
  'The engine is extremely cold': 'එන්ජිම හුඟක්ම සීතලයි',
  'An open circuit in the sensor wiring': 'Sensor wiring එකේ open circuit එකක්',
  'The engine is overheating': 'එන්ජිම overheat වෙනවා',
  'The fan has failed': 'Fan එක කැඩිලා',
  'A working sensor stays inside about 0.5–4.5 V. Nearly 5 V means the pull-up sees no sensor — an open circuit.':
    'වැඩ කරන sensor එකක් ඉන්නේ 0.5–4.5 V අතර විතර. 5 V ළඟටම ආවා කියන්නේ pull-up එකට sensor එකක් පේන්නේ නැහැ — ඒ කියන්නේ open circuit එකක්.',
  'What does the ECU do once it decides a sensor can’t be trusted?': 'Sensor එකක් විශ්වාස කරන්න බැහැ කියලා තීරණය කළාම ECU එක මොකද කරන්නේ?',
  'Stops the engine immediately': 'ඒ වෙලාවෙම එන්ජිම නවත්තනවා',
  'Keeps using the last reading forever without telling anyone': 'කාටවත් කියන්නේ නැතුව අන්තිම reading එකම දිගටම පාවිච්චි කරනවා',
  'Stores a fault code, uses a substitute value and runs in a safe way': 'Fault code එකක් save කරලා, substitute value එකක් පාවිච්චි කරලා, ආරක්ෂිත විදිහට දුවනවා',
  'Asks the driver to enter the temperature': 'Temperature එක ඇතුළත් කරන්න කියලා රියදුරාගෙන් ඉල්ලනවා',
  'Substituting a safe value keeps the engine running while the code and warning light tell you something is wrong.':
    'ඒ වෙනුවට ආරක්ෂිත අගයක් දාන නිසා එන්ජිම දිගටම දුවනවා. මොකක් හරි වැරදිලා කියලා code එකෙනුයි warning light එකෙනුයි අපිට කියනවා.',
  'Which of these is an actuator rather than a sensor?': 'මේවායින් sensor එකක් නෙවෙයි, actuator එකක් වෙන්නේ මොකක්ද?',
  'Manifold pressure sensor': 'Manifold pressure sensor',
  'Accelerator pedal sensor': 'Accelerator pedal sensor',
  'Fuel injector': 'Fuel injector',
  'Coolant temperature sensor': 'Coolant temperature sensor',
  'Actuators carry out the ECU’s decisions. The injector is driven by the ECU; the others report to it.':
    'ECU එකේ තීරණ ක්‍රියාත්මක කරන්නේ actuators වලින්. Injector එක වැඩ කරවන්නේ ECU එක. අනිත් ඒවා ECU එකට තොරතුරු දෙනවා.',
  'Break a sensor’s wiring and watch the code, substitute value and fan.': 'Sensor එකක wiring එක කඩලා, code එක, substitute value එක සහ fan එක බලන්න.',
  'See the calibration tables the ECU reads in its loop.': 'ECU එක තමන්ගේ loop එකේදී කියවන calibration tables බලන්න.',
};
