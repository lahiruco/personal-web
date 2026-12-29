/**
 * Words the Sinhala pages keep in English, so every page treats them the same
 * way. The words test checks that a sentence with one of these words in
 * English still has it in Sinhala, and that no spelling from `avoid` appears.
 *
 * How to use them in a Sinhala sentence:
 * - lower case, as in English, with the Sinhala ending after a space:
 *   "sensor එකක්", "actuators වලින්", "ECU එකෙන්"
 * - names of pages and tools stay as they are: "Virtual Dyno", "Sensor Lab"
 * - numbers, units, formulas, fault codes (P0335), pin names (VCC, GND,
 *   Signal), brands, products and code are never translated
 */
export interface Term {
  term: string;
  /** Sinhala spellings not to use for it. */
  avoid?: readonly string[];
  /** Sinhala words that may stand for it, usually where it isn't a technical term. */
  or?: readonly string[];
}

export const KEEP_ENGLISH: readonly Term[] = [
  // Electronics
  { term: 'ECU', avoid: ['ඊසීයූ', 'ඉංජින් පාලන ඒකකය'] },
  { term: 'engine control unit' },
  { term: 'sensor', avoid: ['සෙන්සර', 'සෙන්සර්', 'සංවේදක'] },
  { term: 'actuator', avoid: ['ඇක්චුවේටර', 'ක්‍රියාකාරක'] },
  { term: 'signal', avoid: ['සිග්නල්', 'සංඥා'] },
  { term: 'voltage', avoid: ['වෝල්ටීයතා', 'වෝල්ටේජ්'] },
  { term: 'resistance', avoid: ['ප්‍රතිරෝධ'], or: ['ඔරොත්තු'] },
  { term: 'circuit', avoid: ['පරිපථ'] },
  { term: 'wiring' },
  { term: 'open circuit' },
  { term: 'short to ground' },
  { term: 'pull-up' },
  { term: 'NTC' },
  { term: 'thermistor' },
  { term: 'transfer function' },
  { term: 'microcontroller' },
  { term: 'flash' },
  { term: 'input', or: ['අගය', 'දාන', 'අල්ලන්නේ නැතුව'] },
  { term: 'output' },
  { term: 'loop' },
  { term: 'pulse' },
  // Engine
  { term: 'turbo', avoid: ['ටර්බෝ'] },
  { term: 'turbocharger' },
  { term: 'boost', avoid: ['බූස්ට්'] },
  { term: 'common-rail', avoid: ['කොමන් රේල්'] },
  { term: 'rail pressure' },
  { term: 'fuel', avoid: ['ඉන්ධන', 'තෙල්'] },
  { term: 'diesel', avoid: ['ඩීසල්'] },
  { term: 'injector', avoid: ['ඉන්ජෙක්ටර', 'විදුම්'] },
  { term: 'injection', or: ['inject'] },
  { term: 'ignition' },
  { term: 'timing', or: ['වෙලාව'] },
  { term: 'lambda', avoid: ['ලැම්ඩා'] },
  { term: 'air–fuel ratio' },
  { term: 'torque', avoid: ['ටෝර්ක්', 'ව්‍යාවර්ථ'] },
  { term: 'load' },
  { term: 'idle speed' },
  { term: 'crankshaft', avoid: ['දඟර කඳ', 'ක්‍රෑන්ක්ෂාෆ්ට්'] },
  { term: 'camshaft', avoid: ['කැම්ෂාෆ්ට්'] },
  { term: 'coolant', avoid: ['කූලන්ට්'] },
  { term: 'intercooling' },
  { term: 'exhaust' },
  { term: 'manifold' },
  { term: 'cylinder' },
  { term: 'pressure', avoid: ['පීඩන'] },
  { term: 'temperature', avoid: ['උෂ්ණත්ව'] },
  { term: 'emissions' },
  // Calibration and diagnosis
  { term: 'calibration', avoid: ['ක්‍රමාංකන', 'කැලිබ්‍රේෂන්'], or: ['calibrate'] },
  { term: 'map' },
  { term: 'interpolation' },
  { term: 'limiter' },
  { term: 'dyno', avoid: ['ඩයිනෝ'] },
  { term: 'diagnostics', avoid: ['ඩයග්නොස්ටික්'] },
  { term: 'fault code', avoid: ['දෝෂ කේත'] },
  { term: 'substitute value' },
  { term: 'simulator' },
  { term: 'OBD-II' },
  // Software and design
  { term: 'software' },
  { term: 'hardware' },
  { term: 'dashboard' },
  { term: 'interface' },
  { term: 'app' },
  { term: 'browser' },
  { term: 'UI/UX' },
  { term: 'brand identity' },
];

/** Everyday words that do become Sinhala, spelled one way everywhere. */
export const TRANSLATED: Readonly<Record<string, string>> = {
  engine: 'එන්ජිම (in explanations); "engine" in names such as virtual engine, engine load, Engine Simulator',
  'internal computer': 'පරිගණකය',
  air: 'වාතය',
  fault: 'දෝෂය',
  range: 'පරාසය',
  driver: 'රියදුරා',
  vehicle: 'වාහනය',
  lesson: 'පාඩම',
  cold: 'සීතල',
  hot: 'රත් වෙලා',
  estimate: 'ඇස්තමේන්තුව',
};
