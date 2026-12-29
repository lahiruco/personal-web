/**
 * States that the calculation code names with one lower-case word and a page
 * shows as they are. The words test can't tell them from ordinary code, so
 * they are listed here by hand. Left in English: pending, confirmed, stock,
 * modified, engaged, disengaged.
 */
import type { Pairs } from '../translate';

export const siSingleWords: Pairs = {
  // Lamps, limiters and trouble codes
  active: 'දැන් තියෙනවා',
  inactive: 'දැන් නැහැ',
  history: 'පරණ',
  // How a dyno figure was found
  measured: 'මැනපු',
  estimated: 'ඇස්තමේන්තු කරපු',
  calculated: 'ගණනය කරපු',
  // At the start of "Start ramp test" in Sinhala
  ramp: 'Ramp',
  step: 'Step',
  // Limiting factors: "Asked 60 → allowed 48"
  allowed: 'ඉඩ දෙන',
  optimum: 'හොඳම',
  // In the lessons: "Cooling fan (safety)"
  safety: 'ආරක්ෂාවට',
  // The clutch model and figures
  slipping: 'ලිස්සනවා',
  applied: 'දාන බලය',
  // Counts on the dashboard: "18 scenarios", "9 self-checks"
  scenarios: 'දෝෂ අවස්ථා',
  'self-checks': 'self-checks',
  // Labels in the clutch figures and tables
  springs: 'springs',
  diaphragm: 'diaphragm',
  new: 'අලුත්',
  worn: 'ගෙවුණු',
  dimensionless: 'ඒකකයක් නැහැ',
  // The right end of a time chart
  now: 'දැන්',
};
