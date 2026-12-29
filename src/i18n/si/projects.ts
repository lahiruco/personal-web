import type { Pairs } from '../translate';

export const siProjects: Pairs = {
  // components/projects/LocalUpload.tsx
  'Couldn’t upload “{1}”: {2}': '“{1}” upload කරන්න බැරි වුණා: {2}',
  'Uploaded {1} project. {2}': 'Project {1}ක් upload කළා. {2}',
  'Uploaded {1} projects. {2}': 'Projects {1}ක් upload කළා. {2}',
  'Uploaded {1} to your account. The copies in this browser are untouched.': '{1} ඔයාගේ account එකට upload කළා. මේ browser එකේ copies එහෙමම තියෙනවා.',
  'Removed {1} browser copy. The projects stay in your account.': 'Browser copy {1}ක් අයින් කළා. Projects ඔයාගේ account එකේ තියෙනවා.',
  'Removed {1} browser copies. The projects stay in your account.': 'Browser copies {1}ක් අයින් කළා. Projects ඔයාගේ account එකේ තියෙනවා.',
  'Projects in this browser': 'මේ browser එකේ projects',
  '{1} project saved in this browser isn’t in your account yet: <1>{2}</1>.': 'මේ browser එකේ save කරපු project {1}ක් තාම ඔයාගේ account එකේ නැහැ: <1>{2}</1>.',
  '{1} projects saved in this browser aren’t in your account yet: <1>{2}</1>.': 'මේ browser එකේ save කරපු projects {1}ක් තාම ඔයාගේ account එකේ නැහැ: <1>{2}</1>.',
  'Uploading…': 'Upload වෙනවා…',
  'Upload {1}': '{1} upload කරන්න',
  '{1} project is in your account and still have a copy in this browser. The browser copies are shown again when you sign out.':
    'Project {1}ක් ඔයාගේ account එකේ තියෙනවා, මේ browser එකෙත් copy එකක් තියෙනවා. Sign out වුණාම browser copies ආයෙත් පෙන්නනවා.',
  '{1} projects are in your account and still have a copy in this browser. The browser copies are shown again when you sign out.':
    'Projects {1}ක් ඔයාගේ account එකේ තියෙනවා, මේ browser එකෙත් copies තියෙනවා. Sign out වුණාම browser copies ආයෙත් පෙන්නනවා.',
  'Remove browser copies': 'Browser copies අයින් කරන්න',

  // components/projects/ProjectsView.tsx
  'Couldn’t import “{1}”: {2}': '“{1}” import කරන්න බැරි වුණා: {2}',
  'Imported {1}.{2}': '{1} import කළා.{2}',
  'Keep calibration work as projects: save versions as you go, compare any two, and reopen them in the Calibration editor.':
    'Calibration වැඩ projects විදිහට තියාගන්න: කරගෙන යද්දී versions save කරන්න, ඕනම දෙකක් සසඳන්න, Calibration editor එකේ ආයෙත් අරින්න.',
  'Import a TorqueLab project file (.json)': 'TorqueLab project file එකක් import කරන්න (.json)',
  Import: 'Import',
  'Download every project as one file': 'ඔක්කොම projects එක file එකකට download කරන්න',
  'Export all': 'ඔක්කොම export කරන්න',
  'Projects are saved to your account{1} and available wherever you sign in.': 'Projects ඔයාගේ account එකේ save වෙනවා{1}. ඔයා sign in වෙන ඕනම තැනකින් ගන්න පුළුවන්.',
  'Projects are saved in this browser. Export them to keep a copy or move them to another device.':
    'Projects save වෙන්නේ මේ browser එකේ. Copy එකක් තියාගන්න හරි වෙන device එකකට ගෙනියන්න හරි ඒවා export කරන්න.',
  'Sign in to keep them in your account →': 'ඔයාගේ account එකේ තියාගන්න sign in වෙන්න →',
  'No projects yet': 'තාම projects නැහැ',
  'Start a project from the stock calibration or one you’ve edited. Each time you save, TorqueLab keeps a numbered version you can compare or go back to.':
    'Stock calibration එකෙන් හරි, ඔයා වෙනස් කරපු එකකින් හරි project එකක් පටන් ගන්න. ඔයා save කරන හැම පාරම TorqueLab එක අංකයක් එක්ක version එකක් තියාගන්නවා. ඒවා සසඳන්නත්, ආපහු ඒකටම යන්නත් පුළුවන්.',
  Name: 'නම',
  'Start from': 'පටන් ගන්නේ මේකෙන්',
  'Calibrations for the selected engine, {1}. Switch engines in the Virtual Garage.':
    'තෝරපු engine එකේ ({1}) calibrations. Engine එක මාරු කරන්න Virtual Garage එකට යන්න.',
  '(in “{1}”)': '(“{1}” එකේ)',
  'Description (optional)': 'විස්තරය (ඕන නම්)',
  'What are you trying to learn or change?': 'ඔයා ඉගෙනගන්න හරි වෙනස් කරන්න හරි හදන්නේ මොකක්ද?',
  'Note for version 1 (optional)': 'Version 1 ගැන සටහනක් (ඕන නම්)',
  'This calibration was made before the engine’s specification changed. The project will use the engine as it is now.':
    'මේ calibration එක හැදුවේ engine එකේ specification එක වෙනස් වෙන්න කලින්. Project එක පාවිච්චි කරන්නේ engine එක දැන් තියෙන විදිහ.',
  'Create project': 'Project එක හදන්න',
  'Deleted “{1}”.': '“{1}” මැකුවා.',
  '{1} version': 'Version {1}ක්',
  '{1} versions': 'Versions {1}ක්',
  'Updated {1}': 'Update කළේ {1}',
  'Engine not in garage': 'Engine එක garage එකේ නැහැ',
  'Delete this project and all its versions?': 'මේ project එකයි ඒකේ ඔක්කොම versions ටිකයි මකන්නද?',
  Export: 'Export',
  'Delete {1}': '{1} මකන්න',

  // components/projects/ProjectView.tsx
  'Loading project…': 'Project එක load වෙනවා…',
  'This project isn’t in your account. It may have been deleted, or it may be saved only in a browser — sign out to see that browser’s projects.':
    'මේ project එක ඔයාගේ account එකේ නැහැ. මකලා වෙන්න පුළුවන්, නැත්නම් browser එකක විතරක් save වෙලා ඇති — ඒ browser එකේ projects බලන්න sign out වෙන්න.',
  'This project doesn’t exist in this browser. It may have been deleted, saved on another device, or kept in your account — sign in to see it.':
    'මේ project එක මේ browser එකේ නැහැ. මකලා වෙන්න පුළුවන්, වෙන device එකක save කරලා ඇති, නැත්නම් ඔයාගේ account එකේ ඇති — බලන්න sign in වෙන්න.',
  'Back to My Projects': 'ආපහු මගේ Projects වලට',
  'Project details saved.': 'Project එකේ විස්තර save කළා.',
  'Version {1} restored as version {2}.': 'Version {1} ආපහු අරගෙන version {2} විදිහට save කළා.',
  'Compare versions': 'Versions සසඳන්න',
  'Save a second version to compare what changed — map by map, and on the simulated dyno.':
    'මොනවද වෙනස් වුණේ කියලා map එකින් map එකටයි, simulate කරපු dyno එකෙනුයි සසඳන්න දෙවෙනි version එකක් save කරන්න.',
  'Project details': 'Project එකේ විස්තර',
  Description: 'විස්තරය',
  'Save details': 'විස්තර save කරන්න',
  'Project · {1} · created {2}': 'Project · {1} · හැදුවේ {2}',
  'Delete this project and its {1} versions?': 'මේ project එකයි ඒකේ versions {1}යි මකන්නද?',
  'Delete project': 'Project එක මකන්න',
  Edit: 'වෙනස් කරන්න',
  Versions: 'Versions',
  '{1} saved': '{1}ක් save කරලා',
  Latest: 'අලුත්ම එක',
  'Restored from v{1}': 'v{1} එකෙන් ආපහු ගත්තා',
  'no map changes from the previous version': 'කලින් version එකට වඩා maps වල වෙනසක් නැහැ',
  '{1} cell changed in {2}': '{2} එකේ cell {1}ක් වෙනස් කරලා',
  '{1} cells changed in {2}': '{2} එකේ cells {1}ක් වෙනස් කරලා',
  'engine specification changed': 'engine specification එක වෙනස් වෙලා',
  'Load this version into the Calibration editor': 'මේ version එක Calibration editor එකට load කරන්න',
  Open: 'අරින්න',
  'Compare with v{1}': 'v{1} එකත් එක්ක සසඳන්න',
  Diff: 'වෙනස',
  'Save this version again as the newest one': 'මේ version එක අලුත්ම එක විදිහට ආයෙත් save කරන්න',
  Restore: 'ආපහු ගන්න',
  'Save a new version': 'අලුත් version එකක් save කරන්න',
  'The project’s engine isn’t in your garage. Open a version first — TorqueLab adds the engine, and your edits can then be saved here.':
    'Project එකේ engine එක ඔයාගේ garage එකේ නැහැ. මුලින්ම version එකක් අරින්න — TorqueLab එක engine එක එකතු කරනවා, ඊට පස්සේ ඔයා කරන වෙනස්කම් මෙතන save කරන්න පුළුවන්.',
  'No edited calibrations for {1} yet. Open a version in the Calibration editor, change a map, then come back to save it.':
    '{1} එකට තාම වෙනස් කරපු calibrations නැහැ. Calibration editor එකේ version එකක් ඇරලා, map එකක් වෙනස් කරලා, save කරන්න ආපහු එන්න.',
  'From calibration': 'මේ calibration එකෙන්',
  'Calibrations in your workspace for this engine.': 'මේ engine එකට ඔයාගේ workspace එකේ තියෙන calibrations.',
  '(from v{1})': '(v{1} එකෙන්)',
  'What did you change, and why?': 'මොනවද වෙනස් කළේ, ඇයි?',
  'Saved “{1}” as version {2}.': '“{1}” version {2} විදිහට save කළා.',
  'Matches “{1}” in your garage. Opening a version uses it.': 'ඔයාගේ garage එකේ “{1}” එකට සමානයි. Version එකක් ඇරියාම පාවිච්චි වෙන්නේ ඒක.',
  'Not in your garage with this specification. Opening a version adds it as a variant, so the maps run on the engine they were written for.':
    'මේ specification එකෙන් engine එකක් ඔයාගේ garage එකේ නැහැ. Version එකක් ඇරියාම ඒක variant එකක් විදිහට එකතු වෙනවා. එතකොට maps දුවන්නේ ඒවා ලියපු engine එකේමයි.',
  'The latest version was saved against a different engine specification.': 'අලුත්ම version එක save කරලා තියෙන්නේ වෙන engine specification එකකට.',

  // components/projects/VersionCompare.tsx
  'version {1}': 'version {1}',
  'These versions were saved against different engine specifications, so their maps may not line up cell for cell.':
    'මේ versions save කරලා තියෙන්නේ වෙනස් engine specifications දෙකකට. ඒ නිසා maps වල cells එකින් එක හරියටම ගැළපෙන්නේ නැති වෙන්න පුළුවන්.',
  'Pick two different versions.': 'වෙනස් versions දෙකක් තෝරන්න.',
  'v{1} and v{2} have identical maps.': 'v{1} එකේයි v{2} එකේයි maps හරියටම එකයි.',
  Map: 'Map',
  'Cells changed': 'වෙනස් වුණු cells',
  'Largest change': 'ලොකුම වෙනස',
  'Average change': 'සාමාන්‍ය වෙනස',
  Where: 'කොහෙද',
  'v{1} vs v{2} on the simulated dyno': 'Simulate කරපු dyno එකේ v{1} සහ v{2}',
};
