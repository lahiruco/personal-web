import type { Pairs } from '../translate';

export const siLimits: Pairs = {
  // data/simulator/explanations.ts
  'Injector limit': 'Injector limit',
  'Fuel request above injector capacity': 'ඉල්ලපු fuel එක injectors වලට දෙන්න පුළුවන් ප්‍රමාණයට වඩා වැඩියි',
  'The calibration asked for more fuel per stroke than the injectors can physically deliver. The extra request is simply not injected — a hardware limit no map value can get past.':
    'Injectors වලට ඇත්තටම දෙන්න පුළුවන් ප්‍රමාණයට වඩා fuel එකක් stroke එකකට calibration එකෙන් ඉල්ලුවා. ඒ වැඩි කොටස inject වෙන්නේම නැහැ — කිසිම map අගයකට hardware සීමාවක් පනින්න බැහැ.',
  'Smoke limiter': 'Smoke limiter',
  'Fuel capped by air mass': 'තියෙන air mass එක අනුව fuel එක සීමා කරලා',
  'The ECU capped fuel because there is not enough air to burn more cleanly. This is common right after you press the pedal — the turbo has not built boost yet (turbo lag).':
    'වැඩිපුර fuel එකක් පිරිසිදුව පත්තු කරන්න තරම් වාතය නැති නිසා ECU එක fuel එක සීමා කළා. Pedal එක එබුව ගමන් මේක සාමාන්‍ය දෙයක් — turbo එක තාම boost එක හදලා නැහැ (turbo lag).',
  'Torque capped by ECU': 'ECU එකෙන් torque එක සීමා කරලා',
  'Torque reached the limit the ECU allows at this speed. Extra fuel would not add torque here — the limiter protects the gearbox and driveline.':
    'මේ speed එකට ECU එක ඉඩ දෙන torque සීමාවට ආවා. මෙතනදී තව fuel දැම්මට torque එක වැඩි වෙන්නේ නැහැ — මේ limiter එකෙන් gearbox එකයි driveline එකයි ආරක්ෂා වෙනවා.',
  'EGT protection': 'EGT protection',
  'Fuel reduced — exhaust too hot': 'Fuel එක අඩු කරලා — exhaust එක රත් වැඩියි',
  'Exhaust gas temperature passed its limit, so the ECU is removing fuel to protect the turbine and pistons. Rich mixtures and late injection timing both raise EGT.':
    'Exhaust gas temperature එක සීමාව පැන්නා. ඒ නිසා turbine එකයි pistons ටිකයි ආරක්ෂා කරන්න ECU එක fuel එක අඩු කරනවා. Rich mixtures සහ පරක්කු injection timing කියන දෙකෙන්ම EGT එක වැඩි වෙනවා.',
  'Rev limiter': 'Rev limiter',
  'Fuel cut at redline': 'Redline එකේදී fuel එක නවත්තලා',
  'Engine speed reached the redline, so the ECU is cutting fuel to stop it over-revving.':
    'Engine speed එක redline එකට ආවා. ඒ නිසා ඊට වඩා වේගයෙන් කැරකෙන එක නවත්තන්න ECU එක fuel එක කපනවා.',
  Overboost: 'Overboost',
  'Boost above turbo spec': 'Boost එක turbo spec එකට වඩා වැඩියි',
  'Boost pressure is above what this turbocharger is specified for. Cylinder pressure and turbo shaft speed rise sharply — a common cause of turbo and head-gasket failure.':
    'Boost pressure එක මේ turbocharger එකේ spec එකට වඩා වැඩියි. Cylinder pressure එකයි turbo shaft speed එකයි වේගයෙන් වැඩි වෙනවා — turbo සහ head-gasket කැඩෙන්න පොදු හේතුවක්.',
  'Crankshaft speed in revolutions per minute.': 'Crankshaft එක විනාඩියකට කැරකෙන වාර ගාණ.',
  'Twisting force at the crankshaft (brake torque, after friction).': 'Crankshaft එකේ ඇඹරෙන බලය (brake torque, friction අඩු කළාට පස්සේ).',
  'Rate of doing work: torque × speed.': 'වැඩ කරන වේගය: torque × speed.',
  'Intake manifold pressure above atmospheric, produced by the turbocharger.': 'Turbocharger එකෙන් හදන, වායුගෝලයට වඩා වැඩි intake manifold pressure එක.',
  'Fuel used per hour at the current operating point.': 'දැන් තියෙන operating point එකේදී පැයකට යන fuel ප්‍රමාණය.',
  'Brake-specific fuel consumption — grams of fuel per kWh of work. Lower is more efficient.':
    'Brake-specific fuel consumption — වැඩ kWh එකකට යන fuel ග්‍රෑම් ගාණ. අඩු වෙන තරමට efficiency එක හොඳයි.',
  'Exhaust gas temperature before the turbine.': 'Turbine එකට කලින් exhaust gas temperature එක.',
  'Engine coolant temperature. The thermostat opens around 88 °C.': 'Engine coolant temperature එක. Thermostat එක ඇරෙන්නේ 88 °C විතරදී.',
  'Air-fuel ratio by mass. Diesels always run lean; below ~18:1 smoke rises quickly.':
    'Mass එකෙන් air-fuel ratio එක. Diesel හැම වෙලාවෙම දුවන්නේ lean; ~18:1 ට වඩා අඩු වුණාම දුම ඉක්මනට වැඩි වෙනවා.',
  'Air available ÷ air needed to burn all the fuel. λ = 1 is stoichiometric.': 'තියෙන වාතය ÷ ඔක්කොම fuel එක පත්තු කරන්න ඕන වාතය. λ = 1 කියන්නේ stoichiometric.',
  'Estimated exhaust opacity. Rises when fuel is injected without enough air.':
    'Exhaust එකේ දුම ගැන ඇස්තමේන්තුවක් (opacity). වාතය මදි වෙලාවට fuel inject කළාම වැඩි වෙනවා.',
  'Fuel cut at the redline.': 'Redline එකේදී fuel එක කපලා.',
  'The injectors cannot deliver more fuel per stroke.': 'Injectors වලට stroke එකකට මීට වඩා fuel දෙන්න බැහැ.',
  'Fuel capped by the air in the cylinder.': 'Cylinder එකේ තියෙන වාතය අනුව fuel එක සීමා කරලා.',
  'Torque capped by the ECU at this speed.': 'මේ speed එකේදී ECU එකෙන් torque එක සීමා කරලා.',
  'Fuel reduced because the exhaust is too hot.': 'Exhaust එක රත් වැඩි නිසා fuel එක අඩු කරලා.',
  'Turbo capacity': 'Turbo capacity',
  'The turbo cannot make the boost the map asks for here.': 'Map එක මෙතන ඉල්ලන boost එක turbo එකට හදන්න බැහැ.',
  'Turbo lag': 'Turbo lag',
  'Boost is still building towards its target.': 'Boost එක තාම target එකට යනකම් වැඩි වෙනවා.',
  'Rail pump limit': 'Rail pump limit',
  'The map asks for more rail pressure than the pump can make.': 'Pump එකට හදන්න පුළුවන් rail pressure එකට වඩා map එක ඉල්ලනවා.',
  'Timing off optimum': 'Timing එක හොඳම තැනින් පිට',
  'Injection timing is away from the most efficient point.': 'Injection timing එක වැඩියෙන්ම efficiency තියෙන තැනින් ඈත් වෙලා.',
  'The ECU has detected a fault and capped torque and boost to protect the engine.': 'ECU එක දෝෂයක් අඳුරගෙන, එන්ජිම ආරක්ෂා කරන්න torque එකයි boost එකයි සීමා කළා.',
  'ECU limiter': 'ECU limiter',
  'Hardware limit': 'Hardware සීමාව',
  Physics: 'Physics',
};
