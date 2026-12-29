import type { Pairs } from '../translate';

export const siLesson6: Pairs = {
  // data/learning/lessons.ts 6
  'Read a 2D calibration map and its axes': '2D calibration map එකකුයි ඒකේ axes ටිකයි කියවන්න',
  'Explain how the ECU interpolates between map cells': 'ECU එක map cells අතර interpolate කරන හැටි පැහැදිලි කරන්න',
  'Describe how limiters protect the engine and why changes must be tested':
    'Limiters වලින් එන්ජිම ආරක්ෂා වෙන හැටියි, වෙනස්කම් test කරන්නම ඕන ඇයි කියන එකයි විස්තර කරන්න',
  'Maps, curves and constants': 'Maps, curves සහ constants',
  'A calibration is mostly tables. A **constant** is a single number (idle speed). A **curve** (1D map) gives a value for each point on one axis — the torque limiter by engine speed. A **map** (2D) gives a value for every combination of two axes — injection quantity by engine speed and pedal position.':
    'Calibration එකක වැඩි හරියක් තියෙන්නේ tables. **Constant** එකක් කියන්නේ එක ඉලක්කමක් (idle speed). **Curve** එකකින් (1D map) එක axis එකක හැම point එකකටම අගයක් දෙනවා — engine speed අනුව torque limiter එක. **Map** එකකින් (2D) axes දෙකක හැම එකතුවකටම අගයක් දෙනවා — engine speed සහ pedal position අනුව injection quantity එක.',
  'The values on each axis are called **breakpoints**. The engine rarely sits exactly on one, so the ECU interpolates.':
    'හැම axis එකකම තියෙන අගයන්ට කියන්නේ **breakpoints** කියලා. එන්ජිම හරියටම එකක් උඩ තියෙන්නේ කලාතුරකින්, ඒ නිසා ECU එක interpolate කරනවා.',
  'Constants, curves (1D) and maps (2D) make up a calibration.': 'Calibration එකක් හැදෙන්නේ constants, curves (1D) සහ maps (2D) වලින්.',
  'Interpolation: reading between the cells': 'Interpolation: cells අතර කියවන හැටි',
  'Move the operating point in the figure. The ECU finds the four cells around it and blends them, giving more weight to the nearer cells. This is **bilinear interpolation** — first along one axis, then along the other.':
    'Figure එකේ operating point එක හොල්ලන්න. ECU එක ඒක වටේ තියෙන cells හතර හොයාගෙන ඒවා මිශ්‍ර කරනවා, ළඟ cells වලට වැඩි බරක් දීලා. මේකට කියන්නේ **bilinear interpolation** කියලා — මුලින් එක axis එකක් දිගේ, ඊට පස්සේ අනිත් එක දිගේ.',
  'Interpolation is why smooth maps matter: a single odd cell affects a whole region around it, and a step between neighbours becomes a step the driver can feel.':
    'Maps සුමට වෙන්න ඕන ඇයි කියන එකට හේතුව interpolation එක: වෙනස් cell එකක් තිබුණත් ඒක වටේ මුළු පෙදෙසටම බලපානවා, ළඟ ළඟ cells අතර පැනීමක් රියදුරාට දැනෙන පැනීමක් වෙනවා.',
  'Outside the axes, the ECU holds the edge value rather than guessing beyond the table.':
    'Axes වලින් පිටදී ECU එක table එකෙන් එහා අනුමාන කරන්නේ නැහැ, කෙළවරේ අගය තියාගන්නවා.',
  'With fractional positions t_x and t_y between breakpoints, the result is v = (1−t_x)(1−t_y)·v₀₀ + t_x(1−t_y)·v₁₀ + (1−t_x)t_y·v₀₁ + t_x·t_y·v₁₁. The four weights always add up to 1.':
    'Breakpoints අතර t_x සහ t_y කියන භාග පිහිටීම් තියෙද්දී ප්‍රතිඵලය v = (1−t_x)(1−t_y)·v₀₀ + t_x(1−t_y)·v₁₀ + (1−t_x)t_y·v₀₁ + t_x·t_y·v₁₁. බර හතරේ එකතුව හැම වෙලාවෙම 1.',
  'Real ECUs store axes and values as integers with scaling factors to save memory and time; the calibration tool converts them to engineering units for you.':
    'Memory එකයි වෙලාවයි ඉතුරු කරගන්න ඇත්ත ECUs වල axes සහ values තියාගන්නේ scaling factors එක්ක integers විදිහට; calibration tool එක ඒවා engineering units වලට හරවනවා.',
  'Four surrounding cells, weighted by distance, give the value.': 'වටේ cells හතර, දුර අනුව බර දීලා, අගය දෙනවා.',
  'Maps work as a chain': 'Maps වැඩ කරන්නේ දම්වැලක් වගේ',
  'No map acts alone. The pedal and speed give a **driver-demand fuel** quantity. That quantity selects the **boost target**, **rail pressure** and **injection timing** from their maps. Then the **smoke limiter** caps fuel to the measured air and the **torque limiter** caps it to what the drivetrain can take.':
    'කිසිම map එකක් තනියම වැඩ කරන්නේ නැහැ. Pedal එකෙනුයි speed එකෙනුයි **driver-demand fuel** ප්‍රමාණයක් එනවා. ඒ ප්‍රමාණයෙන් **boost target**, **rail pressure** සහ **injection timing** ඒවායේ maps වලින් තෝරනවා. ඊට පස්සේ **smoke limiter** එක මැනපු වාතයට ගැළපෙන්නත්, **torque limiter** එක drivetrain එකට දරාගන්න පුළුවන් තරමටත් fuel එක සීමා කරනවා.',
  'Change one map and the others respond. Ask for more fuel without more air, and the smoke limiter simply takes it away again.':
    'එක map එකක් වෙනස් කළාම අනිත් ඒවාත් ඒකට ප්‍රතිචාර දක්වනවා. වාතය වැඩි කරන්නේ නැතුව තව fuel ඉල්ලුවොත් smoke limiter එක ඒක ආපහු අයින් කරනවා.',
  'Demand → targets → limiters: every change ripples through the chain.': 'Demand → targets → limiters: හැම වෙනසක්ම දම්වැල දිගේ යනවා.',
  'Calibrating responsibly': 'වගකීමෙන් calibrate කරන එක',
  'Limiters exist to protect hardware and people: peak cylinder pressure, turbo speed, exhaust temperature, gearbox torque. A calibration that ignores them can break an engine.':
    'Limiters තියෙන්නේ hardware ආරක්ෂා කරන්නයි මිනිස්සු ආරක්ෂා කරන්නයි: peak cylinder pressure, turbo speed, exhaust temperature, gearbox torque. ඒවා ගණන් නොගන්න calibration එකකින් එන්ජිමක් කැඩෙන්න පුළුවන්.',
  'Real calibration work is done by trained engineers with test benches, measured data and a lot of time. Every change is validated across temperatures, altitudes and ageing parts. Production calibrations are also part of a vehicle’s emissions approval: changing them on a road vehicle can be illegal and can disable emissions or safety systems.':
    'ඇත්ත calibration වැඩ කරන්නේ පුහුණු engineers ලා, test benches, මැනපු data සහ ගොඩක් කාලයක් එක්ක. හැම වෙනසක්ම වෙනස් temperatures, altitudes සහ පරණ වෙන කොටස් එක්ක තහවුරු කරනවා. Production calibrations වාහනයේ emissions approval එකේ කොටසකුත් වෙනවා: පාරේ යන වාහනයක ඒවා වෙනස් කරන එක නීති විරෝධී වෙන්න පුළුවන්, emissions හරි safety systems හරි වැඩ නොකරන්න වෙන්නත් පුළුවන්.',
  'TorqueLab is a safe place to learn these ideas. Everything here is simulated, nothing is written to a real ECU, and the results are estimates for learning — not settings to copy to a vehicle.':
    'මේවා ඉගෙනගන්න ආරක්ෂිත තැනක් තමයි TorqueLab. මෙතන හැම දෙයක්ම simulate කරපු ඒවා, ඇත්ත ECU එකකට කිසි දෙයක් ලියන්නේ නැහැ, ප්‍රතිඵල ඉගෙනගන්න දෙන ඇස්තමේන්තු — වාහනයකට copy කරන්න ඕන settings නෙවෙයි.',
  'Limiters protect the engine; real calibration is validated, regulated engineering.':
    'Limiters වලින් එන්ජිම ආරක්ෂා වෙනවා; ඇත්ත calibration කියන්නේ තහවුරු කරපු, නීතියෙන් පාලනය වෙන engineering වැඩක්.',
  'The engine runs between two breakpoints of a map. What does the ECU do?': 'එන්ජිම දුවන්නේ map එකක breakpoints දෙකක් අතර. ECU එක මොකද කරන්නේ?',
  'Uses the nearest cell only': 'ළඟම cell එක විතරක් පාවිච්චි කරනවා',
  'Interpolates between the surrounding cells': 'වටේ තියෙන cells අතර interpolate කරනවා',
  'Stops injecting until it reaches a breakpoint': 'Breakpoint එකකට එනකම් inject කරන එක නවත්තනවා',
  'Uses the largest of the cells': 'Cells වලින් ලොකුම එක පාවිච්චි කරනවා',
  'It blends the surrounding cells by distance — bilinear interpolation for a 2D map.': 'වටේ තියෙන cells දුර අනුව මිශ්‍ර කරනවා — 2D map එකකට bilinear interpolation.',
  'In bilinear interpolation, the four cell weights always add up to…': 'Bilinear interpolation වලදී cells හතරේ බර එකතු කළාම හැම වෙලාවෙම එන්නේ…',
  'The cell value': 'Cell එකේ අගය',
  'The weights share out 100% of the result between the four cells.': 'බර වලින් ප්‍රතිඵලයේ 100% ම cells හතර අතර බෙදෙනවා.',
  'What happens when the operating point is beyond the last breakpoint?': 'Operating point එක අන්තිම breakpoint එකෙන් එහාට ගියාම මොකද වෙන්නේ?',
  'The ECU extrapolates the trend': 'ECU එක trend එක දිගටම extrapolate කරනවා',
  'The ECU holds the edge value': 'ECU එක කෙළවරේ අගය තියාගන්නවා',
  'The engine stalls': 'එන්ජිම නවතිනවා',
  'The value becomes zero': 'අගය බිංදුව වෙනවා',
  'Lookups are clamped at the edges, so the table never produces untested values.':
    'Lookups කෙළවරවලදී සීමා වෙනවා, ඒ නිසා table එකෙන් test නොකරපු අගයන් කවදාවත් එන්නේ නැහැ.',
  'You increase the driver-demand fuel map but not the boost target. What is likely?':
    'ඔයා driver-demand fuel map එක වැඩි කරනවා, ඒත් boost target එක වැඩි කරන්නේ නැහැ. වෙන්න ඉඩ තියෙන්නේ මොකක්ද?',
  'Power rises by the full amount': 'Power එක මුළු ප්‍රමාණයෙන්ම වැඩි වෙනවා',
  'The smoke limiter caps fuel to the available air, so little changes at full load':
    'Smoke limiter එක තියෙන වාතයට fuel එක සීමා කරනවා, ඒ නිසා full load එකේදී ලොකු වෙනසක් නැහැ',
  'Rail pressure falls': 'Rail pressure එක අඩු වෙනවා',
  'The engine runs leaner': 'එන්ජිම තව lean වෙලා දුවනවා',
  'Without more air the smoke limiter takes the extra fuel away again.': 'වාතය වැඩි වෙන්නේ නැතුව, වැඩිපුර fuel එක smoke limiter එක ආපහු අයින් කරනවා.',
  'Why can changing a road vehicle’s production calibration be a problem?': 'පාරේ යන වාහනයක production calibration එක වෙනස් කරන එක ප්‍රශ්නයක් වෙන්න පුළුවන් ඇයි?',
  'Calibrations can’t be changed': 'Calibrations වෙනස් කරන්න බැහැ',
  'It is part of the emissions approval and can disable protection or emissions systems':
    'ඒක emissions approval එකේ කොටසක්, වෙනස් කළාම ආරක්ෂා කරන හරි emissions හරි systems වැඩ නොකරන්න පුළුවන්',
  'It only affects the radio': 'බලපාන්නේ radio එකට විතරයි',
  'It always voids the tyres': 'හැම වෙලාවෙම tyres වල warranty නැති වෙනවා',
  'Production calibrations are validated and approved; unvalidated changes can be illegal and unsafe.':
    'Production calibrations තහවුරු කරලා අනුමත කරපු ඒවා; තහවුරු නොකරපු වෙනස්කම් නීති විරෝධී වෙන්නත්, අනාරක්ෂිත වෙන්නත් පුළුවන්.',
  'Edit a map and watch the live operating point move across it.': 'Map එකක් වෙනස් කරලා, ඒක හරහා live operating point එක යන හැටි බලන්න.',
  'Compare your calibration against stock.': 'ඔයාගේ calibration එක stock එකත් එක්ක සසඳන්න.',
};
