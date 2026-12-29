import type { Pairs } from '../translate';

export const siDyno: Pairs = {
  // data/dyno/explanations.ts
  'Inertia ramp': 'Inertia ramp',
  'Full throttle against a heavy drum, low speed to high': 'Full throttle, බර drum එකකට විරුද්ධව, අඩු speed එකේ ඉඳන් වැඩි speed එකට',
  'The engine accelerates a heavy roller at full throttle, like a car on a chassis dyno. Power is worked out from how quickly the roller speeds up. Turbo lag shows at the start of the pull.':
    'Chassis dyno එකක car එකක් වගේ, එන්ජිම full throttle එකෙන් බර roller එකක් කරකවනවා. Roller එක වේගවත් වෙන ඉක්මනින් power එක ගණනය කරනවා. Pull එක පටන් ගද්දී turbo lag එක පේනවා.',
  'Engine, drivetrain and drum accelerate as one system. The dyno measures drum power (J·α·ω, plus absorber torque if the ramp rate is limited) and back-calculates engine power by adding drivetrain losses and the power absorbed by the vehicle’s own rotating parts.':
    'Engine, drivetrain සහ drum එකම system එකක් විදිහට accelerate වෙනවා. Dyno එක මනින්නේ drum power එක (J·α·ω, ramp rate එක සීමා කරලා නම් absorber torque එකත් එක්ක). Drivetrain losses සහ වාහනයේම කැරකෙන කොටස් ගන්න power එක එකතු කරලා engine power එක ආපස්සට ගණනය කරනවා.',
  'Steady-state step': 'Steady-state step',
  'Hold each speed until everything settles, then measure': 'හැම speed එකකදීම ඔක්කොම settle වෙනකම් තියාගෙන, ඊට පස්සේ මනිනවා',
  'The dyno holds the engine at one speed at a time and waits for boost and temperatures to settle before measuring. Slower, but every point is steady.':
    'Dyno එක වරකට එක speed එකක එන්ජිම තියාගෙන, boost සහ temperatures settle වෙනකම් ඉඳලා මනිනවා. හෙමින්, ඒත් හැම point එකක්ම ස්ථාවරයි.',
  'A speed-controlled absorber holds each speed for the settle time; torque is read at the crankshaft. Wheel figures are estimated from the drivetrain loss model. No inertia effects, no turbo lag.':
    'Speed-controlled absorber එකක් හැම speed එකක්ම settle time එක පුරා තියාගන්නවා; torque එක කියවන්නේ crankshaft එකෙන්. Wheel අගයන් drivetrain loss model එකෙන් ඇස්තමේන්තු කරනවා. Inertia බලපෑමක් නැහැ, turbo lag නැහැ.',
  'Raw engine': 'Raw engine',
  'At the crankshaft, in the test-cell air': 'Crankshaft එකේ, test-cell එකේ තියෙන වාතයෙන්',
  'Engine power exactly as it was produced on the day — hot or thin air makes it lower.': 'එදා හරියටම ආපු engine power එක — රත් හරි තුනී හරි වාතයක් නම් අඩු වෙනවා.',
  'Corrected engine': 'Corrected engine',
  'At the crankshaft, scaled to reference air': 'Crankshaft එකේ, reference air එකට ගළපලා',
  'Raw engine power scaled to reference air (25 °C, 99 kPa dry) so runs on different days can be compared. A formula, not a measurement.':
    'වෙනස් දවස්වල runs සසඳන්න පුළුවන් වෙන්න raw engine power එක reference air එකට (25 °C, 99 kPa dry) ගළපපු අගයක්. සූත්‍රයක්, මිනුමක් නෙවෙයි.',
  'At the driven wheels, in the test-cell air': 'Drive වෙන රෝදවල, test-cell එකේ තියෙන වාතයෙන්',
  'What reaches the road after gearbox, differential and tyre losses. Always lower than engine power.':
    'Gearbox, differential සහ tyre losses අඩු වුණාට පස්සේ පාරට එන power එක. හැම වෙලාවෙම engine power එකට වඩා අඩුයි.',
  'ISO 1585 / SAE J1349 (diesel)': 'ISO 1585 / SAE J1349 (diesel)',
  'Simplified compression-ignition correction to 25 °C and 99 kPa dry air. Valid while the atmospheric factor stays between 0.93 and 1.07.':
    '25 °C සහ 99 kPa dry air වලට සරල කරපු compression-ignition correction එකක්. Atmospheric factor එක 0.93 ත් 1.07 ත් අතර තියෙනකම් වලංගුයි.',
  'Corrected figures equal raw figures.': 'Corrected අගයන් raw අගයන්ට සමානයි.',
  'Engine inertia': 'Engine inertia',
  'Crankshaft, flywheel and clutch.': 'Crankshaft, flywheel සහ clutch.',
  'Driveline inertia': 'Driveline inertia',
  'Driven wheels, tyres, axles and differential, at wheel speed.': 'Drive වෙන රෝද, tyres, axles සහ differential, wheel speed එකේදී.',
  'Test gear ratio': 'Test gear ratio',
  'Dyno pulls are usually done in the gear closest to 1:1.': 'Dyno pulls සාමාන්‍යයෙන් කරන්නේ 1:1 ට ළඟම gear එකේ.',
  'Final drive': 'Final drive',
  'Differential ratio.': 'Differential ratio එක.',
  'Tyre radius': 'Tyre radius',
  'Dynamic rolling radius of the driven tyres.': 'Drive වෙන tyres වල dynamic rolling radius එක.',
  'Fixed drag': 'Fixed drag',
  'Seals, bearings and oil churn, at the crank.': 'Seals, bearings සහ oil churn, crank එකේදී.',
  'Speed drag': 'Speed drag',
  'Drag that rises with speed.': 'Speed එකත් එක්ක වැඩි වෙන drag එක.',
  'Gear-mesh & tyre loss': 'Gear-mesh & tyre loss',
  'Share of transmitted torque lost in gears and tyres.': 'Gears වලයි tyres වලයි නැති වෙන torque කොටස.',
  'Drum inertia': 'Drum inertia',
  'Heavier drums ramp more slowly.': 'බර drums ramp වෙන්නේ හෙමින්.',
  'Drum radius': 'Drum radius',
  'Roller radius.': 'Roller එකේ radius එක.',
  'Why three power figures?': 'Power අගයන් තුනක් තියෙන්නේ ඇයි?',
  'Raw engine power is what the engine made in today’s air. Corrected power scales that to standard air so different days can be compared. Wheel power is what is left after the gearbox, differential and tyres.':
    'Raw engine power කියන්නේ අද තියෙන වාතයෙන් එන්ජිම හදපු එක. වෙනස් දවස් සසඳන්න පුළුවන් වෙන්න corrected power එකෙන් ඒක සම්මත වාතයට ගළපනවා. Wheel power කියන්නේ gearbox, differential සහ tyres වලින් පස්සේ ඉතුරු වෙන එක.',
  'Why does a ramp read lower at the wheels?': 'Ramp එකකදී wheels වල අගය අඩුවෙන් පෙන්නන්නේ ඇයි?',
  'While the car accelerates the drum, some power goes into spinning up the engine, wheels and axles themselves. A step test holds speed, so nothing is being accelerated.':
    'Car එකෙන් drum එක accelerate කරද්දී, power එකෙන් කොටසක් engine එක, wheels සහ axles කරකවන්නත් යනවා. Step test එකකදී speed එක එකම විදිහට තියාගන්නවා, ඒ නිසා කිසි දෙයක් accelerate වෙන්නේ නැහැ.',
  'When is a comparison fair?': 'සැසඳීමක් සාධාරණ වෙන්නේ කොයි වෙලාවටද?',
  'Only when everything except the calibration is the same: test type, pedal, air, drivetrain and drum. The dyno warns you about every difference.':
    'Calibration එක ඇරෙන්න අනිත් හැම දෙයක්ම එකම නම් විතරයි: test type, pedal, වාතය, drivetrain සහ drum. හැම වෙනසක් ගැනම dyno එක අනතුරු අඟවනවා.',

  // engine/dyno/compare.ts
  'Raw engine power': 'Raw engine power',
  'Corrected engine power': 'Corrected engine power',
  'Wheel power': 'Wheel power',
  'engine inertia': 'engine inertia',
  'driveline inertia': 'driveline inertia',
  'gear ratio': 'gear ratio',
  'final drive': 'final drive',
  'tyre radius': 'tyre radius',
  'fixed drag': 'fixed drag',
  'speed drag': 'speed drag',
  'gear-mesh loss': 'gear-mesh loss',
  'Different engines were tested. The difference is not a calibration effect.': 'Test කරලා තියෙන්නේ වෙනස් engines දෙකක්. මේ වෙනස calibration එකෙන් ආපු එකක් නෙවෙයි.',
  'Engine specification': 'Engine specification',
  'as run A': 'run A වගේම',
  'The engine specification changed between the runs (Virtual Garage edit). Part of the difference may come from the specification, not the calibration.':
    'Runs දෙක අතරේ engine specification එක වෙනස් වුණා (Virtual Garage එකේදී). වෙනසෙන් කොටසක් calibration එකෙන් නෙවෙයි, specification එකෙන් එන්න පුළුවන්.',
  'Test type': 'Test type',
  'A step test measures settled conditions; a ramp test includes turbo lag, temperatures that have not settled and the power spent accelerating rotating parts. They give different curves for the same calibration.':
    'Step test එකකින් මනින්නේ settle වුණු තත්ත්ව; ramp test එකකට turbo lag, settle නොවුණු temperatures සහ කැරකෙන කොටස් accelerate කරන්න යන power එකත් ඇතුළත්. එකම calibration එකට වුණත් දෙකෙන් එන්නේ වෙනස් curves.',
  'A different pedal position asks the calibration for a different amount of fuel.': 'Pedal position එක වෙනස් වුණාම calibration එකෙන් ඉල්ලන fuel ප්‍රමාණයත් වෙනස් වෙනවා.',
  'Correction standard': 'Correction standard',
  'Corrected figures were scaled differently. Compare raw figures, or use the same correction for both.':
    'Corrected අගයන් ගළපලා තියෙන්නේ වෙනස් විදිහට. Raw අගයන් සසඳන්න, නැත්නම් දෙකටම එකම correction එක දාන්න.',
  'Test-cell air': 'Test-cell එකේ වාතය',
  '{1} °C, {2} bar, {3}% RH': '{1} °C, {2} bar, {3}% RH',
  'Air temperature, pressure and humidity change how much oxygen reaches the cylinders. Uncorrected and wheel figures include that effect.':
    'Air temperature, pressure සහ humidity අනුව cylinders වලට යන oxygen ප්‍රමාණය වෙනස් වෙනවා. Uncorrected අගයන්ටයි wheel අගයන්ටයි ඒ බලපෑමත් ඇතුළත්.',
  'The correction between these runs is small, so corrected figures are comparable. It does not model how boost control, smoke and EGT protection respond to the actual air.':
    'මේ runs දෙක අතර correction එක පොඩියි, ඒ නිසා corrected අගයන් සසඳන්න පුළුවන්. Boost control, smoke සහ EGT protection ඇත්ත වාතයට වෙනස් වෙන හැටි ඒකට ඇතුළත් නැහැ.',
  'The correction factors differ by {1}%. Correction assumes output follows air density; while an ECU limiter (torque limiter, EGT protection) holds the engine back, real output barely changes with the air, so correction overstates the difference. Test back-to-back in the same conditions.':
    'Correction factors {1}% කින් වෙනස්. Correction එක හිතන්නේ output එක air density එකත් එක්ක වෙනස් වෙනවා කියලා; ECU limiter එකක් (torque limiter, EGT protection) එන්ජිම අල්ලගෙන ඉන්නකම් වාතය වෙනස් වුණාට ඇත්ත output එක වෙනස් වෙන්නේ නැති තරම්. ඒ නිසා correction එකෙන් වෙනස ඕනවට වඩා ලොකු කරලා පෙන්නනවා. එකම තත්ත්වවල එක දිගට test කරන්න.',
  'Drivetrain settings': 'Drivetrain settings',
  'Both runs measured engine torque directly, so engine figures are unaffected — but the wheel estimates use different loss assumptions.':
    'Runs දෙකේදීම engine torque එක කෙළින්ම මැන්නා, ඒ නිසා engine අගයන්ට බලපෑමක් නැහැ — ඒත් wheel ඇස්තමේන්තු පාවිච්චි කරන්නේ වෙනස් loss උපකල්පන.',
  'Wheel power and back-calculated engine power both depend on the drivetrain losses and inertia. Different settings change the figures even with the same engine output.':
    'Wheel power එකයි ආපස්සට ගණනය කරපු engine power එකයි දෙකම drivetrain losses සහ inertia මත රඳා පවතිනවා. Engine output එක එකම වුණත් settings වෙනස් නම් අගයන් වෙනස් වෙනවා.',
  Drum: 'Drum',
  'A different drum changes how fast the engine accelerates, which changes turbo lag and the power absorbed by rotating parts.':
    'Drum එක වෙනස් වුණාම engine එක accelerate වෙන වේගයත් වෙනස් වෙනවා. ඒකෙන් turbo lag එකයි කැරකෙන කොටස් ගන්න power එකයි වෙනස් වෙනවා.',
  'pure inertia': 'pure inertia',
  'Ramp-rate absorber': 'Ramp-rate absorber',
  'A different ramp rate changes transient effects (turbo lag, EGT rise) and the power absorbed by rotating parts.':
    'Ramp rate එක වෙනස් වුණාම transient බලපෑම් (turbo lag, EGT වැඩි වීම) සහ කැරකෙන කොටස් ගන්න power එක වෙනස් වෙනවා.',
  'Speed range': 'Speed පරාසය',
  'Only the overlapping speed range is compared. Peak figures may lie outside it.': 'සසඳන්නේ දෙකටම පොදු speed පරාසය විතරයි. Peak අගයන් ඒකෙන් පිට තියෙන්න පුළුවන්.',
  'Step spacing / settle time': 'Step spacing / settle time',
  'Shorter settling can leave boost and temperatures short of steady state; wider spacing can miss the true peak.':
    'Settle time එක අඩු වුණාම boost සහ temperatures steady state එකට එන්නේ නැති වෙන්න පුළුවන්; පියවර ලොකු වුණාම ඇත්ත peak එක මඟහැරෙන්න පුළුවන්.',
  'Averaging bins': 'Averaging bins',
  'Wider bins smooth the curve and can lower sharp peaks slightly.': 'Bins පළල් වුණාම curve එක සුමට වෙනවා, තියුණු peaks ටිකක් අඩු වෙන්නත් පුළුවන්.',
  'Measurement noise': 'Measurement noise',
  'on, ±{1}% (seed {2})': 'on, ±{1}% (seed {2})',
  'Readings include simulated sensor noise. Differences smaller than about {1}% at a single point are within the noise.':
    'Readings වලට simulate කරපු sensor noise එකත් ඇතුළත්. එක point එකක {1}% විතරකට වඩා අඩු වෙනස්කම් noise එක ඇතුළේ.',

  // components/dyno/DynoChart.tsx
  'Power figure': 'Power අගය',
  'All three': 'තුනම',
  '{1} against engine speed': '{1}, engine speed එක අනුව',
  'Strip ({1}):': 'තීරුව ({1}):',
  'Hover the chart for values at each speed. The strip shows which constraint shaped the focused run’s curve.':
    'හැම speed එකකදීම අගයන් බලන්න chart එක උඩට යන්න. තෝරපු run එකේ curve එක හැඩගැස්සුවේ මොන සීමාවෙන්ද කියලා තීරුවෙන් පේනවා.',

  // components/dyno/DynoResults.tsx
  'Read directly by the dyno': 'Dyno එක කෙළින්ම කියවපු',
  'Worked out from the drivetrain model': 'Drivetrain model එකෙන් ගණනය කරපු',
  'Raw figure × correction factor': 'Raw අගය × correction factor',
  'Run result': 'Run එකේ ප්‍රතිඵලය',
  '{1} · {2} · {3} · pedal {4}%{5}': '{1} · {2} · {3} · pedal {4}%{5}',
  'noise ±{1}%': 'noise ±{1}%',
  '{1} s simulated': 'Simulate කළේ {1} s',
  'The engine could not accelerate the drum to {1} rpm. The curve stops where acceleration ended.':
    'එන්ජිමට drum එක {1} rpm වෙනකම් accelerate කරන්න බැරි වුණා. Curve එක නවතින්නේ acceleration එක ඉවර වුණු තැනින්.',
  'Torque band (≥90%)': 'Torque band (≥90%)',
  'Mean power': 'Mean power',
  'Correction factor': 'Correction factor',
  'outside valid range': 'වලංගු පරාසයෙන් පිට',
  'Max EGT · smoke': 'Max EGT · smoke',
  'The air was too far from reference conditions (atmospheric factor {1}–{2}, valid 0.93–1.07). Corrected figures are shown but the standard does not cover them.':
    'වාතය reference තත්ත්වවලින් ගොඩක් වෙනස් (atmospheric factor {1}–{2}, වලංගු 0.93–1.07). Corrected අගයන් පෙන්නනවා, ඒත් standard එකට ඒවා ඇතුළත් නැහැ.',
  'Where the power goes at {1} rpm': '{1} rpm දී power එක යන තැන්',
  'Drivetrain loss': 'Drivetrain loss',
  'Rotating parts': 'කැරකෙන කොටස්',
  'Engine {1} = wheel {2} + drivetrain loss {3} + accelerating rotating parts {4}': 'Engine {1} = wheel {2} + drivetrain loss {3} + කැරකෙන කොටස් accelerate කරන්න {4}',
  '(engine accelerating at {1} rpm/s)': '(engine එක {1} rpm/s වලින් accelerate වෙනවා)',
  'What shaped the curve': 'Curve එක හැඩගැස්සුවේ මොනවද',
  'No limiter restricted torque anywhere in the tested range.': 'Test කරපු පරාසයේ කිසිම තැනක limiter එකකින් torque එක සීමා වුණේ නැහැ.',

  // components/dyno/DynoSetupPanel.tsx
  'Test set-up': 'Test එක හදන්න',
  'Restore the default test set-up': 'Test settings මුල් විදිහට දාන්න',
  Defaults: 'මුල් settings',
  'Calibration on test': 'Test කරන calibration එක',
  '(stock)': '(stock)',
  Custom: 'Custom',
  'Air temp': 'Air temp',
  Humidity: 'Humidity',
  Test: 'Test',
  Step: 'Step',
  Settle: 'Settle',
  'Time held at each speed before measuring.': 'මනින්න කලින් හැම speed එකකදීම ඉන්න වෙලාව.',
  'Averaging bin': 'Averaging bin',
  'Limit ramp rate': 'Ramp rate එක සීමා කරන්න',
  'An eddy-current absorber brakes the drum so the engine accelerates no faster than the set rate.':
    'Eddy-current absorber එකකින් drum එක brake කරනවා. ඒ නිසා දාපු rate එකට වඩා වේගයෙන් එන්ජිම accelerate වෙන්නේ නැහැ.',
  'Max rate': 'Max rate',
  Correction: 'Correction',
  'ISO 1585': 'ISO 1585',
  Drivetrain: 'Drivetrain',
  'At the crank: engine {1} + driveline {2} + drum {3} = {4} kg·m². Road speed at {5} rpm ≈ {6}.':
    'Crank එකේදී: engine {1} + driveline {2} + drum {3} = {4} kg·m². {5} rpm දී පාරේ වේගය ≈ {6}.',
  'Add sensor noise to readings': 'Readings වලට sensor noise එකතු කරන්න',
  'Simulated load-cell and speed-pickup error. The engine itself is never affected.':
    'Simulate කරපු load-cell සහ speed-pickup error එක. Engine එකට කවදාවත් බලපාන්නේ නැහැ.',
  'Torque σ': 'Torque σ',
  'Speed σ': 'Speed σ',
  Seed: 'Seed',
  'The same seed always gives the same noise.': 'එකම seed එකෙන් හැම වෙලාවෙම එකම noise එක එනවා.',
  'Full throttle, {1}–{2} rpm, standard drivetrain and drum. Switch to Advanced to change the test, drivetrain, drum and measurement noise.':
    'Full throttle, {1}–{2} rpm, සම්මත drivetrain සහ drum. Test, drivetrain, drum සහ measurement noise වෙනස් කරන්න උසස් mode එකට මාරු වෙන්න.',
  'Stop run': 'Run එක නවත්තන්න',
  'Start {1} test': '{1} test එක පටන් ගන්න',
  'Noise on': 'Noise on',

  // components/dyno/DynoView.tsx
  'Run {1} · {2} · {3} · {4}': 'Run {1} · {2} · {3} · {4}',
  '(baseline)': '(baseline)',
  'Live run': 'දැන් දුවන run එක',
  'Put <1>{1}</1> on a virtual dyno: full-load power and torque, stock against modified, under conditions you control. Every figure is a simulated estimate — no real engine or vehicle is involved.':
    '<1>{1}</1> එක virtual dyno එකකට දාන්න: ඔයා පාලනය කරන තත්ත්ව යටතේ full-load power සහ torque, stock එකයි වෙනස් කරපු එකයි සසඳලා. හැම අගයක්ම simulate කරපු ඇස්තමේන්තුවක් — ඇත්ත engine එකක් හරි වාහනයක් හරි නැහැ.',
  'Dyno chart': 'Dyno chart',
  '{1} wheel': '{1} wheel',
  'Show the finished run now': 'ඉවර වුණු run එක දැන්ම පෙන්නන්න',
  Skip: 'මඟහරින්න',
  Preparing: 'සූදානම් වෙනවා',
  'No runs on the chart': 'Chart එකේ runs නැහැ',
  'Choose a calibration and start a test. Finished runs are kept in the history below, where you can overlay up to {1}.':
    'Calibration එකක් තෝරලා test එකක් පටන් ගන්න. ඉවර වුණු runs යට history එකේ තියෙනවා. එකපාර {1}ක් වෙනකම් එකට පෙන්නන්න පුළුවන්.',
  'Change a map, then come back and compare runs like for like.': 'Map එකක් වෙනස් කරලා, ආපහු ඇවිත් සමාන තත්ත්වවල runs සසඳන්න.',
  'Why does the curve rise and fall where it does? Boost, the smoke limiter and the torque limiter shape it.':
    'Curve එක ඒ තැන්වලින් වැඩි වෙලා අඩු වෙන්නේ ඇයි? ඒක හැඩගස්සන්නේ boost, smoke limiter එක සහ torque limiter එක.',

  // components/dyno/PointTable.tsx
  'Corr.': 'Corr.',
  Inertia: 'Inertia',
  Accel: 'Accel',
  Limiter: 'Limiter',
  'Logged points': 'Save වුණු points',

  // components/dyno/RunComparisonPanel.tsx
  'Mark a run as the baseline (☆ in the run history) to compare other runs against it.': 'වෙන runs සසඳන්න run එකක් baseline එක විදිහට සලකුණු කරන්න (run history එකේ ☆).',
  'The baseline run is selected. Select another run in the history to compare it with the baseline.':
    'තෝරලා තියෙන්නේ baseline run එකමයි. ඒකත් එක්ක සසඳන්න history එකෙන් වෙන run එකක් තෝරන්න.',
  '<1>{1}</1> against baseline <2>{2}</2> · {3} figures': '<1>{1}</1>, baseline <2>{2}</2> එක්ක සසඳලා · {3} අගයන්',
  'Both runs used the same test conditions, so the difference comes from the calibration{1}.':
    'Runs දෙකම පාවිච්චි කළේ එකම test තත්ත්ව, ඒ නිසා වෙනස එන්නේ calibration එකෙන්{1}.',
  '— here both used the same calibration': '— මෙතන දෙකම පාවිච්චි කළේ එකම calibration එක',
  'Not a like-for-like comparison: the difference above is not only the calibration.':
    'මේක සමාන සැසඳීමක් නෙවෙයි: උඩ තියෙන වෙනස calibration එකෙන් විතරක් ආපු එකක් නෙවෙයි.',

  // components/dyno/RunHistory.tsx
  'Run history': 'Run history',
  '{1}/{2} kept · overlay up to {3}': '{1}/{2} තියෙනවා · එකට පෙන්නන්න පුළුවන් {3}',
  'No runs yet. Start a test — finished runs are saved here in this browser.': 'තාම runs නැහැ. Test එකක් පටන් ගන්න — ඉවර වුණු runs මේ browser එකේ save වෙනවා.',
  'Up to {1} runs can be overlaid': 'එකපාර runs {1}ක් විතරයි එකට පෙන්නන්න පුළුවන්',
  'Hide from chart': 'Chart එකෙන් හංගන්න',
  'Show on chart': 'Chart එකේ පෙන්නන්න',
  Baseline: 'Baseline',
  'Clear baseline': 'Baseline එක අයින් කරන්න',
  'Use as baseline': 'Baseline එක කරන්න',
  'Export CSV': 'Export CSV',
  'Delete run': 'Run එක මකන්න',
};
