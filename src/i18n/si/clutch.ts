import type { Pairs } from '../translate';

export const siClutch: Pairs = {
  // clutch/components/Callout.tsx
  'Key point': 'වැදගත්ම දේ',
  'Common mistake': 'හැමෝම කරන වැරැද්දක්',
  'Quick example': 'ඉක්මන් උදාහරණයක්',

  // clutch/components/ClutchLessonView.tsx
  'Outer, inner radius': 'Outer, inner radius',
  'Outer, inner diameter': 'Outer, inner diameter',
  'Area of one friction face': 'එක friction face එකක area එක',
  'Drivetrain lesson': 'Drivetrain පාඩම',
  'About {1} minutes · {2} sections': 'මිනිත්තු {1} විතර · කොටස් {2}',
  'Symbols and SI units': 'Symbols සහ SI units',
  'Every calculation in this lesson is done in these base SI units. Convert mm, mm², kN and rev/min before substituting.':
    'මේ පාඩමේ හැම ගණනය කිරීමක්ම කරන්නේ මේ මූලික SI units වලින්. සූත්‍රයට දාන්න කලින් mm, mm², kN සහ rev/min හරවන්න.',
  Contents: 'පටුන',
  'Lesson sections': 'පාඩමේ කොටස්',

  // clutch/components/FormulaCard.tsx
  Symbol: 'Symbol',
  Quantity: 'රාශිය',
  'SI unit': 'SI unit',
  Assumptions: 'උපකල්පන',

  // clutch/components/LessonSection.tsx
  'Section {1}': 'කොටස {1}',

  // clutch/components/figures/AnnulusFigure.tsx
  'Annular friction face with radii and diameters': 'Radii සහ diameters එක්ක annular friction face එකක්',
  'A friction face is a ring. Its outer radius Ro runs from the centre to the outer edge and its inner radius Ri to the inner edge. The outer diameter Do is twice Ro and the inner diameter Di is twice Ri. Only the shaded ring is friction surface.':
    'Friction face එකක් කියන්නේ ring එකක්. ඒකේ outer radius Ro මැද ඉඳන් පිට කෙළවරට, inner radius Ri මැද ඉඳන් ඇතුළු කෙළවරට. Outer diameter Do කියන්නේ Ro වගේ දෙගුණයක්, inner diameter Di කියන්නේ Ri වගේ දෙගුණයක්. Friction surface එක පාට කරපු ring එක විතරයි.',
  'Hub and damper region': 'Hub සහ damper පෙදෙස',
  'no facing material: not friction area': 'facing material නැහැ: friction area එකට අයිති නැහැ',
  'Radius: centre → edge.': 'Radius: මැද → කෙළවර.',
  'Diameter: edge → edge through the centre.': 'Diameter: මැද හරහා කෙළවර → කෙළවර.',
  'R = D / 2 — halve a diameter exactly once.': 'R = D / 2 — diameter එකක් දෙකෙන් බෙදන්නේ හරියටම එක පාරයි.',
  'Drawn to scale for Dₒ = 250 mm, Dᵢ = 150 mm': 'Dₒ = 250 mm, Dᵢ = 150 mm වලට, පරිමාණයට ඇඳලා',
  '(educational example)': '(ඉගෙනගන්න දීපු උදාහරණයක්)',

  // clutch/components/figures/ClutchSectionFigure.tsx
  'Cross-section of a single-plate dry clutch': 'Single-plate dry clutch එකක හරස්කඩ',
  'The crankshaft bolts to the flywheel. The friction disc, with a facing on each side, sits between the flywheel and the pressure plate and slides on the splines of the gearbox input shaft. A diaphragm spring, pivoting on the clutch cover, pushes the pressure plate towards the flywheel with the clamping force W. The release bearing presses the spring fingers to disengage.':
    'Crankshaft එක flywheel එකට bolt වෙනවා. දෙපැත්තේම facing තියෙන friction disc එක flywheel එකයි pressure plate එකයි අතර තියෙනවා, gearbox input shaft එකේ splines දිගේ ලිස්සලා යනවා. Clutch cover එකේ pivot වෙන diaphragm spring එකක් clamping force W එකෙන් pressure plate එක flywheel එක පැත්තට තල්ලු කරනවා. Disengage කරන්න release bearing එකෙන් spring fingers ඔබනවා.',
  'ENGINE SIDE': 'ENGINE SIDE',
  'GEARBOX SIDE': 'GEARBOX SIDE',
  'axis of rotation': 'කැරකෙන අක්ෂය',
  'release force (pedal)': 'release force (pedal)',
  'ω engine': 'ω engine',
  'Starter ring gear': 'Starter ring gear',
  'bolted to the flywheel, carries the spring': 'flywheel එකට bolt කරලා, spring එක දරනවා',
  'driving member, friction face 1': 'driving member, friction face 1',
  'driving member, friction face 2': 'driving member, friction face 2',
  'Friction facings': 'Friction facings',
  'riveted or bonded to both sides of the disc': 'disc එකේ දෙපැත්තටම rivet හරි bond හරි කරලා',
  'supplies the clamping force W': 'clamping force W එක දෙනවා',
  'Splined hub': 'Splined hub',
  'disc slides axially, turns with the shaft': 'disc එක axial දිශාවට ලිස්සනවා, shaft එකත් එක්ක කැරකෙනවා',
  'Pilot bearing': 'Pilot bearing',
  'Crankshaft flange': 'Crankshaft flange',

  // clutch/components/figures/FrictionFigure.tsx
  'Friction force and normal force': 'Friction force සහ normal force',
  'A block is pressed onto a surface by the normal force Fn. When a sideways force P is applied, friction F opposes it. The graph shows friction rising with P until it reaches the limiting value μs times Fn; after that the block slides and friction falls to the kinetic value μk times Fn.':
    'Normal force Fn එකෙන් block එකක් surface එකකට තද කරනවා. පැත්තට force P එකක් දැම්මාම friction F එකෙන් ඒකට විරුද්ධ වෙනවා. Graph එකෙන් පේන්නේ, P එකත් එක්ක friction එක වැඩි වෙලා limiting අගයට (μs × Fn) යන හැටි; ඊට පස්සේ block එක ලිස්සනවා, friction එක kinetic අගයට (μk × Fn) බහිනවා.',
  'normal (clamping) force': 'normal (clamping) force',
  'friction acts along the contact': 'friction වැඩ කරන්නේ ගෑවෙන',
  'surface, opposing motion': 'surface එක දිගේ, චලනයට විරුද්ධව',
  'Applied force P (as a multiple of Fₙ)': 'දාපු force P (Fₙ වගේ කී ගුණයක්ද)',
  'Friction F / Fₙ': 'Friction F / Fₙ',
  'limiting friction μₛFₙ': 'limiting friction μₛFₙ',
  'STATIC: no sliding': 'STATIC: ලිස්සන්නේ නැහැ',
  'KINETIC: sliding': 'KINETIC: ලිස්සනවා',

  // clutch/components/figures/InterfacesFigure.tsx
  '{1} driving + {2} driven − 1': '{1} driving + {2} driven − 1',
  'n = {1} friction interfaces': 'n = friction interfaces {1}',
  'Counting effective friction interfaces': 'වැඩ කරන friction interfaces ගණන් කරන හැටි',
  'A single-plate clutch has the flywheel and pressure plate as driving members and one disc as the driven member: two friction interfaces. A twin-plate clutch adds an intermediate driving plate and a second disc: three driving and two driven members give four interfaces.':
    'Single-plate clutch එකක flywheel එකයි pressure plate එකයි driving members, එක disc එකක් driven member එක: friction interfaces දෙකයි. Twin-plate clutch එකක intermediate driving plate එකකුයි දෙවෙනි disc එකකුයි එකතු වෙනවා: driving තුනයි driven දෙකයි, interfaces හතරයි.',
  'Single-plate clutch': 'Single-plate clutch',
  'Twin-plate clutch': 'Twin-plate clutch',
  'driving member (turns with the engine)': 'driving member (engine එකත් එක්ක කැරකෙනවා)',
  'driven disc with facings (turns with the gearbox)': 'facings තියෙන driven disc (gearbox එකත් එක්ක කැරකෙනවා)',

  // clutch/components/figures/PressureFigure.tsx
  'Pressure across the friction face: uniform pressure and uniform wear': 'Friction face එක පුරා pressure එක: uniform pressure සහ uniform wear',
  'For a face from 75 to 125 millimetres radius clamped with 4000 newtons, uniform-pressure theory assumes the same {1} megapascals everywhere. Uniform-wear theory gives {2} megapascals at the inner edge falling to {3} at the outer edge. Both average to {4} megapascals.':
    'Radius එක millimetres 75 ඉඳන් 125 වෙනකම් තියෙන face එකක් newtons 4000 කින් තද කරද්දී, uniform-pressure theory එකෙන් හැම තැනම megapascals {1} කියලා ගන්නවා. Uniform-wear theory එකෙන් ඇතුළු කෙළවරේ megapascals {2}, පිට කෙළවරට එද්දී {3}. දෙකේම සාමාන්‍යය megapascals {4}.',
  'Radius r (mm)': 'Radius r (mm)',
  'Local pressure p (N/mm²)': 'ඒ තැන pressure එක p (N/mm²)',
  'p_max = {1} at Rᵢ': 'Rᵢ දී p_max = {1}',
  'uniform pressure {1}': 'uniform pressure {1}',
  'uniform wear: p·r = constant': 'uniform wear: p·r = එකම අගයක්',
  'Rm wear {1}': 'Rm wear {1}',
  'Rm pressure {1}': 'Rm pressure {1}',

  // clutch/components/figures/SpringFigure.tsx
  'Clutch springs: parallel coil springs and spring characteristics': 'Clutch springs: parallel coil springs සහ spring characteristics',
  'Nine coil springs spaced around a pressure plate each push with force Fs; together they give the total clamping force. The graph compares a straight-line coil spring with the curved characteristic of a diaphragm spring. When the facings wear, the coil-spring force drops noticeably, while the diaphragm-spring force stays almost the same.':
    'Pressure plate එක වටේ තියෙන coil springs නවයෙන් හැම එකක්ම force Fs එකකින් තල්ලු කරනවා; ඔක්කොම එකතු වුණාම මුළු clamping force එක එනවා. Graph එකෙන් කෙළින් line එකක් වෙන coil spring එකකුයි වක්‍ර characteristic එකක් තියෙන diaphragm spring එකකුයි සසඳනවා. Facings ගෙවෙද්දී coil-spring force එක පේන තරම් අඩු වෙනවා, diaphragm-spring force එක එකම වගේ තියෙනවා.',
  'F_total = F₁ + F₂ + … + F₉ = 9·k·x': 'F_total = F₁ + F₂ + … + F₉ = 9·k·x',
  'Spring deflection x (normalised)': 'Spring deflection x (normalised)',
  'Spring force (normalised)': 'Spring force (normalised)',
  'coil (linear)': 'coil (linear)',
  'facing wear': 'facing එක ගෙවීම',

  // clutch/components/sections/SectionA.tsx
  'Introduction to the clutch': 'Clutch එක හඳුනාගමු',
  'A clutch lets the driver connect and disconnect a running engine from the rest of the drivetrain — smoothly, and while both sides are turning.':
    'දුවන engine එකක් drivetrain එකේ ඉතුරු ටිකට සම්බන්ධ කරන්නත් වෙන් කරන්නත් clutch එකෙන් පුළුවන් — දෙපැත්තම කැරකෙද්දී, සුමටව.',
  'What is a clutch?': 'Clutch එකක් කියන්නේ මොකක්ද?',
  "A <1>clutch</1> is a coupling between two rotating shafts that can be engaged and disengaged. In a manual-transmission vehicle it sits between the engine's <2>flywheel</2> and the gearbox <3>input shaft</3>. The common automotive type is the <4>friction clutch</4>: it transmits torque through friction between surfaces that are pressed together by springs.":
    '<1>Clutch</1> එකක් කියන්නේ කැරකෙන shafts දෙකක් අතර තියෙන, සම්බන්ධ කරන්නත් වෙන් කරන්නත් පුළුවන් coupling එකක්. Manual transmission එකක් තියෙන වාහනයක ඒක තියෙන්නේ engine එකේ <2>flywheel</2> එකයි gearbox එකේ <3>input shaft</3> එකයි අතර. වාහනවල වැඩියෙන්ම තියෙන්නේ <4>friction clutch</4> එක: springs වලින් එකට තද කරපු surfaces අතර friction එකෙන් ඒක torque එක යවනවා.',
  'Why is a clutch necessary?': 'Clutch එකක් ඕන ඇයි?',
  '<1>Starting from rest.</1> An internal-combustion engine cannot produce useful torque at zero speed; it must keep turning at idle or above. The clutch lets the engine run while the vehicle is stationary, then lets the two speeds come together gradually by slipping.':
    '<1>නතර වෙලා ඉඳන් ගමන පටන් ගන්න.</1> Internal-combustion engine එකකට speed එක බිංදුවේදී වැඩක් ගන්න පුළුවන් torque එකක් හදන්න බැහැ; ඒක idle එකේ හරි ඊට උඩින් හරි දිගටම කැරකෙන්න ඕන. වාහනය නතර වෙලා තියෙද්දී engine එක දුවන්න clutch එකෙන් ඉඩ දෙනවා, ඊට පස්සේ ලිස්සන ගමන් speeds දෙක හෙමින් එකට ගේනවා.',
  '<1>Changing gear.</1> The gearbox must be unloaded while a gear is selected so the synchronisers can match speeds. Disengaging the clutch removes engine torque from the input shaft.':
    '<1>Gear මාරු කරන්න.</1> Synchronisers වලට speeds ගළපන්න නම්, gear එකක් දාද්දී gearbox එකේ load එකක් තියෙන්න බැහැ. Clutch එක disengage කළාම input shaft එකෙන් engine torque එක අයින් වෙනවා.',
  '<1>Stopping without stalling.</1> With the clutch disengaged the vehicle can stop while the engine keeps idling.':
    '<1>Engine එක නවතින්නේ නැතුව නතර කරන්න.</1> Clutch එක disengage කරලා තියෙද්දී engine එක idle වෙන ගමන් වාහනය නතර කරන්න පුළුවන්.',
  "<1>Protecting the driveline.</1> If torque exceeds the clutch's capacity it slips instead of passing a damaging shock load to the gearbox and axles. Damper springs in the disc also reduce torsional vibration.":
    '<1>Driveline එක ආරක්ෂා කරන්න.</1> Torque එක clutch එකේ capacity එකට වඩා වැඩි වුණොත්, gearbox එකටයි axles වලටයි හානි වෙන shock load එකක් යවන්නේ නැතුව ඒක ලිස්සනවා. Disc එකේ damper springs වලින් torsional vibration එකත් අඩු කරනවා.',
  'Working principle of a friction clutch': 'Friction clutch එකක් වැඩ කරන හැටි',
  'Springs push the <1>pressure plate</1> towards the flywheel with an axial <2>clamping force</2> <3/>. The <4>friction disc</4> is trapped between them. The flywheel and pressure plate turn with the engine; the disc is splined to the gearbox input shaft. Friction at the two faces of the disc resists relative sliding, so engine torque passes into the gearbox.':
    'Springs වලින් <1>pressure plate</1> එක flywheel එක පැත්තට axial <2>clamping force</2> <3/> එකකින් තල්ලු කරනවා. <4>Friction disc</4> එක ඒ දෙක අතර හිර වෙනවා. Flywheel එකයි pressure plate එකයි engine එකත් එක්ක කැරකෙනවා; disc එක gearbox input shaft එකට splines වලින් සම්බන්ධයි. Disc එකේ faces දෙකේ friction එකෙන් ලිස්සන එකට විරුද්ධ වෙනවා, ඒ නිසා engine torque එක gearbox එකට යනවා.',
  'When the driver presses the pedal, the <1>release bearing</1> pushes the diaphragm-spring fingers. The spring pivots on the cover and pulls the pressure plate back. The clamping force disappears, friction disappears, and the disc can turn at a different speed from the engine.':
    'රියදුරා pedal එක එබුවාම <1>release bearing</1> එකෙන් diaphragm-spring fingers තල්ලු වෙනවා. Spring එක cover එකේ pivot වෙලා pressure plate එක පිටිපස්සට අදිනවා. Clamping force එක නැති වෙනවා, friction එකත් නැති වෙනවා, disc එකට engine එකට වඩා වෙනස් speed එකකින් කැරකෙන්න පුළුවන් වෙනවා.',
  'Single-plate dry clutch, engaged (section)': 'Single-plate dry clutch, engaged (හරස්කඩ)',
  'Schematic proportions. The diaphragm spring presses the pressure plate towards the flywheel with force W; the disc is clamped between two driving surfaces, so it has two friction interfaces. An interactive version, with each part explained and an animated release, is in Section J.':
    'පරිමාණයට ඇඳපු එකක් නෙවෙයි. Diaphragm spring එක force W එකෙන් pressure plate එක flywheel එක පැත්තට තද කරනවා; disc එක driving surfaces දෙකක් අතර තද වෙලා, ඒ නිසා friction interfaces දෙකක් තියෙනවා. හැම කොටසක්ම පැහැදිලි කරන, release වෙන හැටි පෙන්නන interactive එකක් කොටස J එකේ තියෙනවා.',
  'Main components': 'ප්‍රධාන කොටස්',
  Component: 'කොටස',
  'Turns with': 'කැරකෙන්නේ මේකත් එක්ක',
  Function: 'කරන වැඩේ',
  'Provides the first friction face; stores rotational energy; carries the starter ring gear.':
    'පළවෙනි friction face එක දෙනවා; කැරකෙන energy එක ගබඩා කරනවා; starter ring gear එක දරනවා.',
  'Carries friction facings on both sides; slides axially on the shaft splines; contains torsional damper springs and cushion springs.':
    'දෙපැත්තේම friction facings දරනවා; shaft splines දිගේ ලිස්සලා යනවා; ඇතුළේ torsional damper springs සහ cushion springs තියෙනවා.',
  'Provides the second friction face; transmits the spring force to the disc.': 'දෙවෙනි friction face එක දෙනවා; spring force එක disc එකට යවනවා.',
  'Diaphragm spring or coil springs': 'Diaphragm spring හරි coil springs හරි',
  'Produce the axial clamping force <1/>.': 'Axial clamping force <1/> එක හදනවා.',
  'Bolted to the flywheel; holds the springs and pressure plate.': 'Flywheel එකට bolt කරලා; springs සහ pressure plate එක දරනවා.',
  'Non-rotating side / spring fingers': 'කැරකෙන්නේ නැති පැත්ත / spring fingers',
  'Pushes (or pulls) the spring fingers to disengage the clutch.': 'Clutch එක disengage කරන්න spring fingers තල්ලු කරනවා (නැත්නම් අදිනවා).',
  'Release fork, cable or hydraulic master and slave cylinders': 'Release fork, cable හරි hydraulic master සහ slave cylinders හරි',
  Stationary: 'කැරකෙන්නේ නැහැ',
  "Transmit and multiply the driver's pedal force.": 'රියදුරා pedal එකට දෙන බලය වැඩි කරලා යවනවා.',
  'Supports the nose of the input shaft inside the crankshaft or flywheel.': 'Crankshaft එක හරි flywheel එක හරි ඇතුළේ input shaft එකේ කෙළවර දරනවා.',
  'Types of clutches': 'Clutch වර්ග',
  'Classified by': 'බෙදන විදිහ',
  Types: 'වර්ග',
  'Typical use': 'සාමාන්‍ය පාවිච්චිය',
  'Number of driven plates': 'Driven plates ගාණ',
  'Single-plate, twin-plate, multi-plate': 'Single-plate, twin-plate, multi-plate',
  'Single: most cars. Twin: high-torque cars, trucks. Multi: motorcycles, automatic transmissions, racing.':
    'Single: cars වැඩි හරියක්. Twin: වැඩි torque තියෙන cars, trucks. Multi: motorcycles, automatic transmissions, racing.',
  Lubrication: 'තෙල්',
  'Dry, wet (running in oil)': 'Dry, wet (තෙල් ඇතුළේ දුවන)',
  'Dry: car manual gearboxes. Wet: motorcycles, automatic transmissions, wet dual-clutch transmissions.':
    'Dry: car manual gearboxes. Wet: motorcycles, automatic transmissions, wet dual-clutch transmissions.',
  'Spring type': 'Spring වර්ගය',
  'Diaphragm spring, coil spring': 'Diaphragm spring, coil spring',
  'Diaphragm: almost all modern cars. Coil: older vehicles, some heavy vehicles.': 'Diaphragm: අද තියෙන cars ඔක්කොම වගේ. Coil: පරණ වාහන, සමහර බර වාහන.',
  Actuation: 'Actuation',
  'Cable, hydraulic, electro-hydraulic (automated)': 'Cable, hydraulic, electro-hydraulic (automated)',
  'Automated manual and dual-clutch transmissions use actuators controlled by a control unit.':
    'Automated manual සහ dual-clutch transmissions වල පාවිච්චි වෙන්නේ control unit එකකින් පාලනය වෙන actuators.',
  'Engagement method': 'Engage වෙන විදිහ',
  'Pedal-operated, centrifugal': 'Pedal එකෙන්, centrifugal',
  'Centrifugal: small engines, scooters, mopeds.': 'Centrifugal: පොඩි engines, scooters, mopeds.',
  'Single-plate and multi-plate clutches': 'Single-plate සහ multi-plate clutches',
  'A <1>single-plate</1> clutch has one disc between the flywheel and pressure plate: two friction interfaces. A <2>multi-plate</2> clutch stacks several discs, separated by intermediate plates that turn with the driving side. Each extra disc adds two interfaces, so a multi-plate clutch transmits more torque <3>without</3> a larger diameter or a stronger spring — useful where space is tight (motorcycles) or torque is high (trucks, racing). The cost is more parts, more drag when disengaged, and more mass to synchronise.':
    '<1>Single-plate</1> clutch එකක flywheel එකයි pressure plate එකයි අතර එක disc එකයි: friction interfaces දෙකයි. <2>Multi-plate</2> clutch එකක discs කිහිපයක් තියෙනවා, ඒවා අතර driving පැත්තත් එක්ක කැරකෙන intermediate plates. වැඩිපුර හැම disc එකකින්ම interfaces දෙකක් එකතු වෙනවා. ඒ නිසා multi-plate clutch එකක් diameter එක ලොකු කරන්නේ <3>නැතුව</3>, spring එක තද කරන්නේ නැතුව වැඩි torque එකක් යවනවා — ඉඩ අඩු තැන්වලට (motorcycles) හරි torque වැඩි තැන්වලට (trucks, racing) හරි හොඳයි. අවාසිය: කොටස් වැඩියි, disengage වෙලාවට drag එක වැඩියි, synchronise කරන්න ඕන mass එකත් වැඩියි.',
  'Dry and wet clutches': 'Dry සහ wet clutches',
  'A <1>dry</1> clutch runs in air. Its friction coefficient is relatively high (about 0.25–0.45 for organic facings), so a compact clutch can carry high torque, and drag when disengaged is low. Heat must escape through the flywheel and pressure plate.':
    '<1>Dry</1> clutch එකක් දුවන්නේ වාතයේ. ඒකේ friction coefficient එක සෑහෙන වැඩියි (organic facings වලට 0.25–0.45 විතර), ඒ නිසා පොඩි clutch එකකට වුණත් ලොකු torque එකක් යවන්න පුළුවන්, disengage වෙලාවට drag එකත් අඩුයි. රස්නෙ එළියට යන්න ඕන flywheel එකයි pressure plate එකයි හරහා.',
  'A <1>wet</1> clutch runs in oil. The oil lowers the friction coefficient (about 0.06–0.15), so it needs more interfaces for the same torque — wet clutches are almost always multi-plate. In return the oil carries heat away, wear is lower and engagement is smoother. The oil also causes some drag when the clutch is disengaged.':
    '<1>Wet</1> clutch එකක් දුවන්නේ තෙල් ඇතුළේ. තෙල් නිසා friction coefficient එක අඩු වෙනවා (0.06–0.15 විතර), ඒ නිසා එකම torque එකට interfaces වැඩියෙන් ඕන — wet clutches හැම වෙලාවෙම වගේ multi-plate. ඒ වෙනුවට තෙලෙන් රස්නෙ අරන් යනවා, ගෙවෙන එක අඩුයි, engage වෙන එකත් සුමටයි. Clutch එක disengage වෙලා තියෙද්දී තෙල් නිසා ටිකක් drag එකකුත් එනවා.',
  'Engagement and disengagement': 'Engage සහ disengage වීම',
  '<1>Disengaged</1> (pedal down): no clamping force. The engine side and the gearbox side turn independently; no torque is transmitted except a small drag.':
    '<1>Disengaged</1> (pedal එක යට): clamping force එකක් නැහැ. Engine පැත්තයි gearbox පැත්තයි වෙන වෙනම කැරකෙනවා; පොඩි drag එකක් ඇරෙන්න torque එකක් යන්නේ නැහැ.',
  '<1>Slipping</1> (pedal partly released, the "biting point"): partial clamping force. Torque is transmitted, but the two sides turn at different speeds. The speed difference times the torque is converted to heat at the facings.':
    '<1>Slipping</1> (pedal එක භාගෙට අතහැරලා, "biting point" එක): clamping force එක භාගෙට. Torque එක යනවා, ඒත් දෙපැත්ත කැරකෙන්නේ වෙනස් speeds වලින්. Speed වෙනසයි torque එකයි ගුණ කළාම එන ප්‍රමාණය facings වලදී රස්නෙ වෙනවා.',
  "<1>Engaged</1> (pedal released): full spring force. If engine torque is below the clutch's capacity, the faces lock together by static friction and both sides turn at the same speed. No slip, no heat.":
    '<1>Engaged</1> (pedal එක අතහැරලා): සම්පූර්ණ spring force එක. Engine torque එක clutch එකේ capacity එකට වඩා අඩු නම්, static friction එකෙන් faces එකට lock වෙලා දෙපැත්තම එකම speed එකෙන් කැරකෙනවා. ලිස්සන්නේ නැහැ, රස්නෙ නැහැ.',
  'Engine torque and clutch torque capacity': 'Engine torque සහ clutch torque capacity',
  "The <1>torque capacity</1> of a clutch is the largest torque it can transmit without slipping. It depends on the clamping force, the friction coefficient, the size of the friction faces and the number of friction interfaces — the rest of this lesson shows exactly how. For the clutch to work, its capacity must exceed the engine's maximum torque:":
    'Clutch එකක <1>torque capacity</1> එක කියන්නේ ලිස්සන්නේ නැතුව ඒකට යවන්න පුළුවන් වැඩිම torque එක. ඒක තීරණය වෙන්නේ clamping force, friction coefficient, friction faces වල size සහ friction interfaces ගාණ අනුව — ඒ කොහොමද කියලා හරියටම මේ පාඩමේ ඉතුරු ටිකෙන් බලමු. Clutch එක වැඩ කරන්න නම් ඒකේ capacity එක engine එකේ උපරිම torque එකට වඩා වැඩි වෙන්න ඕන:',
  'Condition for no slip': 'නොලිස්සන්න ඕන තත්ත්වය',
  'Clutch torque capacity must be greater than maximum engine torque': 'Clutch torque capacity එක උපරිම engine torque එකට වඩා වැඩි වෙන්න ඕන',
  "Designers add a margin, the <1>safety factor</1> or reserve factor, because the friction coefficient falls when facings are hot or contaminated, and spring force can change as facings wear. Passenger-car clutches are commonly sized at roughly 1.2–1.6 times the maximum engine torque; the right value depends on the vehicle and the manufacturer's design rules (Section I).":
    'Designers ලා ඉතුරුවක් එකතු කරනවා. ඒකට කියන්නේ <1>safety factor</1> හරි reserve factor හරි කියලා. හේතුව, facings රත් වුණාම හරි කුණු වුණාම හරි friction coefficient එක අඩු වෙනවා, facings ගෙවෙද්දී spring force එකත් වෙනස් වෙන්න පුළුවන්. Passenger-car clutches සාමාන්‍යයෙන් හදන්නේ උපරිම engine torque එක වගේ 1.2–1.6 ගුණයකට විතර; හරි අගය වාහනයයි manufacturer ගේ design rules ටිකයි අනුව වෙනස් වෙනවා (කොටස I).',
  'Too little capacity and the clutch slips under full throttle, overheats and wears quickly. Too much capacity needs a stronger spring: heavier pedal, higher release-bearing load and harsher engagement.':
    'Capacity එක අඩු වැඩියි නම් full throttle එකේදී clutch එක ලිස්සලා, රත් වෙලා, ඉක්මනට ගෙවෙනවා. Capacity එක වැඩි වැඩියි නම් තද spring එකක් ඕන: pedal එක බරයි, release bearing එකට load එක වැඩියි, අල්ලන එකත් ගැස්සෙනවා.',

  // clutch/components/sections/SectionB.tsx
  'Coefficient of friction (μ)': 'Coefficient of friction (μ)',
  'Every clutch calculation starts with one number that describes how strongly two surfaces grip: the coefficient of friction.':
    'හැම clutch ගණනය කිරීමක්ම පටන් ගන්නේ surfaces දෙකක් කොච්චර තදට අල්ලගන්නවද කියලා කියන එක ඉලක්කමකින්: coefficient of friction.',
  Definition: 'අර්ථය',
  'When two surfaces are pressed together, a force is needed to slide one over the other. That resisting force is <1>friction</1>. Experiments show that, for a given pair of materials, the friction force is close to proportional to the force pressing the surfaces together — the <2>normal force</2> <3/>. The ratio of the two is the <4>coefficient of friction</4>, <5/> (Greek letter mu).':
    'Surfaces දෙකක් එකට තද කරලා තියෙද්දී එකක් අනිත් එක උඩින් ලිස්සවන්න බලයක් ඕන. ඒකට විරුද්ධ වෙන බලයට කියන්නේ <1>friction</1> කියලා. Experiments වලින් පේනවා, එකම materials දෙකකට friction force එක surfaces දෙක තද කරන බලයට — <2>normal force</2> <3/> එකට — සමානුපාතික වගේ කියලා. ඒ දෙකේ අනුපාතයට කියන්නේ <4>coefficient of friction</4>, <5/> (Greek අකුරක්, "mu") කියලා.',
  'F equals mu times F n': 'F සමානයි mu ගුණ F n',
  'Friction force, acting along the contact surface': 'Friction force, ගෑවෙන surface එක දිගේ වැඩ කරනවා',
  'Normal force, perpendicular to the contact surface': 'Normal force, ගෑවෙන surface එකට ලම්බකව',
  'Dry (Coulomb) friction: <1/> is treated as constant for the material pair.': 'Dry (Coulomb) friction: ඒ materials දෙකට <1/> එකම අගයක් කියලා ගන්නවා.',
  'Friction does not depend on the apparent contact area (to a first approximation).': 'Friction එක ගෑවෙන area එක අනුව වෙනස් වෙන්නේ නැහැ (පළවෙනි ආසන්නයට).',
  'Both forces are in newtons. Mass in kilograms is not a force: multiply by g = 9.81 m/s² first if a load is given as a mass.':
    'බල දෙකම newtons වලින්. Kilograms වලින් තියෙන mass එක බලයක් නෙවෙයි: load එක mass එකක් විදිහට දීලා නම් මුලින්ම g = 9.81 m/s² න් වැඩි කරන්න.',
  'The friction force equals the coefficient of friction multiplied by the force pressing the surfaces together. Because <1/> is a ratio of two forces, it has <2>no unit</2>. Rearranged, <3/>.':
    'Friction force එක කියන්නේ coefficient of friction එක, surfaces දෙක තද කරන බලයෙන් වැඩි කළාම එන එක. <1/> කියන්නේ බල දෙකක අනුපාතයක්, ඒ නිසා <2>unit එකක් නැහැ</2>. මාරු කරලා ලිව්වොත් <3/>.',
  'A friction facing with <1/> is pressed onto a steel face with <2/>. The friction force it can develop is <3/>. The full step-by-step method appears in the worked examples later in the lesson.':
    '<1/> තියෙන friction facing එකක් <2/> කින් steel face එකකට තද කරනවා. ඒකෙන් එන්න පුළුවන් friction force එක <3/>. පියවරෙන් පියවර කරන සම්පූර්ණ විදිහ මේ පාඩමේ පස්සේ එන විසඳපු උදාහරණවල තියෙනවා.',
  'Static and kinetic friction': 'Static සහ kinetic friction',
  '<1>Static friction</1> acts while the surfaces do <2>not</2> slide relative to each other. It adjusts itself to match the applied force — up to a maximum. Its coefficient is <3/>.':
    '<1>Static friction</1> වැඩ කරන්නේ surfaces දෙක එකිනෙකට සාපේක්ෂව ලිස්සන්නේ <2>නැති</2> වෙලාවට. දාන බලයට ගැළපෙන්න ඒකම වෙනස් වෙනවා — උපරිමයකට වෙනකම්. ඒකේ coefficient එක <3/>.',
  '<1>Kinetic (sliding) friction</1> acts once the surfaces slide. It is roughly constant, and usually a little lower than the static maximum: <2/>.':
    '<1>Kinetic (ලිස්සන) friction</1> වැඩ කරන්නේ surfaces ලිස්සන්න ගත්තාම. ඒක එකම අගයක් වගේ, සාමාන්‍යයෙන් static උපරිමයට වඩා ටිකක් අඩුයි: <2/>.',
  'In a clutch, a fully <1>engaged</1> clutch is a static-friction problem: the faces are locked together. A <2>slipping</2> clutch, during take-off or when overloaded, is a kinetic-friction problem.':
    'Clutch එකක් සම්පූර්ණයෙන් <1>engaged</1> නම් ඒක static-friction ගැටලුවක්: faces එකට lock වෙලා. ගමන පටන් ගද්දී හරි overload වෙද්දී හරි <2>ලිස්සන</2> clutch එකක් kinetic-friction ගැටලුවක්.',
  'Limiting friction': 'Limiting friction',
  'The maximum value static friction can reach is the <1>limiting friction</1>, <2/>. Below it, friction exactly balances the applied force and nothing moves. The moment the applied force exceeds it, sliding begins. Section D applies this idea to a clutch.':
    'Static friction එකට යන්න පුළුවන් උපරිම අගයට කියන්නේ <1>limiting friction</1>, <2/> කියලා. ඊට අඩුවෙන් friction එක දාන බලයට හරියටම සමාන වෙනවා, කිසි දෙයක් හෙල්ලෙන්නේ නැහැ. දාන බලය ඒක පැන්න ගමන් ලිස්සන්න පටන් ගන්නවා. මේ අදහස clutch එකකට යොදන හැටි කොටස D එකේ තියෙනවා.',
  'Friction force against applied force': 'දාන බලය අනුව friction force එක',
  'Illustrative values: μs = 0.40, μk = 0.32. Friction follows the applied force (green) until it reaches the limit μs·Fn; then the surfaces slide and friction drops to μk·Fn (amber).':
    'තේරුම් ගන්න දීපු අගයන්: μs = 0.40, μk = 0.32. Friction එක μs·Fn සීමාවට එනකම් දාන බලයත් එක්ක යනවා (කොළ පාට); ඊට පස්සේ surfaces ලිස්සලා friction එක μk·Fn ට බහිනවා (කහ පාට).',
  'Factors affecting the friction coefficient': 'Friction coefficient එකට බලපාන දේවල්',
  '<1>Material pair</1>: facing material against cast iron or steel.': '<1>Materials දෙක</1>: facing material එකයි cast iron හරි steel හරි එකයි.',
  '<1>Temperature</1>: most organic facings lose friction when very hot ("fade"); a slipping clutch can heat its faces by hundreds of degrees.':
    '<1>Temperature</1>: organic facings වැඩි හරියක් ගොඩක් රත් වුණාම friction එක අඩු වෙනවා ("fade"); ලිස්සන clutch එකකට ඒකේ faces degrees සිය ගාණකින් රත් කරන්න පුළුවන්.',
  '<1>Contamination</1>: oil or grease on a dry clutch lowers <2/> sharply and causes slip and judder.':
    '<1>කුණු වීම</1>: dry clutch එකක තෙල් හරි grease හරි ගෑවුණොත් <2/> ගොඩක් අඩු වෙලා, ලිස්සලා judder එනවා.',
  '<1>Surface condition</1>: glazing (a hard, polished layer from overheating) lowers <2/>; a new clutch needs bedding-in before reaching its design value.':
    '<1>Surface එකේ තත්ත්වය</1>: glazing (රත් වැඩි වෙලා හැදෙන තද, දිලිසෙන තට්ටුවක්) නිසා <2/> අඩු වෙනවා; අලුත් clutch එකක් design අගයට එන්න කලින් bed in වෙන්න ඕන.',
  '<1>Sliding speed and contact pressure</1>: <2/> varies somewhat with both; designers use a conservative value.':
    '<1>ලිස්සන speed එකයි contact pressure එකයි</1>: මේ දෙකත් එක්කම <2/> ටිකක් වෙනස් වෙනවා; designers ලා පාවිච්චි කරන්නේ ආරක්ෂිත පැත්තේ අගයක්.',
  '<1>Lubrication</1>: a wet clutch runs in oil and has a much lower coefficient.': '<1>තෙල්</1>: wet clutch එකක් දුවන්නේ තෙල් ඇතුළේ, ඒ නිසා coefficient එක ගොඩක් අඩුයි.',
  'Clutch friction materials': 'Clutch friction materials',
  'Typical ranges for teaching. Design values must come from the material manufacturer.':
    'ඉගෙනගන්න දීපු සාමාන්‍ය පරාස. Design කරන්න ගන්න අගයන් material එක හදන කෙනාගෙන්ම ගන්න ඕන.',
  Material: 'Material',
  Condition: 'තත්ත්වය',
  'Typical μ': 'සාමාන්‍ය μ',
  Notes: 'සටහන්',
  'Organic (resin-bonded fibres, woven or moulded)': 'Organic (resin වලින් අල්ලලා තියෙන fibres, woven හරි moulded හරි)',
  Dry: 'Dry',
  'Standard car facings; smooth engagement; fades when overheated.': 'සාමාන්‍ය car facings; සුමටව engage වෙනවා; රත් වැඩි වුණාම fade වෙනවා.',
  'Ceramic / cerametallic (sintered)': 'Ceramic / cerametallic (sintered)',
  'High heat resistance; sharp engagement; performance and heavy duty.': 'රස්නෙට හොඳට ඔරොත්තු දෙනවා; එකපාරට අල්ලනවා; performance සහ heavy duty.',
  'Sintered bronze or iron': 'Sintered bronze හරි iron හරි',
  'Durable, tolerates high temperature.': 'කල් පවතිනවා, වැඩි temperature වලට ඔරොත්තු දෙනවා.',
  'Aramid (Kevlar) composite': 'Aramid (Kevlar) composite',
  'Long life, smooth engagement.': 'ආයුෂ වැඩියි, සුමටව engage වෙනවා.',
  'Paper-based': 'Paper-based',
  'Wet (in oil)': 'Wet (තෙල් ඇතුළේ)',
  'Automatic transmissions, wet dual-clutch transmissions.': 'Automatic transmissions, wet dual-clutch transmissions.',
  'Sintered metal': 'Sintered metal',
  'Motorcycle and heavy-duty wet clutches.': 'Motorcycle සහ heavy-duty wet clutches.',

  // clutch/components/sections/SectionC.tsx
  'The clamping force that presses the clutch together comes from springs. Their combined force is the W in every torque calculation.':
    'Clutch එක තද කරන clamping force එක එන්නේ springs වලින්. හැම torque ගණනය කිරීමකම W කියන්නේ ඒවායේ එකතු වුණු බලය.',
  'Purpose of clutch springs': 'Clutch springs තියෙන්නේ මොකටද?',
  "The springs keep the clutch <1>engaged by default</1>. With the pedal released they push the pressure plate towards the flywheel, clamping the disc. The driver's pedal force works <2>against</2> the springs to disengage the clutch.":
    'Springs වලින් clutch එක <1>සාමාන්‍ය තත්ත්වයේදී engaged</1> කරලා තියාගන්නවා. Pedal එක අතහැරලා තියෙද්දී ඒවා pressure plate එක flywheel එක පැත්තට තල්ලු කරලා disc එක තද කරනවා. Clutch එක disengage කරන්න රියදුරා pedal එකට දෙන බලය වැඩ කරන්නේ springs වලට <2>විරුද්ධව</2>.',
  'How springs generate clamping force': 'Springs වලින් clamping force එක හැදෙන හැටි',
  'During assembly the springs are compressed between the clutch cover (bolted to the flywheel) and the pressure plate. A compressed spring pushes back. Because the cover cannot move, the reaction acts on the pressure plate as an axial force towards the flywheel — the <1>axial clamping force</1> <2/>.':
    'හයි කරද්දී springs, clutch cover එකයි (flywheel එකට bolt කරලා) pressure plate එකයි අතර තද වෙනවා. තද වුණු spring එකක් ආපහු තල්ලු කරනවා. Cover එකට හෙල්ලෙන්න බැරි නිසා, ප්‍රතික්‍රියාව pressure plate එක උඩ flywheel එක පැත්තට axial බලයක් විදිහට වැඩ කරනවා — ඒ තමයි <1>axial clamping force</1> <2/>.',
  "Linear spring (Hooke's law)": "Linear spring (Hooke's law)",
  'F s equals k times x': 'F s සමානයි k ගුණ x',
  'Spring stiffness (spring rate)': 'Spring stiffness (spring rate)',
  'Spring compression from its free length': 'Free length එකේ ඉඳන් spring එක තද වුණු ප්‍රමාණය',
  'The spring is linear: force is proportional to compression.': 'Spring එක linear: බලය compression එකට සමානුපාතිකයි.',
  'The spring is within its elastic range (not coil-bound or permanently set).': 'Spring එක elastic පරාසය ඇතුළේ (coil-bound වෙලා හරි ස්ථිරවම නැමිලා හරි නැහැ).',
  'The more a spring is compressed, the harder it pushes. The stiffness k tells you how many newtons of force each millimetre (or metre) of compression produces.':
    'Spring එක තද වෙන තරමට වැඩියෙන් තල්ලු කරනවා. Stiffness k එකෙන් කියන්නේ compression එකේ හැම millimetre එකකින්ම (නැත්නම් metre එකකින්ම) newtons කීයක බලයක් එනවද කියන එක.',
  'Keep the units matched. <1/> in N/mm times <2/> in mm gives newtons directly. <3/> in N/mm times <4/> in m gives an answer 1000 times too small. If in doubt, convert both to SI first: <5/>.':
    'Units ගළපගන්න. N/mm වලින් <1/>, mm වලින් <2/> ගුණ කළාම කෙළින්ම newtons එනවා. N/mm වලින් <3/>, m වලින් <4/> ගුණ කළොත් උත්තරය 1000 ගුණයක් අඩුවෙන් එනවා. සැකයි නම් මුලින්ම දෙකම SI වලට හරවන්න: <5/>.',
  'Multiple springs working together': 'Springs කිහිපයක් එකට වැඩ කරන හැටි',
  'A coil-spring clutch has several springs (often 6 to 12) spaced evenly around the pressure plate. They all push on the same plate, side by side — they act <1>in parallel</1>, so their forces add.':
    'Coil-spring clutch එකක pressure plate එක වටේ එක වගේ දුරින් springs කිහිපයක් (බොහෝවිට 6 ඉඳන් 12) තියෙනවා. ඔක්කොම එකම plate එක ළඟ ළඟ තල්ලු කරනවා — ඒවා වැඩ කරන්නේ <1>parallel</1>, ඒ නිසා බල එකතු වෙනවා.',
  'F total equals the sum of all spring forces; for N identical springs, N times k times x':
    'F total සමානයි හැම spring force එකකම එකතුවට; එක වගේ springs N කට, N ගුණ k ගුණ x',
  'Total spring force on the pressure plate': 'Pressure plate එකට එන මුළු spring force එක',
  'Force of each individual spring': 'හැම spring එකකම වෙන වෙනම force එක',
  'All springs act parallel to the shaft axis on the same pressure plate.': 'හැම spring එකක්ම shaft එකට සමාන්තරව එකම pressure plate එක තල්ලු කරනවා.',
  'For the second form, every spring has the same stiffness and the same compression.': 'දෙවෙනි සූත්‍රයට, හැම spring එකකම stiffness එකයි compression එකයි එකම වෙන්න ඕන.',
  'Linear springs (see the diaphragm-spring note below).': 'Linear springs (යට තියෙන diaphragm-spring සටහන බලන්න).',
  'With the clutch engaged and the pedal released, the total spring force is the axial clamping force: <1/>.':
    'Clutch එක engaged, pedal එක අතහැරලා තියෙද්දී, මුළු spring force එක තමයි axial clamping force එක: <1/>.',
  'Nine identical springs, each <1/>, compressed <2/>: one spring gives <3/>, and all nine give <4/>.':
    'එක වගේ springs නවයක්, හැම එකක්ම <1/>, <2/> ක් තද කරලා: එක spring එකකින් <3/>, නවයෙන්ම <4/>.',
  'Individual force and total force': 'එක spring එකක බලයයි මුළු බලයයි',
  '<1>Individual spring force</1> <2/> is what one spring exerts. It is used to choose and check a single spring.':
    '<1>එක spring එකක force එක</1> <2/> කියන්නේ එක spring එකකින් එන බලය. එක spring එකක් තෝරන්නයි පරීක්ෂා කරන්නයි පාවිච්චි වෙනවා.',
  '<1>Total spring force</1> <2/> is the sum over all springs. It is the clamping force <3/> that goes into the torque and pressure equations.':
    '<1>මුළු spring force එක</1> <2/> කියන්නේ හැම spring එකකම එකතුව. Torque සහ pressure equations වලට යන clamping force <3/> එක ඒක තමයි.',
  'Compression, wear and the diaphragm spring': 'Compression, ගෙවීම සහ diaphragm spring එක',
  "As the friction facings wear thinner, the pressure plate moves closer to the flywheel and the springs <1>extend</1>. Their compression <2/> falls, so a coil spring's force <3/> falls too — a worn coil-spring clutch clamps less and may start to slip.":
    'Friction facings ගෙවිලා තුනී වෙද්දී pressure plate එක flywheel එකට ළං වෙනවා, springs <1>දිග ඇරෙනවා</1>. ඒවායේ compression <2/> එක අඩු වෙනවා, ඒ නිසා coil spring එකක force <3/> එකත් අඩු වෙනවා — ගෙවුණු coil-spring clutch එකක් තද වෙන්නේ අඩුවෙන්, ලිස්සන්න පටන් ගන්නත් පුළුවන්.',
  'F_s = kx': 'F_s = kx',
  'Almost every modern car uses a <1>diaphragm spring</1>: a conical steel disc (a Belleville spring) with radial fingers. Its force–deflection curve is <2>non-linear</2>: force rises to a peak and then falls. Designers set the installed position just past the peak, so wear moves the operating point towards the peak and clamping force stays almost constant. Pressing the pedal moves the spring further over the falling side of its curve, so the pedal becomes lighter as the clutch is released.':
    'අද තියෙන cars ඔක්කොම වගේ පාවිච්චි කරන්නේ <1>diaphragm spring</1> එකක්: radial fingers තියෙන, කේතු හැඩ steel disc එකක් (Belleville spring එකක්). ඒකේ force–deflection curve එක <2>non-linear</2>: බලය උපරිමයකට වැඩි වෙලා ඊට පස්සේ අඩු වෙනවා. Designers ලා spring එක හයි කරන්නේ උපරිමය පැනලා ටිකක් එහායින්. ඒ නිසා ගෙවෙද්දී operating point එක උපරිමය පැත්තට යනවා, clamping force එක එකම වගේ තියෙනවා. Pedal එක ඔබද්දී spring එක curve එකේ අඩු වෙන පැත්තේ තව එහාට යනවා, ඒ නිසා clutch එක release වෙද්දී pedal එක සැහැල්ලු වෙනවා.',
  'Parallel coil springs and spring characteristics': 'Parallel coil springs සහ spring characteristics',
  'Normalised, illustrative curves. Both springs give the same clamping force when new; after the same facing wear the coil-spring force drops by more than a third while the diaphragm-spring force barely changes.':
    'තේරුම් ගන්න ඇඳපු, normalised curves. අලුත් වෙලාවේ springs දෙකෙන්ම එන්නේ එකම clamping force එක; එකම ප්‍රමාණයක් facing එක ගෙවුණාම coil-spring force එක තුනෙන් එකකටත් වඩා අඩු වෙනවා, diaphragm-spring force එක වෙනස් වෙන්නේ නැති තරම්.',
  'Limits of the linear equations': 'Linear equations වල සීමා',
  "<1/> and <2/> assume linear springs. They describe coil springs well but <3>do not</3> describe a diaphragm spring, whose force must be read from the manufacturer's force–deflection curve at the installed height. In every torque calculation, what matters is the actual clamping force <4/> at the operating point.":
    '<1/> සහ <2/> ලියන්නේ springs linear කියලා හිතලා. ඒවා coil springs වලට හොඳට ගැළපෙනවා, ඒත් diaphragm spring එකකට <3>ගැළපෙන්නේ නැහැ</3>. ඒකේ බලය, හයි කරපු උසේදී manufacturer ගේ force–deflection curve එකෙන් කියවන්න ඕන. හැම torque ගණනය කිරීමකම වැදගත් වෙන්නේ operating point එකේ ඇත්ත clamping force <4/> එක.',

  // clutch/components/sections/SectionD.tsx
  'A clutch holds until the friction it needs is greater than the friction it can provide. That maximum is the limiting friction force.':
    'Clutch එකක් අල්ලගෙන ඉන්නේ, ඒකට ඕන friction එක ඒකට දෙන්න පුළුවන් friction එකට වඩා වැඩි වෙනකම්. ඒ උපරිමය තමයි limiting friction force එක.',
  'Normal force in a clutch': 'Clutch එකක normal force එක',
  'At each friction face, the force pressing the surfaces together is the axial clamping force from the springs. The faces are perpendicular to the shaft, so the clamping force is the <1>normal force</1>: <2/>.':
    'හැම friction face එකකම surfaces තද කරන බලය කියන්නේ springs වලින් එන axial clamping force එක. Faces තියෙන්නේ shaft එකට ලම්බකව, ඒ නිසා clamping force එක තමයි <1>normal force</1> එක: <2/>.',
  'The disc is clamped <1>between</1> the flywheel and the pressure plate. The spring force passes through the pressure plate, through the disc and into the flywheel — the same force acts in series through both faces. So each face carries the <2>full</2> clamping force <3/>; the force is not shared or halved between the faces.':
    'Disc එක තද වෙන්නේ flywheel එකයි pressure plate එකයි <1>අතර</1>. Spring force එක pressure plate එක හරහා, disc එක හරහා flywheel එකට යනවා — එකම බලය series විදිහට faces දෙකෙන්ම යනවා. ඒ නිසා හැම face එකක්ම <2>සම්පූර්ණ</2> clamping force <3/> එක දරනවා; බලය faces අතර බෙදෙන්නේවත් භාග වෙන්නේවත් නැහැ.',
  'Limiting friction force at one interface': 'එක interface එකක limiting friction force එක',
  'Limiting friction force (per interface)': 'Limiting friction force (එක interface එකකට)',
  'F limit equals mu times F n': 'F limit සමානයි mu ගුණ F n',
  'Maximum friction force one interface can develop before slipping': 'ලිස්සන්න කලින් එක interface එකකට දෙන්න පුළුවන් උපරිම friction force එක',
  'Coefficient of friction (static, for the holding limit)': 'Coefficient of friction (static, අල්ලගෙන ඉන්න සීමාවට)',
  'Normal force on the interface = clamping force W': 'Interface එකේ normal force එක = clamping force W',
  'Coulomb friction with a constant μ over the face.': 'Coulomb friction, face එක පුරාම μ එකම අගයක්.',
  'The full clamping force acts on the interface.': 'Interface එකේ වැඩ කරන්නේ සම්පූර්ණ clamping force එක.',
  'This is the largest tangential (sliding-direction) force one pair of surfaces can transmit. It is a <1>force</1>, in newtons. It is not yet a torque: friction is spread over the ring-shaped face, at different radii. Sections F and G turn it into a torque using the mean radius.':
    'මේක surfaces ජෝඩුවකට යවන්න පුළුවන් වැඩිම tangential (ලිස්සන දිශාවට) බලය. මේක <1>බලයක්</1>, newtons වලින්. තාම torque එකක් නෙවෙයි: friction එක ring හැඩ face එක පුරා, වෙනස් radii වල පැතිරිලා තියෙනවා. කොටස් F සහ G වලින් mean radius එක පාවිච්චි කරලා මේක torque එකක් කරනවා.',
  'Per interface and total capacity': 'එක interface එකකටයි මුළු capacity එකයි',
  'A clutch with <1/> friction interfaces can develop <2/> at <3>each</3> of them. The total friction capacity, expressed as an equivalent tangential force, is therefore <4/>.':
    'Friction interfaces <1/> ක් තියෙන clutch එකකට <3>හැම</3> එකකින්ම <2/> ක් දෙන්න පුළුවන්. ඒ නිසා මුළු friction capacity එක, සමාන tangential බලයක් විදිහට ලිව්වොත්, <4/>.',
  'Example: μ = 0.3, W = 4000 N, n = 2': 'උදාහරණය: μ = 0.3, W = 4000 N, n = 2',
  'Limiting friction force, one interface': 'Limiting friction force, එක interface එකක්',
  'Total friction capacity, all interfaces': 'මුළු friction capacity එක, හැම interface එකක්ම',
  'Torque capacity (Section G)': 'Torque capacity (කොටස G)',
  'force × mean radius, in N·m': 'බලය × mean radius, N·m වලින්',
  'Two wrong ideas cancel out only by luck: halving <1/> because "there are two faces", or using <2/> as the normal force. The correct picture is: the <3>same</3> force <4/> on each face, and <5/> faces each contributing <6/>.':
    'වැරදි අදහස් දෙකක් එකිනෙකට කැපිලා හරි උත්තරයක් එන්නේ වාසනාවට විතරයි: "faces දෙකක් තියෙනවා" කියලා <1/> භාග කරන එක, නැත්නම් normal force එකට <2/> ගන්න එක. හරි විදිහ: හැම face එකකම <3>එකම</3> බලය <4/>, faces <5/> න් හැම එකකින්ම <6/> එනවා.',
  'Conditions for clutch slipping': 'Clutch එක ලිස්සන තත්ත්ව',
  'The clutch holds while the friction it <1>needs</1> is less than the friction it can <2>provide</2>. In terms of torque:':
    'Clutch එකට <1>ඕන</1> friction එක, ඒකට <2>දෙන්න පුළුවන්</2> friction එකට වඩා අඩු වෙනකම් ඒක අල්ලගෙන ඉන්නවා. Torque වලින් කිව්වොත්:',
  '<1/> — static friction holds; no slip.': '<1/> — static friction එකෙන් අල්ලගෙන ඉන්නවා; ලිස්සන්නේ නැහැ.',
  '<1/> — at the limit; any increase causes slip.': '<1/> — හරියටම සීමාවේ; පොඩ්ඩක් වැඩි වුණත් ලිස්සනවා.',
  '<1/> — the faces slide. Friction drops to the kinetic value and the clutch slips, generating heat.':
    '<1/> — faces ලිස්සනවා. Friction එක kinetic අගයට බහිනවා, clutch එක ලිස්සලා රස්නෙ හැදෙනවා.',
  'Slip also happens in service when capacity falls: oil-contaminated or glazed facings (lower μ), weak or worn springs (lower W), a misadjusted release system that keeps the bearing pressing on the fingers (lower W), or overheating.':
    'පාවිච්චි කරද්දී capacity එක අඩු වුණාමත් ලිස්සනවා: තෙල් ගෑවුණු හරි glaze වුණු හරි facings (μ අඩුයි), දුර්වල හරි ගෙවුණු හරි springs (W අඩුයි), වැරදියට adjust කරපු release system එකක් නිසා bearing එක දිගටම fingers ඔබන එක (W අඩුයි), නැත්නම් රත් වැඩි වීම.',
  'Effect of increasing the clamping force': 'Clamping force එක වැඩි කළාම මොකද වෙන්නේ?',
  'Limiting friction is directly proportional to <1/>: double the clamping force and the friction capacity doubles. But a stronger spring also means a heavier pedal, more load on the release bearing and its thrust surfaces, higher surface pressure on the facings (Section H) and more aggressive engagement. Clamping force is therefore chosen to give the required capacity with a sensible safety factor, not simply made as large as possible.':
    'Limiting friction එක <1/> ට කෙළින්ම සමානුපාතිකයි: clamping force එක දෙගුණ කළොත් friction capacity එකත් දෙගුණයි. ඒත් තද spring එකක් කියන්නේ බර pedal එකක්, release bearing එකටයි ඒක තල්ලු වෙන surfaces වලටයි වැඩි load එකක්, facings වලට වැඩි surface pressure එකක් (කොටස H), එකපාරට අල්ලන clutch එකක්. ඒ නිසා clamping force එක තෝරන්නේ සාධාරණ safety factor එකක් එක්ක ඕන capacity එක එන්න මිසක් පුළුවන් තරම් ලොකු කරන්න නෙවෙයි.',

  // clutch/components/sections/SectionE.tsx
  'Friction surface area': 'Friction surface area',
  'A clutch facing is a ring, not a full circle. Its area sets the surface pressure, wear rate and heat load.':
    'Clutch facing එකක් කියන්නේ ring එකක්, සම්පූර්ණ වටයක් නෙවෙයි. Surface pressure, ගෙවෙන වේගය සහ heat load තීරණය වෙන්නේ ඒකේ area එකෙන්.',
  'Radius and diameter': 'Radius සහ diameter',
  'The <1>radius</1> <2/> is measured from the centre of the disc to an edge.': '<1>Radius</1> <2/> එක මනින්නේ disc එකේ මැද ඉඳන් කෙළවරකට.',
  'The <1>diameter</1> <2/> is measured from edge to edge, straight through the centre: <3/>.':
    '<1>Diameter</1> <2/> එක මනින්නේ මැද හරහා කෙළින්ම කෙළවරේ ඉඳන් කෙළවරට: <3/>.',
  'To convert a diameter to a radius, halve it: <1/>. A disc with <2/> has <3/>.': 'Diameter එකක් radius එකක් කරන්න දෙකෙන් බෙදන්න: <1/>. <2/> තියෙන disc එකක <3/>.',
  'Clutch sizes are usually quoted as diameters ("a 250 mm clutch"), while the formulas were derived with radii. Most calculation errors in clutch problems come from using a diameter where a radius belongs, or halving twice.':
    'Clutch sizes සාමාන්‍යයෙන් කියන්නේ diameters වලින් ("250 mm clutch එකක්"), ඒත් සූත්‍ර හදලා තියෙන්නේ radii වලින්. Clutch ගැටලුවල වැඩි වැරදි හරියක් එන්නේ radius එකක් ඕන තැනට diameter එකක් දාන එකෙන්, නැත්නම් දෙපාරක් දෙකෙන් බෙදන එකෙන්.',
  'One annular friction face': 'එක annular friction face එකක්',
  'The facing occupies the ring between the inner and outer radius. The centre carries the hub, splines and damper springs and has no facing material.':
    'Facing එක තියෙන්නේ inner සහ outer radius අතර ring එකේ. මැද තියෙන්නේ hub, splines සහ damper springs, එතන facing material නැහැ.',
  'Why the friction surface is annular': 'Friction surface එක annular (ring එකක්) වෙන්නේ ඇයි?',
  '<1>Space for the hub.</1> The centre of the disc holds the splined hub and torsional damper springs; there is no room for facing material.':
    '<1>Hub එකට ඉඩ.</1> Disc එකේ මැද splined hub එකයි torsional damper springs ටිකයි තියෙනවා; facing material එකකට ඉඩක් නැහැ.',
  '<1>Little torque near the centre.</1> Torque is force × radius. Friction near the centre acts on a tiny lever arm and adds almost no torque, but it would still add area to wear and heat.':
    '<1>මැද ළඟ torque එක නැති තරම්.</1> Torque කියන්නේ බලය × radius. මැද ළඟ friction එක වැඩ කරන්නේ ගොඩක් කෙටි lever arm එකක, ඒ නිසා එකතු වෙන torque එක නැති තරම්. ඒත් ගෙවෙන, රත් වෙන area එකක් එකතු වෙනවා.',
  '<1>More even wear.</1> Sliding speed is proportional to radius. A narrow ring keeps the speed difference between inner and outer edges small, so the facing wears more evenly.':
    '<1>එක විදිහට ගෙවීම.</1> ලිස්සන speed එක radius එකට සමානුපාතිකයි. Ring එක පටු වුණාම ඇතුළු සහ පිට කෙළවරවල speed වෙනස අඩුයි, ඒ නිසා facing එක එක විදිහට ගෙවෙනවා.',
  'Calculating the area of one friction face': 'එක friction face එකක area එක ගණනය කරන හැටි',
  'The area of a ring is the area of the outer circle minus the area of the hole: <1/>.':
    'Ring එකක area එක කියන්නේ පිට වටයේ area එකෙන් hole එකේ area එක අඩු කළාම එන එක: <1/>.',
  'Annular friction area — from radii': 'Annular friction area — radii වලින්',
  'A f equals pi times the quantity R o squared minus R i squared': 'A f සමානයි pi ගුණ, R o වර්ගයෙන් R i වර්ගය අඩු කළාම එන අගය',
  'Outer radius of the facing': 'Facing එකේ outer radius එක',
  'Inner radius of the facing': 'Facing එකේ inner radius එක',
  'The facing is a complete flat ring. Grooves, rivet holes and segment gaps reduce the real contact area.':
    'Facing එක සම්පූර්ණ, පැතලි ring එකක්. Grooves, rivet holes සහ segment අතර ඉඩ නිසා ඇත්තටම ගෑවෙන area එක අඩු වෙනවා.',
  'Ri < Ro.': 'Ri < Ro.',
  'Annular friction area — from diameters': 'Annular friction area — diameters වලින්',
  'A f equals pi over 4 times the quantity D o squared minus D i squared': 'A f සමානයි pi බෙදීම 4, ගුණ D o වර්ගයෙන් D i වර්ගය අඩු කළාම එන අගය',
  'Outer diameter of the facing': 'Facing එකේ outer diameter එක',
  'Inner diameter of the facing': 'Facing එකේ inner diameter එක',
  'This is the same equation with <1/> substituted: <2/>. Use one form or the other — never put diameters into the radius form.':
    'මේක <1/> දාලා ලියපු එකම equation එක: <2/>. එකක් හරි අනිත් එක හරි පාවිච්චි කරන්න — radius සූත්‍රයට කවදාවත් diameters දාන්න එපා.',
  '<1/>, <2/>: <3/>, which is <4/>.': '<1/>, <2/>: <3/>, ඒ කියන්නේ <4/>.',
  'Area unit conversion': 'Area units හරවන හැටි',
  'Area units convert with the <1>square</1> of the length factor: <2/>. Dividing mm² by 1000 is wrong — divide by 1 000 000.':
    'Area units හැරවෙන්නේ දිග හරවන ගුණකයේ <1>වර්ගයෙන්</1>: <2/>. mm² 1000 න් බෙදන එක වැරදියි — 1 000 000 න් බෙදන්න.',
  'One face or both faces?': 'එක face එකක්ද, දෙකමද?',
  'A clutch disc has a facing on each side, but each face carries the full clamping force. When calculating <1>average pressure</1> (Section H), use the area of <2>one</2> face. Notice also that area does not appear in the torque equation: for a given clamping force, a bigger area lowers the pressure, wear rate and temperature, but does not by itself raise the torque.':
    'Clutch disc එකක දෙපැත්තේම facing තියෙනවා, ඒත් හැම face එකක්ම සම්පූර්ණ clamping force එක දරනවා. <1>Average pressure</1> එක ගණනය කරද්දී (කොටස H) <2>එක</2> face එකක area එක පාවිච්චි කරන්න. Torque equation එකේ area එක නැති එකත් බලන්න: එකම clamping force එකට area එක ලොකු වුණාම pressure, ගෙවෙන වේගය සහ temperature අඩු වෙනවා, ඒත් ඒකෙන් විතරක් torque එක වැඩි වෙන්නේ නැහැ.',

  // clutch/components/sections/SectionExamples.tsx
  'Worked examples': 'විසඳපු උදාහරණ',
  'Exam-style problems covering every calculation in the lesson. Try each one on paper first, then open the solution to check your method as well as your answer.':
    'මේ පාඩමේ හැම ගණනය කිරීමකටම විභාගවල වගේ ගැටලු. මුලින්ම හැම එකක්ම කොළයක කරලා බලන්න. ඊට පස්සේ විසඳුම ඇරලා උත්තරය විතරක් නෙවෙයි, කරපු විදිහත් බලන්න.',
  'Every solution follows the same seven steps as the workbench: given data (converted to SI), what is required, the formula, substitution, calculation, the final answer and what it means. The numbers are produced by the same tested functions as the workbench.':
    'හැම විසඳුමක්ම යන්නේ workbench එකේ වගේ එකම පියවර හතෙන්: දීලා තියෙන අගයන් (SI වලට හරවලා), හොයන්න ඕන දේ, සූත්‍රය, අගයන් දාන එක, ගණනය කිරීම, අවසාන උත්තරය, ඒකේ තේරුම. ඉලක්කම් එන්නෙත් workbench එකේ වගේ test කරපු functions වලින්මයි.',
  'Example {1}': 'උදාහරණය {1}',

  // clutch/components/sections/SectionF.tsx
  'Friction acts all over the ring, from the inner to the outer edge. The mean effective radius is the single radius at which the total friction force would give the same torque.':
    'Friction එක වැඩ කරන්නේ ring එකේ ඇතුළු කෙළවරේ ඉඳන් පිට කෙළවරට මුළු ring එක පුරා. Mean effective radius කියන්නේ, මුළු friction force එකම එතන වැඩ කළොත් එකම torque එක එන, ඒ එක radius එක.',
  'Why the mean radius matters': 'Mean radius එක වැදගත් ඇයි?',
  'Torque is force multiplied by radius. Friction at the outer edge of a facing has a long lever arm; friction at the inner edge, a short one. To use the simple equation <1/>, we need the radius <2/> at which the whole friction force <3/> can be imagined to act. Its value depends on how pressure is spread across the face — and that leads to two standard assumptions.':
    'Torque කියන්නේ බලය radius එකෙන් වැඩි කළාම එන එක. Facing එකේ පිට කෙළවරේ friction එකට lever arm එක දිගයි; ඇතුළු කෙළවරේ එකට කෙටියි. <1/> කියන සරල equation එක පාවිච්චි කරන්න නම්, මුළු friction force <3/> එකම වැඩ කරනවා කියලා හිතන්න පුළුවන් radius <2/> එක ඕන. ඒක තීරණය වෙන්නේ face එක පුරා pressure එක පැතිරෙන හැටි අනුව — එතනින් සම්මත උපකල්පන දෙකක් එනවා.',
  'Where the formulas come from': 'සූත්‍ර එන්නේ කොහෙන්ද?',
  'Divide the face into thin rings of radius <1/> and width <2/>. Each ring has area <3/>, carries a normal force <4/> and a friction force <5/>, which acts at radius <6/>. Adding up all the rings:':
    'Face එක, radius <1/>, පළල <2/> වෙන තුනී rings වලට බෙදන්න. හැම ring එකකම area එක <3/>, normal force එක <4/>, friction force එක <5/>, ඒක වැඩ කරන්නේ radius <6/> එකේ. හැම ring එකක්ම එකතු කළාම:',
  'W is the integral of p times 2 pi r d r; T is the integral of mu p 2 pi r squared d r; R m equals T over mu W':
    'W කියන්නේ p ගුණ 2 pi r d r වල integral එක; T කියන්නේ mu p 2 pi r වර්ග d r වල integral එක; R m සමානයි T බෙදීම mu W',
  'Everything now depends on the pressure <1/> at each radius.': 'දැන් ඔක්කොම තීරණය වෙන්නේ හැම radius එකකම pressure <1/> එක අනුව.',
  '1. Uniform pressure theory': '1. Uniform pressure theory',
  'Assume the pressure is the <1>same at every radius</1>: <2/>. This fits a <3>new</3> clutch with flat, rigid plates and evenly distributed spring force. Doing the integrals gives:':
    '<1>හැම radius එකකම pressure එක එකයි</1> කියලා ගන්න: <2/>. මේක පැතලි, නැමෙන්නේ නැති plates තියෙන, spring force එක එක විදිහට බෙදුණු <3>අලුත්</3> clutch එකකට ගැළපෙනවා. Integrals කළාම එන්නේ:',
  'Mean radius — uniform pressure': 'Mean radius — uniform pressure',
  'R m equals two thirds of R o cubed minus R i cubed over R o squared minus R i squared':
    'R m සමානයි තුනෙන් දෙකක් ගුණ, R o ඝනයෙන් R i ඝනය අඩු කරපු අගය බෙදීම R o වර්ගයෙන් R i වර්ගය අඩු කරපු අගය',
  'Outer and inner radius of the facing': 'Facing එකේ outer සහ inner radius',
  'Outer and inner diameter of the facing': 'Facing එකේ outer සහ inner diameter',
  'Pressure is constant over the whole face.': 'මුළු face එක පුරාම pressure එක එකයි.',
  'Typically applied to a new, unworn clutch.': 'සාමාන්‍යයෙන් යොදන්නේ අලුත්, ගෙවිලා නැති clutch එකකට.',
  'The diameter form already contains the halving: substituting <1/> turns <2/> into <3/>. The result is still a <4>radius</4>.':
    'Diameter සූත්‍රයේ දෙකෙන් බෙදන එක දැනටමත් ඇතුළත්: <1/> දැම්මාම <2/> කියන එක <3/> වෙනවා. ප්‍රතිඵලය තාම <4>radius</4> එකක්.',
  '2. Uniform wear theory': '2. Uniform wear theory',
  'Wear depends on pressure and sliding distance. Sliding speed is proportional to radius, so if pressure were uniform, the outer edge would wear faster. As it wears it stands slightly back and carries less load, shifting pressure inwards. After <1>bedding-in</1>, the face settles where wear is the same everywhere. That requires the product of pressure and radius to be constant:':
    'ගෙවෙන එක pressure එකයි ලිස්සන දුරයි මත රඳා පවතිනවා. ලිස්සන speed එක radius එකට සමානුපාතිකයි, ඒ නිසා pressure එක එක විදිහට තිබුණා නම් පිට කෙළවර වේගයෙන් ගෙවෙනවා. ගෙවෙද්දී ඒක ටිකක් පිටිපස්සට ගිහින් load එක අඩුවෙන් දරනවා, pressure එක ඇතුළට යනවා. <1>Bedding-in</1> වුණාට පස්සේ, හැම තැනම එක විදිහට ගෙවෙන තැනට face එක හැඩ ගැහෙනවා. ඒකට pressure එකයි radius එකයි ගුණ කළාම එන අගය එකම වෙන්න ඕන:',
  'p times r equals a constant C, so p of r equals C over r': 'p ගුණ r සමානයි නොවෙනස් අගයක් C ට, ඒ නිසා p of r සමානයි C බෙදීම r',
  'Doing the integrals with this pressure gives a simpler result:': 'මේ pressure එකෙන් integrals කළාම තව සරල ප්‍රතිඵලයක් එනවා:',
  'Mean radius — uniform wear': 'Mean radius — uniform wear',
  'R m equals R o plus R i over 2': 'R m සමානයි R o එකතු R i, බෙදීම 2',
  'The clutch has bedded in so wear is uniform across the face (p·r constant).': 'Clutch එක bed in වෙලා, ඒ නිසා face එක පුරා එක විදිහට ගෙවෙනවා (p·r එකම අගයක්).',
  'Used for worn-in clutches and as the standard design case.': 'හැඩ ගැහුණු clutches වලටයි, සම්මත design එකටයි පාවිච්චි වෙනවා.',
  'This is simply the arithmetic mean of the two radii. In diameter form, the average of the diameters is a diameter, so it is halved again: <1/>.':
    'මේක radii දෙකේ සරල සාමාන්‍යය විතරයි. Diameters වලින් නම්, diameters වල සාමාන්‍යයත් diameter එකක්, ඒ නිසා ආයෙත් දෙකෙන් බෙදනවා: <1/>.',
  'Comparing the two theories': 'Theories දෙක සසඳමු',
  'Uniform pressure always gives the <1>larger</1> mean radius, because it puts relatively more load at the outer edge. Uniform wear puts more load at the inner edge, so it gives a smaller radius and therefore a smaller, <2>more conservative</2> torque. Most clutch designs are checked with uniform wear: a clutch spends nearly all of its life bedded in, and the lower estimate leaves a margin.':
    'Uniform pressure එකෙන් හැම වෙලාවෙම <1>ලොකු</1> mean radius එකක් එනවා, මොකද ඒකෙන් පිට කෙළවරට වැඩි load එකක් දෙනවා. Uniform wear එකෙන් ඇතුළු කෙළවරට වැඩි load එකක් දෙනවා, ඒ නිසා radius එක පොඩියි, torque එකත් අඩුයි — <2>වැඩියෙන් ආරක්ෂිත</2> පැත්තේ. Clutch designs වැඩි හරියක් පරීක්ෂා කරන්නේ uniform wear එකෙන්: clutch එකක් ඒකේ ආයුෂෙන් වැඩි හරියක් තියෙන්නේ bed in වෙලා, අඩු ඇස්තමේන්තුවෙන් ඉතුරුවකුත් ලැබෙනවා.',
  'Outer radius fixed at {1} mm (educational example). The theories agree closely for narrow rings.':
    'Outer radius එක {1} mm විදිහට තියාගෙන (ඉගෙනගන්න උදාහරණයක්). පටු rings වලදී theories දෙකේ උත්තර ගොඩක් ළඟයි.',
  'R<1>m</1> uniform pressure (mm)': 'R<1>m</1> uniform pressure (mm)',
  'R<1>m</1> uniform wear (mm)': 'R<1>m</1> uniform wear (mm)',
  Difference: 'වෙනස',
  'Local pressure across the face': 'Face එක පුරා pressure එක',
  'Reference clutch: Ro = 125 mm, Ri = 75 mm, W = 4000 N (educational example). Both distributions carry the same total force, so they have the same average pressure; the dashed lines mark the two mean radii.':
    'Reference clutch එක: Ro = 125 mm, Ri = 75 mm, W = 4000 N (ඉගෙනගන්න දීපු උදාහරණයක්). දෙකෙන්ම යන්නේ එකම මුළු බලය, ඒ නිසා average pressure එකත් එකයි; කඩ ඉරි වලින් mean radii දෙක පෙන්නනවා.',
  '<1>Uniform pressure</1>: new clutch; pressure constant; larger <2/>; slightly higher predicted torque.':
    '<1>Uniform pressure</1>: අලුත් clutch එකක්; pressure එක එකයි; <2/> ලොකුයි; ගණනය වෙන torque එක ටිකක් වැඩියි.',
  '<1>Uniform wear</1>: bedded-in clutch; <2/> constant, highest pressure at the inner edge; smaller <3/>; conservative torque. Preferred for design.':
    '<1>Uniform wear</1>: bed in වුණු clutch එකක්; <2/> එකම අගයක්, වැඩිම pressure එක ඇතුළු කෙළවරේ; <3/> පොඩියි; torque එක ආරක්ෂිත පැත්තේ. Design කරන්න මේක හොඳයි.',
  '<1/> is a radius. It must lie between <2/> and <3/>. If your answer is larger than the outer radius, you have almost certainly used diameters in a radius formula.':
    '<1/> කියන්නේ radius එකක්. ඒක <2/> ත් <3/> ත් අතර තියෙන්න ඕන. ඔයාගේ උත්තරය outer radius එකට වඩා ලොකු නම්, radius සූත්‍රයකට diameters දාලා කියන එක ෂුවර් වගේ.',

  // clutch/components/sections/SectionG.tsx
  'This is the central result of clutch theory: how much torque a clutch can transmit before it slips.':
    'Clutch theory එකේ මැද තියෙන ප්‍රතිඵලය මේක: ලිස්සන්න කලින් clutch එකකට කොච්චර torque එකක් යවන්න පුළුවන්ද?',
  'How a friction clutch transmits torque': 'Friction clutch එකක් torque එක යවන හැටි',
  'Engine torque turns the flywheel and pressure plate. The friction disc, clamped between them, is dragged along by friction at its faces; the disc turns the gearbox input shaft through its splined hub. At one face, the friction force is at most <1/> (Section D), and it acts — on average — at the mean radius <2/> (Section F). Force times radius is torque:':
    'Engine torque එකෙන් flywheel එකයි pressure plate එකයි කැරකෙනවා. ඒ දෙක අතර තද වුණු friction disc එක, faces වල friction එකෙන් ඒවාත් එක්ක ඇදෙනවා; disc එක splined hub එකෙන් gearbox input shaft එක කරකවනවා. එක face එකක friction force එක උපරිම <1/> (කොටස D), ඒක සාමාන්‍යයෙන් වැඩ කරන්නේ mean radius <2/> එකේ (කොටස F). බලය ගුණ radius කියන්නේ torque:',
  'Torque capacity of one friction interface': 'එක friction interface එකක torque capacity එක',
  'T equals mu times W times R m': 'T සමානයි mu ගුණ W ගුණ R m',
  'Torque capacity of one interface': 'එක interface එකක torque capacity එක',
  'Every friction interface in the clutch carries the same clamping force and contributes the same torque, so for the whole clutch:':
    'Clutch එකේ හැම friction interface එකකම එකම clamping force එක තියෙනවා, එකම torque එක එනවා. ඒ නිසා මුළු clutch එකට:',
  'T equals n times mu times W times R m': 'T සමානයි n ගුණ mu ගුණ W ගුණ R m',
  'Number of effective friction interfaces': 'වැඩ කරන friction interfaces ගාණ',
  'Mean effective friction radius (uniform pressure or uniform wear)': 'Mean effective friction radius (uniform pressure හරි uniform wear හරි)',
  'The same clamping force W acts through every interface (no friction losses on the splines of a multi-plate pack).':
    'හැම interface එකකම වැඩ කරන්නේ එකම clamping force W (multi-plate pack එකක splines වල friction losses නැහැ කියලා ගන්නවා).',
  'μ is the same at every interface.': 'හැම interface එකකම μ එකයි.',
  'All interfaces have the same inner and outer radii.': 'හැම interface එකකම inner සහ outer radii එකයි.',
  'R_m comes from the uniform-pressure or uniform-wear formula; state which one you used.':
    'R_m එන්නේ uniform-pressure හරි uniform-wear හරි සූත්‍රයෙන්; පාවිච්චි කළේ කොයි එකද කියලා ලියන්න.',
  'Torque capacity is <1>directly proportional</1> to each of the four quantities. Double any one of them and the capacity doubles.':
    'Torque capacity එක මේ රාශි හතරට <1>කෙළින්ම සමානුපාතිකයි</1>. ඒවායින් ඕනම එකක් දෙගුණ කළොත් capacity එකත් දෙගුණයි.',
  'Units: metres, not millimetres': 'Units: metres මිසක් millimetres නෙවෙයි',
  'With <1/> in newtons, <2/> must be in <3>metres</3> to give N·m. Using millimetres gives N·mm — an answer 1000 times too large. Convert first: <4/>.':
    '<1/> newtons වලින් නම්, N·m එන්න <2/> <3>metres</3> වලින් තියෙන්න ඕන. Millimetres දැම්මොත් එන්නේ N·mm — 1000 ගුණයක් ලොකු උත්තරයක්. මුලින්ම හරවන්න: <4/>.',
  'Determining n: friction interfaces, not plates': 'n හොයන හැටි: friction interfaces, plates නෙවෙයි',
  '<1/> counts the places where a <2>driving</2> surface (turning with the engine) rubs against a <3>driven</3> surface (turning with the gearbox). It is not the number of discs, and not the number of plates.':
    '<1/> කියන්නේ <2>driving</2> surface එකක් (engine එකත් එක්ක කැරකෙන) <3>driven</3> surface එකක (gearbox එකත් එක්ක කැරකෙන) ගෑවෙන තැන් ගාණ. ඒක discs ගාණත් නෙවෙයි, plates ගාණත් නෙවෙයි.',
  'List every member in the clamped stack, from the flywheel to the pressure plate.':
    'Flywheel එකේ ඉඳන් pressure plate එක වෙනකම්, තද වෙන stack එකේ හැම member එකක්ම ලියන්න.',
  'Mark each one as driving (flywheel, intermediate plates, pressure plate) or driven (discs with facings).':
    'හැම එකක්ම driving (flywheel, intermediate plates, pressure plate) ද driven (facings තියෙන discs) ද කියලා සලකුණු කරන්න.',
  'Count the contacts between a driving and a driven member. In a correctly alternating stack this is <1/>.':
    'Driving එකකුයි driven එකකුයි ගෑවෙන තැන් ගණන් කරන්න. හරියට මාරුවෙන් මාරුවට තියෙන stack එකක ඒක <1/>.',
  'Counting friction interfaces': 'Friction interfaces ගණන් කරන හැටි',
  'Each numbered line is one friction interface. A twin-plate clutch doubles the interfaces of a single-plate clutch with the same disc size and spring.':
    'අංකයක් දාපු හැම ඉරක්ම එක friction interface එකක්. Disc size එකයි spring එකයි එකම වුණත් twin-plate clutch එකක, single-plate එකක වගේ දෙගුණයක් interfaces තියෙනවා.',
  Construction: 'හැදිලා තියෙන හැටි',
  'Driven discs': 'Driven discs',
  'Single-plate dry clutch': 'Single-plate dry clutch',
  'Flywheel, pressure plate (2)': 'Flywheel, pressure plate (2)',
  'Flywheel, intermediate plate, pressure plate (3)': 'Flywheel, intermediate plate, pressure plate (3)',
  'Multi-plate pack, both ends driving': 'Multi-plate pack, දෙපැත්තම driving',
  '5 (end plates and 3 inner steel plates)': '5 (end plates සහ ඇතුළේ steel plates 3)',
  'Facings on one side only': 'Facings තියෙන්නේ එක පැත්තක විතරයි',
  'Some multi-plate packs use plates with friction material on one side only, or end plates whose outer face does not touch a moving part. Always count the <1>actual sliding contacts</1> in the drawing, not the number of discs. A face with nothing rubbing against it is not an interface.':
    'සමහර multi-plate packs වල friction material තියෙන්නේ plates වල එක පැත්තක විතරයි, නැත්නම් end plates වල පිට face එක කැරකෙන කොටසක ගෑවෙන්නේ නැහැ. හැම වෙලාවෙම discs ගාණ නෙවෙයි, පින්තූරයේ <1>ඇත්තටම ලිස්සන තැන්</1> ගණන් කරන්න. කිසිම දෙයක් ගෑවෙන්නේ නැති face එකක් interface එකක් නෙවෙයි.',
  'Single-plate and multi-plate capacity': 'Single-plate සහ multi-plate capacity',
  'Same disc (<1/>, uniform wear), same spring (<2/>), same facing (<3/>):': 'එකම disc එක (<1/>, uniform wear), එකම spring එක (<2/>), එකම facing එක (<3/>):',
  'Single-plate, <1/>: <2/>': 'Single-plate, <1/>: <2/>',
  'Twin-plate, <1/>: <2/>': 'Twin-plate, <1/>: <2/>',
  'What changes the torque capacity': 'Torque capacity එක වෙනස් කරන දේවල්',
  'How to increase it': 'වැඩි කරන විදිහ',
  'What limits it': 'සීමා කරන දේ',
  'Clamping force <1/>': 'Clamping force <1/>',
  'Stiffer or more compressed springs': 'වැඩියෙන් තද හරි වැඩියෙන් compress කරපු හරි springs',
  'Pedal effort, release-bearing load, surface pressure, harsh engagement': 'Pedal එකේ බර, release bearing එකේ load එක, surface pressure, එකපාරට අල්ලන එක',
  'Friction coefficient <1/>': 'Friction coefficient <1/>',
  'Different facing material': 'වෙනස් facing material එකක්',
  'Engagement smoothness, wear, fade when hot, cost': 'සුමටව අල්ලන එක, ගෙවීම, රත් වුණාම fade වීම, වියදම',
  'Mean radius <1/>': 'Mean radius <1/>',
  'Larger disc': 'ලොකු disc එකක්',
  'Flywheel and bell-housing size, rotating inertia (slower gear changes), burst speed':
    'Flywheel සහ bell-housing size, කැරකෙන inertia (gear මාරු වෙන්නේ හෙමින්), burst speed',
  'Interfaces <1/>': 'Interfaces <1/>',
  'More discs (twin- or multi-plate)': 'තව discs (twin-plate හරි multi-plate හරි)',
  'Length, cost, drag when disengaged, heat dissipation from inner plates': 'දිග, වියදම, disengage වෙලාවට drag, ඇතුළේ plates වලින් රස්නෙ එළියට යන එක',
  '<1/>: four levers, each linear. When torque must rise but the disc cannot get bigger, designers add interfaces — which is why motorcycles and high-torque trucks use multi-plate and twin-plate clutches.':
    '<1/>: වෙනස් කරන්න පුළුවන් දේවල් හතරක්, හැම එකක්ම linear. Torque එක වැඩි වෙන්න ඕන, ඒත් disc එක ලොකු කරන්න බැරි වෙලාවට designers ලා interfaces එකතු කරනවා — motorcycles සහ වැඩි torque තියෙන trucks වල multi-plate සහ twin-plate clutches තියෙන්නේ ඒකයි.',

  // clutch/components/sections/SectionH.tsx
  'Clutch surface pressure': 'Clutch surface pressure',
  'The clamping force is spread over the friction face. How hard it presses on each square millimetre decides how fast the facing wears and how hot it gets.':
    'Clamping force එක friction face එක පුරා පැතිරෙනවා. හැම වර්ග millimetre එකක්ම කොච්චර තදින් තද වෙනවද කියන එකෙන් facing එක ගෙවෙන වේගයයි රත් වෙන තරමයි තීරණය වෙනවා.',
  'Contact pressure and clamping force': 'Contact pressure සහ clamping force',
  '<1>Clamping force</1> <2/> is the total axial force, in newtons. <3>Contact pressure</3> <4/> is force per unit area, in pascals (N/m²) or N/mm². The same force spread over a larger area gives a lower pressure.':
    '<1>Clamping force</1> <2/> කියන්නේ මුළු axial බලය, newtons වලින්. <3>Contact pressure</3> <4/> කියන්නේ area එකකට යන බලය, pascals (N/m²) හරි N/mm² හරි වලින්. එකම බලය ලොකු area එකකට පැතිරුණාම pressure එක අඩුයි.',
  'p equals W over A f': 'p සමානයි W බෙදීම A f',
  'Average contact pressure on the face': 'Face එකේ average contact pressure එක',
  'Annular friction area of ONE face': 'එක face එකක annular friction area එක',
  'W acts on the full annular area of one face.': 'W වැඩ කරන්නේ එක face එකක සම්පූර්ණ annular area එකේ.',
  'Gives the average over the face, whatever the actual distribution.': 'ඇත්තටම pressure එක පැතිරිලා තියෙන්නේ කොහොම වුණත්, මේකෙන් එන්නේ face එකේ සාමාන්‍යය.',
  'Use the area of <1>one</1> face, because each face carries the full clamping force (Section D). Using the area of both faces would halve the answer and hide a pressure that is twice as high as you think.':
    '<1>එක</1> face එකක area එක පාවිච්චි කරන්න, මොකද හැම face එකක්ම සම්පූර්ණ clamping force එක දරනවා (කොටස D). Faces දෙකේම area එක දැම්මොත් උත්තරය භාගයක් වෙනවා, ඇත්තටම ඔයා හිතනවට වඩා pressure එක දෙගුණයක් කියලා පේන්නේ නැහැ.',
  'Pressure units': 'Pressure units',
  'N ÷ m² = Pa. N ÷ mm² = N/mm² = MPa. Since <1/>, <2/>. Keep force and area units matched: newtons with m² for Pa, newtons with mm² for N/mm².':
    'N ÷ m² = Pa. N ÷ mm² = N/mm² = MPa. <1/> නිසා <2/>. බලයේ units සහ area units ගළපගන්න: Pa ගන්න newtons එක්ක m², N/mm² ගන්න newtons එක්ක mm².',
  'Reference clutch, <1/>, <2/>: <3/> — about {1} kPa.': 'Reference clutch එක, <1/>, <2/>: <3/> — {1} kPa විතර.',
  'Area and pressure': 'Area සහ pressure',
  'Pressure is inversely proportional to area. For the same clamping force, a facing with twice the area runs at half the pressure. That is why a clutch with a large clamping force needs generous facings, even though area does not appear in the torque equation.':
    'Pressure එක area එකට ප්‍රතිලෝමව සමානුපාතිකයි. එකම clamping force එකට, දෙගුණයක area එකක් තියෙන facing එකක pressure එක භාගයයි. Torque equation එකේ area එක නැති වුණත්, ලොකු clamping force එකක් තියෙන clutch එකකට ලොකු facings ඕන වෙන්නේ ඒකයි.',
  'When surface pressure is too high': 'Surface pressure එක වැඩි වැඩි වුණාම',
  'Rapid facing wear and shorter clutch life.': 'Facing එක ඉක්මනට ගෙවෙනවා, clutch එකේ ආයුෂ අඩු වෙනවා.',
  'Higher local temperatures: hot spots, glazing, fade (loss of μ) and, in severe cases, cracked or warped plates.':
    'තැනින් තැන temperature එක වැඩි වෙනවා: hot spots, glazing, fade (μ අඩු වීම), දරුණු වුණොත් plates පැලෙන්න හරි ඇද වෙන්න හරි පුළුවන්.',
  'Crushing or breaking up of the facing material and loosening of rivets.': 'Facing material එක පොඩි වෙලා කැඩෙනවා, rivets ලිහිල් වෙනවා.',
  'Judder during engagement.': 'Engage වෙද්දී judder එනවා.',
  'Friction-material manufacturers publish a permissible pressure for each material. For organic dry car facings the average pressure is typically of the order of a few tenths of a N/mm² at most; always check the actual material limit.':
    'Friction material හදන අය හැම material එකකටම ඉඩ දෙන pressure එකක් දෙනවා. Organic dry car facings වලට average pressure එක සාමාන්‍යයෙන් N/mm² එකකින් දහයෙන් පංගු කිහිපයක් විතර තමයි උපරිම; හැම වෙලාවෙම ඒ material එකේ ඇත්ත සීමාව බලන්න.',
  'Wear and surface pressure': 'ගෙවීම සහ surface pressure',
  'Wear depends on how hard the surfaces are pressed together and how far they slide against each other. A simple and widely used model is that wear rate is proportional to <1/>, where <2/> is the sliding speed. Since <3/> grows with radius, a face under uniform pressure wears fastest at its outer edge — the reason a bedded-in face moves towards uniform wear.':
    'ගෙවෙන එක තීරණය වෙන්නේ surfaces කොච්චර තදින් තද වෙලාද, එකිනෙක උඩින් කොච්චර දුරක් ලිස්සනවද කියන එකෙන්. ගොඩක් අය පාවිච්චි කරන සරල model එකක් තමයි, ගෙවෙන වේගය <1/> ට සමානුපාතිකයි කියන එක. මෙතන <2/> කියන්නේ ලිස්සන speed එක. Radius එකත් එක්ක <3/> වැඩි වෙන නිසා, uniform pressure යටතේ face එකක පිට කෙළවර වේගයෙන්ම ගෙවෙනවා — bed in වුණු face එකක් uniform wear පැත්තට යන්නේ ඒකයි.',
  'Average pressure and local pressure': 'Average pressure සහ local pressure',
  '<1>Average pressure</1> <2/> is a single number for the face. <3>Local pressure</3> <4/> is the pressure at a particular radius. They are only equal everywhere under uniform pressure.':
    '<1>Average pressure</1> <2/> කියන්නේ මුළු face එකටම එක ඉලක්කමක්. <3>Local pressure</3> <4/> කියන්නේ එක radius එකක තියෙන pressure එක. ඒ දෙක හැම තැනම සමාන වෙන්නේ uniform pressure යටතේ විතරයි.',
  'Local pressure under each theory': 'හැම theory එකකම local pressure එක',
  'Uniform pressure: p is constant, equal to W over the face area. Uniform wear: p of r equals W over 2 pi r times R o minus R i, highest at the inner radius.':
    'Uniform pressure: p එකම අගයක්, W බෙදීම face area එකට සමානයි. Uniform wear: p of r සමානයි W බෙදීම, 2 pi r ගුණ R o අඩු කිරීම R i; inner radius එකේදී වැඩියෙන්ම.',
  'Local pressure at radius r': 'Radius r එකේ local pressure එක',
  'Radius on the face, between Ri and Ro': 'Face එකේ radius එකක්, Ri ත් Ro ත් අතර',
  'Highest local pressure (uniform wear, at Ri)': 'වැඩිම local pressure එක (uniform wear, Ri දී)',
  'The uniform-wear result comes from <1/> and <2/>. Both distributions carry the same total force, so they have the same average pressure. For the reference clutch the uniform-wear peak at the inner edge is <3/>, about {1} % above the average — so the inner edge is where the pressure limit is checked (see figure F.1).':
    'Uniform-wear ප්‍රතිඵලය එන්නේ <1/> සහ <2/> වලින්. දෙකෙන්ම යන්නේ එකම මුළු බලය, ඒ නිසා average pressure එකත් එකයි. Reference clutch එකේ uniform-wear උපරිමය ඇතුළු කෙළවරේ <3/>, සාමාන්‍යයට වඩා {1} % විතර වැඩියි — ඒ නිසා pressure සීමාව බලන්නේ ඇතුළු කෙළවරේ (figure F.1 බලන්න).',

  // clutch/components/sections/SectionI.tsx
  'Further clutch calculations': 'තවත් clutch ගණනය කිරීම්',
  'The torque equation can be rearranged to answer design and fault-finding questions: how much clamping force is needed, which friction material, how many plates, and is the margin enough?':
    'Torque equation එක මාරු කරලා design සහ දෝෂ හොයන ප්‍රශ්නවලට උත්තර ගන්න පුළුවන්: clamping force එක කොච්චර ඕනද, මොන friction material එකද, plates කීයද, ඉතුරුව ඇතිද?',
  'All of these come from <1/>. Rearranging changes which quantity is unknown — not the physics or the assumptions.':
    'මේ ඔක්කොම එන්නේ <1/> වලින්. මාරු කළාම වෙනස් වෙන්නේ හොයන රාශිය මිසක් physics එකවත් උපකල්පනවත් නෙවෙයි.',
  '1. Required clamping force': '1. ඕන clamping force එක',
  'Clamping force to transmit a torque': 'Torque එකක් යවන්න ඕන clamping force එක',
  'W equals T over n times mu times R m': 'W සමානයි T බෙදීම n ගුණ mu ගුණ R m',
  'Required axial clamping force': 'ඕන axial clamping force එක',
  'Torque to be transmitted': 'යවන්න ඕන torque එක',
  'Use this to find the minimum spring force for a given torque. Including a safety factor (item 4) gives the design force.':
    'දීලා තියෙන torque එකකට ඕන අඩුම spring force එක හොයන්න මේක පාවිච්චි කරන්න. Safety factor එකකුත් (අංක 4) එකතු කළාම design force එක එනවා.',
  '2. Required coefficient of friction': '2. ඕන coefficient of friction එක',
  'mu equals T over n times W times R m': 'mu සමානයි T බෙදීම n ගුණ W ගුණ R m',
  'Minimum friction coefficient': 'අඩුම friction coefficient එක',
  'Compare the result with the material ranges in Section B. If it is higher than any realistic material, change W, Rₘ or n instead.':
    'ප්‍රතිඵලය කොටස B එකේ material පරාසත් එක්ක සසඳන්න. ඇත්ත material එකකට වඩා වැඩි නම්, ඒ වෙනුවට W, Rₘ හරි n හරි වෙනස් කරන්න.',
  '3. Required number of friction interfaces': '3. ඕන friction interfaces ගාණ',
  'Interfaces needed': 'ඕන interfaces',
  'n equals T over mu times W times R m': 'n සමානයි T බෙදීම mu ගුණ W ගුණ R m',
  'Number of friction interfaces (round up to a whole number)': 'Friction interfaces ගාණ (පූර්ණ සංඛ්‍යාවකට උඩට round කරන්න)',
  'The result is usually not a whole number. Interfaces come in whole numbers, so always round UP — rounding down leaves the clutch short of torque.':
    'ප්‍රතිඵලය සාමාන්‍යයෙන් පූර්ණ සංඛ්‍යාවක් නෙවෙයි. Interfaces තියෙන්නේ පූර්ණ සංඛ්‍යා වලින්, ඒ නිසා හැම වෙලාවෙම උඩට round කරන්න — පහළට round කළොත් clutch එකේ torque එක මදි වෙනවා.',
  'Then check the result is achievable: with alternating plates, each extra disc adds two interfaces.':
    'ඊට පස්සේ ඒක කරන්න පුළුවන්ද බලන්න: plates මාරුවෙන් මාරුවට තියෙද්දී, වැඩිපුර හැම disc එකකින්ම interfaces දෙකක් එකතු වෙනවා.',
  'Example: <1/>, <2/>, <3/>, <4/> gives <5/>, so at least <6/>. A stack with both ends driving has an even number of interfaces, so the practical design is 6 interfaces (3 discs).':
    'උදාහරණය: <1/>, <2/>, <3/>, <4/> නම් <5/>, ඒ නිසා අඩුම තරමේ <6/>. දෙපැත්තම driving වෙන stack එකක interfaces ගාණ ඉරට්ටේ, ඒ නිසා ප්‍රායෝගික design එක interfaces 6 (discs 3).',
  '4. Torque safety factor (reserve factor)': '4. Torque safety factor (reserve factor)',
  'Safety factor': 'Safety factor',
  'S F equals T capacity over T engine': 'S F සමානයි T capacity බෙදීම T engine',
  "<1/> means the clutch can hold full engine torque; <2/> means it will slip at full torque. The margin covers loss of friction when hot or contaminated, spring force changes with wear, and torque peaks above the catalogue figure. Typical passenger-car values are roughly 1.2–1.6; the exact target is a manufacturer's design decision.":
    '<1/> කියන්නේ clutch එකට සම්පූර්ණ engine torque එක අල්ලගන්න පුළුවන්; <2/> කියන්නේ full torque එකේදී ලිස්සනවා. රත් වුණාම හරි කුණු වුණාම හරි friction එක අඩු වෙන එකට, ගෙවෙද්දී spring force එක වෙනස් වෙන එකට, catalogue අගයට වඩා වැඩි torque peaks වලට මේ ඉතුරුව උදව් වෙනවා. Passenger cars වල සාමාන්‍ය අගයන් 1.2–1.6 විතර; හරියටම ගන්න අගය manufacturer ගේ design තීරණයක්.',
  'SF > 1': 'SF > 1',
  'SF < 1': 'SF < 1',
  '5. Spring force for a specified clutch torque': '5. නියම කරපු clutch torque එකකට spring force එක',
  'Combine the safety factor with item 1 to size the springs:': 'Springs තෝරන්න safety factor එකයි අංක 1 යි එකතු කරන්න:',
  'Design clamping force and spring force': 'Design clamping force සහ spring force',
  'W design equals S F times T engine over n mu R m; each of N springs carries W over N; compression is F s over k':
    'W design සමානයි S F ගුණ T engine බෙදීම n mu R m; springs N න් හැම එකකින්ම W බෙදීම N එනවා; compression එක F s බෙදීම k',
  'Design clamping force': 'Design clamping force',
  'Number of identical springs': 'එක වගේ springs ගාණ',
  'Force required from each spring': 'හැම spring එකකින්ම ඕන බලය',
  'Compression needed in each spring': 'හැම spring එකකම ඕන compression එක',
  'Use the uniform-wear mean radius and a conservative μ for the design case.': 'Design එකට uniform-wear mean radius එකයි ආරක්ෂිත පැත්තේ μ අගයකුයි පාවිච්චි කරන්න.',
  'The springs are linear and share the load equally (coil springs). For a diaphragm spring, choose a spring whose curve gives W_design at its installed height.':
    'Springs linear, load එක සමානව බෙදාගන්නවා (coil springs). Diaphragm spring එකකට නම්, හයි කරපු උසේදී curve එකෙන් W_design එන spring එකක් තෝරන්න.',
  'No release-bearing preload is pressing on the spring fingers.': 'Release bearing එකේ preload එකකින් spring fingers එබෙන්නේ නැහැ.',
  '6. Clutch slipping condition': '6. Clutch එක ලිස්සන තත්ත්වය',
  'Calculate the capacity <1/> with realistic, possibly reduced, values of μ and W.': 'μ සහ W වලට ඇත්ත, අඩු වෙන්න පුළුවන් අගයන් දාලා capacity <1/> එක ගණනය කරන්න.',
  'Compare it with the torque the clutch must carry — normally the maximum engine torque.':
    'Clutch එකෙන් යවන්න ඕන torque එකත් එක්ක ඒක සසඳන්න — සාමාන්‍යයෙන් උපරිම engine torque එක.',
  '<1/>: holds. <2/>: slips (or is on the point of slipping).': '<1/>: අල්ලගන්නවා. <2/>: ලිස්සනවා (නැත්නම් ලිස්සන්න ඔන්න මෙන්න).',
  'This is how a technician reasons about a slipping clutch: if μ has dropped from 0.30 to 0.20 because of oil contamination, capacity falls by a third, and a clutch with a safety factor of 1.3 becomes <1/> — it will slip at full torque.':
    'ලිස්සන clutch එකක් ගැන technician කෙනෙක් හිතන්නේ මෙහෙමයි: තෙල් ගෑවිලා μ 0.30 ඉඳන් 0.20 ට අඩු වෙලා නම් capacity එක තුනෙන් එකකින් අඩු වෙනවා, safety factor එක 1.3 තිබුණු clutch එකක් <1/> වෙනවා — full torque එකේදී ඒක ලිස්සනවා.',
  '7. Advanced: frictional power and heat during slipping': '7. උසස්: ලිස්සද්දී friction power එකයි රස්නෙයි',
  'While the clutch slips, the engine side turns at <1/> and the gearbox side at <2/>. The friction torque does work against the speed difference, and that work becomes heat in the facings, flywheel and pressure plate.':
    'Clutch එක ලිස්සද්දී engine පැත්ත කැරකෙන්නේ <1/> වලින්, gearbox පැත්ත <2/> වලින්. Friction torque එක speed වෙනසට විරුද්ධව වැඩ කරනවා, ඒ වැඩ facings, flywheel සහ pressure plate වල රස්නෙ වෙනවා.',
  'Slip power': 'Slip power',
  'P equals T times delta omega, where delta omega is the engine speed minus the gearbox speed, in radians per second':
    'P සමානයි T ගුණ delta omega; මෙතන delta omega කියන්නේ engine speed එකෙන් gearbox speed එක අඩු කළාම එන අගය, තත්පරයකට radians වලින්',
  'Rate of heat generation at the friction faces': 'Friction faces වල රස්නෙ හැදෙන වේගය',
  'Torque transmitted while slipping': 'ලිස්සද්දී යන torque එක',
  'Slip speed (speed difference across the clutch)': 'Slip speed (clutch එකේ දෙපැත්තේ speed වෙනස)',
  'Shaft speed': 'Shaft speed',
  'Use the speed difference, not the engine speed: a fully engaged clutch has Δω = 0 and generates no heat.':
    'Speed වෙනස පාවිච්චි කරන්න, engine speed එක නෙවෙයි: සම්පූර්ණයෙන් engaged clutch එකක Δω = 0, රස්නෙ හැදෙන්නේ නැහැ.',
  'Speeds must be in rad/s: multiply rev/min by 2π/60.': 'Speeds rad/s වලින් තියෙන්න ඕන: rev/min අගය 2π/60 න් වැඩි කරන්න.',
  'If the slip speed falls steadily to zero over a time t at constant torque, the heat is E = T·Δω·t / 2.':
    'Torque එක එකම තියලා slip speed එක වෙලාව t එකක් තුළ එක විදිහට බිංදුවට බහිනවා නම්, රස්නෙ E = T·Δω·t / 2.',
  'Higher torque and larger speed difference both increase heating — which is why slipping the clutch at high engine speed, or holding a car on a hill with the clutch, wears facings so quickly.':
    'Torque එක වැඩි වුණත් speed වෙනස වැඩි වුණත් රත් වෙන එක වැඩි වෙනවා — engine speed එක වැඩියෙන් තියාගෙන clutch එක ලිස්සවද්දී, නැත්නම් කන්දක car එක clutch එකෙන් අල්ලගෙන ඉද්දී facings ඉක්මනට ගෙවෙන්නේ ඒකයි.',
  'Not a thermal design model': 'මේක thermal design model එකක් නෙවෙයි',
  '<1/> tells you how fast heat is produced, not how hot the clutch gets. Temperature also depends on the mass and heat capacity of the plates, how the heat splits between flywheel and pressure plate, cooling between engagements and the time history of the slip. Clutch thermal design needs those as well.':
    '<1/> න් කියන්නේ රස්නෙ හැදෙන වේගය මිසක් clutch එක කොච්චර රත් වෙනවද කියන එක නෙවෙයි. Temperature එක තීරණය වෙන්න plates වල mass සහ heat capacity, flywheel එකයි pressure plate එකයි අතර රස්නෙ බෙදෙන හැටි, engage වෙන වාර අතර සීතල වීම, ලිස්සපු විදිහ කියන ඒවාත් ඕන. Clutch thermal design එකකට ඒවාත් ගණන් ගන්න ඕන.',
  'Summary of the equations': 'Equations සාරාංශය',
  'Friction: <1/>': 'Friction: <1/>',
  'Springs: <1/>, <2/>': 'Springs: <1/>, <2/>',
  'Area: <1/>': 'Area: <1/>',
  'Mean radius: <1/> (pressure) or <2/> (wear)': 'Mean radius: <1/> (pressure) හරි <2/> (wear) හරි',
  'Torque: <1/>': 'Torque: <1/>',
  'Pressure: <1/>': 'Pressure: <1/>',
  'Safety factor: <1/>': 'Safety factor: <1/>',
  'Slip power: <1/>': 'Slip power: <1/>',

  // clutch/components/sections/SectionModel.tsx
  'Interactive clutch model': 'Interactive clutch model එක',
  'A working single-plate clutch in two views. Change its size, spring force and friction, release the pedal, and watch the forces and torque respond.':
    'වැඩ කරන single-plate clutch එකක්, දෙපැත්තකින් බලන්න. ඒකේ size, spring force සහ friction වෙනස් කරන්න, pedal එක ඔබන්න, බලයි torque එකයි වෙනස් වෙන හැටි බලන්න.',
  '<1>Side view</1>: the section from Section A. Disengage the clutch and watch the release bearing push the diaphragm-spring fingers, the spring lever the pressure plate back, and gaps open at both friction interfaces.':
    '<1>Side view</1>: කොටස A එකේ හරස්කඩ. Clutch එක disengage කරලා බලන්න: release bearing එක diaphragm-spring fingers තල්ලු කරනවා, spring එක pressure plate එක පිටිපස්සට ගන්නවා, friction interfaces දෙකේම ඉඩ ඇරෙනවා.',
  '<1>Face view</1>: the disc as seen from the gearbox. The amber dot marks the flywheel, the white dot the disc. Engaged, they turn together; slipping, the disc falls behind; disengaged, it stops.':
    '<1>Face view</1>: gearbox පැත්තෙන් පේන disc එක. කහ තිතෙන් flywheel එක, සුදු තිතෙන් disc එක පෙන්නනවා. Engaged නම් දෙකම එකට කැරකෙනවා; ලිස්සද්දී disc එක පහු වෙනවා; disengaged නම් ඒක නවතිනවා.',
  '<1>Arrows</1>: blue <2>W</2> is the axial clamping force; amber <3>F</3> is the friction force on the disc, which acts along the faces in the direction of rotation — so in the side view it points out of the page (⊙) at the top and into it (⊗) at the bottom.':
    '<1>ඊතල</1>: නිල් <2>W</2> කියන්නේ axial clamping force එක; කහ <3>F</3> කියන්නේ disc එකට එන friction force එක. ඒක වැඩ කරන්නේ faces දිගේ, කැරකෙන දිශාවට — ඒ නිසා side view එකේ උඩදී පිටුවෙන් එළියටත් (⊙) යටදී ඇතුළටත් (⊗) යනවා.',
  'Click any part, or press Tab to move between them, to read what it does and where it appears in the calculations.':
    'මොකක්ද කරන්නේ, ගණනය කිරීම්වල කොහෙද තියෙන්නේ කියලා කියවන්න ඕනම කොටසක් click කරන්න, නැත්නම් Tab ඔබලා එකින් එකට යන්න.',

  // clutch/components/sections/SectionQuiz.tsx
  'Concept questions, formula identification, radius-versus-diameter traps and full torque problems. Answer first; the explanation appears after you check.':
    'සංකල්ප ගැන ප්‍රශ්න, සූත්‍ර හඳුනාගැනීම, radius ද diameter ද කියලා පටලැවෙන තැන්, සම්පූර්ණ torque ගැටලු. මුලින්ම උත්තර දෙන්න; බැලුවාට පස්සේ පැහැදිලි කිරීම පේනවා.',
  'Numerical answers are accepted within 1 % so that sensible rounding is not marked wrong. If your answer is a typical mistake — using a diameter as a radius, counting plates instead of interfaces, leaving rpm unconverted — the feedback says which one. Your progress is not saved when you leave the page.':
    'ඉලක්කම් උත්තර 1 % ක් ඇතුළේ තියෙනවා නම් බාරගන්නවා, සාධාරණ විදිහට round කරපු ඒවා වැරදි වෙන්නේ නැති වෙන්න. ඔයාගේ උත්තරය නිතර වෙන වැරැද්දක් නම් — diameter එකක් radius එකක් විදිහට ගැනීම, interfaces වෙනුවට plates ගණන් කිරීම, rpm හරවන්නේ නැතුව තැබීම — ඒ මොකක්ද කියලා කියනවා. පිටුවෙන් යද්දී ඔයාගේ ප්‍රගතිය save වෙන්නේ නැහැ.',

  // clutch/components/sections/SectionWorkbench.tsx
  'Calculation workbench': 'ගණනය කරන workbench එක',
  'Enter your own clutch data. Every result updates as you type, and each one opens into a full step-by-step solution.':
    'ඔයාගේම clutch අගයන් දාන්න. Type කරද්දීම හැම ප්‍රතිඵලයක්ම update වෙනවා, හැම එකකම සම්පූර්ණ පියවරෙන් පියවර විසඳුම අරින්න පුළුවන්.',
  '<1>Units:</1> type values in the units you have (mm, m, kN, N/mm…). The workbench converts them to SI once, and the "Given data" step shows each conversion.':
    '<1>Units:</1> ඔයා ළඟ තියෙන units වලින්ම අගයන් දාන්න (mm, m, kN, N/mm…). Workbench එක ඒවා එක පාරක් SI වලට හරවනවා, "දීලා තියෙන අගයන්" පියවරේ හැම හැරවීමක්ම පේනවා.',
  '<1>Radius or diameter:</1> choose which you are entering. The formulas switch to the matching form, so you never halve a diameter by hand.':
    '<1>Radius ද diameter ද:</1> දාන්නේ කොයි එකද කියලා තෝරන්න. සූත්‍ර ඒකට ගැළපෙන විදිහට මාරු වෙනවා, ඒ නිසා අතින් diameter එකක් දෙකෙන් බෙදන්න ඕන නැහැ.',
  '<1>Theory:</1> switch between uniform wear and uniform pressure and watch the mean radius, torque and safety factor change.':
    '<1>Theory:</1> uniform wear සහ uniform pressure අතර මාරු කරලා, mean radius, torque සහ safety factor වෙනස් වෙන හැටි බලන්න.',
  'Red messages mean an input cannot be used. Amber messages mean the input is valid but unusual for a vehicle clutch — check it before trusting the answer.':
    'රතු පණිවිඩ කියන්නේ ඒ අගය පාවිච්චි කරන්න බැහැ කියන එක. කහ පණිවිඩ කියන්නේ අගය පාවිච්චි කරන්න පුළුවන්, ඒත් වාහන clutch එකකට අසාමාන්‍යයි — උත්තරය විශ්වාස කරන්න කලින් බලන්න.',

  // clutch/content/examples.ts
  'Finding μ from a friction test': 'Friction test එකකින් μ හොයන හැටි',
  'A sample of clutch facing is pressed against a cast-iron plate with a normal force of 1500 N. The plate starts to slide when the tangential pull reaches 450 N. Find the coefficient of friction and say whether the material is suitable for a dry clutch.':
    'Clutch facing කෑල්ලක් 1500 N normal force එකකින් cast-iron plate එකකට තද කරනවා. පැත්තට අදින බලය 450 N වෙද්දී plate එක ලිස්සන්න පටන් ගන්නවා. Coefficient of friction එක හොයලා, ඒ material එක dry clutch එකකට ගැළපෙනවද කියන්න.',
  'The coefficient of friction μ': 'Coefficient of friction μ',
  'Friction force at the start of sliding': 'ලිස්සන්න පටන් ගන්නකොට friction force එක',
  'Compression when installed': 'හයි කළාම compression එක',
  'Coil-spring clamping force and limiting friction': 'Coil-spring clamping force සහ limiting friction',
  'Spring force': 'Spring force',
  'An older single-plate clutch uses nine identical coil springs, each of stiffness 40 N/mm, compressed by 12 mm when the clutch is engaged. The facings have μ = 0.32. Find (a) the force of one spring, (b) the total clamping force, and (c) the limiting friction force at each interface and in total.':
    'පරණ single-plate clutch එකක එක වගේ coil springs නවයක් තියෙනවා. හැම එකකම stiffness එක 40 N/mm, clutch එක engaged වෙද්දී 12 mm ක් තද වෙලා. Facings වල μ = 0.32. හොයන්න: (a) එක spring එකක force එක, (b) මුළු clamping force එක, (c) හැම interface එකකමයි මුළු එකතුවයි limiting friction force එක.',
  '(a) Force of one spring': '(a) එක spring එකක force එක',
  '(b) Total clamping force': '(b) මුළු clamping force එක',
  '(c) Limiting friction force': '(c) Limiting friction force',
  'Total clamping force': 'මුළු clamping force එක',
  'Friction interfaces (single plate)': 'Friction interfaces (single plate)',
  'Complete single-plate clutch check': 'Single-plate clutch එකක සම්පූර්ණ පරීක්ෂාවක්',
  Area: 'Area',
  'A single-plate dry clutch has facings of 280 mm outer diameter and 180 mm inner diameter. The diaphragm spring clamps with 5000 N and μ = 0.35. Assuming uniform wear, find (a) the mean radius, (b) the friction area of one face, (c) the torque capacity, (d) the average pressure, and (e) the safety factor for an engine producing 250 N·m.':
    'Single-plate dry clutch එකක facings වල outer diameter එක 280 mm, inner diameter එක 180 mm. Diaphragm spring එක 5000 N කින් තද කරනවා, μ = 0.35. Uniform wear කියලා අරගෙන හොයන්න: (a) mean radius එක, (b) එක face එකක friction area එක, (c) torque capacity එක, (d) average pressure එක, (e) 250 N·m දෙන engine එකකට safety factor එක.',
  '(a) Mean radius (uniform wear)': '(a) Mean radius (uniform wear)',
  '(b) Friction area of one face': '(b) එක face එකක friction area එක',
  '(c) Torque capacity': '(c) Torque capacity',
  'Friction interfaces (one disc, two faces)': 'Friction interfaces (disc එකයි, faces දෙකයි)',
  '(d) Average pressure': '(d) Average pressure',
  '(e) Safety factor': '(e) Safety factor',
  'Mean radius of a new clutch (uniform pressure)': 'අලුත් clutch එකක mean radius එක (uniform pressure)',
  'A new clutch disc has facings with an outer radius of 120 mm and an inner radius of 80 mm. Because the disc is new, assume uniform pressure. Find the mean effective radius and compare it with the uniform-wear value.':
    'අලුත් clutch disc එකක facings වල outer radius එක 120 mm, inner radius එක 80 mm. Disc එක අලුත් නිසා uniform pressure කියලා ගන්න. Mean effective radius එක හොයලා uniform-wear අගයත් එක්ක සසඳන්න.',
  'Mean radius (uniform pressure)': 'Mean radius (uniform pressure)',
  'Sizing the springs for an engine': 'Engine එකකට springs තෝරන හැටි',
  'A single-plate clutch with μ = 0.3 and a mean radius of 110 mm must transmit the 300 N·m of an engine with a safety factor of 1.3. Find the clamping force required. If it is supplied by six coil springs of stiffness 50 N/mm, how far must each be compressed?':
    'μ = 0.3, mean radius එක 110 mm වෙන single-plate clutch එකකින්, safety factor 1.3 ක් එක්ක engine එකේ 300 N·m යවන්න ඕන. ඕන clamping force එක හොයන්න. ඒක stiffness එක 50 N/mm වෙන coil springs හයකින් දෙනවා නම්, හැම එකක්ම කොච්චර තද කරන්න ඕනද?',
  'Required clamping force and spring compression': 'ඕන clamping force එක සහ spring compression එක',
  'Design torque T = SF × T_engine': 'Design torque T = SF × T_engine',
  'Stiffness of each spring': 'හැම spring එකකම stiffness එක',
  'Choosing a facing material': 'Facing material එකක් තෝරන හැටි',
  'A single-plate clutch clamps with 4500 N at a mean radius of 105 mm. It must transmit 330 N·m. What is the lowest coefficient of friction the facing material may have?':
    'Single-plate clutch එකක් mean radius එක 105 mm දී 4500 N කින් තද වෙනවා. ඒකෙන් 330 N·m යවන්න ඕන. Facing material එකට තියෙන්න පුළුවන් අඩුම coefficient of friction එක මොකක්ද?',
  'Minimum μ': 'අඩුම μ',
  'Torque to transmit': 'යවන්න ඕන torque එක',
  'How many plates does a wet clutch need?': 'Wet clutch එකකට plates කීයක් ඕනද?',
  'Required number of interfaces': 'ඕන interfaces ගාණ',
  'A motorcycle wet multi-plate clutch must transmit 120 N·m. In oil the friction coefficient is only 0.1. The springs clamp the stack with 1500 N and the mean radius is 60 mm. How many friction interfaces, and how many friction discs, are needed?':
    'Motorcycle wet multi-plate clutch එකකින් 120 N·m යවන්න ඕන. තෙල් ඇතුළේ friction coefficient එක 0.1 විතරයි. Springs වලින් stack එක 1500 N කින් තද කරනවා, mean radius එක 60 mm. Friction interfaces කීයක් ඕනද, friction discs කීයක් ඕනද?',
  'Number of interfaces and discs': 'Interfaces සහ discs ගාණ',
  'Coefficient of friction (in oil)': 'Coefficient of friction (තෙල් ඇතුළේ)',
  'Heat generated during a hill start': 'කන්දක පටන් ගද්දී හැදෙන රස්නෙ',
  'During a hill start the clutch transmits 200 N·m while the engine turns at 2500 rpm and the gearbox input shaft at 1500 rpm. At what rate is heat generated at the friction faces?':
    'කන්දක ගමන පටන් ගද්දී clutch එකෙන් 200 N·m යනවා. Engine එක 2500 rpm, gearbox input shaft එක 1500 rpm. Friction faces වල රස්නෙ හැදෙන වේගය කීයද?',

  // clutch/content/outline.ts
  'How a friction clutch transmits torque, and how to calculate friction force, spring force, friction area, mean radius, torque capacity, surface pressure and safety factor — with the assumptions behind every equation.':
    'Friction clutch එකක් torque එක යවන හැටියි, friction force, spring force, friction area, mean radius, torque capacity, surface pressure සහ safety factor ගණනය කරන හැටියි — හැම equation එකක් පිටිපස්සේ තියෙන උපකල්පනත් එක්ක.',
  'Explain how a friction clutch connects and disconnects the engine and gearbox, and name its main components':
    'Friction clutch එකක් engine එකයි gearbox එකයි සම්බන්ධ කරන හැටි, වෙන් කරන හැටි පැහැදිලි කරලා, ප්‍රධාන කොටස් නම් කරන්න',
  'Apply F = μ·Fₙ and distinguish static, kinetic and limiting friction': 'F = μ·Fₙ යොදලා, static, kinetic සහ limiting friction වෙන් කරලා හඳුනාගන්න',
  'Calculate the total spring (clamping) force from individual springs': 'එක එක springs වලින් මුළු spring (clamping) force එක ගණනය කරන්න',
  'Calculate the annular friction area from radii or diameters': 'Radii වලින් හරි diameters වලින් හරි annular friction area එක ගණනය කරන්න',
  'Find the mean effective radius under uniform-pressure and uniform-wear theory': 'Uniform-pressure සහ uniform-wear theory යටතේ mean effective radius එක හොයන්න',
  'Determine the number of friction interfaces and calculate torque capacity T = n·μ·W·Rₘ': 'Friction interfaces ගාණ හොයලා torque capacity එක T = n·μ·W·Rₘ ගණනය කරන්න',
  'Calculate average surface pressure and explain how local pressure varies': 'Average surface pressure එක ගණනය කරලා, local pressure එක වෙනස් වෙන හැටි පැහැදිලි කරන්න',
  'Rearrange the torque equation to size the clamping force, friction coefficient or number of interfaces':
    'Torque equation එක මාරු කරලා clamping force, friction coefficient හරි interfaces ගාණ හරි හොයන්න',
  'Example values in this lesson are educational examples, not manufacturer specifications. Real clutch design also involves thermal capacity, wear life, release-system loads and manufacturer test data.':
    'මේ පාඩමේ අගයන් ඉගෙනගන්න දීපු උදාහරණ, manufacturer specifications නෙවෙයි. ඇත්ත clutch design එකකට thermal capacity, ගෙවෙන ආයුෂ, release-system loads සහ manufacturer ගේ test data ත් ඕන.',
};
