import type { Pairs } from '../translate';

export const siCompare: Pairs = {
  // components/calibration/ComparisonChart.tsx
  Limit: 'සීමාව',
  '{1}: {2} vs {3}': '{1}: {2} සහ {3}',
  'Hover the chart to see values and the active limiter at each speed.': 'හැම speed එකකදීම අගයනුයි වැඩ කරන limiter එකයි බලන්න chart එක උඩට යන්න.',

  // components/calibration/ComparisonPanel.tsx
  Gain: 'වාසියක්',
  Blocked: 'නැවතුණා',
  'No effect': 'බලපෑමක් නැහැ',
  Risk: 'අවදානමක්',
  Info: 'තොරතුරක්',
  'Stock vs modified': 'Stock එකයි වෙනස් කරපු එකයි',
  'Updating comparison': 'සැසඳීම update වෙනවා',
  'Pedal position for both runs': 'Runs දෙකටම pedal position එක',
  'Ambient air': 'පිටත වාතය',
  'Both calibrations run on the same virtual dyno: {1}–{2} rpm in {3} rpm steps, {4} % pedal, warm engine, {5} and {6}, {7} s to settle at each speed. The calibration is the only difference.':
    'Calibrations දෙකම දුවන්නේ එකම virtual dyno එකේ: {1}–{2} rpm, {3} rpm පියවරවලින්, pedal {4} %, රත් වෙච්ච engine එකක්, {5} සහ {6}, හැම speed එකකදීම settle වෙන්න {7} s. එකම වෙනස calibration එක.',
  'Running both calibrations…': 'Calibrations දෙකම දුවනවා…',
  'Max EGT': 'Max EGT',
  'Max smoke': 'Max smoke',
  'Mech. stress': 'Mech. stress',
  'What changed — and why': 'මොනවද වෙනස් වුණේ — ඇයි?',
  'No risks flagged': 'අවදානම් හම්බ වුණේ නැහැ',

  // engine/analysis/explain.ts
  'No calibration changes yet': 'තාම calibration එකේ වෙනසක් නැහැ',
  'This calibration is identical to {1}, so both runs give the same result. Edit a map to see what changes — and what does not.':
    'මේ calibration එක {1} එක වගේමයි, ඒ නිසා runs දෙකෙන්ම එකම ප්‍රතිඵලය එනවා. මොනවද වෙනස් වෙන්නේ, මොනවද වෙනස් නොවෙන්නේ කියලා බලන්න map එකක් වෙනස් කරන්න.',
  'exhaust temperature up to {1}': 'exhaust temperature එක {1} වෙනකම් වැඩි වෙනවා',
  'smoke up to {1} %': 'දුම {1} % වෙනකම් වැඩි වෙනවා',
  'More torque at {1}': '{1} දී torque එක වැඩියි',
  'Up to {1} ({2} %) at {3} rpm.{4}': '{3} rpm දී {1} ({2} %) වෙනකම්.{4}',
  'The cost: {1}.': 'ඒකේ පාඩුව: {1}.',
  'No meaningful rise in exhaust temperature or smoke.': 'Exhaust temperature එකේ හරි දුමේ හරි කියන්න තරම් වැඩි වීමක් නැහැ.',
  'You asked for up to {1} mg more fuel per stroke, but only {2} mg was injected, giving {3}.':
    'ඔයා stroke එකකට {1} mg වෙනකම් වැඩිපුර fuel ඉල්ලුවා, ඒත් inject වුණේ {2} mg විතරයි, ඒකෙන් ලැබුණේ {3}.',
  'Extra fuel is not burning efficiently at {1}': '{1} දී වැඩිපුර fuel එක හොඳට පත්තු වෙන්නේ නැහැ',
  'At {1} rpm fuel rose {2} % but torque only {3} %. Lambda is down to {4} — there is not enough air to burn the extra fuel completely, so much of it leaves as smoke ({5} %) and heat (exhaust {6}) instead of work.':
    '{1} rpm දී fuel එක {2} % කින් වැඩි වුණා, ඒත් torque එක වැඩි වුණේ {3} % කින් විතරයි. Lambda එක {4} වෙනකම් අඩු වෙලා — වැඩිපුර fuel එක සම්පූර්ණයෙන් පත්තු කරන්න තරම් වාතය නැහැ. ඒ නිසා ඒකෙන් වැඩි කොටසක් වැඩ වෙන්නේ නැතුව දුම ({5} %) සහ රස්නෙ (exhaust {6}) විදිහට පිට වෙනවා.',
  'Injection timing is wasting the extra fuel at {1}': '{1} දී injection timing එක නිසා වැඩිපුර fuel එක නාස්ති වෙනවා',
  'Fuel rose {1} % but torque only {2} %, because combustion is happening away from its optimum timing ({3}° vs about {4}° BTDC).':
    'Fuel එක {1} % කින් වැඩි වුණා, ඒත් torque එක වැඩි වුණේ {2} % කින් විතරයි. හේතුව, combustion එක වෙන්නේ optimum timing එකෙන් ඈත් වෙලා (optimum එක {4}° BTDC විතර, දැන් {3}°).',
  '{1} edits were not used by this test': '{1} එකේ වෙනස්කම් මේ test එකේදී පාවිච්චි වුණේ නැහැ',
  'Exhaust temperature at the protection limit': 'Exhaust temperature එක protection limit එකේ',
  'Peak exhaust temperature reached {1} (limit {2}, {3} {4}). In service the ECU would pull fuel back here, and turbine and piston life suffer.':
    'Peak exhaust temperature එක {1} වෙනකම් ගියා (සීමාව {2}, {3} {4}). ඇත්ත පාවිච්චියේදී ECU එක මෙතනදී fuel එක අඩු කරනවා, turbine එකේයි pistons වලයි ආයුෂත් අඩු වෙනවා.',
  'Visible smoke': 'පේන දුම',
  'Estimated smoke rises to {1} % ({2} {3} %). This is unburnt fuel — wasted energy, a failed emissions test and a clogged particulate filter.':
    'දුම ගැන ඇස්තමේන්තුව {1} % වෙනකම් වැඩි වෙනවා ({2} {3} %). මේ කියන්නේ පත්තු නොවුණු fuel — නාස්ති වුණු energy, fail වෙන emissions test එකක් සහ හිරවුණු particulate filter එකක්.',
  'Mechanical stress above the design limit': 'Mechanical stress එක design සීමාවට වඩා වැඩියි',
  'Cylinder pressure reaches {1} % of what the engine is designed to sustain ({2} design torque). Pistons, bearings and the driveline would wear far faster.':
    'Cylinder pressure එක, එන්ජිමට දිගටම දරාගන්න හදපු අගයෙන් {1} % වෙනකම් යනවා (design torque {2}). Pistons, bearings සහ driveline ගොඩක් ඉක්මනට ගෙවෙනවා.',
  'Turbocharger beyond its rating': 'Turbocharger එක rating එකට උඩින්',
  "Boost reaches {1} % of the turbo's safe rating. Shaft speed and heat rise sharply above it.":
    'Boost එක turbo එකේ ආරක්ෂිත rating එකෙන් {1} % වෙනකම් යනවා. ඒකට උඩින් shaft speed එකයි රස්නෙයි වේගයෙන් වැඩි වෙනවා.',
  'No measurable change in output': 'Output එකේ මනින්න තරම් වෙනසක් නැහැ',
  'Your edits were read by this test but changed torque by less than 1.5 % at every speed.':
    'ඔයාගේ වෙනස්කම් මේ test එක කියෙව්වා, ඒත් හැම speed එකකදීම torque එක වෙනස් වුණේ 1.5 % ටත් අඩුවෙන්.',
  'Up to {1} (−{2} %) at {3} rpm.': '{3} rpm දී {1} (−{2} %) වෙනකම්.',
  'Less torque at {1}': '{1} දී torque එක අඩුයි',
  '{1} The calibration now asks for less fuel here ({2} vs {3} mg).': '{1} Calibration එක දැන් මෙතනදී ඉල්ලන fuel එක අඩුයි ({3} mg වෙනුවට {2}).',
  'Less torque at {1} — EGT protection': '{1} දී torque එක අඩුයි — EGT protection',
  '{1} Exhaust temperature passed its limit, so the ECU pulled fuel back to protect the turbine.{2}':
    '{1} Exhaust temperature එක සීමාව පැන්නා, ඒ නිසා turbine එක ආරක්ෂා කරන්න ECU එක fuel එක අඩු කළා.{2}',
  'The later injection timing is what heated the exhaust: fuel burning late releases its energy into the exhaust instead of the piston.':
    'Exhaust එක රත් කළේ පරක්කු කරපු injection timing එක: පරක්කු වෙලා පත්තු වෙන fuel එකේ energy එක යන්නේ piston එකට නෙවෙයි, exhaust එකට.',
  'Less torque at {1} — timing': '{1} දී torque එක අඩුයි — timing',
  "{1} Injection now happens further from the optimum ({2}° vs about {3}° BTDC), so less of the fuel's energy becomes work.":
    '{1} දැන් injection එක වෙන්නේ optimum එකෙන් තව ඈතින් (optimum එක {3}° BTDC විතර, දැන් {2}°). ඒ නිසා fuel එකේ energy එකෙන් වැඩ වෙන කොටස අඩුයි.',
  'Less torque at {1} — less air': '{1} දී torque එක අඩුයි — වාතය අඩුයි',
  '{1} Boost is lower ({2} vs {3}), so the smoke limiter allows less fuel.': '{1} Boost එක අඩුයි ({3} වෙනුවට {2}), ඒ නිසා smoke limiter එක ඉඩ දෙන fuel එකත් අඩුයි.',
  'Less torque at {1} — torque limiter': '{1} දී torque එක අඩුයි — torque limiter',
  '{1} The torque limiter is now lower than what the engine was making.': '{1} Torque limiter එක දැන් තියෙන්නේ එන්ජිම කලින් හදපු torque එකටත් වඩා අඩුවෙන්.',
  'Raising the boost target will not help here: the turbo is already asked for {1} but can only make {2} at this speed.':
    'Boost target එක වැඩි කරලා මෙතන වැඩක් නැහැ: turbo එකෙන් දැනටමත් {1} ඉල්ලනවා, ඒත් මේ speed එකේදී ඒකට හදන්න පුළුවන් {2} විතරයි.',
  'More air would let more fuel burn cleanly — a higher boost target, if the turbo can deliver it.':
    'වාතය වැඩි වුණොත් තව fuel පිරිසිදුව පත්තු කරන්න පුළුවන් — turbo එකට පුළුවන් නම්, boost target එක වැඩි කරන්න.',
  'Smoke limiter blocked the extra fuel at {1}': '{1} දී වැඩිපුර fuel එක smoke limiter එකෙන් නැවැත්තුවා',
  '{1} The smoke limiter only allows as much fuel as the air in the cylinder can burn (λ ≥ {2}).{3} Lowering the smoke limit instead lets the fuel through as smoke and heat, with little extra torque.':
    '{1} Smoke limiter එක ඉඩ දෙන්නේ cylinder එකේ වාතයට පත්තු කරන්න පුළුවන් තරම් fuel විතරයි (λ ≥ {2}).{3} ඒ වෙනුවට smoke limit එක අඩු කළොත් fuel එක යනවා, ඒත් දුම සහ රස්නෙ විදිහට, torque එක වැඩි වෙන්නේ ටිකයි.',
  'Torque limiter blocked the extra fuel at {1}': '{1} දී වැඩිපුර fuel එක torque limiter එකෙන් නැවැත්තුවා',
  "{1} The ECU's torque limiter caps output at {2} here, so the extra fuel was removed. Raising the torque limiter would release it — but the hardware is designed for {3}.":
    '{1} ECU එකේ torque limiter එක මෙතන output එක {2} ට සීමා කරනවා, ඒ නිසා වැඩිපුර fuel එක අයින් කළා. Torque limiter එක වැඩි කළොත් ඒක යනවා — ඒත් hardware එක හදලා තියෙන්නේ {3} ට.',
  'Injectors are at their maximum at {1}': '{1} දී injectors උපරිමයේ',
  '{1} The injectors cannot deliver more than {2} mg per stroke. No map value can get past a hardware limit — this needs larger injectors.':
    '{1} Injectors වලට stroke එකකට {2} mg ට වඩා දෙන්න බැහැ. කිසිම map අගයකට hardware සීමාවක් පනින්න බැහැ — ඒකට ලොකු injectors ඕන.',
  'EGT protection removed the extra fuel at {1}': '{1} දී වැඩිපුර fuel එක EGT protection එකෙන් අයින් කළා',
  '{1} The exhaust reached {2}, past the {3} protection limit, so the ECU derated fuel. Rich mixtures and late timing both heat the exhaust.':
    '{1} Exhaust එක {2} වෙනකම් ගියා, ඒ කියන්නේ {3} protection limit එක පැන්නා. ඒ නිසා ECU එක fuel එක අඩු කළා. Rich mixtures සහ පරක්කු timing කියන දෙකෙන්ම exhaust එක රත් වෙනවා.',
  'Rev limiter at {1}': '{1} දී rev limiter',
  '{1} The engine is at its redline, where the ECU cuts fuel.': '{1} එන්ජිම redline එකේ. එතනදී ECU එක fuel එක කපනවා.',
  'Extra fuel was blocked at {1}': '{1} දී වැඩිපුර fuel එක නැවැත්තුවා',
  "This test holds the pedal at {1} %, so it only reads the pedal rows around {2} %. Your edits are in other rows. Change the test's pedal position to exercise them.":
    'මේ test එකේ pedal එක {1} % ක තියාගන්නවා, ඒ නිසා කියවන්නේ {2} % ළඟ pedal rows විතරයි. ඔයාගේ වෙනස්කම් තියෙන්නේ වෙන rows වල. ඒවා පාවිච්චි කරන්න test එකේ pedal position එක වෙනස් කරන්න.',
  'The test runs from {1} to {2} rpm; your edits are outside that speed range.': 'Test එක දුවන්නේ {1} ඉඳන් {2} rpm වෙනකම්; ඔයාගේ වෙනස්කම් ඒ speed පරාසයෙන් පිට.',
  'This map is looked up by engine speed and injected fuel. In this test fuel stays between about {1} and {2} mg/stroke ({3}–{4} rpm), and your edited cells are outside that region — at {5} % pedal the engine never operates there.':
    'මේ map එක කියවන්නේ engine speed එකෙනුයි inject කරපු fuel එකෙනුයි. මේ test එකේ fuel එක තියෙන්නේ {1} ත් {2} mg/stroke ත් අතර විතර ({3}–{4} rpm), ඔයා වෙනස් කරපු cells ඒ පෙදෙසෙන් පිට — pedal එක {5} % තියෙද්දී එන්ජිම එතනට යන්නේම නැහැ.',
  'Higher boost target, but boost did not rise': 'Boost target එක වැඩියි, ඒත් boost එක වැඩි වුණේ නැහැ',
  'At {1} rpm the target is {2} but the turbo can only produce {3} — the compressor hardware limit. A target the turbo cannot reach changes nothing.':
    '{1} rpm දී target එක {2}, ඒත් turbo එකට හදන්න පුළුවන් {3} විතරයි — ඒ compressor එකේ hardware සීමාව. Turbo එකට යන්න බැරි target එකකින් කිසි දෙයක් වෙනස් වෙන්නේ නැහැ.',
  'At {1} rpm the target is {2} but the turbo can only produce {3} with the exhaust energy available. A target the turbo cannot reach changes nothing.':
    '{1} rpm දී target එක {2}, ඒත් තියෙන exhaust energy එකෙන් turbo එකට හදන්න පුළුවන් {3} විතරයි. Turbo එකට යන්න බැරි target එකකින් කිසි දෙයක් වෙනස් වෙන්නේ නැහැ.',
  'More boost, but no more torque': 'Boost එක වැඩියි, ඒත් torque එක වැඩි වුණේ නැහැ',
  "Boost rose by up to {1}, but a diesel's torque comes from the fuel it burns, not the air. With fuel unchanged, the extra air just makes the mixture leaner (λ {2} → {3}): exhaust {4} and less smoke. Extra air only adds torque when the smoke limiter was holding fuel back.":
    'Boost එක {1} වෙනකම් වැඩි වුණා, ඒත් diesel එකක torque එක එන්නේ පත්තු කරන fuel එකෙන් මිසක් වාතයෙන් නෙවෙයි. Fuel එක වෙනස් නොකර වාතය විතරක් වැඩි කළාම mixture එක lean වෙනවා විතරයි (λ {2} → {3}): exhaust {4}, දුමත් අඩුයි. වැඩිපුර වාතයෙන් torque එක වැඩි වෙන්නේ smoke limiter එක fuel එක අල්ලගෙන හිටියා නම් විතරයි.',
  'Raising the torque limiter changed nothing': 'Torque limiter එක වැඩි කළාට කිසි දෙයක් වෙනස් වුණේ නැහැ',
  'The torque limiter was not the limiting factor in this test — torque was set by the fuel the calibration asks for (Injection Quantity) and the air available (Smoke Limiter). A limiter only matters where the engine actually reaches it.':
    'මේ test එකේ සීමා කළේ torque limiter එක නෙවෙයි — torque එක තීරණය වුණේ calibration එක ඉල්ලන fuel එකෙනුයි (Injection Quantity) තියෙන වාතයෙනුයි (Smoke Limiter). Limiter එකක් වැදගත් වෙන්නේ එන්ජිම ඇත්තටම ඒකට යන තැන්වල විතරයි.',
  'Lowering the smoke limit changed nothing': 'Smoke limit එක අඩු කළාට කිසි දෙයක් වෙනස් වුණේ නැහැ',
  'At steady state the {1} fuelling never reached the smoke limit, so allowing richer mixtures has no effect unless more fuel is also requested. (It does matter during turbo lag — try a tip-in in the simulator.)':
    'Steady state එකේදී {1} fuelling එක smoke limit එකට ගියේම නැහැ. ඒ නිසා තව fuel ඉල්ලන්නේ නැතුව rich mixtures වලට ඉඩ දුන්නාට වැඩක් නැහැ. (Turbo lag එක තියෙන වෙලාවට නම් මේක වැදගත් — simulator එකේ pedal එක එකපාරට ඔබලා (tip-in) බලන්න.)',
  'Higher rail pressure, almost no gain': 'Rail pressure එක වැඩියි, ඒත් වාසියක් නැති තරම්',
  "Part of the request is above the pump's {1} maximum and is capped. Below it, once the fuel is finely atomised, extra pressure brings under 1 % — and costs pump work and injector wear.":
    'ඉල්ලපු එකෙන් කොටසක් pump එකේ {1} උපරිමයට උඩින්, ඒ නිසා ඒක සීමා වෙනවා. ඊට අඩුවෙන්, fuel එක හොඳට සියුම් අංශු වුණාට පස්සේ වැඩිපුර pressure එකකින් ලැබෙන්නේ 1 % ටත් අඩු වාසියක් — pump එකට වැඩිපුර වැඩ, injectors ගෙවෙන එකත් වැඩියි.',
  'Once the fuel is finely atomised, extra pressure brings under 1 %. Rail pressure mostly affects smoke and noise, not peak torque.':
    'Fuel එක හොඳට සියුම් අංශු වුණාට පස්සේ වැඩිපුර pressure එකකින් ලැබෙන්නේ 1 % ටත් අඩු වාසියක්. Rail pressure එක වැඩියෙන්ම බලපාන්නේ දුමටයි සද්දෙටයි, peak torque එකට නෙවෙයි.',
  '{1} change had little effect on torque': '{1} වෙනස් කළාට torque එකට ලොකු බලපෑමක් වුණේ නැහැ',
  'Near the optimum, efficiency is flat: a degree or two either way barely changes torque. Advancing further raises cylinder pressure and NOx; retarding raises exhaust temperature.':
    'Optimum එක ළඟදී efficiency එක සමතලයි: degree එකක් දෙකක් එහාට මෙහාට වුණාට torque එක වෙනස් වෙන්නේ නැති තරම්. තව advance කළොත් cylinder pressure එකයි NOx වැඩි වෙනවා; retard කළොත් exhaust temperature එක වැඩි වෙනවා.',
};
