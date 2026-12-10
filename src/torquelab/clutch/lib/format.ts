/** Formats a number to `decimals` places with thin-space thousands grouping (SI style). */
export function num(v: number, decimals = 2): string {
  if (!Number.isFinite(v)) return '—';
  const [int, frac] = Math.abs(v).toFixed(decimals).split('.');
  const grouped = int.length > 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009') : int;
  return `${v < 0 ? '−' : ''}${grouped}${frac ? `.${frac}` : ''}`;
}

/** Same as `num` but safe inside TeX (thin space as `\,`). */
export function texNum(v: number, decimals = 2): string {
  return num(v, decimals).replace(/\u2009/g, '\\,').replace('−', '-');
}

/** Decimal places that show `sig` significant figures (0–8). */
export function sigDecimals(v: number, sig = 4): number {
  if (v === 0 || !Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(8, sig - 1 - Math.floor(Math.log10(Math.abs(v)))));
}

/** Drops trailing zeros after the decimal point: 0.3000 → 0.3, 240.0 → 240. */
const trim = (s: string) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);

/** A computed value to `sig` significant figures, without trailing zeros (whole numbers keep all their digits). */
export function sig(v: number, s = 4): string {
  return trim(num(v, sigDecimals(v, s)));
}

export function texSig(v: number, s = 4): string {
  return trim(texNum(v, sigDecimals(v, s)));
}

/** A typed-in number as the student wrote it, made TeX-safe. */
export function texRaw(v: number): string {
  const s = String(v);
  if (/e/i.test(s)) {
    const [m, e] = s.split(/e/i);
    return `${m} \\times 10^{${Number(e)}}`;
  }
  const [int, frac] = s.replace('-', '').split('.');
  const grouped = int.length > 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : int;
  return `${v < 0 ? '-' : ''}${grouped}${frac !== undefined ? `.${frac}` : ''}`;
}

/** Plain unit → TeX. */
export function texUnit(u: string): string {
  const map: Record<string, string> = {
    'N·m': '\\text{N}\\cdot\\text{m}',
    'kN·m': '\\text{kN}\\cdot\\text{m}',
    'm²': '\\text{m}^2',
    'mm²': '\\text{mm}^2',
    'cm²': '\\text{cm}^2',
    'N/mm²': '\\text{N/mm}^2',
    'rev/min': '\\text{rev/min}',
  };
  if (map[u]) return map[u];
  if (u === '') return '';
  return `\\text{${u}}`;
}

/** "value unit" in TeX with a thin space. */
export function texQty(valueTex: string, unit: string): string {
  return unit ? `${valueTex}\\ ${texUnit(unit)}` : valueTex;
}
