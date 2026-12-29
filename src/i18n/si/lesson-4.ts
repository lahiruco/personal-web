import type { Pairs } from '../translate';

export const siLesson4: Pairs = {
  // data/learning/lessons.ts 4
  'Explain how a turbocharger turns exhaust energy into boost': 'Turbocharger එකක් exhaust energy එක boost කරන හැටි පැහැදිලි කරන්න',
  'Describe why compressed air gets hot and what an intercooler does': 'තද කරපු වාතය රත් වෙන්නේ ඇයි, intercooler එකකින් කරන්නේ මොකක්ද කියලා විස්තර කරන්න',
  'Explain turbo lag and how variable geometry reduces it': 'Turbo lag කියන්නේ මොකක්ද, variable geometry එකෙන් ඒක අඩු වෙන්නේ කොහොමද කියලා පැහැදිලි කරන්න',
  'Exhaust in, air out': 'Exhaust ඇතුළට, වාතය එළියට',
  'A turbocharger has two wheels on one shaft. Hot exhaust gas spins the **turbine**; the turbine drives the **compressor**, which squeezes fresh air into the intake. The extra pressure above atmospheric is called **boost**.':
    'Turbocharger එකක එකම shaft එකක රෝද දෙකක් තියෙනවා. රත් exhaust gas එකෙන් **turbine** එක කැරකෙනවා; turbine එකෙන් **compressor** එක කරකවනවා, ඒකෙන් අලුත් වාතය තද කරලා intake එකට දානවා. වායුගෝලයට වඩා වැඩිපුර තියෙන pressure එකට කියන්නේ **boost** කියලා.',
  'More pressure packs more air into each cylinder, so the ECU can add more fuel without smoke — that is where the extra power comes from.':
    'Pressure එක වැඩි වෙද්දී හැම cylinder එකකටම තව වාතය පිරෙනවා. ඒ නිසා ECU එකට දුම නැතුව තව fuel දාන්න පුළුවන් — වැඩිපුර power එක එන්නේ ඒකෙන්.',
  'Exhaust drives the turbine; the compressor packs in more air.': 'Exhaust එකෙන් turbine එක කැරකෙනවා; compressor එකෙන් තව වාතය පුරවනවා.',
  'Compressing air heats it': 'වාතය තද කළාම රත් වෙනවා',
  'Squeezing air makes it hot. At 1.5 bar of boost the air can leave the compressor at well over 100 °C. Hot air is less dense, which cancels some of the benefit.':
    'වාතය තද කළාම ඒක රත් වෙනවා. Boost එක 1.5 bar වෙද්දී compressor එකෙන් පිට වෙන වාතය 100 °C ටත් ගොඩක් උඩින් තියෙන්න පුළුවන්. රත් වාතයේ density එක අඩුයි, ඒකෙන් වාසියෙන් කොටසක් නැති වෙනවා.',
  'An **intercooler** — a radiator for the intake air — cools it again before it enters the engine. Switch the intercooler off in the figure and compare the charge temperature and density.':
    '**Intercooler** එකක් කියන්නේ intake air එකට තියෙන radiator එකක් — එන්ජිමට යන්න කලින් ඒක ආයෙත් සීතල කරනවා. Figure එකේ intercooler එක off කරලා charge temperature එකයි density එකයි සසඳන්න.',
  'The temperature rise follows the isentropic relation T₂ = T₁·(1 + (PR^0.286 − 1)/η_c), where PR is the pressure ratio and η_c the compressor efficiency (about 0.72 here).':
    'Temperature එක වැඩි වෙන්නේ isentropic සම්බන්ධය අනුව: T₂ = T₁·(1 + (PR^0.286 − 1)/η_c). මෙතන PR කියන්නේ pressure ratio එක, η_c කියන්නේ compressor efficiency එක (මෙතන 0.72 විතර).',
  'Density gain = pressure ratio × (ambient temperature / charge temperature), both in kelvin. The intercooler improves the second term.':
    'Density වාසිය = pressure ratio × (ambient temperature / charge temperature), දෙකම kelvin වලින්. Intercooler එකෙන් හොඳ වෙන්නේ දෙවෙනි කොටස.',
  'Boost raises pressure and temperature; the intercooler wins back density.':
    'Boost එකෙන් pressure එකයි temperature එකයි දෙකම වැඩි වෙනවා; intercooler එකෙන් density එක ආපහු ගන්නවා.',
  'At low engine speed there is little exhaust energy, so the turbine can’t spin fast enough to make full boost. The curve in the figure shows how available boost builds with engine speed.':
    'අඩු engine speed වලදී exhaust energy එක ටිකයි. ඒ නිසා සම්පූර්ණ boost එක හදන්න තරම් වේගයෙන් turbine එකට කැරකෙන්න බැහැ. Engine speed එකත් එක්ක ගන්න පුළුවන් boost එක වැඩි වෙන හැටි figure එකේ curve එකෙන් පේනවා.',
  'Even above that speed, the rotor takes a moment to accelerate when you press the pedal. Both effects are called **turbo lag**.':
    'ඒ speed එකට උඩින් වුණත්, pedal එක එබුවාම rotor එක වේගවත් වෙන්න පොඩි වෙලාවක් යනවා. මේ දෙකටම කියන්නේ **turbo lag** කියලා.',
  'Low exhaust energy and rotor inertia delay boost.': 'Exhaust energy එක අඩු එකයි rotor එකේ inertia එකයි නිසා boost එක පරක්කු වෙනවා.',
  'How the ECU controls boost': 'ECU එක boost එක පාලනය කරන හැටි',
  'The ECU sets a **boost target** from its map (engine speed × fuel quantity), measures actual boost with the MAP sensor and adjusts the turbo until they match.':
    'ECU එක map එකෙන් **boost target** එකක් ගන්නවා (engine speed × fuel quantity), MAP sensor එකෙන් ඇත්ත boost එක මනිනවා, දෙක ගැළපෙනකම් turbo එක වෙනස් කරනවා.',
  'A **wastegate** turbo lets some exhaust bypass the turbine. A **variable-geometry turbo (VGT)** instead moves vanes around the turbine: nearly closed at low speed to speed up the gas and spool quickly, opened at high speed to avoid overboost.':
    '**Wastegate** turbo එකක exhaust එකෙන් කොටසක් turbine එකට නොගිහින් පැත්තකින් යනවා. **Variable-geometry turbo (VGT)** එකක කරන්නේ turbine එක වටේ vanes හොල්ලන එක: අඩු speed වලදී වහලා වගේ තියාගෙන gas එක වේගවත් කරලා ඉක්මනට spool කරනවා, වැඩි speed වලදී ඇරලා overboost වළක්වනවා.',
  'If actual boost stays well below target, the ECU sets an underboost code; well above, an overboost code — and it may enter limp mode to protect the engine.':
    'ඇත්ත boost එක target එකට වඩා ගොඩක් අඩුවෙන්ම තිබුණොත් ECU එක underboost code එකක් දානවා; ගොඩක් වැඩි නම් overboost code එකක් — එන්ජිම ආරක්ෂා කරන්න limp mode එකට යන්නත් පුළුවන්.',
  'Target vs measured boost, closed by wastegate or VGT vanes.': 'Target එකයි මැනපු boost එකයි, wastegate එකෙන් හරි VGT vanes වලින් හරි ගළපනවා.',
  'What drives a turbocharger’s compressor?': 'Turbocharger එකක compressor එක කරකවන්නේ මොකෙන්ද?',
  'A belt from the crankshaft': 'Crankshaft එකෙන් එන belt එකකින්',
  'An electric motor': 'Electric motor එකකින්',
  'The exhaust-driven turbine on the same shaft': 'එකම shaft එකේ තියෙන, exhaust එකෙන් කැරකෙන turbine එකෙන්',
  'The fuel pump': 'Fuel pump එකෙන්',
  'Turbine and compressor share a shaft; exhaust energy spins both.': 'Turbine එකයි compressor එකයි එකම shaft එකේ; exhaust energy එකෙන් දෙකම කැරකෙනවා.',
  'Why is an intercooler fitted?': 'Intercooler එකක් දාන්නේ ඇයි?',
  'To cool the exhaust': 'Exhaust එක සීතල කරන්න',
  'To cool compressed air so it is denser': 'තද කරපු වාතය සීතල කරලා density එක වැඩි කරන්න',
  'To cool the turbo bearings': 'Turbo bearings සීතල කරන්න',
  'To lower rail pressure': 'Rail pressure එක අඩු කරන්න',
  'Compression heats the air; cooling it back increases density and the air mass per cylinder.':
    'තද කළාම වාතය රත් වෙනවා; ආයෙත් සීතල කළාම density එකයි, එක cylinder එකකට යන air mass එකයි වැඩි වෙනවා.',
  'At 1 bar of boost (pressure ratio 2) with no intercooler, the air density is…': 'Intercooler එකක් නැතුව, boost එක 1 bar වෙද්දී (pressure ratio 2), air density එක…',
  'Exactly double ambient': 'පිටත වාතය වගේ හරියටම දෙගුණයයි',
  'Less than double, because the air is hotter': 'දෙගුණයට වඩා අඩුයි, මොකද වාතය වැඩියෙන් රත්',
  'More than double': 'දෙගුණයට වඩා වැඩියි',
  'The same as ambient': 'පිටත වාතයට සමානයි',
  'Double the pressure, but the higher temperature lowers density, so the gain is less than 2×.':
    'Pressure එක දෙගුණයි, ඒත් temperature එක වැඩි වෙලා density එක අඩු වෙනවා. ඒ නිසා වාසිය 2× ට වඩා අඩුයි.',
  'At low engine speed, a VGT’s vanes are mostly…': 'අඩු engine speed වලදී VGT එකක vanes වැඩි හරියක් තියෙන්නේ…',
  'Fully open': 'සම්පූර්ණයෙන් ඇරලා',
  'Closed down, to speed up the exhaust onto the turbine': 'වහලා වගේ, turbine එකට යන exhaust එක වේගවත් කරන්න',
  Removed: 'ගලවලා',
  'Locked in the middle': 'මැද lock කරලා',
  'Narrowing the passage accelerates the gas so the turbo spools sooner.': 'යන පාර පටු කළාම gas එක වේගවත් වෙනවා. ඒ නිසා turbo එක ඉක්මනට spool වෙනවා.',
  'The ECU sees measured boost far below target for several seconds under load. What happens?':
    'Load එක යටතේ තත්පර කිහිපයක් පුරා මැනපු boost එක target එකට වඩා ගොඩක් අඩුයි කියලා ECU එක දකිනවා. මොකද වෙන්නේ?',
  'Nothing — this is normal': 'මොකුත් නැහැ — මේක සාමාන්‍ය දෙයක්',
  'It stores an underboost code and may limit power': 'Underboost code එකක් save කරනවා, power එක සීමා කරන්නත් පුළුවන්',
  'It raises the fuel quantity': 'Fuel ප්‍රමාණය වැඩි කරනවා',
  'It switches the fan on': 'Fan එක on කරනවා',
  'Underboost (e.g. P0299) is a monitored fault; limp mode protects the engine.':
    'Underboost (උදා. P0299) කියන්නේ ECU එක නිතරම බලන දෝෂයක්; limp mode එකෙන් එන්ජිම ආරක්ෂා වෙනවා.',
  'Open the boost target map.': 'Boost target map එක අරින්න.',
  'Diagnose a boost leak or a stuck VGT.': 'Boost leak එකක් හරි හිරවුණු VGT එකක් හරි හොයාගන්න.',
  'See where boost builds on a full-load pull.': 'Full-load pull එකකදී boost එක හැදෙන තැන බලන්න.',
};
