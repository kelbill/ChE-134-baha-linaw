import React from 'react';
import {C, FONT, clamp01, env, lerp, out3, prog, rand, smoother} from './theme';
import {useG} from './ui';

/** Tiny particles drifting, then gathering into flocs (inside a circular lens). */
export const Flocculate: React.FC<{at: number; dur?: number; cx: number; cy: number; r: number; until?: number; label?: boolean; n?: number; clusters?: number}> = ({at, dur = 2.2, cx, cy, r, until = 1e9, label = true, n = 90, clusters = 5}) => {
  const g = useG();
  const o = env(g, at - 0.3, until, 0.35, 0.35);
  if (o <= 0) return null;
  const u = smoother(prog(g, at, at + dur));
  const cen = Array.from({length: clusters}, (_, k) => {
    const a = (k / clusters) * Math.PI * 2 + 0.4, rr = r * 0.42 * (0.6 + 0.4 * rand(k + 50));
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9] as const;
  });
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>
      <defs><clipPath id={`lens${cx}`}><circle cx={cx} cy={cy} r={r} /></clipPath></defs>
      <circle cx={cx} cy={cy} r={r + 8} fill="#FFFFFF" stroke={C.ink} strokeWidth={3} />
      <g clipPath={`url(#lens${cx})`}>
        <rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill={'#C7B08A'} />
        {Array.from({length: n}, (_, i) => {
          const x0 = cx + (rand(i * 2 + 1) - 0.5) * 1.9 * r, y0 = cy + (rand(i * 2 + 2) - 0.5) * 1.9 * r;
          const k = i % clusters;
          const ang = rand(i + 300) * Math.PI * 2, rad = 6 + rand(i + 400) * r * 0.12;
          const x1 = cen[k][0] + Math.cos(ang) * rad, y1 = cen[k][1] + Math.sin(ang) * rad;
          const jx = Math.sin(g * 2 + i) * 3 * (1 - u), jy = Math.cos(g * 1.7 + i * 1.3) * 3 * (1 - u);
          return <circle key={i} cx={lerp(x0, x1, u) + jx} cy={lerp(y0, y1, u) + jy} r={3.2 + rand(i) * 2.2} fill={rand(i * 9) > 0.5 ? '#6E5333' : '#8B6B43'} />;
        })}
      </g>
      {label && (
        <>
          <text x={cx} y={cy + r + 46} textAnchor="middle" fontFamily={FONT.narrow} fontWeight={700} fontSize={26} letterSpacing={3} fill={C.ink}>
            {u < 0.5 ? 'TINY PARTICLES' : 'BIGGER FLOCS'}
          </text>
        </>
      )}
    </svg>
  );
};
/** A single floc: a fractal-ish cluster of grains, mostly water inside (drawn at screen pos). */
export const Floc: React.FC<{x: number; y: number; r: number; rot?: number; seed?: number; color?: string; o?: number}> = ({x, y, r, rot = 0, seed = 1, color = '#7A5C38', o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    {Array.from({length: 46}, (_, i) => {
      const a = rand(seed * 100 + i) * Math.PI * 2;
      const d = Math.pow(rand(seed * 200 + i), 0.7) * r;
      return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.9} r={r * (0.07 + 0.09 * rand(seed * 300 + i))} fill={color} opacity={0.75 + 0.25 * rand(i)} />;
    })}
  </g>
);
export {clamp01, out3};
