// Field-manual palette from the slide plates, extended for footage and diagrams.
export const C = {
  paper: '#F2F3EF', paper2: '#E6E9E4', ink: '#16191B', ink2: '#454D52', rule: '#BFC5C8',
  cyan: '#0B7FB8', cyanLit: '#3FA9DD', cyanDeep: '#075A85', tint: '#D5E6F0',
  water: '#5AB4DF', waterDeep: '#2C86B8', mud: '#8A6A43', mudLit: '#B08A5A', mudDeep: '#5E4628',
  amber: '#D99A2B', red: '#C2412D', green: '#2F8F5B',
  concrete: '#C9CCC6', block: '#B9BDB7', steel: '#D9DEE2', tote: '#F4F6F5', cage: '#8D969B',
  sand: '#E3CD9B', sandDark: '#C9AE74', gravel: '#9C9A92', alum: '#FFFFFF', sludge: '#6B5236',
  slate: '#10171C', slate2: '#17232B', land: '#2A363B', landLit: '#34444A', coast: '#7C8F96',
  shadow: '#16191B',
};
export const FONT = {
  sans: "'PS', 'Public Sans', Arial, sans-serif",
  narrow: "'AN', 'Archivo Narrow', 'Arial Narrow', sans-serif",
  mono: "Consolas, 'Courier New', monospace",
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const out3 = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const out5 = (t: number) => 1 - Math.pow(1 - clamp01(t), 5);
export const in2 = (t: number) => t * t;
export const smoother = (t: number) => {
  const u = clamp01(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
/** Soft damped spring 0 -> 1 (about 3% overshoot). t in seconds. */
export const soft = (t: number, w = 13) => {
  if (t <= 0) return 0;
  const z = 0.74, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};
export const rand = (seed: number) => {
  let t = (seed * 0x6d2b79f5 + 0x9e3779b9) | 0;
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};
/** Darken towards ink (f < 1) or lighten towards white (f > 1). */
export const shade = (c: string, f: number) => (f < 1 ? mix(c, '#1E2A33', (1 - f) * 0.9) : mix(c, '#FFFFFF', f - 1));
/** in/out envelope: 0 before a, ramps up over fi, holds, ramps down over fo before b. */
export const env = (t: number, a: number, b: number, fi = 0.4, fo = 0.4) =>
  Math.min(smoother(prog(t, a, a + fi)), 1 - smoother(prog(t, b - fo, b)));
export const fmt = (v: number, d = 0) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
