import type { Pairs } from '../translate';

export const siLesson5: Pairs = {
  // data/learning/lessons.ts 5
  'Explain how a diesel’s injection timing sets its ignition timing': 'Diesel එකක injection timing එකෙන් ignition timing එක තීරණය වෙන්නේ කොහොමද කියලා පැහැදිලි කරන්න',
  'Read a cylinder pressure trace': 'Cylinder pressure trace එකක් කියවන්න',
  'Describe the trade-off between advanced and retarded timing': 'Advance සහ retard timing අතර වාසි අවාසි විස්තර කරන්න',
  'Spark versus compression': 'Spark එකද compression එකද',
  'A petrol engine has a spark plug, and its **ignition timing** is when the spark fires. A diesel has no spark: the air is compressed so much (around 16:1) that it reaches several hundred °C, and fuel ignites by itself shortly after it is injected.':
    'Petrol එන්ජිමක spark plug එකක් තියෙනවා. ඒකේ **ignition timing** එක කියන්නේ spark එක පනින වෙලාව. Diesel එකක spark එකක් නැහැ: වාතය ගොඩක් තද කරනවා (16:1 විතර), එතකොට ඒක °C සිය ගාණක් රත් වෙනවා. Inject කරලා පොඩි වෙලාවකින් fuel එක ඉබේම පත්තු වෙනවා.',
  'So in a diesel, **injection timing is ignition timing**. The ECU chooses the start of injection, measured in crank degrees **before top dead centre (°BTDC)** — before the piston reaches the top of its stroke.':
    'ඒ නිසා diesel එකක **injection timing එක තමයි ignition timing එක**. Injection එක පටන් ගන්න වෙලාව ECU එක තෝරනවා. ඒක මනින්නේ **top dead centre එකට කලින් (°BTDC)** crank degrees වලින් — ඒ කියන්නේ piston එක stroke එකේ උඩටම එන්න කලින්.',
  'There is a short **ignition delay** between the start of injection and the start of combustion while the fuel evaporates and mixes.':
    'Injection එක පටන් ගන්න එකයි combustion එක පටන් ගන්න එකයි අතර පොඩි **ignition delay** එකක් තියෙනවා. ඒ වෙලාවේ fuel එක වාෂ්ප වෙලා මිශ්‍ර වෙනවා.',
  'In a diesel, when you inject decides when it burns.': 'Diesel එකක, inject කරන වෙලාවෙන් පත්තු වෙන වෙලාව තීරණය වෙනවා.',
  'Reading a cylinder pressure trace': 'Cylinder pressure trace එකක් කියවන හැටි',
  'The figure shows pressure inside one cylinder over a full turn of the crank, from bottom dead centre through top dead centre (0°) and back. The grey line is the engine **motored** — compression and expansion with no fuel. The coloured line is the engine **firing**.':
    'Figure එකෙන් පෙන්නන්නේ crank එක සම්පූර්ණ වටයක් කැරකෙද්දී එක cylinder එකක ඇතුළේ pressure එක, bottom dead centre එකේ ඉඳන් top dead centre (0°) එක හරහා ආපහු. අළු පාට line එක එන්ජිම **motored** — fuel නැතුව තද වෙලා ලිහෙන එක විතරයි. පාට line එක එන්ජිම **firing**.',
  'Pressure rises as the piston compresses the air, then jumps when combustion starts. For the best work, the peak should sit a little **after** top dead centre — usually around 5–15° — so the pressure pushes the piston down as it moves.':
    'Piston එක වාතය තද කරද්දී pressure එක වැඩි වෙනවා, combustion එක පටන් ගද්දී එකපාරට පනිනවා. හොඳම වැඩක් ගන්න නම් peak එක එන්න ඕන top dead centre එකෙන් ටිකක් **පස්සේ** — සාමාන්‍යයෙන් 5–15° විතර — එතකොට piston එක පහළට යද්දීම pressure එකෙන් ඒක තල්ලු වෙනවා.',
  'The model is single-zone: one gas temperature and pressure for the whole cylinder. Heat release follows a Wiebe curve, x = 1 − exp(−5·((θ − θ_soc)/Δθ)²), with a 40° burn and 20% of the fuel’s energy lost to the walls.':
    'Model එක single-zone: මුළු cylinder එකටම එක gas temperature එකයි එක pressure එකයි. Heat release එක Wiebe curve එකක් අනුව යනවා, x = 1 − exp(−5·((θ − θ_soc)/Δθ)²). පත්තු වෙන එක 40°, fuel එකේ energy එකෙන් 20% ක් walls වලට නැති වෙනවා.',
  'Gross indicated efficiency is the work done on the piston (∮p·dV over compression and expansion) divided by the fuel energy. Pumping and friction losses come on top.':
    'Gross indicated efficiency කියන්නේ piston එකට කරපු වැඩ (compression සහ expansion පුරා ∮p·dV) fuel energy එකෙන් බෙදුවාම එන අගය. Pumping සහ friction losses ඊට අමතරයි.',
  'Peak pressure a little after TDC turns heat into the most work.': 'TDC එකෙන් ටිකක් පස්සේ එන peak pressure එකකින් රස්නෙන් වැඩිම වැඩක් ගන්න පුළුවන්.',
  'Too early, too late': 'කලින් වැඩියි, පරක්කු වැඩියි',
  '**Advanced** timing (injecting earlier) burns more fuel before TDC. Peak pressure and temperature climb sharply. Efficiency improves up to a point — but high peak temperature creates more **nitrogen oxides (NOx)**, and very high pressure stresses the engine. Combustion also gets louder.':
    '**Advanced** timing එකකදී (කලින් inject කළාම) TDC එකට කලින් වැඩිපුර fuel පත්තු වෙනවා. Peak pressure එකයි temperature එකයි වේගයෙන් නගිනවා. යම් තැනකට වෙනකම් efficiency එක හොඳ වෙනවා — ඒත් peak temperature එක වැඩි වුණාම **nitrogen oxides (NOx)** වැඩියෙන් හැදෙනවා, pressure එක ගොඩක් වැඩි වුණාම එන්ජිමට stress එනවා. Combustion සද්දයත් වැඩි වෙනවා.',
  '**Retarded** timing (injecting later) burns more fuel while the piston is already moving down. Peak pressure falls and NOx drops, but less heat becomes work: efficiency falls, and the unused heat leaves as hotter exhaust. Fuel burning late also makes more soot.':
    '**Retarded** timing එකකදී (පරක්කු වෙලා inject කළාම) piston එක දැනටමත් පහළට යද්දී වැඩිපුර fuel පත්තු වෙනවා. Peak pressure එක අඩු වෙනවා, NOx අඩු වෙනවා, ඒත් වැඩ වෙන රස්නෙ අඩුයි: efficiency එක අඩු වෙනවා, පාවිච්චි නොවුණු රස්නෙ exhaust එකෙන් පිට වෙලා ඒක තව රත් වෙනවා. පරක්කු වෙලා පත්තු වෙන fuel වලින් soot එකත් වැඩියි.',
  'Move the timing slider from one end to the other and watch peak pressure, efficiency and exhaust temperature trade against each other.':
    'Timing slider එක එක කෙළවරක ඉඳන් අනිත් කෙළවරට ගෙනිහින්, peak pressure, efficiency සහ exhaust temperature එකක් හොඳ වෙද්දී අනිත් එක නරක් වෙන හැටි බලන්න.',
  'Advance: more efficiency, pressure and NOx. Retard: hotter exhaust, less efficiency.':
    'Advance: efficiency, pressure සහ NOx වැඩියි. Retard: exhaust එක රත්, efficiency එක අඩුයි.',
  'How the ECU picks timing': 'ECU එක timing එක තෝරන හැටි',
  'The timing map gives a base value for each engine speed and fuel quantity. At higher speed there is less time for the same ignition delay, so timing advances with RPM. The ECU then adds corrections — more advance when the engine is cold, for example, to help it start and run smoothly.':
    'Timing map එකෙන් හැම engine speed එකකටයි fuel ප්‍රමාණයකටයි මූලික අගයක් දෙනවා. Speed එක වැඩි වෙද්දී එකම ignition delay එකට තියෙන වෙලාව අඩුයි. ඒ නිසා RPM එකත් එක්ක timing එක advance වෙනවා. ඊට පස්සේ ECU එක corrections එකතු කරනවා — උදාහරණයක් විදිහට එන්ජිම සීතල වෙලාවට තව advance කරනවා, start වෙලා හොඳට දුවන්න.',
  'The calibration engineer balances efficiency, noise, peak pressure, exhaust temperature and emissions limits. Those limits are part of the engine’s legal approval, so in the real world timing is never a free choice.':
    'Calibration engineer efficiency, සද්දය, peak pressure, exhaust temperature සහ emissions limits අතර සමබර කරනවා. ඒ සීමා එන්ජිමේ නීතිමය අනුමැතියේ කොටසක්. ඒ නිසා ඇත්ත ලෝකයේ timing කියන්නේ කැමති විදිහට තෝරන්න පුළුවන් දෙයක් නෙවෙයි.',
  'Timing is mapped by speed and load, with corrections, within emissions limits.':
    'Timing එක speed එකෙනුයි load එකෙනුයි map කරලා, corrections එක්ක, emissions limits ඇතුළේ තියෙනවා.',
  'What starts combustion in a diesel engine?': 'Diesel එන්ජිමක combustion එක පටන් ගන්නේ මොකෙන්ද?',
  'A spark plug': 'Spark plug එකකින්',
  'A glow plug, every cycle': 'හැම cycle එකකදීම glow plug එකකින්',
  'The heat of compressed air': 'තද කරපු වාතයේ රස්නෙන්',
  'The turbocharger': 'Turbocharger එකෙන්',
  'Compression heats the air enough for injected fuel to self-ignite. Glow plugs only help cold starts.':
    'තද කළාම වාතය, inject කරපු fuel එක ඉබේ පත්තු වෙන්න තරම් රත් වෙනවා. Glow plugs උදව් වෙන්නේ cold starts වලට විතරයි.',
  '“12° BTDC” means injection starts…': '“12° BTDC” කියන්නේ injection එක පටන් ගන්නේ…',
  '12° of crank rotation before the piston reaches the top': 'Piston එක උඩටම එන්න crank එක 12° ක් කැරකෙන්න තියෙද්දී',
  '12 ms before the spark': 'Spark එකට 12 ms කට කලින්',
  '12° after the piston reaches the top': 'Piston එක උඩට ආවාට පස්සේ 12° කින්',
  'At 12% pedal': 'Pedal එක 12% දී',
  'BTDC = before top dead centre, measured in crankshaft degrees.': 'BTDC = before top dead centre, crankshaft degrees වලින් මනිනවා.',
  'Where should peak cylinder pressure ideally occur?': 'Peak cylinder pressure එක එන්න හොඳම තැන කොහෙද?',
  'Well before TDC': 'TDC එකට ගොඩක් කලින්',
  'Exactly at BDC': 'හරියටම BDC එකේදී',
  'A little after TDC': 'TDC එකෙන් ටිකක් පස්සේ',
  'When the exhaust valve opens': 'Exhaust valve එක ඇරෙද්දී',
  'A few degrees after TDC lets the pressure push the piston down effectively.': 'TDC එකෙන් degrees කිහිපයකට පස්සේ ආවොත් pressure එකෙන් piston එක හොඳට පහළට තල්ලු වෙනවා.',
  'Retarding injection timing typically…': 'Injection timing එක retard කළාම සාමාන්‍යයෙන්…',
  'Raises peak pressure and NOx': 'Peak pressure එකයි NOx වැඩි වෙනවා',
  'Lowers efficiency and raises exhaust temperature': 'Efficiency එක අඩු වෙලා exhaust temperature එක වැඩි වෙනවා',
  'Has no effect on a diesel': 'Diesel එකකට කිසි බලපෑමක් නැහැ',
  'Lowers exhaust temperature': 'Exhaust temperature එක අඩු වෙනවා',
  'Late burning does less work on the piston; the leftover heat goes out with the exhaust.':
    'පරක්කු වෙලා පත්තු වුණාම piston එකට කරන වැඩ අඩුයි; ඉතුරු රස්නෙ exhaust එකත් එක්ක එළියට යනවා.',
  'Why does timing usually advance as engine speed rises?': 'Engine speed එක වැඩි වෙද්දී timing එක සාමාන්‍යයෙන් advance වෙන්නේ ඇයි?',
  'The ignition delay takes more crank degrees at higher speed': 'Speed එක වැඩි වෙද්දී ignition delay එකට crank degrees වැඩියෙන් යනවා',
  'The fuel gets thicker': 'Fuel එක උකු වෙනවා',
  'Boost falls at high speed': 'Speed එක වැඩි වෙද්දී boost එක අඩු වෙනවා',
  'To make the engine louder': 'එන්ජිමේ සද්දය වැඩි කරන්න',
  'A similar delay in milliseconds covers more degrees when the crank turns faster, so injection starts earlier.':
    'Milliseconds වලින් එකම වගේ delay එකක් වුණත් crank එක වේගයෙන් කැරකෙද්දී degrees වැඩි ගාණක් යනවා. ඒ නිසා injection එක කලින් පටන් ගන්නවා.',
  'Open the injection timing map.': 'Injection timing map එක අරින්න.',
  'Change timing and watch EGT and efficiency respond.': 'Timing එක වෙනස් කරලා, EGT එකයි efficiency එකයි වෙනස් වෙන හැටි බලන්න.',
};
