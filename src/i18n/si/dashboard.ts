import type { Pairs } from '../translate';

export const siDashboard: Pairs = {
  // components/dashboard/DashboardView.tsx
  Understand: 'තේරුම් ගන්න',
  Calibrate: 'Calibrate කරන්න',
  Simulate: 'Simulate කරන්න',
  Optimise: 'වැඩි දියුණු කරන්න',
  Workspace: 'Workspace',
  'Welcome to <1>TorqueLab</1>': '<1>TorqueLab</1> එකට ඔයාව පිළිගන්නවා',
  'An educational environment for understanding ECU remapping. Configure a virtual engine, edit its calibration maps, run it in simulation and analyse what changed — and why. Nothing here connects to, or writes to, a real vehicle.':
    'ECU remapping තේරුම් ගන්න හදපු ඉගෙනගන්න තැනක්. Virtual engine එකක් හදාගෙන, ඒකේ calibration maps වෙනස් කරලා, simulation එකේ දුවවලා, මොනවද වෙනස් වුණේ, ඇයි වෙනස් වුණේ කියලා බලන්න. මෙතන කිසිම දෙයක් ඇත්ත වාහනයකට connect වෙන්නෙත් නැහැ, මොකුත් ලියන්නෙත් නැහැ.',
  'Open Virtual Garage': 'Virtual Garage එක අරින්න',
  'Switch to {1}': '{1} mode එකට මාරු වෙන්න',
  'Reference specification · educational sample data': 'Reference specification · ඉගෙනගන්න හදපු sample data',
  'Idle {1} rpm': 'Idle {1} rpm',
  'Engine performance overview': 'Engine එකේ performance එක බැලූ බැල්මට',
  'Steady-state full-load sweep from the engine simulator on the {1} calibration ({2}). A simulated estimate, not a dyno measurement — it responds to the engine specification in the Virtual Garage.':
    '{1} calibration එකේ ({2}) engine simulator එකෙන් ගත්තු steady-state full-load sweep එකක්. මේක simulate කරපු ඇස්තමේන්තුවක්, dyno එකක මිනුමක් නෙවෙයි — Virtual Garage එකේ engine specification එක අනුව වෙනස් වෙනවා.',
  'active modified': 'දැනට තියෙන, වෙනස් කරපු',
  'Selected engine': 'තෝරපු engine එක',
  Configure: 'හදන්න',
  'Inline {1}': 'Inline {1}',
  '{1} specification check(s) need attention.': 'Specification එකේ {1}ක් ගැන බලන්න ඕන.',
  'Specification passes all plausibility checks.': 'Specification එක හැම පරීක්ෂාවකින්ම pass.',
  Simulation: 'Simulation',
  'Start, load and rev the {1} and watch torque, boost, EGT and AFR respond.':
    '{1} එක start කරලා, load එක දාලා, rev කරලා, torque, boost, EGT සහ AFR වෙනස් වෙන හැටි බලන්න.',

  // components/dashboard/DiagnosticsCard.tsx
  'Fault-finding bench': 'දෝෂ හොයන තැන',
  'Break sensors and components on the {1}, drive it, and read the codes, freeze frames and live data the ECU records.':
    '{1} එකේ sensors සහ components කඩලා, ඒක දුවවලා, ECU එක save කරන codes, freeze frames සහ live data කියවන්න.',
  'fault codes': 'fault codes',

  // components/dashboard/DynoCard.tsx
  Corrected: 'Corrected',
  'Loading dyno history…': 'කලින් dyno runs load වෙනවා…',
  'No dyno runs yet': 'තාම dyno runs නැහැ',
  'Measure the {1}’s power and torque curve, then compare calibrations like for like.':
    '{1} එකේ power සහ torque curve එක මැනලා, calibrations සමාන තත්ත්වයක තියලා සසඳන්න.',
  'vs baseline (corrected)': 'baseline එකට සාපේක්ෂව (corrected)',
  'This run is the baseline.': 'මේ run එක තමයි baseline එක.',
  'Mark a run as the baseline to track changes against it.': 'වෙනස්කම් බලන්න run එකක් baseline එක විදිහට සලකුණු කරන්න.',
  '{1} run saved': 'Run {1}ක් save කරලා',
  '{1} runs saved': 'Runs {1}ක් save කරලා',

  // components/dashboard/FullLoadChart.tsx
  'Torque <1>{1}</1>': 'Torque <1>{1}</1>',
  'Power <1>{1}</1>': 'Power <1>{1}</1>',
  'Peak {1} {2} @ {3} rpm': 'උපරිම {1} {2} @ {3} rpm',
  'Simulated full-load curve for {1}': '{1} එකේ simulate කරපු full-load curve එක',
  'Torque · {1}': 'Torque · {1}',
  'Engine speed · rpm': 'Engine speed · rpm',
  'Power · {1}': 'Power · {1}',

  // components/dashboard/LearningCard.tsx
  'Pick up where you left off': 'නතර කරපු තැනින් පටන් ගන්න',
  'Start learning': 'ඉගෙනගන්න පටන් ගන්න',
  'Next: <1>Lesson {1} · {2}</1> ({3} min)': 'ඊළඟට: <1>පාඩම {1} · {2}</1> (මිනිත්තු {3})',
  'Six lessons on ECUs, fuel injection, turbos and calibration — each with interactive figures and a quiz.':
    'ECU, fuel injection, turbos සහ calibration ගැන පාඩම් හයක් — හැම එකකම වෙනස් කරලා බලන්න පුළුවන් figures සහ quiz එකක් තියෙනවා.',
  '{1} of {2} lessons complete': 'පාඩම් {2}න් {1}ක් ඉවරයි',
  'Start lesson 1': 'පාඩම 1 පටන් ගන්න',
  Complete: 'ඉවරයි',
  'All lessons': 'ඔක්කොම පාඩම්',

  // components/dashboard/RecentProjectsCard.tsx
  'Recent projects': 'අන්තිමට වැඩ කරපු projects',
  'Saved to your account': 'ඔයාගේ account එකේ save වෙලා',
  'Saved in this browser': 'මේ browser එකේ save වෙලා',
  Browser: 'Browser එකේ',
  'No calibration projects yet': 'තාම calibration projects නැහැ',
  'Start a project to keep numbered versions of a calibration, compare any two and reopen them later.':
    'Project එකක් පටන් ගත්තොත් calibration එකක versions අංක දාලා තියාගන්න, ඕනම දෙකක් සසඳන්න, පස්සේ ආයෙත් අරින්න පුළුවන්.',
  'No versions': 'Versions නැහැ',
  'All {1} projects': 'Projects {1}ම බලන්න',

  // components/dashboard/StartHereCard.tsx
  'Start here': 'මෙතනින් පටන් ගන්න',
  'Hide this checklist. Settings can show it again.': 'මේ checklist එක හංගන්න. සැකසුම් වලින් ආයෙත් ගන්න පුළුවන්.',
  'You’ve been through every part of TorqueLab. Hide this checklist whenever you like.': 'TorqueLab එකේ හැම කොටසක්ම ඔයා බැලුවා. ඕන වෙලාවක මේ checklist එක හංගන්න.',
  'Six steps through TorqueLab, from how an ECU works to finding a fault. Each one ticks itself off as you go.':
    'ECU එකක් වැඩ කරන හැටි ඉඳන් දෝෂයක් හොයනකම් TorqueLab එක හරහා පියවර හයක්. ඔයා කරගෙන යද්දී එකින් එක ඉබේම ලකුණු වෙනවා.',
  '{1} of {2} steps done': 'පියවර {2}න් {1}ක් ඉවරයි',
  '(done)': '(ඉවරයි)',
  '(next)': '(ඊළඟ එක)',
  'Open again': 'ආයෙත් අරින්න',
};
