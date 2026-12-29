import type { Pairs } from '../translate';

export const siGarage: Pairs = {
  // components/garage/EngineAnalysis.tsx
  'Derived figures': 'ගණනය කරපු අගයන්',
  Calculated: 'Calculated',
  'Bore / stroke': 'Bore / stroke',
  'Below 1.0 = undersquare (long stroke)': '1.0 ට අඩු නම් = undersquare (long stroke)',
  'Piston speed @ redline': 'Piston speed @ redline',
  'Mean piston speed': 'Mean piston speed',
  'BMEP @ peak torque': 'BMEP @ peak torque',
  'Brake mean effective pressure': 'Brake mean effective pressure',
  'Specific power': 'Specific power',
  'kW/L': 'kW/L',
  'Specific torque': 'Specific torque',
  'N·m/L': 'N·m/L',
  'Plausibility checks': 'Specification එක ගැන පරීක්ෂා',
  'All parameters are consistent and within the typical range for this engine type.':
    'හැම parameter එකක්ම එකිනෙකට ගැළපෙනවා, මේ වගේ engine එකකට සාමාන්‍ය පරාසය ඇතුළේ තියෙනවා.',
  'Guidance based on typical production-engine ranges. Educational only — not an engineering assessment.':
    'මේ උපදෙස් දෙන්නේ සාමාන්‍ය production engines වල පරාස අනුව. ඉගෙනගන්න විතරයි — engineering assessment එකක් නෙවෙයි.',

  // components/garage/GarageView.tsx
  'Engine Configuration': 'Engine Configuration',
  'Choose a virtual engine and adjust its base specification. Changes here define the hardware the calibration and simulator modules will work with.':
    'Virtual engine එකක් තෝරලා, ඒකේ මූලික specification එක වෙනස් කරන්න. Calibration සහ simulator කොටස් වැඩ කරන hardware එක තීරණය වෙන්නේ මෙතන කරන වෙනස්කම්වලින්.',
  'Duplicate as variant': 'Variant එකක් විදිහට copy කරන්න',
  'Restore {1} to its stock specification? Your edits will be lost.': '{1} ආයෙත් stock specification එකට දාන්නද? ඔයා කරපු වෙනස්කම් නැති වෙනවා.',
  'Restore stock': 'ආයෙත් stock කරන්න',
  'Delete {1}? This cannot be undone.': '{1} මකන්නද? මේක ආපහු හරවන්න බැහැ.',
  Engines: 'Engines',
  Variant: 'Variant',
  'Additional reference engines (petrol, larger diesels) will be added in later milestones.': 'තව reference engines (petrol, ලොකු diesels) පස්සේ එකතු කරනවා.',
  'Based on {1}': '{1} එකෙන් හදපු එකක්',
  Configuration: 'Configuration',
  'Inline {1}-cylinder': 'Inline {1}-cylinder',
  Induction: 'Induction',
  Valvetrain: 'Valvetrain',
  'DOHC {1}v': 'DOHC {1}v',
  'Educational sample specification — representative of its class, not data for any real vehicle.':
    'ඉගෙනගන්න හදපු sample specification එකක් — මේ වර්ගයේ engines වලට සමානයි, ඒත් කිසිම ඇත්ත වාහනයක දත්ත නෙවෙයි.',

  // components/garage/SpecEditor.tsx
  'Fixed for this platform': 'මේ platform එකට වෙනස් කරන්න බැහැ',
  'Value basis': 'අගයන් ආපු තැන',
  Assumed: 'උපකල්පනය කරපු',
  'educational assumption': 'ඉගෙනගන්න ගත්තු උපකල්පනයක්',
  Validated: 'තහවුරු කරපු',
  'checked against a source you cite': 'ඔයා සඳහන් කරන source එකකින් බලපු අගයක්',
  '{1} of {2} validated': '{2}න් {1}ක් තහවුරු කරලා',
  'Click a badge to record the source you checked a value against.': 'අගයක් බලපු source එක ලියාගන්න badge එක click කරන්න.',
  'Beginner view': 'ආරම්භක view එක',
  'Showing core parameters with explanations. {1} further parameters are available in Advanced mode.':
    'පෙන්නන්නේ ප්‍රධාන parameters, පැහැදිලි කිරීම් එක්ක. තව parameters {1}ක් උසස් mode එකේ තියෙනවා.',
  Turbocharger: 'Turbocharger',
  Intercooler: 'Intercooler',
  Fitted: 'තියෙනවා',

  // components/garage/SpecField.tsx
  'Validated against: {1}': 'තහවුරු කළේ මේකෙන්: {1}',
  'Educational assumption — a representative value, not checked against a real engine': 'ඉගෙනගන්න ගත්තු උපකල්පනයක් — සාමාන්‍ය අගයක්, ඇත්ත engine එකකින් බලපු එකක් නෙවෙයි',
  'Mark this value validated only after checking it against a real source. Changing the value later turns it back into an assumption.':
    'ඇත්ත source එකකින් බලලා විතරක් මේ අගය තහවුරු කරපු එකක් විදිහට සලකුණු කරන්න. පස්සේ අගය වෙනස් කළොත් ඒක ආයෙත් උපකල්පනයක් වෙනවා.',
  'Source — e.g. manufacturer datasheet, dyno measurement': 'Source එක — උදා. manufacturer datasheet, dyno මිනුමක්',
  'Update source': 'Source එක වෙනස් කරන්න',
  'Mark validated': 'තහවුරු කරලා කියලා සලකුණු කරන්න',
  'Revert to assumption': 'ආයෙත් උපකල්පනයක් කරන්න',
  'About {1}': '{1} ගැන',
  'Decrease {1}': '{1} අඩු කරන්න',
  'Increase {1}': '{1} වැඩි කරන්න',
};
