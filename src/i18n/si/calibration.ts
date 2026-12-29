import type { Pairs } from '../translate';

export const siCalibration: Pairs = {
  // components/calibration/CalibrationBar.tsx
  'Calibration name': 'Calibration එකේ නම',
  'Save name': 'නම save කරන්න',
  'Cancel rename': 'නම වෙනස් කරන එක නවත්තන්න',
  'Active calibration': 'පාවිච්චි වෙන calibration එක',
  '{1} stock (read-only)': '{1} stock (බලන්න විතරයි)',
  '{1} cells edited': 'Cells {1}ක් වෙනස් කරලා',
  'Same as stock': 'Stock එක වගේමයි',
  'New calibration from stock': 'Stock එකෙන් අලුත් calibration එකක්',
  New: 'අලුත්',
  '{1} copy': '{1} copy',
  Duplicate: 'Copy එකක්',
  'Delete “{1}”?': '“{1}” මකන්නද?',
  'Delete calibration': 'Calibration එක මකන්න',
  'Run in simulator': 'Simulator එකේ දුවවන්න',
  'Run on dyno': 'Dyno එකේ දුවවන්න',

  // components/calibration/CalibrationView.tsx
  'Loading 3D view…': '3D view එක load වෙනවා…',
  'Stock is read-only, so your edit started a new calibration. The stock maps are unchanged.':
    'Stock එක බලන්න විතරයි. ඒ නිසා ඔයාගේ වෙනස අලුත් calibration එකක් විදිහට පටන් ගත්තා. Stock maps වෙනස් වෙලා නැහැ.',
  "Edit the virtual ECU's maps for the {1} and see — on identical test conditions — what each change does to the engine, and why it sometimes does nothing at all. Results are a <1>simulated estimate</1>; nothing here can be written to a vehicle.":
    '{1} එකේ virtual ECU maps වෙනස් කරලා බලන්න — හරියටම එකම test තත්ත්වවලදී, හැම වෙනසකින්ම එන්ජිමට මොකද වෙන්නේ, සමහර වෙලාවට කිසි දෙයක් වෙන්නේ නැත්තේ ඇයි කියලා. ප්‍රතිඵල <1>simulate කරපු ඇස්තමේන්තුවක්</1>; මෙතන තියෙන කිසි දෙයක් වාහනයකට ලියන්න බැහැ.',
  'Virtual ECU · educational': 'Virtual ECU · ඉගෙනගන්න',
  'The engine specification changed after this calibration was created. Its maps are kept as they were, so the comparison with the regenerated stock includes differences you did not make.':
    'මේ calibration එක හැදුවට පස්සේ engine specification එක වෙනස් වුණා. ඒකේ maps තිබුණු විදිහටම තියෙනවා. ඒ නිසා අලුතෙන් හදපු stock එකත් එක්ක සසඳද්දී ඔයා නොකරපු වෙනස්කමුත් පේනවා.',
  'Cells the test reads': 'Test එක කියවන cells',
  'Lesson: {1} →': 'පාඩම: {1} →',
  'Raising it': 'වැඩි කළොත්',
  'Edited (differs from stock)': 'වෙනස් කරපු (stock එකට වඩා වෙනස්)',
  'Flagged by a check': 'පරීක්ෂාවකින් සලකුණු කරපු',
  'Read by the comparison test': 'Comparison test එක කියවපු',
  'Drag or Shift-click to select · arrows move · Shift+arrows extend · +/− step {1} {2}':
    'තෝරන්න drag හරි Shift-click හරි කරන්න · arrows වලින් යන්න · Shift+arrows වලින් පළල් කරන්න · +/− step {1} {2}',
  'type a number to set': 'අගයක් දාන්න ඉලක්කමක් type කරන්න',
  'Ctrl/⌘ Z undo': 'Ctrl/⌘ Z undo',
  'Map slice': 'Map slice',
  '3D surface': '3D surface',
  Visualisation: 'පෙන්නන විදිහ',
  '2D slice': '2D slice',
  'A 1D curve has no surface — shown as a line.': '1D curve එකකට surface එකක් නැහැ — line එකක් විදිහට පෙන්නනවා.',
  "TorqueLab's ECU is a teaching model. Its maps, limits and the engine they drive are educational sample data — internally consistent, but not taken from any real vehicle. Nothing in TorqueLab can read from, connect to or write to a real ECU.":
    'TorqueLab එකේ ECU එක උගන්නන්න හදපු model එකක්. ඒකේ maps, limits සහ ඒවායින් දුවන එන්ජිම ඉගෙනගන්න හදපු sample data — එකිනෙකට ගැළපෙනවා, ඒත් කිසිම ඇත්ත වාහනයකින් ගත්තු ඒවා නෙවෙයි. TorqueLab එකේ කිසිම දෙයකට ඇත්ත ECU එකක් කියවන්න, ඒකට connect වෙන්න, ඒකට ලියන්න බැහැ.',

  // components/calibration/ChecksList.tsx
  'Calibration checks': 'Calibration පරීක්ෂා',
  'No issues found in the maps.': 'Maps වල ප්‍රශ්න හම්බ වුණේ නැහැ.',
  '{1} cells': 'Cells {1}',
  '{1} cell': 'Cell {1}',
  'Checks explain risks; they never block an edit.': 'මේ පරීක්ෂාවලින් අවදානම් පැහැදිලි කරනවා විතරයි; වෙනස්කම් නවත්තන්නේ නැහැ.',

  // components/calibration/MapList.tsx
  'Calibration maps': 'Calibration maps',
  '{1} edited': '{1} වෙනස් කරලා',
  '{1} warnings': 'අනතුරු ඇඟවීම් {1}',
  '{1} warning': 'අනතුරු ඇඟවීම් {1}',

  // components/calibration/MapSliceChart.tsx
  'at {1} {2}': '{1} {2} දී',
  Current: 'දැන් තියෙන',
  'Slice direction': 'Slice එකේ දිශාව',
  'Along {1}': '{1} දිගේ',
  '{1} slice': '{1} slice',

  // components/calibration/MapSurface3D.tsx
  '{1} surface, 3D': '{1} surface එක, 3D',
  'Coloured surface: current map': 'පාට surface එක: දැන් තියෙන map එක',
  'Stock (wireframe)': 'Stock (wireframe)',
  Selection: 'තෝරපු කොටස',
  'Drag to rotate · scroll to zoom · edit in the table above': 'කරකවන්න drag කරන්න · zoom කරන්න scroll කරන්න · වෙනස් කරන්න උඩ table එකෙන්',

  // components/calibration/MapTable.tsx
  '{1} table': '{1} table එක',
  '(stock {1})': '(stock {1})',
  '⚠ flagged by a calibration check': '⚠ calibration පරීක්ෂාවකින් සලකුණු කරලා',
  '● read by the comparison test': '● comparison test එක කියවනවා',

  // components/calibration/MapToolbar.tsx
  Cell: 'Cell',
  'Adjust selection': 'තෝරපු කොටස වෙනස් කරන්න',
  'Scale selection by {1}%': 'තෝරපු කොටස {1}% කින් වෙනස් කරන්න',
  'Add {1} {2} to selection': 'තෝරපු කොටසට {1} {2} එකතු කරන්න',
  Value: 'අගය',
  'Set selected cells ({1})': 'තෝරපු cells වලට අගය දාන්න ({1})',
  Set: 'දාන්න',
  'Fill the selection by bilinear interpolation between its corner cells': 'කොන් හතරේ cells අතර bilinear interpolation කරලා තෝරපු කොටස පුරවන්න',
  Fill: 'පුරවන්න',
  "Smooth the selection without changing the map's overall shape": 'Map එකේ මුළු හැඩය වෙනස් කරන්නේ නැතුව තෝරපු කොටස සුමට කරන්න',
  Smooth: 'සුමට කරන්න',
  'Restore the selection to stock': 'තෝරපු කොටස ආයෙත් stock කරන්න',
  'Select the whole map (Ctrl/⌘ A)': 'මුළු map එකම තෝරන්න (Ctrl/⌘ A)',
  'Select all cells': 'ඔක්කොම cells තෝරන්න',
  'Undo (Ctrl/⌘ Z)': 'Undo (Ctrl/⌘ Z)',
  Undo: 'Undo',
  'Redo (Ctrl/⌘ Shift Z)': 'Redo (Ctrl/⌘ Shift Z)',
  Redo: 'Redo',

  // components/calibration/ProjectBar.tsx
  'your account': 'ඔයාගේ account එකේ',
  'this browser': 'මේ browser එකේ',
  'Loading project “{1}”…': '“{1}” project එක load වෙනවා…',
  'This calibration came from “{1}”, which isn’t in {2}.': 'මේ calibration එක ආවේ “{1}” එකෙන්. ඒත් ඒක {2} නැහැ.',
  Unlink: 'සම්බන්ධය අයින් කරන්න',
  'Nothing new to save — this calibration matches v{1}.': 'අලුතෙන් save කරන්න දෙයක් නැහැ — මේ calibration එක v{1} එක වගේමයි.',
  'Saved as version {1} of “{2}”.': '“{2}” එකේ version {1} විදිහට save කළා.',
  'Open the project': 'Project එක අරින්න',
  'from v{1}': 'v{1} එකෙන්',
  Saved: 'Save කරලා',
  '{1} cell changed since v{2}': 'v{2} එකෙන් පස්සේ cell {1}ක් වෙනස් වෙලා',
  '{1} cells changed since v{2}': 'v{2} එකෙන් පස්සේ cells {1}ක් වෙනස් වෙලා',
  'Latest is v{1}': 'අලුත්ම එක v{1}',
  'Note for this version': 'මේ version එක ගැන සටහනක්',
  'Version note': 'Version එකේ සටහන',
  'Started project “{1}” with this calibration as version 1.': '“{1}” project එක පටන් ගත්තා. Version 1 විදිහට තියෙන්නේ මේ calibration එක.',
  'From {1}': '{1} එකෙන්',
  'This calibration already matches v{1} of “{2}”, so it’s now linked to it — nothing new was saved.':
    'මේ calibration එක දැනටමත් “{2}” එකේ v{1} එකට සමානයි. ඒ නිසා දැන් ඒකට සම්බන්ධ කළා — අලුතෙන් මොකුත් save කළේ නැහැ.',
  'Not in a project. Keep versions of this calibration to compare and go back to.':
    'Project එකක නැහැ. මේ calibration එකේ versions තියාගත්තොත් සසඳන්නත්, ආපහු යන්නත් පුළුවන්.',
  'Start a project': 'Project එකක් පටන් ගන්න',
  'Save to an existing project': 'දැනට තියෙන project එකක save කරන්න',
  'Save to project…': 'Project එකක save කරන්න…',
  '{1} (as v{2})': '{1} (v{2} විදිහට)',

  // data/calibration/maps.ts
  'How much fuel the driver is asking for': 'රියදුරා කොච්චර fuel එකක් ඉල්ලනවද',
  'Turns your accelerator pedal into an amount of fuel per injection. Rows are pedal positions, columns are engine speeds. The bottom row (100 % pedal) is the full-load fuel — the row most "remaps" change.':
    'Accelerator pedal එක එබුව ප්‍රමාණය, එක injection එකකට යන fuel ප්‍රමාණයක් කරනවා. Rows කියන්නේ pedal positions, columns කියන්නේ engine speeds. යටම row එක (100 % pedal) තමයි full-load fuel එක — "remaps" වැඩි හරියකින් වෙනස් කරන්නේ ඒ row එක.',
  'Driver-demand quantity, mg/stroke, by engine speed and pedal. Its output is a request: the rev limiter, injector capacity, smoke limiter, torque limiter and EGT protection can all reduce it before injection.':
    'Driver-demand quantity එක, mg/stroke, engine speed සහ pedal අනුව. මේකේ output එක ඉල්ලීමක් විතරයි: inject කරන්න කලින් rev limiter, injector capacity, smoke limiter, torque limiter සහ EGT protection කියන ඕනම එකකට ඒක අඩු කරන්න පුළුවන්.',
  'More fuel only becomes more torque if there is air to burn it and no limiter in the way. Past that point it becomes smoke and heat.':
    'වැඩිපුර fuel එක torque වෙන්නේ ඒක පත්තු කරන්න වාතය තියෙනවා නම්, limiter එකක් හරස් වෙන්නේ නැත්නම් විතරයි. ඒ සීමාවෙන් එහාට ඒක දුමයි රස්නෙයි වෙනවා.',
  'How much boost the turbo should make': 'Turbo එක කොච්චර boost එකක් හදන්න ඕනද',
  'Tells the turbocharger how much pressure to build for each engine speed and fuel quantity. More air lets more fuel burn cleanly.':
    'හැම engine speed එකකටයි fuel ප්‍රමාණයකටයි කොච්චර pressure එකක් හදන්න ඕනද කියලා turbocharger එකට කියනවා. වාතය වැඩි වෙද්දී තව fuel පිරිසිදුව පත්තු කරන්න පුළුවන්.',
  'Boost set-point (bar gauge) by engine speed and injected quantity. Actual boost follows min(target, turbo capacity) with a lag; a fixed-geometry turbo ignores it.':
    'Boost set-point එක (bar gauge), engine speed සහ inject කරන ප්‍රමාණය අනුව. ඇත්ත boost එක min(target, turbo capacity) කියන අගය පිටිපස්සෙන් lag එකක් එක්ක එනවා; fixed-geometry turbo එකක් මේක ගණන් ගන්නේ නැහැ.',
  'Boost on its own does not make torque in a diesel — fuel does. Extra boost lowers smoke and exhaust temperature and raises the smoke limit, but a target above what the turbo can make is never reached.':
    'Diesel එකක torque එක හදන්නේ boost එක විතරක් නෙවෙයි — fuel එකෙන්. වැඩිපුර boost එකෙන් දුමයි exhaust temperature එකයි අඩු වෙනවා, smoke limit එකත් ඉහළ යනවා. ඒත් turbo එකට හදන්න පුළුවන් සීමාවට උඩින් දාපු target එකකට කවදාවත් යන්නේ නැහැ.',
  'When the fuel is injected': 'Fuel inject කරන වෙලාව',
  'Sets how many crank degrees before top dead centre the main injection starts. There is a "best" timing for every operating point.':
    'Main injection එක top dead centre එකට crank degrees කීයකට කලින් පටන් ගන්නවද කියලා තීරණය කරනවා. හැම operating point එකකටම "හොඳම" timing එකක් තියෙනවා.',
  'Start of main injection (°BTDC) by speed and quantity. Efficiency peaks at an optimum (MBT); stock runs slightly retarded of it to limit NOx.':
    'Main injection එක පටන් ගන්න වෙලාව (°BTDC), speed සහ ප්‍රමාණය අනුව. Efficiency එක උපරිම වෙන්නේ optimum එකකදී (MBT); NOx අඩු කරන්න stock එක දුවන්නේ ඒකට ටිකක් retard වෙලා.',
  'Advancing towards the optimum gains a little; past it you lose torque and raise cylinder pressure. Retarding loses torque and sends heat into the exhaust.':
    'Optimum එක පැත්තට advance කළාම පොඩි වාසියක් එනවා; ඒක පැන්නොත් torque එක අඩු වෙලා cylinder pressure එක වැඩි වෙනවා. Retard කළාම torque එක අඩු වෙලා රස්නෙ exhaust එකට යනවා.',
  'Fuel pressure in the common rail': 'Common rail එකේ fuel pressure එක',
  'Higher pressure sprays the fuel into finer droplets, so it mixes with the air and burns better.':
    'Pressure එක වැඩි වෙද්දී fuel එක තව සියුම් බිංදු වෙලා විදිනවා. ඒ නිසා වාතය එක්ක හොඳට මිශ්‍ර වෙලා හොඳට පත්තු වෙනවා.',
  'Rail pressure set-point (bar) by speed and quantity, capped by the high-pressure pump maximum.':
    'Rail pressure set-point එක (bar), speed සහ ප්‍රමාණය අනුව. High-pressure pump එකේ උපරිමයෙන් සීමා වෙනවා.',
  'Too little pressure means smoke and lost efficiency. Above the optimum, extra pressure gains under 1 % and costs pump work.':
    'Pressure එක අඩු වැඩියි නම් දුම එනවා, efficiency එක අඩු වෙනවා. Optimum එකට උඩින් වැඩිපුර pressure එකකින් ලැබෙන්නේ 1 % ටත් අඩු වාසියක්, pump එකටත් වැඩිපුර වැඩ.',
  'The most torque the ECU will allow': 'ECU එක ඉඩ දෙන වැඩිම torque එක',
  'A ceiling on engine torque at each speed. It protects the gearbox, clutch and driveline.':
    'හැම speed එකකදීම engine torque එකට දාන උපරිම සීමාවක්. මේකෙන් gearbox, clutch සහ driveline ආරක්ෂා වෙනවා.',
  'Maximum brake torque (N·m) by speed. The ECU trims fuel so torque does not exceed it.':
    'උපරිම brake torque එක (N·m), speed අනුව. Torque එක මේක පනින්නේ නැති වෙන්න ECU එක fuel එක අඩු කරනවා.',
  'Raising it only helps where the engine was actually hitting it. Above the hardware design torque, mechanical stress passes 100 %.':
    'මේක වැඩි කරලා වැඩක් වෙන්නේ එන්ජිම ඇත්තටම මේ සීමාවේ හැප්පෙන තැන්වල විතරයි. Hardware design torque එකට උඩින් mechanical stress එක 100 % පනිනවා.',
  'The richest mixture the ECU will allow': 'ECU එක ඉඩ දෙන වැඩියෙන්ම rich mixture එක',
  'Limits fuel to what the air in the cylinder can burn cleanly. Lambda (λ) is air available ÷ air needed: 1.0 means just enough air.':
    'Cylinder එකේ වාතයට පිරිසිදුව පත්තු කරන්න පුළුවන් ප්‍රමාණයට fuel එක සීමා කරනවා. Lambda (λ) කියන්නේ තියෙන වාතය ÷ ඕන වාතය: 1.0 කියන්නේ හරියටම ඇති තරම් වාතය.',
  'Minimum lambda by speed. Fuel is capped at air mass ÷ (14.5 × λmin). It dominates during turbo lag.':
    'අඩුම lambda එක, speed අනුව. Fuel එක සීමා වෙන්නේ air mass ÷ (14.5 × λmin) කියන අගයට. Turbo lag එක තියෙන වෙලාවට වැඩියෙන්ම බලපාන්නේ මේක.',
  'Lower values let more fuel through when air is short — mostly as smoke and exhaust heat, with little torque. Higher values make the engine cleaner but slower to respond.':
    'අගය අඩු කළාම, වාතය මදි වෙලාවට තව fuel යනවා — ඒත් ඒකෙන් වැඩි හරියක් දුමයි exhaust රස්නෙයි, torque එක වැඩි වෙන්නේ ටිකයි. අගය වැඩි කළාම එන්ජිම පිරිසිදුයි, ඒත් response එක හෙමින්.',

  // engine/calibration/checks.ts
  'Fuel drops as the pedal goes down': 'Pedal එක යට කරද්දී fuel එක අඩු වෙනවා',
  'At some speeds, pressing the pedal further asks for less fuel. The engine would feel like it loses power as you accelerate. Driver-demand fuel should rise (or stay level) with pedal position.':
    'සමහර speeds වලදී pedal එක තව එබුවාම ඉල්ලන්නේ අඩු fuel එකක්. Accelerate කරද්දී එන්ජිම power අඩු වෙනවා වගේ දැනෙනවා. Pedal position එකත් එක්ක driver-demand fuel එක වැඩි වෙන්න (නැත්නම් එකම මට්ටමේ තියෙන්න) ඕන.',
  'Requests more fuel than the injectors can deliver ({1} mg)': 'Injectors වලට දෙන්න පුළුවන් ප්‍රමාණයට ({1} mg) වඩා fuel ඉල්ලනවා',
  'These cells ask for more fuel per stroke than the injector hardware can supply. The extra request is simply not injected — it cannot add torque.':
    'මේ cells වලින් injector hardware එකට දෙන්න පුළුවන් ප්‍රමාණයට වඩා fuel එකක් stroke එකකට ඉල්ලනවා. ඒ වැඩි කොටස inject වෙන්නේම නැහැ — ඒකෙන් torque එක වැඩි වෙන්නේ නැහැ.',
  "Boost target above the turbo's rated {1} bar": 'Boost target එක turbo එකේ rated {1} bar එකට වඩා වැඩියි',
  'The turbo can physically make this much boost, but it is beyond its rated specification. Expect higher turbo speed, charge temperature and cylinder pressure — the overboost warning and turbo stress will rise.':
    'මේ boost එක turbo එකට ඇත්තටම හදන්න පුළුවන්, ඒත් ඒක rated specification එකට උඩින්. Turbo speed, charge temperature සහ cylinder pressure වැඩි වෙනවා — overboost warning එකයි turbo stress එකයි ඉහළ යනවා.',
  'Boost target the compressor cannot reach (max {1} bar)': 'Compressor එකට යන්න බැරි boost target එකක් (උපරිමය {1} bar)',
  'These targets are above what the compressor can produce at all. Actual boost will stop at the hardware limit, so raising them further changes nothing.':
    'මේ targets compressor එකට කොහෙත්ම හදන්න බැරි අගයන්. ඇත්ත boost එක hardware සීමාවේදී නවතිනවා. ඒ නිසා මේවා තව වැඩි කළාට කිසි දෙයක් වෙනස් වෙන්නේ නැහැ.',
  'Fixed-geometry turbo ignores the boost target': 'Fixed-geometry turbo එක boost target එක ගණන් ගන්නේ නැහැ',
  'Without a wastegate or variable vanes, the ECU cannot control boost. Edits to this map will have no effect.':
    'Wastegate එකක් හරි variable vanes හරි නැතුව ECU එකට boost එක පාලනය කරන්න බැහැ. මේ map එක වෙනස් කළාට කිසි බලපෑමක් නැහැ.',
  'Timing well past the optimum (over-advanced)': 'Timing එක optimum එකෙන් ගොඩක් එහාට (over-advanced)',
  'Injecting this early raises peak cylinder pressure and NOx, and past the optimum it loses efficiency — so torque goes down, not up, while mechanical stress rises.':
    'මෙච්චර කලින් inject කළාම peak cylinder pressure එකයි NOx වැඩි වෙනවා. Optimum එක පැන්නාම efficiency එකත් අඩු වෙනවා — ඒ නිසා torque එක වැඩි වෙන්නේ නැහැ, අඩු වෙනවා. Mechanical stress එක වැඩි වෙනවා.',
  'Timing heavily retarded': 'Timing එක ගොඩක් retard කරලා',
  'Late injection burns fuel into the exhaust stroke: less torque, more fuel used and much hotter exhaust gas.':
    'පරක්කු වෙලා inject කරපු fuel එක exhaust stroke එකටත් යනකම් පත්තු වෙනවා: torque අඩුයි, fuel වැඩියි, exhaust gas එක ගොඩක් රත් වෙනවා.',
  "Rail pressure above the pump's {1} bar": 'Rail pressure එක pump එකේ {1} bar එකට වඩා වැඩියි',
  'The high-pressure pump cannot exceed its maximum. These targets will be capped, so the extra request does nothing.':
    'High-pressure pump එකට තමන්ගේ උපරිමය පනින්න බැහැ. මේ targets සීමා වෙනවා, ඒ නිසා වැඩිපුර ඉල්ලන එකෙන් කිසි දෙයක් වෙන්නේ නැහැ.',
  'Torque limit above the hardware design limit ({1} N·m)': 'Torque limit එක hardware design සීමාවට ({1} N·m) වඩා වැඩියි',
  'The limiter now allows more torque than the crank, pistons and driveline are designed to carry. If the engine reaches it, mechanical stress goes above 100%.':
    'දැන් limiter එකෙන් crank, pistons සහ driveline වලට දරාගන්න හදපු torque එකට වඩා ඉඩ දෙනවා. එන්ජිම ඒකට ගියොත් mechanical stress එක 100% ට උඩින් යනවා.',
  'Smoke limit allows near-stoichiometric mixtures': 'Smoke limit එකෙන් near-stoichiometric mixtures වලට ඉඩ දෙනවා',
  'Below λ 1.05 a diesel cannot burn all the fuel: heavy black smoke, soaring exhaust temperature and very little extra torque. Unburnt fuel is wasted.':
    'λ 1.05 ට අඩු වුණාම diesel එකකට ඔක්කොම fuel එක පත්තු කරන්න බැහැ: කළු දුම ගොඩක්, exhaust temperature එක වේගයෙන් වැඩි වෙනවා, torque එක වැඩි වෙන්නේ බොහොම ටිකයි. පත්තු නොවුණු fuel එක නාස්තියක්.',
  'Smoke limit set rich': 'Smoke limit එක rich පැත්තට දාලා',
  'Allowing λ below about 1.15 lets visible smoke through and raises exhaust temperature faster than it adds torque.':
    'λ 1.15 විතරට වඩා අඩු වෙන්න ඉඩ දුන්නාම පේන දුම එනවා. Torque එක වැඩි වෙනවටත් වඩා වේගයෙන් exhaust temperature එක වැඩි වෙනවා.',
};
