import type { Pairs } from '../translate';

export const siSpec: Pairs = {
  // components/garage/EngineSchematic.tsx
  'Schematic of {1}': '{1} එකේ schematic එක',
  'RAIL · {1} BAR': 'RAIL · {1} BAR',
  Air: 'Air',
  Exh: 'Exh',
  '{1} BAR': '{1} BAR',
  'I{1} · {2} CC · {3}:1': 'I{1} · {2} CC · {3}:1',

  // engine/constraints/specChecks.ts
  'Torque band is inverted': 'Torque band එක කණපිට',
  'The peak-torque start RPM must be lower than the end RPM.': 'Peak torque එක පටන් ගන්න RPM එක, ඉවර වෙන RPM එකට වඩා අඩු වෙන්න ඕන.',
  'Idle speed is above the torque band': 'Idle speed එක torque band එකට උඩින්',
  'Peak torque should arrive above idle speed.': 'Peak torque එක එන්න ඕන idle speed එකට උඩින්.',
  'Rated power RPM exceeds the redline': 'Rated power RPM එක redline එකට වඩා වැඩියි',
  'Peak power cannot be produced above the maximum permitted engine speed.': 'ඉඩ දෙන උපරිම engine speed එකට උඩින් peak power එකක් ගන්න බැහැ.',
  'Power and torque figures disagree': 'Power සහ torque අගයන් එකිනෙකට ගැළපෙන්නේ නැහැ',
  '{1} kW at {2} rpm needs {3} N·m, more than the stated peak torque of {4} N·m.':
    '{2} rpm වලදී {1} kW ගන්න {3} N·m ඕන. ඒක දීලා තියෙන peak torque එකට ({4} N·m) වඩා වැඩියි.',
  'Very high mean piston speed': 'Mean piston speed එක ගොඩක් වැඩියි',
  '{1} m/s at redline. Production diesels rarely exceed ~13–14 m/s.': 'Redline එකේදී {1} m/s. සාමාන්‍ය production diesels ~13–14 m/s පනින්නේ කලාතුරකින්.',
  'High mean piston speed': 'Mean piston speed එක වැඩියි',
  '{1} m/s at redline increases bearing and ring wear.': 'Redline එකේදී {1} m/s නිසා bearings සහ rings ගෙවෙන එක වැඩි වෙනවා.',
  'BMEP beyond typical structural limits': 'BMEP එක සාමාන්‍ය structural සීමාවලට වඩා වැඩියි',
  '{1} bar at peak torque. Expect head-gasket, piston and con-rod stress.': 'Peak torque එකේදී {1} bar. Head-gasket, pistons සහ con-rods වලට ලොකු stress එකක් එනවා.',
  'High BMEP': 'BMEP එක වැඩියි',
  '{1} bar at peak torque is at the top of the production range.': 'Peak torque එකේදී {1} bar කියන්නේ production පරාසයේ උඩම කෙළවර.',
  'Boost beyond typical single-turbo capability': 'Boost එක සාමාන්‍ය single-turbo එකකට පුළුවන් සීමාවට වඩා වැඩියි',
  '{1} bar gauge risks compressor overspeed and high cylinder pressure.':
    '{1} bar gauge එකකදී compressor එක overspeed වෙන්නත්, cylinder pressure එක වැඩි වෙන්නත් පුළුවන්.',
  'High boost pressure': 'Boost pressure එක වැඩියි',
  'Charge temperature and turbo speed rise quickly above ~2.2 bar.': '~2.2 bar වලට උඩින් charge temperature එකයි turbo speed එකයි ඉක්මනට වැඩි වෙනවා.',
  'Boost ignored': 'Boost එක ගණන් ගන්නේ නැහැ',
  'A naturally aspirated engine has no boost; the value will not be used.': 'Naturally aspirated එන්ජිමක boost නැහැ. ඒ නිසා මේ අගය පාවිච්චි වෙන්නේ නැහැ.',
  'Rail pressure above current production systems': 'Rail pressure එක දැනට තියෙන production systems වලට වඩා වැඩියි',
  'Most passenger-car common-rail systems operate at or below ~2,500 bar.': 'Passenger-car common-rail systems වැඩි හරියක් වැඩ කරන්නේ ~2,500 bar වල හරි ඊට අඩුවෙන් හරි.',
  'Low rail pressure': 'Rail pressure එක අඩුයි',
  'Poor atomisation at low rail pressure raises smoke and particulate output.':
    'Rail pressure එක අඩු වුණාම fuel එක හොඳට අංශු වෙන්නේ (atomise) නැහැ. ඒ නිසා දුමයි particulate output එකයි වැඩි වෙනවා.',
  'Unusual diesel compression ratio': 'Diesel එකකට අසාමාන්‍ය compression ratio එකක්',
  'Compression-ignition engines typically run 14:1 to 22:1. Low ratios hurt cold starting.':
    'Compression-ignition engines සාමාන්‍යයෙන් 14:1 ඉඳන් 22:1 වෙනකම්. Ratio එක අඩු වුණාම සීතල වෙලාවට start වෙන එක අමාරුයි.',
  'High specific output': 'Specific output එක වැඩියි',
  '{1} kW/L is high for a diesel; thermal load and EGT will be significant.':
    '{1} kW/L කියන්නේ diesel එකකට වැඩියි. Thermal load එකයි EGT එකයි සැලකිය යුතු විදිහට වැඩි වෙනවා.',
  'Rated torque above the hardware design limit': 'Rated torque එක hardware design සීමාවට වඩා වැඩියි',
  'The engine is rated for {1} N·m but its parts are designed for {2} N·m. Even the stock calibration would overstress it.':
    'එන්ජිම rate කරලා තියෙන්නේ {1} N·m වලට, ඒත් ඒකේ කොටස් design කරලා තියෙන්නේ {2} N·m වලට. Stock calibration එකෙන් වුණත් එන්ජිමට ඕනවට වඩා stress එකක් එනවා.',
  'Little mechanical margin': 'Mechanical margin එක අඩුයි',
  'Production engines are designed with a margin above their rated torque. Here there is less than 5 %.':
    'Production engines හදන්නේ rated torque එකට උඩින් margin එකක් තියලා. මෙතන තියෙන්නේ 5 % ටත් අඩු එකක්.',
  'Turbo cannot reach the rated boost': 'Rated boost එකට යන්න turbo එකට බැහැ',
  'The compressor tops out at {1} bar, below the {2} bar the engine is specified for.':
    'Compressor එකේ උපරිමය {1} bar. ඒක engine specification එකේ තියෙන {2} bar එකට වඩා අඩුයි.',
  'Small injectors for this displacement': 'මේ displacement එකට injectors පොඩියි',
  '{1} mg/stroke may not be enough fuel to reach the rated torque from {2} cc per cylinder.':
    'එක cylinder එකකට {2} cc තියෙද්දී rated torque එක ගන්න {1} mg/stroke fuel එකක් මදි වෙන්න පුළුවන්.',
};
