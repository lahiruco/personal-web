import type { Pairs } from '../translate';

export const siClutchTools: Pairs = {
  // clutch/calc/clutch.ts
  '{1} must be a number.': '{1} ඉලක්කමක් වෙන්න ඕන.',
  '{1} must be greater than zero.': '{1} බිංදුවට වඩා වැඩි වෙන්න ඕන.',
  '{1} cannot be negative.': '{1} ඍණ වෙන්න බැහැ.',
  'Outer radius': 'Outer radius',
  'Inner radius': 'Inner radius',
  'Inner radius must be smaller than outer radius.': 'Inner radius එක outer radius එකට වඩා පොඩි වෙන්න ඕන.',
  'Coefficient of friction': 'Coefficient of friction',
  'Normal force': 'Normal force',
  'Friction force': 'Friction force',
  'Spring stiffness': 'Spring stiffness',
  'Spring compression': 'Spring compression',
  'Enter at least one spring force.': 'අඩුම තරමේ එක spring force එකක්වත් දාන්න.',
  'Spring forces': 'Spring forces',
  'Spring {1} force': 'Spring {1} force',
  'Number of springs': 'Springs ගාණ',
  'Number of springs must be a whole number of at least 1.': 'Springs ගාණ 1 හරි ඊට වැඩි හරි පූර්ණ සංඛ්‍යාවක් වෙන්න ඕන.',
  'Number of friction interfaces': 'Friction interfaces ගාණ',
  'Number of friction interfaces must be a whole number of at least 1.': 'Friction interfaces ගාණ 1 හරි ඊට වැඩි හරි පූර්ණ සංඛ්‍යාවක් වෙන්න ඕන.',
  'Clamping force': 'Clamping force',
  'Mean radius': 'Mean radius',
  'Clutch torque capacity': 'Clutch torque capacity',
  'Engine torque': 'Engine torque',
  'Friction area': 'Friction area',
  'Radius must lie on the friction face, between Ri and Ro.': 'Radius එක තියෙන්න ඕන friction face එක උඩ, Ri ත් Ro ත් අතර.',
  Radius: 'Radius',
  'Slip speed': 'Slip speed',
  'Slip duration': 'Slip duration',

  // clutch/calc/interfaces.ts
  'Driving members': 'Driving members',
  'Driven members': 'Driven members',
  '{1} must be a whole number of at least 1.': '{1} 1 හරි ඊට වැඩි හරි පූර්ණ සංඛ්‍යාවක් වෙන්න ඕන.',
  'In an alternating stack the driving and driven counts differ by at most one.': 'එකින් එක මාරු වෙන stack එකක driving සහ driven ගාණ වෙනස් වෙන්න පුළුවන් උපරිම එකකින්.',

  // clutch/calc/steps.ts
  '{1} (calculated above)': '{1} (උඩ ගණනය කළා)',
  'μ = {1} is higher than any normal clutch facing. Check that F is the friction force at the moment sliding starts and that Fn is the force pressing the surfaces together.':
    'μ = {1} කියන්නේ සාමාන්‍ය clutch facing එකකට වඩා වැඩි අගයක්. F කියන්නේ ලිස්සන්න පටන් ගන්න මොහොතේ friction force එකද, Fn කියන්නේ surfaces දෙක එකට තද කරන බලයද කියලා බලන්න.',
  'μ = {1} is very low — typical of a heavily lubricated contact. A dry clutch facing with this value would slip.':
    'μ = {1} ගොඩක් අඩුයි — හොඳට තෙල් තියෙන contact එකක වගේ. මේ අගය තියෙන dry clutch facing එකක් ලිස්සනවා.',
  'μ = {1}: for every newton pressing the surfaces together, they resist sliding with {2} N. This is {3}.':
    'μ = {1}: surfaces දෙක තද කරන හැම newton එකකටම, ලිස්සන එකට {2} N කින් විරුද්ධ වෙනවා. මේක {3}.',
  'in the range of dry clutch facings (about 0.25–0.45)': 'dry clutch facings පරාසයේ (0.25–0.45 විතර)',
  'in the range of wet (oil-immersed) clutches (about 0.06–0.15)': 'wet (තෙල් ඇතුළේ තියෙන) clutches පරාසයේ (0.06–0.15 විතර)',
  'Individual spring force': 'එක spring එකක force එක',
  'Force of one spring': 'එක spring එකක force එක',
  "Each spring pushes on the pressure plate with {1} N at this compression. The linear equation holds for coil springs; a diaphragm spring's force must be read from its force–deflection curve.":
    'මේ compression එකේදී හැම spring එකක්ම pressure plate එක {1} N කින් තල්ලු කරනවා. මේ linear equation එක coil springs වලට හරි; diaphragm spring එකක force එක ඒකේ force–deflection curve එකෙන් කියවන්න ඕන.',
  'Total spring force': 'Total spring force',
  'Total spring (clamping) force': 'මුළු spring (clamping) force එක',
  'The {1} springs act in parallel on the same pressure plate, so their forces add. With the pedal released, this is the axial clamping force W = {2} N used in the torque and pressure calculations.':
    'Springs {1}ම එකම pressure plate එක උඩ parallel වැඩ කරනවා, ඒ නිසා ඒවායේ forces එකතු වෙනවා. Pedal එක අතහැරියාම axial clamping force එක W = {2} N. Torque සහ pressure ගණනය කරන්නේ මේකෙන්.',
  'Limiting friction force': 'Limiting friction force',
  'Maximum friction force per interface': 'එක interface එකක උපරිම friction force එක',
  '{1} N in total over {2} interfaces': 'Interfaces {2} ක මුළු එකතුව {1} N',
  'Each friction interface carries the full clamping force and can resist up to {1} N of sliding force before it slips. This is a force, not a torque: multiply by the mean radius (and by n) to get the torque capacity.':
    'හැම friction interface එකක්ම සම්පූර්ණ clamping force එක දරනවා, ලිස්සන්න කලින් {1} N වෙනකම් ලිස්සන බලයකට ඔරොත්තු දෙනවා. මේක force එකක්, torque එකක් නෙවෙයි: torque capacity එක ගන්න mean radius එකෙන් (සහ n වලින්) වැඩි කරන්න.',
  'Annular friction area (one face)': 'Annular friction area (one face)',
  'Friction area of one face': 'එක friction face එකක area එක',
  'This is the area of ONE friction face. Use it for the average pressure, because each face carries the full clamping force. Area does not appear in the torque equation, but it sets the surface pressure, wear rate and heat load.':
    'මේක friction face එකක විතරක් area එක. Average pressure එකට පාවිච්චි කරන්න මේක, මොකද හැම face එකක්ම සම්පූර්ණ clamping force එක දරනවා. Torque equation එකේ area එක නැහැ, ඒත් surface pressure, ගෙවෙන වේගය සහ heat load තීරණය වෙන්නේ ඒකෙන්.',
  'uniform wear': 'uniform wear',
  'uniform pressure': 'uniform pressure',
  'Mean effective radius ({1})': 'Mean effective radius ({1})',
  'Mean effective friction radius': 'Mean effective friction radius',
  'The total friction force can be treated as acting at {1} mm from the centre ({2} theory). {3} would give {4} mm, {5} % {6}. Check: Rm lies between Ri = {7} mm and Ro = {8} mm.':
    'මුළු friction force එකම වැඩ කරන්නේ මැද ඉඳන් {1} mm දුරින් කියලා ගන්න පුළුවන් ({2} theory). {3} නම් {4} mm, ඒ කියන්නේ {5} % {6}. බලන්න: Rm තියෙන්නේ Ri = {7} mm ත් Ro = {8} mm ත් අතර.',
  'Torque capacity of the clutch': 'Clutch එකේ torque capacity එක',
  'The clutch can transmit up to {1} N·m before it slips. Each of the {2} interfaces contributes {3} N·m. Torque is proportional to each of n, μ, W and Rm: doubling any one doubles the capacity.':
    'ලිස්සන්න කලින් clutch එකට {1} N·m වෙනකම් යවන්න පුළුවන්. Interfaces {2} න් හැම එකකින්ම {3} N·m එනවා. Torque එක n, μ, W සහ Rm කියන හැම එකටම සමානුපාතිකයි: ඕනම එකක් දෙගුණ කළොත් capacity එකත් දෙගුණයි.',
  'Average surface pressure': 'Average surface pressure',
  'Average contact pressure on one face': 'එක face එකක average contact pressure එක',
  'Average pressure over one face is {1} N/mm². {2}{3}': 'එක face එකක average pressure එක {1} N/mm². {2}{3}',
  "Under uniform-wear theory the local pressure is not constant: it peaks at the inner edge at {1} N/mm², which is the value to check against the facing material's limit.":
    'Uniform-wear theory එකේදී pressure එක හැම තැනම එකම නෙවෙයි: ඇතුළු කෙළවරේ {1} N/mm² වෙනකම් උපරිම වෙනවා. Facing material එකේ සීමාවත් එක්ක බලන්න ඕන අගය ඒක.',
  'Under uniform-pressure theory this is also the pressure at every radius.': 'Uniform-pressure theory එකේදී හැම radius එකකම pressure එකත් මේකම තමයි.',
  'This is high for an organic dry facing — expect rapid wear and heat; check the material limit.':
    'Organic dry facing එකකට මේක වැඩියි — ඉක්මනට ගෙවෙනවා, රත් වෙනවා; material එකේ සීමාව බලන්න.',
  'Compare it with the friction material manufacturer’s permissible pressure.': 'Friction material එක හදන කෙනා ඉඩ දෙන pressure එකත් එක්ක මේක සසඳන්න.',
  'Torque safety factor': 'Torque safety factor',
  'Safety (reserve) factor': 'Safety (reserve) factor එක',
  'SF = {1}': 'SF = {1}',
  'SF < 1: the engine can produce more torque than the clutch can hold. The clutch will slip at full throttle — increase W, μ, Rm or n.':
    'SF < 1: clutch එකට අල්ලගන්න පුළුවන් torque එකට වඩා engine එකෙන් එනවා. Full throttle එකේදී clutch එක ලිස්සනවා — W, μ, Rm හරි n හරි වැඩි කරන්න.',
  'SF ≈ 1: the clutch is exactly at its limit with no margin. Any loss of friction (heat, wear, oil) will cause slip.':
    'SF ≈ 1: clutch එක හරියටම සීමාවේ, ඉතුරුවක් නැහැ. Friction එක පොඩ්ඩක් අඩු වුණත් (රත් වීම, ගෙවීම, තෙල්) ලිස්සනවා.',
  'SF = {1}: the clutch holds, but with little margin for hot or worn facings. Passenger-car clutches are commonly sized at about 1.2–1.6.':
    'SF = {1}: clutch එක අල්ලගන්නවා, ඒත් රත් වුණු හරි ගෙවුණු හරි facings වලට ඉතුරුව අඩුයි. Passenger-car clutches සාමාන්‍යයෙන් හදන්නේ 1.2–1.6 විතරට.',
  'SF = {1}: a large reserve. The clutch will not slip, but the spring is probably stronger than needed — heavier pedal and harsher engagement.':
    'SF = {1}: ලොකු ඉතුරුවක්. Clutch එක ලිස්සන්නේ නැහැ, ඒත් spring එක ඕනවට වඩා තද වෙන්න පුළුවන් — pedal එක බරයි, අල්ලන එකත් ගැස්සෙනවා.',
  'SF = {1}: the clutch holds full engine torque with a reasonable reserve for loss of friction when hot or worn.':
    'SF = {1}: clutch එක සම්පූර්ණ engine torque එක අල්ලගන්නවා, රත් වෙලා හරි ගෙවිලා හරි friction එක අඩු වුණාට සෑහෙන ඉතුරුවකුත් තියෙනවා.',
  'With {1} springs of the stiffness entered, each must push {2} N, a compression of {3} mm.':
    'දාපු stiffness එක තියෙන springs {1} ක් නම්, හැම එකක්ම {2} N කින් තල්ලු කරන්න ඕන. ඒ කියන්නේ compression එක {3} mm.',
  'Required clamping force': 'ඕන clamping force එක',
  'Clamping force needed': 'ඕන කරන clamping force එක',
  'The springs must clamp with at least {1} N to transmit {2} N·m without slipping, using the mean radius from the selected theory.{3}':
    'තෝරපු theory එකේ mean radius එක අනුව, ලිස්සන්නේ නැතුව {2} N·m යවන්න springs වලින් අඩුම තරමේ {1} N කින් තද කරන්න ඕන.{3}',
  'Required coefficient of friction': 'ඕන coefficient of friction එක',
  'Friction coefficient needed': 'ඕන කරන friction coefficient එක',
  'A facing would need μ ≥ {1} — above realistic dry facings (about 0.25–0.45). Increase W, Rm or n instead.':
    'Facing එකකට μ ≥ {1} ඕන වෙනවා — ඇත්ත dry facings වලට (0.25–0.45 විතර) වඩා වැඩියි. ඒ වෙනුවට W, Rm හරි n හරි වැඩි කරන්න.',
  'The facing must provide at least μ = {1}. {2}': 'Facing එකෙන් අඩුම තරමේ μ = {1} දෙන්න ඕන. {2}',
  'Dry organic or ceramic facings can achieve this; leave margin for fade when hot.':
    'Dry organic හරි ceramic හරි facings වලට මේක පුළුවන්; රත් වුණාම අඩු වෙන එකට ඉතුරුවක් තියන්න.',
  'Only high-friction ceramic facings reach this; there is little margin.': 'මේකට යන්න පුළුවන් high-friction ceramic facings වලට විතරයි; ඉතුරුව ගොඩක් අඩුයි.',
  'Required number of friction interfaces': 'ඕන friction interfaces ගාණ',
  'Friction interfaces needed': 'ඕන කරන friction interfaces',
  'exact value {1}': 'හරියටම අගය {1}',
  '{1} interfaces would just transmit the torque; interfaces come in whole numbers, so at least {2} are needed. A stack with driving members at both ends always has an even number of interfaces (2 per disc), so the practical design is {3} interfaces = {4} discs.':
    'Torque එක යන්තම් යවන්න interfaces {1} ක් ඕන; interfaces තියෙන්නේ පූර්ණ සංඛ්‍යා වලින්, ඒ නිසා අඩුම තරමේ {2} ක් ඕන. දෙපැත්තේම driving members තියෙන stack එකක interfaces ගාණ හැම වෙලාවෙම ඉරට්ටේ (disc එකකට 2 යි). ඒ නිසා ප්‍රායෝගික design එක interfaces {3} = discs {4}.',
  '{1} interfaces would just transmit the torque; interfaces come in whole numbers, so at least {2} are needed. A stack with driving members at both ends always has an even number of interfaces (2 per disc), so the practical design is {3} interfaces = {4} disc.':
    'Torque එක යන්තම් යවන්න interfaces {1} ක් ඕන; interfaces තියෙන්නේ පූර්ණ සංඛ්‍යා වලින්, ඒ නිසා අඩුම තරමේ {2} ක් ඕන. දෙපැත්තේම driving members තියෙන stack එකක interfaces ගාණ හැම වෙලාවෙම ඉරට්ටේ (disc එකකට 2 යි). ඒ නිසා ප්‍රායෝගික design එක interfaces {3} = disc {4}.',
  'Slip power (heat generation rate)': 'Slip power (රස්නෙ හැදෙන වේගය)',
  'Rate of heat generation while slipping': 'ලිස්සද්දී රස්නෙ හැදෙන වේගය',
  'No speed difference: the clutch is locked, so it transmits torque without generating heat.':
    'Speed වෙනසක් නැහැ: clutch එක lock වෙලා, ඒ නිසා රස්නෙ හැදෙන්නේ නැතුව torque එක යනවා.',
  'While slipping at this speed difference, the faces turn {1} kW into heat — every second, {2} kJ. This is a heat-generation rate, not a temperature: how hot the clutch gets also depends on plate mass, cooling and slip time.{3}':
    'මේ speed වෙනසෙන් ලිස්සද්දී faces වලින් {1} kW ක් රස්නෙ වෙනවා — හැම තත්පරයකටම {2} kJ. මේක රස්නෙ හැදෙන වේගය, temperature එකක් නෙවෙයි: clutch එක කොච්චර රත් වෙනවද කියන එක plate mass, සීතල වෙන හැටි සහ ලිස්සන වෙලාව අනුවත් වෙනස් වෙනවා.{3}',
  '(Gearbox side faster than the engine: the vehicle is driving the engine, e.g. a downshift.)':
    '(Gearbox පැත්ත engine එකට වඩා වේගවත්: වාහනයෙන් engine එක කරකවනවා, උදා. downshift එකකදී.)',

  // clutch/calc/workbench.ts
  'Measured friction force': 'මැනපු friction force එක',
  'Normal force in the test': 'Test එකේ normal force එක',
  'Friction interfaces': 'Friction interfaces',
  'Outer size': 'පිට size එක',
  'Inner size': 'ඇතුළු size එක',
  'Design safety factor': 'Design safety factor',
  'Gearbox input speed': 'Gearbox input speed',
  'Enter a value.': 'අගයක් දාන්න.',
  'Use a full stop for decimals (0.3), and no commas.': 'දශම වලට තිත පාවිච්චි කරන්න (0.3), commas දාන්න එපා.',
  'Enter a number, e.g. 250 or 0.3.': 'ඉලක්කමක් දාන්න, උදා. 250 හරි 0.3 හරි.',
  'Enter a finite number.': 'සීමිත ඉලක්කමක් දාන්න.',
  'Must be a whole number.': 'පූර්ණ සංඛ්‍යාවක් වෙන්න ඕන.',
  'Must be greater than zero.': 'බිංදුවට වඩා වැඩි වෙන්න ඕන.',
  'Cannot be negative.': 'ඍණ වෙන්න බැහැ.',
  'Must be at least {1}.': 'අඩුම තරමේ {1} වෙන්න ඕන.',
  'Must be at most {1}.': 'උපරිම {1} වෙන්න ඕන.',
  'The inner {1} must be smaller than the outer {2}.': 'ඇතුළු {1} එක පිට {2} එකට වඩා පොඩි වෙන්න ඕන.',
  'μ above 0.8 is far above any clutch facing (dry ≈ 0.25–0.45, wet ≈ 0.06–0.15).':
    'μ 0.8 ට වඩා වැඩියි කියන්නේ ඕනම clutch facing එකකට වඩා ගොඩක් වැඩියි (dry ≈ 0.25–0.45, wet ≈ 0.06–0.15).',
  'μ below 0.05 is lower than even a wet clutch.': 'μ 0.05 ට වඩා අඩුයි කියන්නේ wet clutch එකකටත් වඩා අඩුයි.',
  'That is a {1} m diameter disc. Check the unit — did you mean mm?': 'ඒ කියන්නේ විෂ්කම්භය {1} m වෙන disc එකක්. Unit එක බලන්න — mm ද කියන්න හැදුවේ?',
  'A {1} mm outer diameter is outside the usual automotive range (about 180–430 mm).': '{1} mm outer diameter එකක් සාමාන්‍ය automotive පරාසයෙන් (180–430 mm විතර) පිට.',
  'Ri/Ro = {1}. Typical facings have Ri/Ro of about 0.55–0.75.': 'Ri/Ro = {1}. සාමාන්‍ය facings වල Ri/Ro 0.55–0.75 විතර.',
  'Radius mode is selected: is this value a diameter? A 300 mm radius is a 600 mm disc.':
    'Radius mode එක තෝරලා තියෙන්නේ: මේ අගය diameter එකක්ද? 300 mm radius එකක් කියන්නේ 600 mm disc එකක්.',
  'More than 100 mm of compression is unusual for a clutch spring — check mm vs m.':
    'Clutch spring එකකට 100 mm ට වඩා compression එකක් අසාමාන්‍යයි — mm ද m ද කියලා බලන්න.',
  'A design factor below 1 sizes the clutch to slip below maximum engine torque.':
    'Design factor එක 1 ට අඩු නම්, උපරිම engine torque එකට කලින්ම ලිස්සන clutch එකක් හැදෙනවා.',
  'An odd n means one end of the stack is a driven disc with only one face rubbing — check the construction.':
    'n ඔත්තේ නම්, stack එකේ එක කෙළවරක තියෙන්නේ එක face එකක් විතරක් ගෑවෙන driven disc එකක් — හදලා තියෙන හැටි බලන්න.',
  'Needs a valid {1}.': 'හරි {1} එකක් ඕන.',
  'Effective friction interfaces': 'Effective friction interfaces',
  'Outer diameter': 'Outer diameter',
  'Inner diameter': 'Inner diameter',
  'Maximum engine torque': 'Maximum engine torque',
  'Clamping force = total spring force': 'Clamping force = මුළු spring force එක',
  'Axial clamping force': 'Axial clamping force',
  'Mean radius, {1}': 'Mean radius, {1}',
  'Torque to transmit = design factor × engine torque': 'යවන්න ඕන torque එක = design factor × engine torque',
  'Area of one face': 'එක face එකක area එක',
  'Torque transmitted while slipping ≈ capacity': 'ලිස්සද්දී යන torque එක ≈ capacity එක',
  'Average pressure above 0.3 N/mm² is high for organic dry facings.': 'Average pressure එක 0.3 N/mm² ට වැඩියි කියන්නේ organic dry facings වලට වැඩියි.',
  'Capacity is below engine torque: this clutch slips at full torque.': 'Capacity එක engine torque එකට වඩා අඩුයි: full torque එකේදී මේ clutch එක ලිස්සනවා.',

  // clutch/components/ThemeScope.tsx
  'Dark mode': 'Dark mode',
  'Light mode': 'Light mode',

  // clutch/components/explorers/Explorers.tsx
  'Try it · {1}': 'කරලා බලන්න · {1}',
  'below any clutch material': 'ඕනම clutch material එකකට වඩා අඩුයි',
  'wet (oil-immersed) clutch range': 'wet (තෙල් ඇතුළේ) clutch පරාසය',
  'dry clutch facing range': 'dry clutch facing පරාසය',
  'above normal clutch facings': 'සාමාන්‍ය clutch facings වලට වඩා වැඩියි',
  'Friction coefficient and normal force': 'Coefficient of friction එකයි normal force එකයි',
  'μ = {1} is in the {2}. Friction force is always a fraction μ of the normal force: double <1/> and <2/> doubles; double <3/> and <4/> doubles.':
    'μ = {1} — {2}. Friction force එක හැම වෙලාවෙම normal force එකෙන් μ කොටසක්: <1/> දෙගුණ කළොත් <2/> දෙගුණයි; <3/> දෙගුණ කළොත් <4/> දෙගුණයි.',
  'Resize the friction face': 'Friction face එකේ size එක වෙනස් කරන්න',
  'Enter as': 'දාන්නේ',
  Diameters: 'Diameters',
  Radii: 'Radii',
  'Annulus with outer diameter {1} millimetres and inner diameter {2} millimetres':
    'Outer diameter එක millimetres {1}, inner diameter එක millimetres {2} වෙන annulus එකක්',
  'Compare the two theories': 'Theories දෙක සසඳන්න',
  'Radius scale: uniform pressure mean radius {1} millimetres, uniform wear {2} millimetres':
    'Radius scale එක: uniform pressure mean radius එක millimetres {1}, uniform wear එක millimetres {2}',
  'pressure {1}': 'pressure {1}',
  'wear {1}': 'wear {1}',
  Theory: 'Theory',
  'Uniform pressure (new)': 'Uniform pressure (අලුත්)',
  'Uniform wear (bedded in)': 'Uniform wear (හැඩ ගැහුණු)',
  'Uniform pressure is {1} % higher here. Make the ring narrow (Dᵢ close to Dₒ) and the theories agree; make it wide (Dᵢ → 0) and they differ by up to a third — at Dᵢ = 0, uniform pressure gives ⅔Rₒ and uniform wear ½Rₒ.':
    'මෙතනදී uniform pressure එක {1} % කින් වැඩියි. Ring එක පටු කළාම (Dᵢ, Dₒ ට ළං කළාම) theories දෙක එකම වගේ; පළල් කළාම (Dᵢ → 0) තුනෙන් එකක් වෙනකම් වෙනස් වෙනවා — Dᵢ = 0 වෙද්දී uniform pressure එකෙන් ⅔Rₒ, uniform wear එකෙන් ½Rₒ.',

  // clutch/components/model/ClutchModel.tsx
  'Clutch pedal': 'Clutch pedal',
  'Engage (pedal up)': 'Engage (pedal එක උඩ)',
  'Disengage (pedal down)': 'Disengage (pedal එක යට)',
  'Engagement (clamping force applied)': 'Engagement එක (දාපු clamping force එක)',
  'Rotation is off because your system asks for reduced motion': 'කැරකෙන එක නවත්තලා, මොකද ඔයාගේ system එක reduced motion ඉල්ලනවා',
  Rotate: 'කරකවන්න',
  'Select a part': 'කොටසක් තෝරන්න',
  'Turns with: {1}': 'කැරකෙන්නේ මේකත් එක්ක: {1}',
  'In the calculations': 'ගණනය කිරීම්වලදී',
  'Click or tap any part in either drawing — or choose one above — to see what it does and where it appears in the calculations. Parts are also reachable with the Tab key.':
    'මොකක්ද කරන්නේ, ගණනය කිරීම්වල කොහෙද තියෙන්නේ කියලා බලන්න, පින්තූර දෙකෙන් ඕනම එකක ඕනම කොටසක් click කරන්න හරි තට්ටු කරන්න හරි — නැත්නම් උඩින් එකක් තෝරන්න. Tab key එකෙනුත් කොටස් වලට යන්න පුළුවන්.',
  'Spring clamping force (engaged)': 'Spring clamping force (engaged)',
  'Mean radius theory': 'Mean radius theory',
  'Uniform wear': 'Uniform wear',
  'Uniform pressure': 'Uniform pressure',
  Show: 'පෙන්නන්න',
  'Force arrows': 'Force ඊතල',
  'Radius measurements': 'Radius මිනුම්',
  'Friction surfaces': 'Friction surfaces',
  'Reset model': 'Model එක reset කරන්න',
  'outer radius': 'outer radius',
  'inner radius': 'inner radius',
  'one face': 'එක face එකක්',
  'per interface': 'එක interface එකකට',
  'single plate': 'single plate',
  'torque capacity = n·μ·W·Rm': 'torque capacity = n·μ·W·Rm',
  "Educational model: a single-plate clutch (n = 2); clamping force is taken as proportional to engagement, and the drawing's release movement is exaggerated. Example values, not a manufacturer specification.":
    'ඉගෙනගන්න හදපු model එකක්: single-plate clutch එකක් (n = 2); clamping force එක engagement එකට සමානුපාතිකයි කියලා ගත්තා, පින්තූරයේ release වෙද්දී හෙල්ලෙන දුර වැඩි කරලා පෙන්නනවා. උදාහරණ අගයන්, manufacturer specification එකක් නෙවෙයි.',

  // clutch/components/model/FaceView.tsx
  'Clutch disc face view. Select a part to read about it.': 'Clutch disc එක ඉස්සරහින්. කියවන්න කොටසක් තෝරන්න.',
  'FACE VIEW (DISC)': 'FACE VIEW (DISC)',
  'Amber dot: flywheel · white dot: disc. Dᵢ {1} mm, Dₒ {2} mm': 'කහ තිත: flywheel · සුදු තිත: disc. Dᵢ {1} mm, Dₒ {2} mm',

  // clutch/components/model/SectionView.tsx
  'Clutch cross-section. Select a part to read about it.': 'Clutch එකේ හරස්කඩ. කියවන්න කොටසක් තෝරන්න.',
  'SIDE VIEW (SECTION)': 'SIDE VIEW (SECTION)',
  'engine ← → gearbox · movement exaggerated': 'engine ← → gearbox · හෙල්ලෙන දුර වැඩි කරලා',
  'Engaged: spring clamps the disc, no gaps.': 'Engaged: spring එකෙන් disc එක තද කරලා, ඉඩක් නැහැ.',
  'Disengaged: bearing pushes the fingers, gaps open (W = 0 of {1} N).': 'Disengaged: bearing එක fingers තල්ලු කරනවා, ඉඩ ඇරෙනවා ({1} N න් W = 0).',
  'Slipping: partial clamping force, the disc turns slower than the flywheel.': 'ලිස්සනවා: clamping force එක භාගෙට, disc එක flywheel එකට වඩා හෙමින් කැරකෙනවා.',

  // clutch/components/quiz/Quiz.tsx
  '<1>Not quite.</1> Read the note under your choice, then try again.': '<1>හරියටම නෙවෙයි.</1> ඔයාගේ තේරීම යට තියෙන සටහන කියවලා ආයෙත් කරන්න.',
  'Check answer': 'උත්තරය බලන්න',
  'Show answer': 'හරි උත්තරය පෙන්නන්න',
  'Your answer{1}': 'ඔයාගේ උත්තරය{1}',
  '(in {1})': '({1} වලින්)',
  'Show solution': 'විසඳුම පෙන්නන්න',
  Correct: 'හරි',
  '<1>Close, but outside the tolerance.</1> Your method is probably right — keep more significant figures in the intermediate steps and round only the final answer.':
    '<1>ළඟයි, ඒත් ඉඩ දෙන සීමාවෙන් පිට.</1> ඔයා කරපු විදිහ හරි වගේ — අතරමැදි පියවරවල significant figures වැඩියෙන් තියාගෙන, අන්තිම උත්තරය විතරක් round කරන්න.',
  'Check the formula, the value of each symbol and the units, then try again.': 'සූත්‍රය, හැම symbol එකකම අගය සහ units බලලා ආයෙත් කරන්න.',
  Solution: 'විසඳුම',
  Concepts: 'අදහස්',
  'Formula identification': 'සූත්‍රය හඳුනාගැනීම',
  'Radius vs diameter': 'Radius ද diameter ද',
  Calculation: 'ගණනය කිරීම',
  'Torque problems': 'Torque ගැටලු',
  All: 'ඔක්කොම',
  '<1>{1}</1> / {2} solved<2>·</2><3>{3}</3> correct first time<4>·</4>{4} attempted':
    '<1>{1}</1> / {2} විසඳුවා<2>·</2><3>{3}</3> පළවෙනි පාරම හරි<4>·</4>{4} කරලා බැලුවා',
  'Start again': 'මුල ඉඳන් පටන් ගන්න',
  'Filter questions by topic': 'මාතෘකාව අනුව ප්‍රශ්න තෝරන්න',
  'Question {1}': 'ප්‍රශ්නය {1}',
  'First time': 'පළවෙනි පාරම',
  Solved: 'විසඳුවා',

  // clutch/components/workbench/SolutionSteps.tsx
  'Step-by-step solution: {1}': 'පියවරෙන් පියවර විසඳුම: {1}',
  'Given data': 'දීලා තියෙන අගයන්',
  Required: 'හොයන්න ඕන',
  Formula: 'සූත්‍රය',
  'Substitute the values (SI units)': 'අගයන් දාන්න (SI units)',
  'Final answer': 'අවසාන උත්තරය',
  'Engineering interpretation': 'Engineering තේරුම',

  // clutch/components/workbench/Workbench.tsx
  'Friction and springs': 'Friction සහ springs',
  'Coefficient of friction (from the test)': 'Coefficient of friction (test එකෙන්)',
  'Friction face': 'Friction face',
  'Mean effective radius': 'Mean effective radius',
  'Torque capacity': 'Torque capacity',
  'Design: what is required?': 'Design: ඕන මොනවද?',
  'Required friction interfaces': 'ඕන friction interfaces',
  'Slipping (advanced)': 'ලිස්සද්දී (උසස්)',
  'Geometry input': 'Geometry දාන විදිහ',
  'Pressure theory': 'Pressure theory',
  'Clamping force W': 'Clamping force W',
  'From springs': 'Springs වලින්',
  'Enter W': 'W දාන්න',
  'Reset example': 'උදාහරණය reset කරන්න',
  'Workbench inputs': 'Workbench අගයන්',
  'Friction test (find the coefficient)': 'Friction test එක (coefficient එක හොයන්න)',
  'Friction force at slip': 'ලිස්සන්න ගන්නකොට friction force එක',
  'Springs and clamping force': 'Springs සහ clamping force',
  'Stiffness of one spring': 'එක spring එකක stiffness එක',
  'Compression of each spring': 'හැම spring එකකම compression එක',
  '<1/> is taken from the springs. Choose "Enter W" to type a clamping force instead (e.g. for a diaphragm spring).':
    '<1/> ගන්නේ springs වලින්. ඒ වෙනුවට clamping force එකක් type කරන්න "W දාන්න" තෝරන්න (උදා. diaphragm spring එකකට).',
  'Friction and construction': 'Friction සහ හැදිලා තියෙන හැටි',
  'Single-plate': 'Single-plate',
  'Twin-plate': 'Twin-plate',
  'Facing diameters': 'Facing diameters',
  'Facing radii': 'Facing radii',
  'Radii: Ro = {1} mm, Ri = {2} mm': 'Radii: Ro = {1} mm, Ri = {2} mm',
  'Engine and design target': 'Engine එක සහ design target එක',
  'Used by the “required” calculations: T = SF × engine torque.': '“ඕන” කියන ගණනය කිරීම්වලට පාවිච්චි වෙනවා: T = SF × engine torque.',
  'Slip speeds (advanced)': 'Slip speeds (උසස්)',
  'Show results in': 'ප්‍රතිඵල පෙන්නන්නේ',
  'Area unit': 'Area unit',
  'Pressure unit': 'Pressure unit',
  'Result at a glance': 'ප්‍රතිඵලය බැලූ බැල්මට',
  'N·m capacity': 'N·m capacity',
  'vs {1} N·m engine': 'engine එකේ {1} N·m එකත් එක්ක',
  'Slips at full torque': 'Full torque එකේදී ලිස්සනවා',
  'On the limit of slipping': 'ලිස්සන සීමාවේ',
  'Holds — SF {1}': 'අල්ලගන්නවා — SF {1}',
  'Correct the highlighted inputs to see the torque capacity.': 'Torque capacity එක බලන්න, සලකුණු කරපු අගයන් හදන්න.',
  '{1} inputs need attention.': 'අගයන් {1} ක් හදන්න ඕන.',
  '{1} input needs attention.': 'අගයන් {1} ක් හදන්න ඕන.',
  Steps: 'පියවර',
  'Inputs are converted to SI once (mm → m, mm² → m², kN → N, N/mm → N/m, rev/min → rad/s); all formulas run in SI and results are rounded only for display. Starting values are an educational example, not a manufacturer specification.':
    'දාන අගයන් එක පාරයි SI වලට හරවන්නේ (mm → m, mm² → m², kN → N, N/mm → N/m, rev/min → rad/s); හැම සූත්‍රයක්ම SI වලින් ගණනය කරනවා, ප්‍රතිඵල round කරන්නේ පෙන්නද්දී විතරයි. පටන් ගන්න අගයන් ඉගෙනගන්න දීපු උදාහරණයක්, manufacturer specification එකක් නෙවෙයි.',

  // clutch/components/workbench/fields.tsx
  'no unit': 'unit එකක් නැහැ',

  // clutch/content/components.ts
  Flywheel: 'Flywheel',
  'Engine (bolted to the crankshaft)': 'Engine (crankshaft එකට bolt කරලා)',
  'A heavy disc on the end of the crankshaft. Its machined rear face is the first friction surface the disc is clamped against. It also smooths engine speed between firing strokes and carries the starter ring gear.':
    'Crankshaft එකේ කෙළවරේ තියෙන බර disc එකක්. Machine කරපු පිටිපස්සේ face එක තමයි disc එක තද වෙන පළවෙනි friction surface එක. Firing strokes අතර engine speed එක සුමට කරන්නෙත් මේකෙන්, starter ring gear එක තියෙන්නෙත් මේකේ.',
  'Provides one of the two friction interfaces of a single-plate clutch (n = 2). It absorbs much of the heat generated while the clutch slips.':
    'Single-plate clutch එකක friction interfaces දෙකෙන් එකක් දෙනවා (n = 2). Clutch එක ලිස්සද්දී හැදෙන රස්නෙන් ගොඩක් උරාගන්නවා.',
  'Friction disc (driven plate)': 'Friction disc (driven plate)',
  'Gearbox input shaft': 'Gearbox input shaft',
  'A thin steel carrier plate with friction facings on both sides and a splined hub in the centre. It slides along the input-shaft splines so it can be clamped, but must turn with the shaft.':
    'දෙපැත්තේම friction facings තියෙන, මැද splined hub එකක් තියෙන තුනී steel carrier plate එකක්. තද වෙන්න පුළුවන් වෙන්න input-shaft එකේ splines දිගේ ලිස්සලා යනවා, ඒත් shaft එකත් එක්කම කැරකෙන්න ඕන.',
  'Each side of the disc is one friction interface. One disc between two driving surfaces gives n = 2. The facing size sets Ro, Ri, the area A and the mean radius Rm.':
    'Disc එකේ හැම පැත්තක්ම එක friction interface එකක්. Driving surfaces දෙකක් අතර එක disc එකකින් n = 2 එනවා. Ro, Ri, area A සහ mean radius Rm තීරණය වෙන්නේ facing size එකෙන්.',
  'Friction surfaces (facings)': 'Friction surfaces (facings)',
  'Gearbox input shaft (with the disc)': 'Gearbox input shaft (disc එකත් එක්ක)',
  'Rings of friction material riveted or bonded to both sides of the disc. Their contact with the flywheel and the pressure plate is where torque is transmitted by friction.':
    'Disc එකේ දෙපැත්තටම rivet කරපු හරි bond කරපු හරි friction material වල rings. Friction එකෙන් torque එක යන්නේ මේවා flywheel එකයි pressure plate එකයි එක්ක ගෑවෙන තැනින්.',
  'The facing material sets μ. Each facing is an annulus: A = π(Ro² − Ri²) for one face, used for the average pressure p = W / A.':
    'μ තීරණය වෙන්නේ facing material එකෙන්. හැම facing එකක්ම annulus එකක්: එක face එකකට A = π(Ro² − Ri²). Average pressure එකට p = W / A පාවිච්චි වෙන්නේ ඒක.',
  'Pressure plate': 'Pressure plate',
  'Engine (driven by the cover through drive straps)': 'Engine (cover එකෙන් drive straps හරහා කරකවනවා)',
  'A heavy cast-iron ring that the spring pushes towards the flywheel. Its flat face is the second friction surface. Drive straps let it move axially while turning with the cover.':
    'Spring එකෙන් flywheel එක පැත්තට තල්ලු කරන බර cast-iron ring එකක්. ඒකේ පැතලි face එක දෙවෙනි friction surface එක. Cover එකත් එක්ක කැරකෙන ගමන් axial දිශාවට යන්න drive straps වලින් ඉඩ දෙනවා.',
  'Transmits the clamping force W to the disc and provides the second friction interface. Watch it move away from the disc when you disengage the clutch.':
    'Clamping force W එක disc එකට දෙනවා, දෙවෙනි friction interface එකත් දෙනවා. Clutch එක disengage කරද්දී මේක disc එකෙන් ඈත් වෙන හැටි බලන්න.',
  'Diaphragm spring': 'Diaphragm spring',
  'Engine (held in the cover)': 'Engine (cover එකේ තියෙනවා)',
  'A conical (Belleville) steel spring with radial fingers. It pivots on rings in the cover: its outer rim presses on the pressure plate; pressing its fingers inwards levers the rim away and releases the clamp.':
    'Radial fingers තියෙන, කේතු හැඩ (Belleville) steel spring එකක්. Cover එකේ rings උඩ pivot වෙනවා: පිට rim එකෙන් pressure plate එක තද කරනවා; fingers ඇතුළට එබුවාම rim එක ඈත් වෙලා clamp එක නිදහස් වෙනවා.',
  'Produces the axial clamping force W. Its force–deflection curve is non-linear, so W is read from the spring curve at the installed height rather than from F = k·x.':
    'Axial clamping force W එක හදනවා. ඒකේ force–deflection curve එක non-linear, ඒ නිසා W ගන්නේ F = k·x වලින් නෙවෙයි, හයි කරපු උසේදී spring curve එකෙන් කියවලා.',
  'Clutch cover': 'Clutch cover',
  'Engine (bolted to the flywheel)': 'Engine (flywheel එකට bolt කරලා)',
  'A pressed-steel housing bolted to the flywheel. It carries the diaphragm spring pivots and the drive straps for the pressure plate.':
    'Flywheel එකට bolt කරපු pressed-steel housing එකක්. Diaphragm spring එකේ pivots සහ pressure plate එකේ drive straps තියෙන්නේ මේකේ.',
  'Reacts the spring force: the spring pushes against the cover on one side and the pressure plate on the other, so W acts between pressure plate and flywheel.':
    'Spring force එකට ප්‍රතික්‍රියාව දෙනවා: spring එක එක පැත්තකින් cover එකත් අනිත් පැත්තෙන් pressure plate එකත් තල්ලු කරනවා. ඒ නිසා W වැඩ කරන්නේ pressure plate එකයි flywheel එකයි අතර.',
  'Release (throw-out) bearing': 'Release (throw-out) bearing',
  'Inner race turns with the spring fingers; outer race is stationary': 'Inner race එක spring fingers එක්ක කැරකෙනවා; outer race එක කැරකෙන්නේ නැහැ',
  'Pushed by the release fork or a concentric slave cylinder when the pedal is pressed. It presses on the diaphragm-spring fingers to disengage the clutch.':
    'Pedal එක එබුවාම release fork එකෙන් හරි concentric slave cylinder එකකින් හරි තල්ලු වෙනවා. Clutch එක disengage කරන්න diaphragm-spring fingers ඔබනවා.',
  'When it presses the fingers, the clamping force on the disc falls towards zero, and with it the torque capacity T = n·μ·W·Rm.':
    'මේකෙන් fingers එබුවාම disc එකේ clamping force එක බිංදුව පැත්තට අඩු වෙනවා, ඒත් එක්කම torque capacity එකත්: T = n·μ·W·Rm.',
  'Torsional damper springs': 'Torsional damper springs',
  'Between the disc carrier and the hub': 'Disc carrier එකයි hub එකයි අතර',
  'Coil springs in windows of the disc that let the facings twist slightly relative to the hub. They absorb torsional vibration from the engine and soften take-up.':
    'Disc එකේ windows ඇතුළේ තියෙන coil springs. Hub එකට සාපේක්ෂව facings ටිකක් ඇඹරෙන්න ඉඩ දෙනවා. Engine එකෙන් එන torsional vibration උරාගෙන, clutch එක අල්ලන එක සුමට කරනවා.',
  'They do not change the torque capacity; they reduce vibration and noise in the driveline.':
    'මේවායින් torque capacity එක වෙනස් වෙන්නේ නැහැ; driveline එකේ vibration සහ සද්දය අඩු කරනවා.',
  Gearbox: 'Gearbox',
  'The splined shaft that carries the disc hub. Its nose is supported in a pilot bearing in the crankshaft or flywheel.':
    'Disc hub එක තියෙන splined shaft එක. ඒකේ කෙළවර තියෙන්නේ crankshaft එකේ හරි flywheel එකේ හරි තියෙන pilot bearing එකක.',
  'Receives the clutch output torque. When the clutch slips, it turns slower than the engine: the speed difference Δω produces heat P = T·Δω.':
    'Clutch එකේ output torque එක ගන්නවා. Clutch එක ලිස්සද්දී මේක engine එකට වඩා හෙමින් කැරකෙනවා: speed වෙනස Δω නිසා රස්නෙ P = T·Δω හැදෙනවා.',
  'Axial clamping force W': 'Axial clamping force W',
  'Quantity · newtons (N)': 'රාශියක් · newtons (N)',
  'The force, parallel to the shaft, with which the spring squeezes pressure plate, disc and flywheel together. It is the normal force at each friction interface.':
    'Shaft එකට සමාන්තරව, spring එකෙන් pressure plate, disc සහ flywheel එකට තද කරන බලය. හැම friction interface එකකම normal force එක මේක.',
  'Each interface carries the full W (it passes through the stack in series). F_limit = μ·W per interface; T = n·μ·W·Rm. Drag the W slider and watch the torque change in proportion.':
    'හැම interface එකක්ම සම්පූර්ණ W දරනවා (stack එක හරහා series විදිහට යනවා). එක interface එකකට F_limit = μ·W; T = n·μ·W·Rm. W slider එක ඇදලා torque එක ඒ අනුපාතයටම වෙනස් වෙන හැටි බලන්න.',
  'Friction force F': 'Friction force F',
  'Friction acts along the faces, tangentially — in the direction of rotation on the driven disc. In the side view it points into or out of the page (⊙ and ⊗); in the face view it is drawn around the mean-radius circle.':
    'Friction වැඩ කරන්නේ faces දිගේ, tangential විදිහට — driven disc එකේ කැරකෙන දිශාවටම. Side view එකේ ඒක පිටුවෙන් එළියට හරි ඇතුළට හරි (⊙ සහ ⊗); face view එකේ mean-radius වටය දිගේ ඇඳලා තියෙනවා.',
  'Maximum per interface: F_limit = μ·W. Acting at the mean radius Rm on n interfaces, it gives the torque capacity T = n·F_limit·Rm.':
    'එක interface එකක උපරිමය: F_limit = μ·W. Interfaces n ක, mean radius Rm එකේ වැඩ කරද්දී torque capacity එක T = n·F_limit·Rm.',
  'Inner and outer radius': 'Inner සහ outer radius',
  'Quantity · metres (m)': 'රාශියක් · metres (m)',
  'Ro is from the centre to the outer edge of the facing; Ri to the inner edge. They are half of the outer and inner diameters Do and Di.':
    'Ro කියන්නේ මැද ඉඳන් facing එකේ පිට කෙළවරට; Ri කියන්නේ ඇතුළු කෙළවරට. ඒවා outer සහ inner diameters Do සහ Di වලින් භාගයක්.',
  'A = π(Ro² − Ri²). Uniform wear: Rm = (Ro + Ri)/2. Uniform pressure: Rm = ⅔(Ro³ − Ri³)/(Ro² − Ri²). Convert mm to m before calculating torque.':
    'A = π(Ro² − Ri²). Uniform wear: Rm = (Ro + Ri)/2. Uniform pressure: Rm = ⅔(Ro³ − Ri³)/(Ro² − Ri²). Torque එක ගණනය කරන්න කලින් mm, m වලට හරවන්න.',
  'Mean effective radius Rm': 'Mean effective radius Rm',
  'The single radius at which the total friction force can be imagined to act. It always lies between Ri and Ro.':
    'මුළු friction force එකම වැඩ කරනවා කියලා හිතන්න පුළුවන් එකම radius එක. ඒක හැම වෙලාවෙම Ri ත් Ro ත් අතර.',
  'T = n·μ·W·Rm. Switch the theory to see that uniform pressure gives a slightly larger Rm (and torque) than uniform wear.':
    'T = n·μ·W·Rm. Theory එක මාරු කරලා බලන්න: uniform pressure එකෙන් එන Rm එකයි torque එකයි uniform wear එකට වඩා ටිකක් වැඩියි.',

  // clutch/content/quiz.ts
  'In the torque equation T = n·μ·W·Rm, what does n count?': 'Torque equation එකේ, T = n·μ·W·Rm, n කියන්නේ මොනවගේ ගාණක්ද?',
  'The number of plates in the clutch': 'Clutch එකේ plates ගාණ',
  'Plates are not the same as friction surfaces. A single-plate clutch has one disc but two friction interfaces.':
    'Plates කියන්නේ friction surfaces නෙවෙයි. Single-plate clutch එකක disc එකයි, ඒත් friction interfaces දෙකයි.',
  'The number of friction interfaces (pairs of surfaces in contact)': 'Friction interfaces ගාණ (එකිනෙකට ගෑවෙන surfaces ජෝඩු)',
  'Correct: each interface where a driving and a driven surface touch transmits μ·W·Rm of torque.':
    'හරි: driving surface එකකුයි driven surface එකකුයි ගෑවෙන හැම interface එකකින්ම torque μ·W·Rm ක් යනවා.',
  'The number of springs': 'Springs ගාණ',
  'The springs set W. Their number is already included in the total clamping force.': 'Springs වලින් තීරණය වෙන්නේ W. ඒවායේ ගාණ දැනටමත් මුළු clamping force එකට ඇතුළත්.',
  'The number of friction facings divided by two': 'Friction facings ගාණ දෙකෙන් බෙදුවාම',
  'Each facing gives one interface, so dividing by two would halve the torque.':
    'හැම facing එකකින්ම එක interface එකක් එනවා, ඒ නිසා දෙකෙන් බෙදුවොත් torque එක භාගයක් වෙනවා.',
  'n is the number of effective friction interfaces. For a stack, n = (driving members + driven members) − 1.':
    'n කියන්නේ වැඩ කරන friction interfaces ගාණ. Stack එකකට n = (driving members + driven members) − 1.',
  'A clutch stack, from the engine side, is: flywheel – disc – intermediate plate – disc – pressure plate. What is n?':
    'Clutch stack එකක්, engine පැත්තේ ඉඳන්: flywheel – disc – intermediate plate – disc – pressure plate. n කීයද?',
  'That is a single-plate clutch. This stack has two discs.': 'ඒ single-plate clutch එකක්. මේ stack එකේ discs දෙකක් තියෙනවා.',
  'Count the contacts between neighbours: there is one more than 3.': 'ළඟ ළඟ ඒවා අතර ගෑවෙන තැන් ගණන් කරන්න: 3 ට වඩා එකක් වැඩියි.',
  'Correct: 5 members in a row touch at 4 places. Equally, 2 discs × 2 faces = 4.': 'හරි: පේළියක තියෙන members 5 ක් තැන් 4 කින් ගෑවෙනවා. ඒ වගේම discs 2 × faces 2 = 4.',
  '5 is the number of members, not the number of contacts between them.': '5 කියන්නේ members ගාණ මිසක් ඒවා අතර ගෑවෙන තැන් ගාණ නෙවෙයි.',
  'n = driving (3) + driven (2) − 1 = 4. Each disc has two faces, so two discs give four interfaces.':
    'n = driving (3) + driven (2) − 1 = 4. හැම disc එකකම faces දෙකක් තියෙනවා, ඒ නිසා discs දෙකකින් interfaces හතරක් එනවා.',
  'When calculating the average surface pressure p = W / A of a single-plate clutch, which area should you use?':
    'Single-plate clutch එකක average surface pressure එක p = W / A ගණනය කරද්දී පාවිච්චි කරන්න ඕන මොන area එකද?',
  'The area of one friction face': 'එක friction face එකක area එක',
  'Correct: the clamping force passes through every face in series, so each face carries the full W.':
    'හරි: clamping force එක හැම face එකක් හරහාම series විදිහට යනවා, ඒ නිසා හැම face එකක්ම සම්පූර්ණ W දරනවා.',
  'The area of both faces added together': 'Faces දෙකේම area එකතු කරලා',
  'This halves the pressure. The faces are in series, not side by side: each carries the whole force.':
    'එහෙම කළොත් pressure එක භාගයක් වෙනවා. Faces තියෙන්නේ series විදිහට මිසක් ළඟ ළඟ නෙවෙයි: හැම එකක්ම මුළු බලයම දරනවා.',
  'The full disc area π·Ro²': 'සම්පූර්ණ disc area එක π·Ro²',
  'Friction material only covers the annulus between Ri and Ro.': 'Friction material තියෙන්නේ Ri ත් Ro ත් අතර annulus එකේ විතරයි.',
  'Area × n': 'Area × n',
  'n multiplies the torque, because each interface adds its own friction. It does not spread the force over more area.':
    'n වලින් වැඩි වෙන්නේ torque එක, මොකද හැම interface එකකින්ම ඒකේම friction එකක් එකතු වෙනවා. බලය වැඩි area එකකට බෙදෙන්නේ නැහැ.',
  'Force in series: the same W acts on each face. Use A = π(Ro² − Ri²) for one face.':
    'බලය series විදිහට: හැම face එකකම වැඩ කරන්නේ එකම W. එක face එකකට A = π(Ro² − Ri²) පාවිච්චි කරන්න.',
  'For the same Ro and Ri, which statement about the two mean-radius theories is true?': 'Ro සහ Ri එකම නම්, mean-radius theories දෙක ගැන හරි කතාව මොකක්ද?',
  'Uniform wear gives the larger Rm, so it is the optimistic assumption': 'Uniform wear එකෙන් Rm ලොකුවට එනවා, ඒ නිසා වැඩි වාසියක් හිතන උපකල්පනය ඒකයි',
  'It is the other way round: uniform wear gives the smaller Rm.': 'ඒක අනිත් පැත්ත: uniform wear එකෙන් එන්නේ පොඩි Rm එක.',
  'Uniform pressure gives the larger Rm; uniform wear is the safer (more conservative) assumption':
    'Uniform pressure එකෙන් Rm ලොකුවට එනවා; uniform wear තමයි වැඩියෙන් ආරක්ෂිත (conservative) උපකල්පනය',
  'Correct: after running in, wear concentrates pressure at the inner edge, which lowers Rm. Designing with uniform wear is safer.':
    'හරි: run in වුණාට පස්සේ, ගෙවෙන එක නිසා pressure එක ඇතුළු කෙළවරට එකතු වෙනවා, ඒකෙන් Rm අඩු වෙනවා. Uniform wear එකෙන් design කරන එක ආරක්ෂිතයි.',
  'Both give exactly the same Rm': 'දෙකෙන්ම එන්නේ හරියටම එකම Rm',
  'They differ, although only slightly for narrow rings (a few per cent).': 'වෙනසක් තියෙනවා, ඒත් පටු rings වලට ටිකයි (සියයට කිහිපයක්).',
  'Uniform pressure always gives Rm = Ro': 'Uniform pressure එකෙන් හැම වෙලාවෙම Rm = Ro එනවා',
  'Rm is always between Ri and Ro, never at the edge.': 'Rm හැම වෙලාවෙම Ri ත් Ro ත් අතර, කවදාවත් කෙළවරේ නෙවෙයි.',
  'Uniform pressure suits a new clutch; uniform wear suits a run-in clutch and is the usual design assumption.':
    'Uniform pressure එක අලුත් clutch එකකට ගැළපෙනවා; uniform wear එක run-in වුණු clutch එකකට, සාමාන්‍යයෙන් design කරද්දී ගන්න උපකල්පනයත් ඒක.',
  'The clamping force W is doubled and nothing else changes. What happens?': 'Clamping force W එක දෙගුණ කරනවා, වෙන කිසි දෙයක් වෙනස් කරන්නේ නැහැ. මොකද වෙන්නේ?',
  'Torque capacity doubles; average pressure is unchanged': 'Torque capacity එක දෙගුණයි; average pressure එක වෙනස් වෙන්නේ නැහැ',
  'p = W / A, so the pressure rises too.': 'p = W / A, ඒ නිසා pressure එකත් වැඩි වෙනවා.',
  'Torque capacity and average pressure both double': 'Torque capacity එකයි average pressure එකයි දෙකම දෙගුණ වෙනවා',
  'Correct: T ∝ W and p ∝ W.': 'හරි: T ∝ W සහ p ∝ W.',
  'Torque doubles, pressure halves': 'Torque එක දෙගුණයි, pressure එක භාගයයි',
  'Pressure is force divided by area. More force on the same area means more pressure.':
    'Pressure කියන්නේ බලය area එකෙන් බෙදුවාම එන එක. එකම area එකකට බලය වැඩි වුණාම pressure එකත් වැඩි වෙනවා.',
  'μ doubles': 'μ දෙගුණ වෙනවා',
  'μ is a property of the two materials in contact. It does not depend on W (for this model).':
    'μ කියන්නේ ගෑවෙන materials දෙකේ ගුණයක්. ඒක W මත රඳා පවතින්නේ නැහැ (මේ model එකේ).',
  'Raising W is the simplest way to gain torque, but it raises the pressure, wear and pedal effort in proportion.':
    'Torque එක වැඩි කරන්න ලේසිම විදිහ W වැඩි කරන එක, ඒත් ඒ අනුපාතයටම pressure, ගෙවෙන එක සහ pedal එකේ බර වැඩි වෙනවා.',
  'What is the unit of the coefficient of friction μ?': 'Coefficient of friction μ වල unit එක මොකක්ද?',
  'μ = F / Fn is a force divided by a force.': 'μ = F / Fn කියන්නේ බලයක් බලයකින් බෙදුවාම එන එක.',
  'That is a stiffness unit, like k for a spring.': 'ඒක stiffness unit එකක්, spring එකක k වගේ.',
  'It has no unit (dimensionless)': 'Unit එකක් නැහැ (dimensionless)',
  'Correct: N ÷ N cancels.': 'හරි: N ÷ N කැපිලා යනවා.',
  'That is torque.': 'ඒ torque.',
  'μ is a ratio of two forces, so it has no unit. Typical dry facings: about 0.25–0.45.':
    'μ කියන්නේ බල දෙකක අනුපාතයක්, ඒ නිසා unit එකක් නැහැ. සාමාන්‍ය dry facings: 0.25–0.45 විතර.',
  'Which is the mean radius under the uniform-wear assumption?': 'Uniform-wear උපකල්පනය යටතේ mean radius එක මොකක්ද?',
  'Correct: under uniform wear, p·r is constant and Rm is the simple average of the radii.': 'හරි: uniform wear යටතේ p·r එකම අගයක්, Rm කියන්නේ radii දෙකේ සරල සාමාන්‍යය.',
  'That is the uniform-pressure formula.': 'ඒ uniform-pressure සූත්‍රය.',
  'With diameters this gives twice Rm: it is the mean diameter. Use (Do + Di)/4.':
    'Diameters දැම්මොත් මේකෙන් එන්නේ Rm වගේ දෙගුණයක්: ඒක mean diameter එක. (Do + Di)/4 පාවිච්චි කරන්න.',
  'That is the area of the annulus, in m², not a radius.': 'ඒ annulus එකේ area එක, m² වලින්. Radius එකක් නෙවෙයි.',
  'Uniform wear: Rm = (Ro + Ri)/2 = (Do + Di)/4.': 'Uniform wear: Rm = (Ro + Ri)/2 = (Do + Di)/4.',
  'Which expression gives the friction area of one face from the diameters?': 'Diameters වලින් එක face එකක friction area එක එන්නේ මොන සූත්‍රයෙන්ද?',
  'With diameters you need π/4: this is four times too big.': 'Diameters එක්ක π/4 ඕන: මේක හතර ගුණයක් වැඩියි.',
  'Correct: R = D/2, so R² = D²/4.': 'හරි: R = D/2, ඒ නිසා R² = D²/4.',
  'Squaring the difference is not the same as the difference of the squares.': 'වෙනස වර්ග කරන එකයි, වර්ගවල වෙනසයි එකක් නෙවෙයි.',
  'This has units of length, not area.': 'මේකේ units දිගට අදාළ ඒවා, area එකට නෙවෙයි.',
  'A = π(Ro² − Ri²) = (π/4)(Do² − Di²).': 'A = π(Ro² − Ri²) = (π/4)(Do² − Di²).',
  'Which equation gives the rate of heat generated while the clutch slips?': 'Clutch එක ලිස්සද්දී රස්නෙ හැදෙන වේගය දෙන්නේ මොන equation එකෙන්ද?',
  'Correct: power lost = torque × speed difference (in rad/s).': 'හරි: නැති වෙන power එක = torque × speed වෙනස (rad/s වලින්).',
  'This is the power the engine delivers, not the power lost in the clutch.': 'මේ engine එකෙන් දෙන power එක, clutch එකේ නැති වෙන power එක නෙවෙයි.',
  'μW is a force; it needs a radius (and n) to become a torque.': 'μW කියන්නේ බලයක්; ඒක torque එකක් වෙන්න radius එකක් (සහ n) ඕන.',
  'Speed must be in rad/s. Using rpm directly gives a value 9.55 times too big.': 'Speed එක rad/s වලින් තියෙන්න ඕන. rpm කෙළින්ම දැම්මොත් 9.55 ගුණයක් වැඩි අගයක් එනවා.',
  'P = T·Δω with Δω = 2π·ΔN/60. It is a heat generation rate, not a temperature.': 'P = T·Δω, මෙතන Δω = 2π·ΔN/60. මේක රස්නෙ හැදෙන වේගය, temperature එකක් නෙවෙයි.',
  'A facing has Do = 250 mm and Di = 150 mm. A student writes Rm = (250 + 150)/2 = 200 mm. What is wrong?':
    'Facing එකක Do = 250 mm, Di = 150 mm. ශිෂ්‍යයෙක් Rm = (250 + 150)/2 = 200 mm කියලා ලියනවා. වැරැද්ද මොකක්ද?',
  'Nothing — 200 mm is correct': 'වැරැද්දක් නැහැ — 200 mm හරි',
  'Rm must be less than Ro = 125 mm, so 200 mm is impossible.': 'Rm, Ro = 125 mm ට වඩා අඩු වෙන්න ඕන, ඒ නිසා 200 mm වෙන්න බැහැ.',
  'Diameters were used in the radius formula; Rm = 100 mm': 'Radius සූත්‍රයට diameters දාලා; Rm = 100 mm',
  'Correct: (Do + Di)/4 = 400/4 = 100 mm.': 'හරි: (Do + Di)/4 = 400/4 = 100 mm.',
  'The uniform-pressure formula should have been used': 'පාවිච්චි කරන්න තිබුණේ uniform-pressure සූත්‍රය',
  'Either theory is acceptable if stated. The error is using diameters as radii.':
    'කියලා කරනවා නම් ඕනම theory එකක් හරි. වැරැද්ද තියෙන්නේ diameters, radii විදිහට පාවිච්චි කරපු එකේ.',
  'The answer should be in metres: 0.2 m': 'උත්තරය metres වලින් දෙන්න ඕන: 0.2 m',
  'Changing the unit does not fix a value that is twice too big.': 'Unit එක වෙනස් කළාට, දෙගුණයක් වැඩි අගයක් හරි වෙන්නේ නැහැ.',
  'Quick check: Rm must lie between Ri and Ro. Here Ri = 75 mm and Ro = 125 mm.': 'ඉක්මනින් බලාගන්න: Rm තියෙන්න ඕන Ri ත් Ro ත් අතර. මෙතන Ri = 75 mm, Ro = 125 mm.',
  'A clutch facing has an outer diameter of 300 mm and an inner diameter of 200 mm. Using uniform-wear theory, find the mean radius in mm.':
    'Clutch facing එකක outer diameter එක 300 mm, inner diameter එක 200 mm. Uniform-wear theory එකෙන් mean radius එක mm වලින් හොයන්න.',
  'This is the mean diameter. You averaged the diameters: divide the sum by 4, not 2.':
    'මේ mean diameter එක. ඔයා අරගෙන තියෙන්නේ diameters වල සාමාන්‍යය: එකතුව 2 න් නෙවෙයි, 4 න් බෙදන්න.',
  'Check: Ri = 100 mm < 125 mm < Ro = 150 mm.': 'බලන්න: Ri = 100 mm < 125 mm < Ro = 150 mm.',
  'Eight identical coil springs, each of stiffness 45 N/mm, are compressed 9 mm. Find the total clamping force in N.':
    'Stiffness එක 45 N/mm වෙන, එක වගේ coil springs අටක් 9 mm ක් තද කරනවා. මුළු clamping force එක N වලින් හොයන්න.',
  'That is the force of one spring. Eight springs act in parallel, so multiply by 8.':
    'ඒ එක spring එකක force එක. Springs අටක් parallel වැඩ කරනවා, ඒ නිසා 8 න් වැඩි කරන්න.',
  'Check the units: 45 N/mm × 9 mm = 405 N for each spring. Do not mix N/mm with metres.':
    'Units බලන්න: හැම spring එකකටම 45 N/mm × 9 mm = 405 N. N/mm එක්ක metres පටලවගන්න එපා.',
  'N/mm × mm = N, so you can stay in mm here without converting.': 'N/mm × mm = N, ඒ නිසා මෙතන හරවන්නේ නැතුව mm වලින්ම කරන්න පුළුවන්.',
  'A single-plate clutch clamps with 3000 N. Its facings have Ro = 110 mm and Ri = 70 mm. Find the average pressure on a face in N/mm².':
    'Single-plate clutch එකක් 3000 N කින් තද වෙනවා. ඒකේ facings වල Ro = 110 mm, Ri = 70 mm. Face එකක average pressure එක N/mm² වලින් හොයන්න.',
  'You used the area of both faces. Each face carries the full 3000 N, so use one face.':
    'ඔයා faces දෙකේම area එක අරගෙන. හැම face එකක්ම සම්පූර්ණ 3000 N දරනවා, ඒ නිසා එක face එකක් ගන්න.',
  'π(Ro − Ri)² is not the annulus area. Use π(Ro² − Ri²).': 'π(Ro − Ri)² කියන්නේ annulus area එක නෙවෙයි. π(Ro² − Ri²) පාවිච්චි කරන්න.',
  'N ÷ mm² gives N/mm² (= MPa) directly.': 'N ÷ mm² කළාම කෙළින්ම N/mm² (= MPa) එනවා.',
  'A clutch can transmit 330 N·m. The engine produces at most 275 N·m. Find the safety factor.':
    'Clutch එකකට 330 N·m යවන්න පුළුවන්. Engine එකෙන් උපරිම 275 N·m එනවා. Safety factor එක හොයන්න.',
  'Inverted: SF = clutch capacity ÷ engine torque, so it is greater than 1 when the clutch holds.':
    'අනිත් පැත්තට කරලා: SF = clutch capacity ÷ engine torque, ඒ නිසා clutch එක අල්ලගන්නවා නම් 1 ට වැඩියි.',
  'An SF of 1.2 is at the low end of the usual 1.2–1.6 for passenger cars.': 'SF 1.2 කියන්නේ passenger cars වලට සාමාන්‍ය 1.2–1.6 පරාසයේ අඩුම කෙළවර.',
  'A clutch slips while transmitting 150 N·m. The engine turns at 2200 rpm and the gearbox input at 1200 rpm. Find the slip power in kW.':
    'Clutch එකක් 150 N·m යවන ගමන් ලිස්සනවා. Engine එක 2200 rpm, gearbox input එක 1200 rpm. Slip power එක kW වලින් හොයන්න.',
  'You used rpm directly. Convert the speed difference to rad/s: Δω = 2π × 1000 / 60.': 'ඔයා rpm කෙළින්ම දාලා. Speed වෙනස rad/s වලට හරවන්න: Δω = 2π × 1000 / 60.',
  'This is the rate at which heat is generated at the faces, not their temperature.': 'මේක faces වල රස්නෙ හැදෙන වේගය, ඒවායේ temperature එක නෙවෙයි.',
  'A single-plate clutch has Do = 250 mm, Di = 150 mm, μ = 0.3 and a clamping force of 4000 N. Using uniform wear, find the torque capacity in N·m.':
    'Single-plate clutch එකක Do = 250 mm, Di = 150 mm, μ = 0.3, clamping force එක 4000 N. Uniform wear එකෙන් torque capacity එක N·m වලින් හොයන්න.',
  'You used n = 1. A single plate has two friction faces, so n = 2.': 'ඔයා n = 1 අරගෙන. Single plate එකක friction faces දෙකක් තියෙනවා, ඒ නිසා n = 2.',
  'Your mean radius was 200 mm — the mean diameter. Rm = (Do + Di)/4 = 100 mm.': 'ඔයාගේ mean radius එක 200 mm වෙලා — ඒ mean diameter එක. Rm = (Do + Di)/4 = 100 mm.',
  'The radius must be in metres (0.1 m), not millimetres. Otherwise the answer is in N·mm.':
    'Radius එක metres වලින් (0.1 m) තියෙන්න ඕන, millimetres වලින් නෙවෙයි. නැත්නම් උත්තරය එන්නේ N·mm වලින්.',
  'Check n (interfaces, not plates), Rm (radius, not diameter) and units (metres).':
    'n (interfaces, plates නෙවෙයි), Rm (radius, diameter නෙවෙයි) සහ units (metres) බලන්න.',
  'A wet multi-plate clutch has 4 friction discs, each sandwiched between steel plates. μ = 0.12, W = 2000 N and Rm = 75 mm. Find the torque capacity in N·m.':
    'Wet multi-plate clutch එකක friction discs 4 ක් තියෙනවා, හැම එකක්ම steel plates අතර. μ = 0.12, W = 2000 N, Rm = 75 mm. Torque capacity එක N·m වලින් හොයන්න.',
  'You used n = 4, the number of discs. Each disc has two faces: n = 8.': 'ඔයා n = 4 අරගෙන, ඒ discs ගාණ. හැම disc එකකම faces දෙකක් තියෙනවා: n = 8.',
  'n = 7 would be correct only if a disc were missing a facing. 4 discs between plates give 8 interfaces.':
    'n = 7 හරි වෙන්නේ disc එකක facing එකක් නැත්නම් විතරයි. Plates අතර discs 4 කින් interfaces 8 ක් එනවා.',
  'Multi-plate clutches make up for low μ in oil by multiplying the number of interfaces.':
    'Multi-plate clutches වල තෙල් නිසා μ අඩුයි, ඒක interfaces ගාණ වැඩි කරලා පියවගන්නවා.',
  'A clutch must transmit 150 N·m with μ = 0.12, W = 1800 N and Rm = 70 mm. What is the minimum whole number of friction interfaces?':
    'Clutch එකකින් 150 N·m යවන්න ඕන, μ = 0.12, W = 1800 N, Rm = 70 mm. ඕන අඩුම friction interfaces ගාණ (පූර්ණ සංඛ්‍යාවක්) කීයද?',
  'n = {1} must be rounded UP. With {2} interfaces the clutch would slip.': 'n = {1}, උඩට round කරන්න ඕන. Interfaces {2} ක් තිබුණොත් clutch එක ලිස්සනවා.',
  'That is the number of discs (two faces each), not the number of interfaces.': 'ඒ discs ගාණ (හැම එකකම faces දෙකක්), interfaces ගාණ නෙවෙයි.',
  'Always round the number of interfaces up. {1} interfaces = {2} discs.': 'Interfaces ගාණ හැම වෙලාවෙම උඩට round කරන්න. Interfaces {1} = discs {2}.',
};
