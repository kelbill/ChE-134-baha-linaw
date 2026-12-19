// Shared isometric "world" helpers for the station and calculation dioramas.
import React from 'react';
import {C, clamp01, inOut, lerp, mix, out3, prog, shade, soft} from './theme';
import {circlePoly, iso, pathD, roundRect, sideFaces, topFace, V2, V3} from './iso';
import {Prism} from './Prism';

export type WCam = {f: V3; k: number; sx?: number; sy?: number};
export type WKey = {t: number; f: V3; k: number};
export const wcamAt = (keys: WKey[], g: number): WCam => {
  let i = 0;
  while (i < keys.length - 2 && g >= keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const u = b.t === a.t ? 1 : inOut(clamp01((g - a.t) / (b.t - a.t)));
  return {f: [lerp(a.f[0], b.f[0], u), lerp(a.f[1], b.f[1], u), lerp(a.f[2], b.f[2], u)], k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u))};
};
export const camTransform = (c: WCam) => {
  const p = iso(...c.f);
  return `translate(${c.sx ?? 960} ${c.sy ?? 560}) scale(${c.k}) translate(${-p[0]} ${-p[1]})`;
};
export const scr = (c: WCam, x: number, y: number, z: number): V2 => {
  const p = iso(x, y, z), f = iso(...c.f);
  return [(p[0] - f[0]) * c.k + (c.sx ?? 960), (p[1] - f[1]) * c.k + (c.sy ?? 560)];
};
/** Drop-in: an object falls from +h with a soft spring and fades in. Returns z offset and opacity. */
export const drop = (g: number, at: number, h = 3) => {
  if (g < at) return {dz: h, o: 0};
  const s = soft(g - at, 9);
  return {dz: (1 - s) * h, o: clamp01((g - at) / 0.25)};
};

export const Box: React.FC<{x0: number; y0: number; x1: number; y1: number; z0: number; z1: number; c: string; side?: string; r?: number; o?: number}> = ({x0, y0, x1, y1, z0, z1, c, side, r = 0, o = 1}) =>
  o <= 0.001 ? null : <Prism poly={roundRect(x0, y0, x1, y1, r)} z0={z0} z1={z1} top={c} side={side} opacity={o} />;
export const Cyl: React.FC<{x: number; y: number; r: number; z0: number; z1: number; c: string; top?: string; o?: number; n?: number}> = ({x, y, r, z0, z1, c, top, o = 1, n = 28}) =>
  o <= 0.001 ? null : <Prism poly={circlePoly(x, y, r, n)} z0={z0} z1={z1} top={top ?? shade(c, 1.12)} side={c} opacity={o} rim={false} />;

/** IBC tote: white HDPE bottle in a galvanised cage on a pallet. Water level shown through the plastic. */
export const Tote: React.FC<{x: number; y: number; z: number; o?: number; level?: number; cut?: boolean}> = ({x, y, z, o = 1, level = 0.8, cut = false}) => {
  if (o <= 0.001) return null;
  const w = 1.0, d = 1.2, h = 1.16;
  const body = roundRect(x, y, x + w, y + d, 0.08);
  const faces = sideFaces(roundRect(x - 0.02, y - 0.02, x + w + 0.02, y + d + 0.02), z + 0.14, z + h);
  return (
    <g opacity={o}>
      <Prism poly={roundRect(x, y, x + w, y + d)} z0={z} z1={z + 0.14} top={C.cage} side={'#7A6A55'} />
      <Prism poly={body} z0={z + 0.14} z1={z + 0.14 + (h - 0.14) * level} top={'#BFE0F0'} side={'#CFE6F1'} opacity={0.95} rim={false} />
      <Prism poly={body} z0={z + 0.14 + (h - 0.14) * level} z1={z + h} top={C.tote} side={'#F3F5F4'} opacity={0.96} rim={false} />
      {faces.map((f, i) => {
        const [a, b, cc, dd] = f.p;
        const lines: React.ReactNode[] = [];
        for (let k = 1; k < 6; k++) {
          const u = k / 6;
          lines.push(<line key={'v' + k} x1={lerp(a[0], b[0], u)} y1={lerp(a[1], b[1], u)} x2={lerp(dd[0], cc[0], u)} y2={lerp(dd[1], cc[1], u)} />);
        }
        for (let k = 0; k <= 4; k++) {
          const u = k / 4;
          lines.push(<line key={'h' + k} x1={lerp(a[0], dd[0], u)} y1={lerp(a[1], dd[1], u)} x2={lerp(b[0], cc[0], u)} y2={lerp(b[1], cc[1], u)} />);
        }
        return <g key={i} stroke={'#7E888D'} strokeWidth={1.6} vectorEffect="non-scaling-stroke">{lines}</g>;
      })}
      <path d={pathD(topFace(roundRect(x + 0.4, y + 0.5, x + 0.6, y + 0.7, 0.1), z + h + 0.01))} fill="#E4E8E6" stroke="#9AA4A9" strokeWidth={1} vectorEffect="non-scaling-stroke" />
    </g>
  );
};

/** Hollow-block pier. */
export const Pier: React.FC<{x: number; y: number; z1: number; s?: number}> = ({x, y, z1, s = 0.42}) => (
  <Prism poly={roundRect(x - s / 2, y - s / 2, x + s / 2, y + s / 2)} z0={0} z1={z1} top={C.block} side={'#A9ADA6'} />
);

/** Translucent water slab between z0 and z1 over a footprint. */
export const WaterSlab: React.FC<{poly: V2[]; z0: number; z1: number; c?: string; o?: number}> = ({poly, z0, z1, c = C.mud, o = 0.8}) => {
  if (z1 - z0 < 0.005) return null;
  const faces = sideFaces(poly, z0, z1);
  return (
    <g opacity={o}>
      {faces.map((f, i) => <path key={i} d={pathD(f.p)} fill={shade(c, 0.8 + 0.12 * f.f)} />)}
      <path d={pathD(topFace(poly, z1))} fill={c} />
      <path d={pathD(topFace(poly, z1))} fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
    </g>
  );
};

/** A pipe run in screen space: base pipe + animated flow dashes once `flowAt` passes. */
export const Pipe: React.FC<{cam: WCam; pts: V3[]; g: number; at: number; flowAt?: number; color?: string; w?: number}> = ({cam, pts, g, at, flowAt = 1e9, color = C.cyan, w = 7}) => {
  const u = out3(prog(g, at, at + 0.8));
  if (u <= 0) return null;
  const sp = pts.map((p) => scr(cam, ...p));
  // partial draw along the polyline
  const seg: number[] = [0];
  for (let i = 1; i < sp.length; i++) seg.push(seg[i - 1] + Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]));
  const L = seg[seg.length - 1] * u;
  const out: V2[] = [sp[0]];
  for (let i = 1; i < sp.length; i++) {
    if (seg[i] <= L) out.push(sp[i]);
    else {
      const t = (L - seg[i - 1]) / Math.max(1e-6, seg[i] - seg[i - 1]);
      out.push([lerp(sp[i - 1][0], sp[i][0], t), lerp(sp[i - 1][1], sp[i][1], t)]);
      break;
    }
  }
  const d = 'M' + out.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L');
  const kw = w * Math.sqrt(cam.k);
  const flow = clamp01((g - flowAt) / 0.6);
  return (
    <g>
      <path d={d} fill="none" stroke="#5D676C" strokeWidth={kw + 3} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#E9EDEE" strokeWidth={kw} strokeLinecap="round" strokeLinejoin="round" />
      {flow > 0 && <path d={d} fill="none" stroke={color} strokeWidth={kw * 0.55} strokeLinecap="round" strokeDasharray={`${kw * 1.6} ${kw * 1.8}`} strokeDashoffset={-(g - flowAt) * 70} opacity={flow} />}
    </g>
  );
};
export {iso, mix};
