import type { Pairs } from '../translate';

export const siSettings: Pairs = {
  // components/account/AccountPanel.tsx
  'Signed in': 'Sign in වෙලා',
  'Accounts aren’t available on this site, so projects are kept in this browser.': 'මේ site එකේ accounts පාවිච්චි කරන්න බැහැ. ඒ නිසා projects තියාගන්නේ මේ browser එකේ.',
  'Checking sign-in…': 'Sign-in එක බලනවා…',
  'My Projects are saved to this account and available wherever you sign in.': 'මගේ Projects මේ account එකේ save වෙනවා. ඔයා sign in වෙන ඕනම තැනකින් ඒවා ගන්න පුළුවන්.',
  'Sign out': 'Sign out',
  'Signing out keeps everything in your account. This browser then shows its own projects again. Engines, calibrations and settings stay in this browser either way.':
    'Sign out වුණාට account එකේ තියෙන කිසි දෙයක් නැති වෙන්නේ නැහැ. ඊට පස්සේ මේ browser එකේ තියෙන projects ආයෙත් පෙන්නනවා. කොහොම වුණත් engines, calibrations සහ සැකසුම් මේ browser එකේම තියෙනවා.',
  'Sign in to keep My Projects in your account and open them on any device. There’s no password: enter your email and TorqueLab sends you a one-time link. Everything else works without an account.':
    'මගේ Projects ඔයාගේ account එකේ තියාගෙන ඕනම device එකකින් අරින්න sign in වෙන්න. Password එකක් නැහැ: ඔයාගේ email එක දුන්නාම TorqueLab එකෙන් එක පාරක් පාවිච්චි කරන්න පුළුවන් link එකක් එවනවා. අනිත් ඔක්කොම account එකක් නැතුවත් වැඩ.',

  // components/account/SignInForm.tsx
  'Check your inbox — a sign-in link is on its way.': 'ඔයාගේ inbox එක බලන්න — sign-in link එකක් එනවා.',
  'Open it in this browser to finish signing in. It expires after a short time.':
    'Sign in වෙලා ඉවර කරන්න ඒ link එක මේ browser එකෙන්ම අරින්න. ටික වෙලාවකින් ඒක expire වෙනවා.',
  'Use a different email': 'වෙන email එකක් දාන්න',
  'you@example.com': 'you@example.com',
  'Email address': 'Email address',
  'Sending…': 'යවනවා…',
  'Email me a link': 'Link එකක් email කරන්න',

  // components/settings/SettingsView.tsx
  'Your account and workspace preferences. Engines, calibrations and settings are stored in this browser; My Projects can also be kept in your account.':
    'ඔයාගේ account එකයි workspace එකේ කැමති විදිහයි. Engines, calibrations සහ සැකසුම් save වෙන්නේ මේ browser එකේ. මගේ Projects ඔයාගේ account එකේ තියාගන්නත් පුළුවන්.',
  Units: 'Units',
  'Display units': 'පෙන්නන units',
  'Changes how results are shown: simulator, dyno, diagnostics and comparisons. ECU maps, engine specifications and lesson maths stay metric, the units the virtual ECU works in.':
    'ප්‍රතිඵල පෙන්නන විදිහ වෙනස් කරනවා: simulator, dyno, diagnostics සහ සැසඳීම්. ECU maps, engine specifications සහ පාඩම්වල ගණන් metric වලම තියෙනවා. Virtual ECU එක වැඩ කරන්නේ ඒ units වලින්.',
  'Local workspace': 'මේ browser එකේ workspace එක',
  'Resets the operating mode and units, removes {1} engine variant and restores every built-in engine to stock.':
    'Operating mode එකයි units ටිකයි මුල් විදිහට දානවා, engine variant {1}ක් අයින් කරනවා, built-in engines ඔක්කොම ආයෙත් stock කරනවා.',
  'Resets the operating mode and units, removes {1} engine variants and restores every built-in engine to stock.':
    'Operating mode එකයි units ටිකයි මුල් විදිහට දානවා, engine variants {1}ක් අයින් කරනවා, built-in engines ඔක්කොම ආයෙත් stock කරනවා.',
  'Reset the TorqueLab workspace? This cannot be undone.': 'TorqueLab workspace එක reset කරන්නද? මේක ආපහු හරවන්න බැහැ.',
  'Reset workspace': 'Workspace එක reset කරන්න',
  'Workspace reset.': 'Workspace එක reset කළා.',
  'The Dashboard’s “Start here” checklist.': 'Dashboard එකේ “මෙතනින් පටන් ගන්න” checklist එක.',
  'Shown on the Dashboard': 'Dashboard එකේ පෙන්නනවා',
  'Show it again': 'ආයෙත් පෙන්නන්න',
};
