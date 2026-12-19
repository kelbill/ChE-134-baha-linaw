import React from 'react';
import {AbsoluteFill} from 'remotion';
import {geoGraticule, geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import landTopo from 'world-atlas/land-10m.json';
import riversRaw from '../data/rivers.json';
import coast from '../data/coast.json';
import places from '../data/places.json';
import {C, FONT, clamp01, env, inOut, lerp, out5, prog, soft} from './theme';
import {useG} from './ui';

type P = [number, number];
const projection = geoMercator().center([122.5, 11.5]).scale(4100).translate([0, 0]).clipExtent([[-1400, -1300], [1400, 1300]]);
export const proj = (lon: number, lat: number) => projection([lon, lat]) as P;
let LAND = '', GRAT = '', DETAIL = '', SEA = '', COAST = '';
const landPath = () => {
  if (!LAND) {
    const topo = landTopo as unknown as {objects: {land: unknown}};
    LAND = geoPath(projection)(feature(topo as never, (topo.objects.land) as never) as never) ?? '';
  }
  return LAND;
};
const gratPath = () => (GRAT ||= geoPath(projection)(geoGraticule().step([1, 1])()) ?? '');
const toD = (pts: number[][]) => 'M' + pts.map(([lo, la]) => proj(lo, la).map((v) => v.toFixed(3)).join(' ')).join('L');
/** Detailed land around Miag-ao: the OSM coastline closed through the north. */
const detailPath = () => {
  if (!DETAIL) {
    const m = (coast as {main: number[][]}).main;
    const poly = [...m, [m[m.length - 1][0], 11.3], [m[0][0], 11.3]];
    DETAIL = toD(poly) + 'Z';
    // the sea south of the detailed coast: low-res land is cut away there
    SEA = toD([...m, [m[m.length - 1][0], 9.8], [m[0][0], 9.8]]) + 'Z';
    COAST = toD(m);
  }
  return DETAIL;
};
type River = {name: string; pts: number[][]};
const RIVERS = (riversRaw as River[]).map((r) => ({name: r.name, d: toD(r.pts), n: r.pts.length}));
export const HIGHLIGHT = ['Tumagbok River', 'Bacauan River', 'Oyungan River'];
export const PLACES = {
  miagao: [122.2355, 10.6411] as P,
  maty: [122.2307, 10.6508] as P,
  upv: ((places as {upv: number[]}).upv ?? [122.229, 10.643]) as P,
  iloilo: [122.5644, 10.7202] as P,
};

export type MapKey = {t: number; lon: number; lat: number; k: number};
const camAt = (keys: MapKey[], g: number) => {
  let i = 0;
  while (i < keys.length - 2 && g >= keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const u = b.t === a.t ? 1 : inOut(clamp01((g - a.t) / (b.t - a.t)));
  const k = Math.exp(lerp(Math.log(a.k), Math.log(b.k), u));
  // pan in 1/k space so the target slides in without drifting
  const q = Math.abs(a.k - b.k) < 1e-6 ? u : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k);
  const pa = proj(a.lon, a.lat), pb = proj(b.lon, b.lat);
  return {x: lerp(pa[0], pb[0], q), y: lerp(pa[1], pb[1], q), k};
};
export type MapCam = {x: number; y: number; k: number};
export const screen = (cam: MapCam, lon: number, lat: number): P => {
  const p = proj(lon, lat);
  return [(p[0] - cam.x) * cam.k + 960, (p[1] - cam.y) * cam.k + 540];
};

/** Dark documentary map with a gliding camera. `overlay` draws screen-space marks for the current camera. */
export const MapView: React.FC<{keys: MapKey[]; rivers?: {at: number; hl?: number; flood?: [number, number]}; overlay?: (cam: MapCam, g: number) => React.ReactNode; drift?: number}> = ({keys, rivers, overlay, drift = 0.015}) => {
  const g = useG();
  const c0 = camAt(keys, g);
  const cam = {...c0, k: c0.k * (1 + drift * (g - keys[0].t))};
  const T = `translate(960 540) scale(${cam.k}) translate(${-cam.x} ${-cam.y})`;
  const detail = clamp01((cam.k - 10) / 15);
  const riverVis = rivers ? clamp01((cam.k - 6) / 10) : 0;
  const draw = rivers ? out5(prog(g, rivers.at, rivers.at + 2.2)) : 0;
  const hl = rivers?.hl != null ? soft(g - rivers.hl, 6) : 0;
  const flood = rivers?.flood ? env(g, rivers.flood[0], rivers.flood[1], 1.2, 0.8) : 0;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 80% at 50% 45%, #1A2A33 0%, ${C.slate} 70%, #091015 100%)`}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <filter id="mglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
          <filter id="mflood" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
          <mask id="seacut" maskUnits="userSpaceOnUse" x={-1e5} y={-1e5} width={2e5} height={2e5}>
            <rect x={-1e5} y={-1e5} width={2e5} height={2e5} fill="#fff" />
            <path d={(detailPath(), SEA)} fill="#000" opacity={detail} />
          </mask>
          <clipPath id="rwipe"><circle cx={proj(122.2355, 10.6411)[0]} cy={proj(122.2355, 10.6411)[1]} r={0.001 + draw * 22} /></clipPath>
          <linearGradient id="landg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#33444B" />
            <stop offset="1" stopColor="#263338" />
          </linearGradient>
        </defs>
        <g transform={T}>
          <path d={gratPath()} fill="none" stroke="#9FB4BD" strokeOpacity={0.07} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          {detailPath() && null}
          <g mask="url(#seacut)">
            <path d={landPath()} fill="none" stroke="#2C4652" strokeOpacity={0.55} strokeWidth={9} vectorEffect="non-scaling-stroke" strokeLinejoin="round" opacity={1 - detail} />
            <path d={landPath()} fill="#2E3D43" stroke={C.coast} strokeWidth={1.1} strokeOpacity={1 - detail} vectorEffect="non-scaling-stroke" />
          </g>
          {detail > 0 && (
            <>
              <path d={COAST} fill="none" stroke="#2C4652" strokeOpacity={0.55 * detail} strokeWidth={14} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              <path d={DETAIL} fill="#2E3D43" />
              <path d={COAST} fill="none" stroke={C.coast} strokeWidth={1.5} strokeOpacity={detail} vectorEffect="non-scaling-stroke" />
            </>
          )}
          {riverVis > 0 && (
            <g opacity={riverVis}>
              {flood > 0 &&
                RIVERS.filter((r) => HIGHLIGHT.includes(r.name)).map((r, i) => (
                  <path key={'f' + i} d={r.d} fill="none" stroke={C.mudLit} strokeWidth={6 + 34 * flood} strokeOpacity={0.55 * flood} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" filter="url(#mflood)" />
                ))}
              {RIVERS.map((r, i) => {
                const isH = HIGHLIGHT.includes(r.name);
                return (
                  <path key={i} d={r.d} fill="none" clipPath="url(#rwipe)"
                    stroke={isH ? mixc(hl) : '#5E93AC'} strokeOpacity={isH ? 0.65 + 0.35 * hl : 0.45}
                    strokeWidth={isH ? 1.6 + 2.2 * hl : 1.1} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
                );
              })}
              {hl > 0 && RIVERS.filter((r) => HIGHLIGHT.includes(r.name)).map((r, i) => (
                <path key={'g' + i} d={r.d} fill="none" stroke={C.cyanLit} strokeWidth={8} strokeOpacity={0.35 * hl * (1 - 0.6 * flood)} vectorEffect="non-scaling-stroke" filter="url(#mglow)" />
              ))}
            </g>
          )}
        </g>
      </svg>
      {overlay?.(cam, g)}
    </AbsoluteFill>
  );
};
const mixc = (t: number) => (t > 0.5 ? C.cyanLit : '#7FB6CF');

/** Wide-tracked map label at a lon/lat. */
export const MapLabel: React.FC<{cam: MapCam; lon: number; lat: number; text: string; at: number; until?: number; size?: number; italic?: boolean; spacing?: number; color?: string}> = ({cam, lon, lat, text, at, until = 1e9, size = 30, italic = false, spacing = 0.32, color = 'rgba(226,232,228,0.8)'}) => {
  const g = useG();
  const [x, y] = screen(cam, lon, lat);
  const o = env(g, at, until, 0.6, 0.5);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', fontFamily: italic ? FONT.sans : FONT.narrow, fontStyle: italic ? 'italic' : 'normal', fontWeight: italic ? 400 : 600, fontSize: size, letterSpacing: `${lerp(spacing + 0.15, spacing, out5(prog(g, at, at + 1.4)))}em`, color, opacity: o, whiteSpace: 'nowrap', textTransform: italic ? 'none' : 'uppercase', textShadow: '0 2px 10px rgba(0,0,0,0.6)'}}>
      {text}
    </div>
  );
};
/** Pulsing pin with a label to its right. */
export const Pin: React.FC<{cam: MapCam; lon: number; lat: number; text: string; sub?: string; at: number; until?: number; color?: string; big?: boolean; side?: 'r' | 'l'}> = ({cam, lon, lat, text, sub, at, until = 1e9, color = C.cyanLit, big = false, side = 'r'}) => {
  const g = useG();
  const [x, y] = screen(cam, lon, lat);
  const o = env(g, at, until, 0.2, 0.4);
  const s = soft(g - at, 10);
  const ring = ((g - at) % 1.6) / 1.6;
  const r = big ? 13 : 9;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <circle cx={x} cy={y} r={r + ring * 34} fill="none" stroke={color} strokeWidth={2} strokeOpacity={(1 - ring) * 0.7} />
        <circle cx={x} cy={y} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />
      </svg>
      <div style={{position: 'absolute', left: side === 'r' ? x + 26 : x - 26, top: y, transform: `translate(${side === 'r' ? 0 : -100}%, -50%)`, opacity: prog(g, at + 0.2, at + 0.6), textAlign: side === 'r' ? 'left' : 'right'}}>
        <div style={{fontFamily: FONT.narrow, fontWeight: 700, fontSize: big ? 40 : 30, letterSpacing: '0.14em', color: '#F2F3EF', textShadow: '0 2px 10px rgba(0,0,0,0.7)', whiteSpace: 'nowrap'}}>{text}</div>
        {sub && <div style={{fontFamily: FONT.sans, fontSize: big ? 26 : 22, color: 'rgba(242,243,239,0.75)', textShadow: '0 2px 10px rgba(0,0,0,0.7)', whiteSpace: 'nowrap'}}>{sub}</div>}
      </div>
    </div>
  );
};
