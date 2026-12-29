import type { Pairs } from '../translate';

export const siLearning: Pairs = {
  // components/learning/LearningView.tsx
  'Six short lessons on how a modern diesel and its ECU work. Each has interactive figures running on your virtual engine, and a quiz to check your understanding.':
    'Modern diesel එකකුයි ඒකේ ECU එකයි වැඩ කරන හැටි ගැන කෙටි පාඩම් හයක්. හැම එකකම ඔයාගේ virtual engine එකෙන් දුවන, වෙනස් කරලා බලන්න පුළුවන් figures තියෙනවා. තේරුණාද කියලා බලාගන්න quiz එකකුත් තියෙනවා.',
  'Your progress': 'ඔයාගේ ප්‍රගතිය',
  '<1>{1}</1> / {2} lessons completed': 'පාඩම් {2}න් <1>{1}</1>ක් ඉවරයි',
  '{1} in progress': '{1}ක් කරගෙන යනවා',
  'Reset all progress': 'මුළු ප්‍රගතියම reset කරන්න',
  'Clear lesson progress and quiz scores in this browser': 'මේ browser එකේ තියෙන පාඩම්වල ප්‍රගතියයි quiz ලකුණුයි මකන්න',
  '{1} sections': 'කොටස් {1}',
  '{1}-question quiz': 'ප්‍රශ්න {1} ක quiz එකක්',
  'Best {1}%': 'හොඳම {1}%',
  '<1>DRV</1><2/>Drivetrain': '<1>DRV</1><2/>Drivetrain',
  'Friction, spring force, friction area, mean radius, torque capacity, surface pressure and safety factor — with every formula explained, its units and its assumptions.':
    'Friction, spring force, friction area, mean radius, torque capacity, surface pressure සහ safety factor — හැම සූත්‍රයක්ම, ඒකේ units, ඒකේ උපකල්පන එක්ක පැහැදිලි කරලා.',
  'Open lesson': 'පාඩම අරින්න',
  'Progress is saved in this browser.': 'ප්‍රගතිය මේ browser එකේ save වෙනවා.',

  // components/learning/LessonFigure.tsx
  'Interactive — {1}.': 'වෙනස් කරලා බලන්න පුළුවන් — {1}.',
  'Interactive — {1}, stock calibration.': 'වෙනස් කරලා බලන්න පුළුවන් — {1}, stock calibration.',
  'Interactive — {1}, calibration “{2}”.': 'වෙනස් කරලා බලන්න පුළුවන් — {1}, calibration “{2}”.',

  // components/learning/LessonView.tsx
  'Lesson {1} of {2} · about {3} min': 'පාඩම {1} / {2} · මිනිත්තු {3}ක් විතර',
  'Try it in TorqueLab': 'TorqueLab එකේ කරලා බලන්න',
  '<1>QZ</1> Quiz': '<1>QZ</1> Quiz',
  'Go deeper': 'තව ගැඹුරට',
  '{1} · Lesson {2}': '{1} · පාඩම {2}',
  Previous: 'කලින් එක',
  Next: 'ඊළඟ එක',

  // components/learning/Quiz.tsx
  '{1} questions. Get {2} right to complete the lesson.': 'ප්‍රශ්න {1}යි. පාඩම ඉවර කරන්න {2}ක් හරි යන්න ඕන.',
  'Not answered.': 'උත්තරයක් දීලා නැහැ.',
  'lesson complete': 'පාඩම ඉවරයි',
  'not yet': 'තාම නැහැ',
  'Well done.': 'නියමයි.',
  'Re-read the sections above and try again.': 'උඩ තියෙන කොටස් ආයෙත් කියවලා, තව සැරයක් කරලා බලන්න.',
  '{1}/{2} answered': '{1}/{2} උත්තර දීලා',
  'Check answers': 'උත්තර බලන්න',

  // components/learning/figures/CommonRailFigure.tsx
  'Pulse length': 'Pulse length',
  'Fuel injected': 'Inject වුණු fuel',
  'Spray speed': 'Spray වේගය',
  'Droplet size': 'Droplet size',
  '% of 500 bar': '500 bar එකට සාපේක්ෂව %',
  'Trend only: average droplet size relative to a 500 bar injection': 'Trend එක විතරයි: 500 bar injection එකකට සාපේක්ෂව, සාමාන්‍ය droplet size එක',
  'Needle opening delay': 'Needle පමාව',
  '{1} bar (selected)': '{1} bar (තෝරපු)',
  '{1} bar (max)': '{1} bar (උපරිම)',
  'Injected fuel against pulse length at three rail pressures': 'Rail pressures තුනකදී, pulse length එක අනුව inject වෙන fuel',
  'Pulse length, ms': 'Pulse length, ms',
  'Nozzle: {1} holes × {2} mm, injecting against {3} bar of cylinder pressure.': 'Nozzle: holes {1} × {2} mm, cylinder pressure {3} bar එකකට විරුද්ධව inject කරනවා.',

  // components/learning/figures/EcuLoopFigure.tsx
  'In range': 'පරාසය ඇතුළේ',
  'Too high — circuit fault': 'ඕනවට වඩා වැඩියි — circuit දෝෂයක්',
  'Too low — circuit fault': 'ඕනවට වඩා අඩුයි — circuit දෝෂයක්',
  'Real coolant temperature': 'ඇත්ත coolant temperature එක',
  'Sensor wiring': 'Sensor wiring',
  '1 · Read': '1 · කියවනවා',
  'Sensor → voltage': 'Sensor → voltage',
  'NTC sensor: colder → higher voltage.': 'NTC sensor: සීතල වැඩි වෙද්දී → voltage එකත් වැඩියි.',
  '2 · Decide': '2 · තීරණය කරනවා',
  'Check, convert, look up': 'පරීක්ෂා කරනවා, හරවනවා, table එකෙන් බලනවා',
  'ECU uses': 'ECU එක පාවිච්චි කරන අගය',
  'Substitute value ({1} °C) — the reading can’t be trusted.': 'Substitute value එකක් ({1} °C) — reading එක විශ්වාස කරන්න බැහැ.',
  'Converted with the sensor’s transfer function.': 'Sensor එකේ transfer function එකෙන් හරවපු අගය.',
  '3 · Act': '3 · ක්‍රියා කරනවා',
  'Actuators and outputs': 'Actuators සහ outputs',
  'Cooling fan': 'Cooling fan',
  'at {1} °C': '{1} °C දී',
  'Idle speed raise': 'Idle speed වැඩි කරන ප්‍රමාණය',
  'Extra injection advance': 'අමතර injection advance',
  'valid range': 'හරි පරාසය',

  // components/learning/figures/MapLookupFigure.tsx
  'Weight {1}%': 'බර {1}%',
  'Injection quantity map (mg per stroke) from the active calibration. Highlighted cells are the ones being read; brighter = more weight.':
    'දැනට පාවිච්චි වෙන calibration එකේ injection quantity map එක (mg per stroke). පාට කරපු cells තමයි දැන් කියවන්නේ; පාට තද වෙන්න වෙන්න බර වැඩියි.',

  // components/learning/figures/MixtureFigure.tsx
  'Fuel requested': 'ඉල්ලන fuel',
  'Not enough air: fuel can’t all burn': 'වාතය මදි: ඔක්කොම fuel එක පත්තු වෙන්න බැහැ',
  'Smoke zone': 'දුම එන පෙදෙස',
  'rich ← λ = 1 · smoke limit λ {1} → lean': 'rich ← λ = 1 · smoke limit λ {1} → lean',
  'Air trapped': 'ඇතුළේ හිරවුණු වාතය',
  'Air in one cylinder per cycle': 'එක cycle එකකදී එක cylinder එකක තියෙන වාතය',
  'Air–fuel ratio': 'Air–fuel ratio',
  'After smoke limiter': 'Smoke limiter පස්සේ',
  'Fuel the ECU would really inject': 'ECU එක ඇත්තටම inject කරන fuel',
  'Exhaust temp': 'Exhaust temp',
  'Smoke limit fuel': 'Smoke limit fuel',
  'Most fuel this air allows at the minimum lambda': 'අඩුම lambda එකේදී මේ වාතය ඉඩ දෙන වැඩිම fuel එක',
  'Min. lambda': 'අඩුම lambda',
  'From the active calibration’s smoke limiter': 'දැනට පාවිච්චි වෙන calibration එකේ smoke limiter එකෙන්',

  // components/learning/figures/TimingFigure.tsx
  High: 'වැඩියි',
  Medium: 'මධ්‍යමයි',
  Low: 'අඩුයි',
  'Start of injection': 'Injection එක පටන් ගන්නේ',
  'Fuel per injection': 'එක injection එකක fuel',
  Efficiency: 'Efficiency',
  'Gross indicated: work on the piston ÷ fuel energy': 'Gross indicated: piston එකට ලැබෙන වැඩ ÷ fuel එකේ energy',
  'Exhaust gas': 'Exhaust gas',
  'Gas temperature when the exhaust valve opens': 'Exhaust valve එක ඇරෙන වෙලාවේ gas temperature එක',
  'NOx tendency': 'NOx ප්‍රවණතාව',
  'Peak mean gas temperature {1} K': 'උපරිම සාමාන්‍ය gas temperature එක {1} K',
  Firing: 'Firing',
  'Motored (no fuel)': 'Motored (fuel නැතුව)',
  'Cylinder pressure against crank angle': 'Crank angle එක අනුව cylinder pressure',
  '{1} × {2} mm cylinder, compression {3}:1, 2.2 bar intake. Ignition delay {4}°.': '{1} × {2} mm cylinder එකක්, compression {3}:1, 2.2 bar intake. Ignition delay {4}°.',

  // components/learning/figures/TurboFigure.tsx
  'Outside air': 'පිටත වාතය',
  'Intercooler fitted': 'Intercooler එකක් තියෙනවා',
  'Compressor out': 'Compressor පිටවීම',
  'Into the engine': 'එන්ජිමට යද්දී',
  'Air density': 'Air density',
  'Compared with the outside air': 'පිටත වාතයත් එක්ක සසඳලා',
  'Air per cylinder': 'Cylinder එකට වාතය',
  'At 2500 rpm. Without boost: {1} mg': '2500 rpm දී. Boost නැතුව: {1} mg',
  'Pressure ratio {1} gives density ×{2} — {3}. That is {4} mg more air per cylinder than without boost.':
    'Pressure ratio {1} එකෙන් density එක ×{2} වෙනවා — {3}. ඒ කියන්නේ boost නැතුව තියෙනවට වඩා එක cylinder එකකට වාතය {4} mg ක් වැඩියි.',
  'the intercooler wins most of the heat back': 'intercooler එකෙන් රස්නෙන් වැඩි හරියක් අයින් කරලා වාසිය ආපහු ගන්නවා',
  'less, because the air is hot': 'අඩුයි, මොකද වාතය රත්',
  'Boost available at full load (turbo lag)': 'Full load එකේදී ගන්න පුළුවන් boost (turbo lag)',
  'Most boost the turbo can make': 'Turbo එකට හදන්න පුළුවන් වැඩිම boost',
  'Boost the turbo can make against engine speed': 'Engine speed එක අනුව turbo එකට හදන්න පුළුවන් boost',
  'Engine speed, rpm': 'Engine speed, rpm',
  'full boost from here': 'සම්පූර්ණ boost එක මෙතන ඉඳන්',

  // data/learning/lessons.ts
  'The ECU loop: coolant sensor': 'ECU loop එක: coolant sensor',
  'Air, fuel and lambda': 'Air, fuel සහ lambda',
  'Rail pressure and pulse length': 'Rail pressure සහ pulse length',
  'Boost and charge air': 'Boost සහ charge air',
  'Injection timing and cylinder pressure': 'Injection timing සහ cylinder pressure',
  'Reading a map': 'Map එකක් කියවන හැටි',
  'Lessons explain general principles with simplified models. Figures show simulated estimates for one virtual engine — not data for any real vehicle.':
    'පාඩම්වලින් පැහැදිලි කරන්නේ සරල කරපු models වලින් පොදු මූලධර්ම. Figures වල පෙන්නන්නේ එක virtual engine එකකට simulate කරපු ඇස්තමේන්තු — කිසිම ඇත්ත වාහනයක දත්ත නෙවෙයි.',
};
