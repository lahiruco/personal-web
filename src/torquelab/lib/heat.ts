/**
 * Colour scale for map cells and surfaces: steel blue (low) → teal → amber
 * (high). Shared by the 2D table and the 3D surface so both read the same.
 */
const STOPS: [number, [number, number, number]][] = [
  [0, [38, 62, 92]],
  [0.45, [14, 122, 138]],
  [0.75, [46, 196, 214]],
  [1, [255, 176, 32]],
];

export function heatRgb(t: number): [number, number, number] {
  const x = Math.min(1, Math.max(0, Number.isFinite(t) ? t : 0));
  for (let i = 1; i < STOPS.length; i++) {
    const [t1, c1] = STOPS[i];
    const [t0, c0] = STOPS[i - 1];
    if (x <= t1) {
      const k = (x - t0) / (t1 - t0);
      return [0, 1, 2].map((j) => Math.round(c0[j] + (c1[j] - c0[j]) * k)) as [number, number, number];
    }
  }
  return STOPS[STOPS.length - 1][1];
}

export function heatCss(t: number, alpha = 1): string {
  const [r, g, b] = heatRgb(t);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
