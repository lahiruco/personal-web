import type { Pairs } from '../translate';

export const siLesson2: Pairs = {
  // data/learning/lessons.ts 2
  'Explain why an engine’s power is limited by the air it can trap': 'එන්ජිමක power එක සීමා වෙන්නේ ඒකට ඇතුළේ හිර කරගන්න පුළුවන් වාතයෙන් කියලා පැහැදිලි කරන්න',
  'Calculate air–fuel ratio and lambda': 'Air–fuel ratio එකයි lambda එකයි ගණනය කරන්න',
  'Describe how a diesel ECU’s smoke limiter caps fuel': 'Diesel ECU එකක smoke limiter එක fuel එක සීමා කරන හැටි විස්තර කරන්න',
  'Why fuel injection is electronic': 'Fuel injection එක electronic කරලා තියෙන්නේ ඇයි?',
  '**Electronic fuel injection (EFI)** means the ECU decides how much fuel each cylinder gets and opens an injector for exactly that long. Older engines used mechanical pumps and carburettors; electronics made fuelling precise, adaptable and checkable.':
    '**Electronic fuel injection (EFI)** කියන්නේ හැම cylinder එකකටම යන fuel ප්‍රමාණය ECU එක තීරණය කරලා, හරියටම ඒ වෙලාවට විතරක් injector එකක් අරින එක. පරණ engines වල තිබුණේ mechanical pumps සහ carburettors; electronics නිසා fuel දෙන එක හරියටම කරන්න, වෙනස් කරන්න, පරීක්ෂා කරන්න පුළුවන් වුණා.',
  'Precision matters because burning fuel needs oxygen. Too little fuel wastes the air you have; too much leaves fuel with nothing to burn with — it comes out as smoke, heat and wasted money.':
    'හරියටම කරන එක වැදගත්, මොකද fuel පත්තු වෙන්න oxygen ඕන. Fuel අඩු වැඩියි නම් තියෙන වාතය නාස්ති වෙනවා; වැඩි වැඩියි නම් පත්තු වෙන්න වාතය නැති fuel ඉතුරු වෙනවා — ඒවා එළියට එන්නේ දුම, රස්නෙ සහ නාස්ති වුණු සල්ලි විදිහට.',
  'EFI lets the ECU match fuel to air precisely, every injection.': 'EFI නිසා හැම injection එකකදීම ECU එකට fuel එක වාතයට හරියටම ගළපන්න පුළුවන්.',
  'Air is the real limit': 'ඇත්ත සීමාව වාතය',
  'Each cylinder can only trap so much air per cycle — set by its size, how well it fills (**volumetric efficiency**), and the pressure and temperature of the air going in.':
    'එක cycle එකකදී එක cylinder එකකට හිර කරගන්න පුළුවන් වාතය සීමිතයි — ඒක තීරණය වෙන්නේ ඒකේ size එක, කොච්චර හොඳට පිරෙනවද කියන එක (**volumetric efficiency**), ඇතුළට යන වාතයේ pressure එක සහ temperature එක අනුව.',
  'The ECU estimates that air from its sensors: engine speed, manifold pressure (MAP), intake air temperature and the air-flow meter (MAF). In the figure, raise the boost and watch the air mass grow.':
    'ECU එක ඒ වාතය ඇස්තමේන්තු කරන්නේ sensors වලින්: engine speed, manifold pressure (MAP), intake air temperature සහ air-flow meter (MAF). Figure එකේ boost එක වැඩි කරලා, air mass එක වැඩි වෙන හැටි බලන්න.',
  'More trapped air allows more fuel — and more power.': 'හිර වෙන වාතය වැඩි වෙද්දී තව fuel දාන්න පුළුවන් — ඒ කියන්නේ power එකත් වැඩියි.',
  'Air–fuel ratio and lambda': 'Air–fuel ratio සහ lambda',
  'The **air–fuel ratio (AFR)** is the mass of air divided by the mass of fuel. Diesel needs about **14.5 kg of air for every kg of fuel** to burn completely — the stoichiometric ratio.':
    '**Air–fuel ratio (AFR)** කියන්නේ වාතයේ mass එක, fuel එකේ mass එකෙන් බෙදුවාම එන අගය. Diesel සම්පූර්ණයෙන් පත්තු වෙන්න **fuel kg එකකට වාතය 14.5 kg** විතර ඕන — ඒකට කියන්නේ stoichiometric ratio එක කියලා.',
  '**Lambda (λ)** is the actual AFR divided by that ideal: λ = 1 means exactly enough air, λ = 2 means twice as much as needed, λ below 1 means not enough.':
    '**Lambda (λ)** කියන්නේ ඇත්ත AFR එක ඒ අගයෙන් බෙදුවාම එන එක: λ = 1 කියන්නේ හරියටම ඇති තරම් වාතය, λ = 2 කියන්නේ ඕන ප්‍රමාණය වගේ දෙගුණයක්, λ 1 ට අඩුයි කියන්නේ වාතය මදි.',
  'Petrol engines run close to λ = 1 so their catalytic converter works. Diesels always run lean (λ well above 1) and control power by the amount of fuel alone — there is no throttle restricting the air.':
    'Petrol engines දුවන්නේ λ = 1 ළඟ, එතකොටයි ඒවායේ catalytic converter එක වැඩ කරන්නේ. Diesels හැම වෙලාවෙම දුවන්නේ lean (λ 1 ට වඩා ගොඩක් වැඩියි), power එක පාලනය කරන්නේ fuel ප්‍රමාණයෙන් විතරයි — වාතය සීමා කරන throttle එකක් නැහැ.',
  'λ = m_air / (m_fuel × 14.5). With 900 mg of air and 40 mg of fuel: 900 / (40 × 14.5) = 1.55.':
    'λ = m_air / (m_fuel × 14.5). වාතය 900 mg, fuel 40 mg නම්: 900 / (40 × 14.5) = 1.55.',
  'Diesel fuel is injected into hot compressed air and burns as it mixes. Some pockets are always rich even when the overall λ is lean, which is why a diesel starts to smoke at λ ≈ 1.2–1.4, well before λ = 1.':
    'Diesel fuel එක inject වෙන්නේ රත් වෙලා තද වෙච්ච වාතයට, පත්තු වෙන්නේ මිශ්‍ර වෙන ගමන්. මුළු λ එක lean වුණත් සමහර තැන් හැම වෙලාවෙම rich. Diesel එකක් λ = 1 ට ගොඩක් කලින්, λ ≈ 1.2–1.4 දීම දුම දාන්න පටන් ගන්නේ ඒකයි.',
  'Lambda compares the air you have with the air the fuel needs.': 'Lambda එකෙන් කරන්නේ තියෙන වාතයයි, fuel එකට ඕන වාතයයි සසඳන එක.',
  'The smoke limiter': 'Smoke limiter එක',
  'Push the fuel slider up with low boost. λ drops, smoke rises and exhaust temperature climbs. This is the black smoke you see from an old truck pulling away.':
    'Boost එක අඩුවෙන් තියලා fuel slider එක වැඩි කරන්න. λ අඩු වෙනවා, දුම වැඩි වෙනවා, exhaust temperature එක නගිනවා. පරණ lorry එකක් පටන් ගද්දී පේන කළු දුම මේකයි.',
  'A diesel ECU prevents it with a **smoke limiter**: a minimum lambda for each engine speed. Whatever the driver asks for, the ECU never injects more fuel than the measured air allows at that minimum λ. In the figure, "after smoke limiter" shows the fuel it would really inject.':
    'Diesel ECU එකක් **smoke limiter** එකකින් ඒක වළක්වනවා: හැම engine speed එකකටම අඩුම lambda එකක් තියෙනවා. රියදුරා කොච්චර ඉල්ලුවත්, ඒ අඩුම λ එකේදී මැනපු වාතය ඉඩ දෙන ප්‍රමාණයට වඩා ECU එක කවදාවත් fuel inject කරන්නේ නැහැ. Figure එකේ "after smoke limiter" කියන තැනින් පේන්නේ ඒක ඇත්තටම inject කරන fuel එක.',
  'The smoke limiter caps fuel to the air available.': 'Smoke limiter එක, තියෙන වාතයට ගැළපෙන්න fuel එක සීමා කරනවා.',
  'An engine traps 1000 mg of air and injects 50 mg of diesel. What is lambda (stoichiometric AFR 14.5)?':
    'එන්ජිමක වාතය 1000 mg ක් හිර වෙනවා, diesel 50 mg ක් inject කරනවා. Lambda එක කීයද (stoichiometric AFR 14.5)?',
  'About 0.73': '0.73 විතර',
  'About 1.38': '1.38 විතර',
  'About 2.0': '2.0 විතර',
  'Exactly 14.5': 'හරියටම 14.5',
  'How does a diesel engine mainly control its power output?': 'Diesel එන්ජිමක් ප්‍රධාන වශයෙන් power output එක පාලනය කරන්නේ කොහොමද?',
  'By closing a throttle to restrict air': 'වාතය සීමා කරන්න throttle එකක් වහලා',
  'By changing the amount of fuel injected': 'Inject කරන fuel ප්‍රමාණය වෙනස් කරලා',
  'By changing the spark timing': 'Spark timing එක වෙනස් කරලා',
  'By keeping λ at exactly 1': 'λ හරියටම 1 ක තියාගෙන',
  'A diesel takes in all the air it can and varies the fuel — quantity control rather than throttling.':
    'Diesel එකක් පුළුවන් තරම් වාතය අරගෙන fuel එක වෙනස් කරනවා — throttle කරනවා වෙනුවට ප්‍රමාණයෙන් පාලනය කරනවා.',
  'Why does a diesel smoke before λ reaches 1?': 'λ 1 ට එන්නත් කලින් diesel එකක් දුම දාන්නේ ඇයි?',
  'Its sensors are less accurate': 'ඒකේ sensors වල නිරවද්‍යතාව අඩුයි',
  'Fuel and air are never perfectly mixed, so rich pockets form': 'Fuel එකයි වාතයයි කවදාවත් සම්පූර්ණයෙන් මිශ්‍ර වෙන්නේ නැහැ, ඒ නිසා rich තැන් හැදෙනවා',
  'Diesel needs less air than petrol': 'Diesel වලට petrol වලට වඩා අඩුවෙන් වාතය ඕන',
  'The turbo stops working': 'Turbo එක වැඩ කරන එක නවතිනවා',
  'Fuel burns as it mixes into the air; locally rich zones produce soot even with spare air overall.':
    'Fuel එක පත්තු වෙන්නේ වාතයත් එක්ක මිශ්‍ර වෙන ගමන්; මුළු ප්‍රමාණයෙන් වාතය ඉතුරු වුණත් rich තැන්වල soot හැදෙනවා.',
  'What does the smoke limiter do?': 'Smoke limiter එකෙන් කරන්නේ මොකක්ද?',
  'Limits fuel so lambda never drops below a set minimum': 'Lambda එක නියම කරපු අඩුම අගයට වඩා අඩු වෙන්නේ නැති වෙන්න fuel එක සීමා කරනවා',
  'Filters smoke out of the exhaust': 'Exhaust එකෙන් දුම පෙරනවා',
  'Raises boost when smoke appears': 'දුම එද්දී boost එක වැඩි කරනවා',
  'Turns on the warning light': 'Warning light එක පත්තු කරනවා',
  'It caps injection quantity to the measured air at a calibrated minimum λ.': 'Calibrate කරපු අඩුම λ එකකදී මැනපු වාතයට ගැළපෙන්න, inject කරන ප්‍රමාණය සීමා කරනවා.',
  'Raising boost pressure at the same fuel quantity will…': 'Fuel ප්‍රමාණය එකම වෙලා boost pressure එක වැඩි කළොත්…',
  'Lower lambda': 'Lambda එක අඩු වෙනවා',
  'Raise lambda': 'Lambda එක වැඩි වෙනවා',
  'Not change lambda': 'Lambda එක වෙනස් වෙන්නේ නැහැ',
  'Make the mixture rich': 'Mixture එක rich වෙනවා',
  'More boost traps more air; with the same fuel, λ goes up.': 'Boost එක වැඩි වෙද්දී තව වාතය හිර වෙනවා; fuel එක එකම නම් λ වැඩි වෙනවා.',
  'Watch lambda, smoke and EGT respond as you press the pedal.': 'Pedal එක ඔබද්දී lambda, දුම සහ EGT වෙනස් වෙන හැටි බලන්න.',
  'Open the smoke limiter curve.': 'Smoke limiter curve එක අරින්න.',
};
