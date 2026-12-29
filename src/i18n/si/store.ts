import type { Pairs } from '../translate';

export const siStore: Pairs = {
  // engine/projects/file.ts
  'TorqueLab educational project. Maps belong to a virtual engine and are simulated — not a format for, or data from, any real ECU.':
    'TorqueLab educational project. Maps belong to a virtual engine and are simulated — not a format for, or data from, any real ECU.',
  '{1} is not a number': '{1} ඉලක්කමක් නෙවෙයි',
  '{1} must be positive': '{1} ධන අගයක් වෙන්න ඕන',
  '{1} is missing': '{1} නැහැ',
  '{1} is not recognised': '{1} අඳුරගන්න බැහැ',
  '{1} axis is invalid': '{1} axis එක වැරදියි',
  '{1} axis value {2}': '{1} axis අගය {2}',
  '{1} axis must increase': '{1} axis එකේ අගයන් පිළිවෙළට වැඩි වෙන්න ඕන',
  'Map {1} is missing': 'Map {1} නැහැ',
  '{1} label': '{1} label එක',
  '{1} axis label': '{1} axis label එක',
  '{1} axis unit': '{1} axis unit එක',
  'Map {1} has the wrong shape': 'Map {1} එකේ හැඩය වැරදියි',
  'point {1}': 'point {1}',
  '{1} row': '{1} row එක',
  'Map {1} row {2} has the wrong length': 'Map {1} එකේ row {2} එකේ දිග වැරදියි',
  'cell {1},{2}': 'cell {1},{2}',
  '{1} row label': '{1} row label එක',
  '{1} row unit': '{1} row unit එක',
  'Calibration maps are missing': 'Calibration maps නැහැ',
  'Engine is missing': 'Engine එක නැහැ',
  'Engine name': 'Engine එකේ නම',
  'Cylinder layout': 'Cylinder layout',
  'Valves per cylinder': 'Valves per cylinder',
  'Turbo type': 'Turbo type',
  'Injection system': 'Injection system',
  'Injection events': 'Injection events',
  'EGT limit': 'EGT limit',
  'Power speed': 'Power speed',
  'Rated torque': 'Rated torque',
  'Torque band start': 'Torque band start',
  'Torque band end': 'Torque band end',
  'Redline must be above idle speed': 'Redline එක idle speed එකට වඩා වැඩි වෙන්න ඕන',
  'Design torque': 'Design torque',
  'Turbo max boost': 'Turbo max boost',
  'Project {1} is incomplete': 'Project {1} සම්පූර්ණ නැහැ',
  'Imported project {1}': 'Import කරපු project {1}',
  'Project {1} id': 'Project {1} id',
  '{1}: version {2} is invalid': '{1}: version {2} වැරදියි',
  '{1}: version number': '{1}: version number',
  '{1} has no versions': '{1} එකේ versions නැහැ',
  '{1} has duplicate version numbers': '{1} එකේ version numbers දෙපාරක් තියෙනවා',
  '{1}: some values were outside the virtual ECU’s range and were clamped ({2}).': '{1}: සමහර අගයන් virtual ECU එකේ පරාසයෙන් පිට නිසා සීමාවට ගෙනාවා ({2}).',
  'The file is too large to be a TorqueLab project.': 'මේ file එක TorqueLab project එකකට වඩා ලොකු වැඩියි.',
  'The file is not valid JSON.': 'මේ file එක හරි JSON එකක් නෙවෙයි.',
  'This is not a TorqueLab project file.': 'මේක TorqueLab project file එකක් නෙවෙයි.',
  'Unsupported project file version ({1}).': 'මේ project file version එක පාවිච්චි කරන්න බැහැ ({1}).',
  'The file contains no projects.': 'මේ file එකේ projects නැහැ.',
  '{1} (imported)': '{1} (import කරපු)',

  // engine/projects/projects.ts
  'Untitled project': 'නමක් නැති project එක',
  'First version': 'පළවෙනි version එක',
  'Restored version {1}': 'Version {1} ආපහු ගත්තා',
  'Version {1}': 'Version {1}',

  // hooks/useProjects.ts
  'Something went wrong.': 'මොකක් හරි වැරදුණා.',

  // lib/cloudProjectStore.ts
  'Cloud projects aren’t set up yet: the TorqueLab tables are missing from the database. Run the TorqueLab migration in Supabase, then reload.':
    'Cloud projects තාම හදලා නැහැ: database එකේ TorqueLab tables නැහැ. Supabase එකේ TorqueLab migration එක run කරලා reload කරන්න.',
  'That already exists in your account — the project may have changed elsewhere. Reload and try again.':
    'ඒක දැනටමත් ඔයාගේ account එකේ තියෙනවා — project එක වෙන තැනකින් වෙනස් වෙලා වෙන්න පුළුවන්. Reload කරලා ආයෙත් කරන්න.',
  'Your account doesn’t allow that, or your sign-in has expired. Sign in again and retry.':
    'ඔයාගේ account එකට ඒක කරන්න අවසර නැහැ, නැත්නම් sign-in එක expire වෙලා. ආයෙත් sign in වෙලා කරලා බලන්න.',
  'The database rejected this project because a value is out of range (for example a name that’s too long).':
    'අගයක් සීමාවෙන් පිට නිසා database එක මේ project එක බාරගත්තේ නැහැ (උදාහරණයක් විදිහට දිග වැඩි නමක්).',
  'Couldn’t reach your account. Check your connection and try again.': 'ඔයාගේ account එකට සම්බන්ධ වෙන්න බැරි වුණා. Internet connection එක බලලා ආයෙත් කරන්න.',
  'Couldn’t load your projects.': 'ඔයාගේ projects load කරගන්න බැරි වුණා.',
  'Couldn’t load the project.': 'Project එක load කරගන්න බැරි වුණා.',
  'Couldn’t save the project to your account.': 'Project එක ඔයාගේ account එකේ save කරන්න බැරි වුණා.',
  'Couldn’t save the project’s versions to your account.': 'Project එකේ versions ඔයාගේ account එකේ save කරන්න බැරි වුණා.',
  'Couldn’t save the project details.': 'Project එකේ විස්තර save කරන්න බැරි වුණා.',
  'That project no longer exists in your account.': 'Version එක ඔයාගේ account එකේ save කරන්න බැරි වුණා.',
  'Couldn’t save the version to your account.': 'Project එක මකන්න බැරි වුණා.',
  'Couldn’t delete the project.': 'Project එක මකන්න බැරි වුණා.',

  // lib/projectStore.ts
  'This browser’s storage is full or unavailable, so the project could not be saved.':
    'මේ browser එකේ storage එක පිරිලා, නැත්නම් පාවිච්චි කරන්න බැහැ. ඒ නිසා project එක save කරන්න බැරි වුණා.',
  'That project no longer exists.': 'ඒ project එක දැන් නැහැ.',
  'A project with this id already exists.': 'මේ id එකෙන් project එකක් දැනටමත් තියෙනවා.',
  'Version {1} already exists — the project may have changed elsewhere. Reload and try again.':
    'Version {1} දැනටමත් තියෙනවා — project එක වෙන තැනකින් වෙනස් වෙලා වෙන්න පුළුවන්. Reload කරලා ආයෙත් කරන්න.',
};
