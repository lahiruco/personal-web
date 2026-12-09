/** Formats a number to `decimals` places with thin-space thousands grouping (SI style). */
export function num(v: number, decimals = 2): string {
  if (!Number.isFinite(v)) return '—';
  const [int, frac] = Math.abs(v).toFixed(decimals).split('.');
  const grouped = int.length > 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : int;
  return `${v < 0 ? '−' : ''}${grouped}${frac ? `.${frac}` : ''}`;
}

/** Same as `num` but safe inside TeX (thin space as `\,`). */
export function texNum(v: number, decimals = 2): string {
  return num(v, decimals).replace(/ /g, '\\,').replace('−', '-');
}
