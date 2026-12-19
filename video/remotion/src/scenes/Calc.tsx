import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, clamp01, env, lerp, out3, out5, prog, rand, smoother, soft} from '../kit/theme';
import {cue, seg} from '../kit/data';
import {Chapter, Count, Paper, Shot, Slab, Tag, Words, useG} from '../kit/ui';
import {IsoDefs, Prism} from '../kit/Prism';
import {circlePoly, pathD, roundRect, topFace} from '../kit/iso';
import {Box, Cyl, Tote, camTransform, drop, scr, wcamAt} from '../kit/world';
import {Floc} from '../kit/floc';

const Person: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) => (
  <g opacity={o}>
    <Prism poly={circlePoly(x, y, 0.16, 16)} z0={0} z1={0.85} top={'#3D4A52'} rim={false} />
    <Prism poly={circlePoly(x, y, 0.21, 16)} z0={0.85} z1={1.45} top={C.cyan} rim={false} />
    <Prism poly={circlePoly(x, y, 0.12, 16)} z0={1.47} z1={1.72} top={'#C99C78'} rim={false} />
  </g>
);

const Formula: React.FC<{at: number; parts: {t: string; at: number; c?: string}[]; size?: number; dark?: boolean}> = ({parts, size = 56, dark = false}) => {
  const g = useG();
  return (
    <div style={{fontFamily: FONT.sans, fontSize: size, color: dark ? '#F2F3EF' : C.ink, display: 'flex', gap: size * 0.3, alignItems: 'baseline', whiteSpace: 'nowrap'}}>
      {parts.map((p, i) => {
        const u = out5(prog(g, p.at, p.at + 0.5));
        return <span key={i} style={{opacity: u, transform: `translateY(${(1 - u) * 16}px)`, display: 'inline-block', color: p.c ?? 'inherit', fontWeight: p.c ? 800 : 500}}>{p.t}</span>;
      })}
    </div>
  );
};

/** 15 cubes of 1 m³ stacking up next to a person; then one hour's worth. */
const Volume: React.FC<{T: Record<string, number>}> = ({T}) => {
  const g = useG();
  const cam = wcamAt([{t: T.a, f: [2.0, 1.6, 1.0], k: 2.1}, {t: T.hour, f: [2.0, 1.6, 1.0], k: 2.25}, {t: T.hour + 1.2, f: [1.2, 1.2, 0.6], k: 3.1}, {t: T.end, f: [1.2, 1.2, 0.6], k: 3.25}], g);
  const hour = smoother(prog(g, T.hour, T.hour + 0.8));
  const cubes = Array.from({length: 15}, (_, i) => ({x: 1 + (i % 5) * 1.06, y: 0.5 + Math.floor(i / 5) * 1.06, i}));
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <IsoDefs />
        <g transform={camTransform(cam)}>
          <path d={pathD(topFace(roundRect(-3, -3, 9, 7), 0))} fill="#E3E6E0" />
          {Array.from({length: 13}, (_, i) => <path key={i} d={pathD(topFace(roundRect(-3 + i, -3, -2.98 + i, 7), 0.001))} fill="#CDD2CB" />)}
          {[...cubes].reverse().sort((a, b) => a.x + a.y - (b.x + b.y)).map((c) => {
            const dd = drop(g, T.fifteen - 0.3 + c.i * 0.09, 2.5);
            return <Box key={c.i} x0={c.x} y0={c.y} x1={c.x + 1} y1={c.y + 1} z0={dd.dz} z1={1 + dd.dz} c={C.water} side={C.waterDeep} o={dd.o * (1 - 0.85 * hour)} />;
          })}
          <Person x={-0.6} y={1.6} />
          {hour > 0 && <Box x0={-0.2 - 0.855} y0={-1.6} x1={-0.2} y1={-1.6 + 0.855} z0={(1 - soft(g - T.hour, 8)) * 2} z1={0.855 + (1 - soft(g - T.hour, 8)) * 2} c={C.cyan} side={C.cyanDeep} o={hour} />}
          {hour > 0 && [0, 1, 2].map((i) => <Cyl key={i} x={1.0 + i * 0.75} y={-1.2} r={0.29} z0={0} z1={0.88} c={'#2F6FA8'} o={clamp01((g - T.hour - 0.6 - i * 0.2) / 0.3)} />)}
        </g>
      </svg>
      {(() => {
        const [px, py] = scr(cam, -0.6, 1.6, 1.8);
        return <div style={{position: 'absolute', left: px, top: py - 50, transform: 'translateX(-50%)', fontFamily: FONT.narrow, fontSize: 26, letterSpacing: '0.1em', color: C.ink2, opacity: 1 - hour}}>1.7 m</div>;
      })()}
      <div style={{position: 'absolute', left: 120, top: 210, opacity: 1 - hour}}>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 150, color: C.ink, lineHeight: 1}}><Count to={15} a={T.fifteen - 0.3} b={T.fifteen + 1.2} /> m³</div>
        <div style={{fontFamily: FONT.narrow, fontSize: 34, letterSpacing: '0.16em', color: C.ink2}}>PER DAY · 1 CUBE = 1 m³</div>
        <div style={{marginTop: 26}}><Formula at={0} size={36} parts={[{t: '2,000 people', at: T.drink}, {t: '×', at: T.drink + 0.2}, {t: '7.5 L/person·day', at: T.drink + 0.4}]} /></div>
        <div style={{marginTop: 14, display: 'flex', gap: 14, opacity: env(g, T.drink + 0.6, 1e9)}}><Tag kind="LIT" size={18} /><span style={{fontFamily: FONT.narrow, fontSize: 22, color: C.ink2}}>Sphere Handbook: drinking + cooking</span></div>
      </div>
      <div style={{position: 'absolute', left: 120, top: 210, opacity: hour}}>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 130, color: C.cyan, lineHeight: 1}}>0.625 m³</div>
        <div style={{fontFamily: FONT.narrow, fontSize: 34, letterSpacing: '0.16em', color: C.ink2}}>EVERY HOUR, 24 HOURS A DAY</div>
        <div style={{fontFamily: FONT.sans, fontSize: 38, color: C.ink, marginTop: 20, opacity: env(g, T.hour + 1.0, 1e9)}}>≈ three 200-litre drums an hour</div>
      </div>
      <Clock at={T.run} x={1600} y={260} />
    </AbsoluteFill>
  );
};
const Clock: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
  const g = useG();
  const u = clamp01((g - at) / 1.2);
  const a = (g - at) * 720;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: env(g, at - 0.2, 1e9)}}>
      <circle cx={x} cy={y} r={110} fill="#fff" stroke={C.ink} strokeWidth={5} />
      <path d={`M${x} ${y} L${x} ${y - 110} A110 110 0 ${u > 0.5 ? 1 : 0} 1 ${x + 110 * Math.sin(u * 2 * Math.PI)} ${y - 110 * Math.cos(u * 2 * Math.PI)} Z`} fill={C.tint} />
      <line x1={x} y1={y} x2={x + 80 * Math.sin((a * Math.PI) / 180)} y2={y - 80 * Math.cos((a * Math.PI) / 180)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <text x={x} y={y + 160} textAnchor="middle" fontFamily={FONT.narrow} fontWeight={700} fontSize={34} letterSpacing={4} fill={C.ink}>24 h / day</text>
    </svg>
  );
};

/** Microscope field: the design floc, size and density assumptions. */
const Micro: React.FC<{T: Record<string, number>}> = ({T}) => {
  const g = useG();
  const rot = (g - T.a) * 6;
  const pxPerUm = 2.0; // 200 µm -> 400 px
  return (
    <AbsoluteFill>
      <Slab />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="field" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#E9E2CF" /><stop offset="0.85" stopColor="#CFC3A3" /><stop offset="1" stopColor="#7B6F57" /></radialGradient>
          <clipPath id="fc"><circle cx={700} cy={540} r={400} /></clipPath>
        </defs>
        <circle cx={700} cy={540} r={410} fill="#05080A" />
        <circle cx={700} cy={540} r={400} fill="url(#field)" />
        <g clipPath="url(#fc)">
          {Array.from({length: 40}, (_, i) => <circle key={i} cx={320 + rand(i) * 760} cy={160 + rand(i + 50) * 760} r={2 + rand(i + 9) * 3} fill="#8A7550" opacity={0.5} />)}
          <Floc x={700} y={520} r={200} rot={rot} seed={3} color="#6B4F2E" o={env(g, T.a, 1e9, 0.8)} />
          {/* human hair for scale (~70 µm) */}
          <g opacity={env(g, T.size + 0.8, 1e9)}>
            <rect x={300} y={830 - 35 * pxPerUm / 2} width={900} height={70 * pxPerUm / 2} fill="#3A2B1E" opacity={0.85} transform="rotate(-8 700 830)" />
          </g>
        </g>
        {/* scale bar 200 µm */}
        <g opacity={env(g, T.size, 1e9)}>
          <line x1={500} x2={500 + 200 * pxPerUm * out3(prog(g, T.size, T.size + 0.7))} y1={985} y2={985} stroke="#F2F3EF" strokeWidth={6} />
          <text x={500} y={1035} fontFamily={FONT.narrow} fontWeight={700} fontSize={32} letterSpacing={3} fill="#F2F3EF">200 µm</text>
        </g>
      </svg>
      <div style={{position: 'absolute', left: 1180, top: 190, width: 640, color: '#F2F3EF'}}>
        <Row g={g} at={T.temp} k="Water at 28 °C" v="μ = 0.84 mPa·s" tag="LIT" />
        <Row g={g} at={T.size} k="Floc diameter" v="d = 200 µm" tag="ASSUMED" />
        <Row g={g} at={T.size + 0.8} k="Human hair, for scale" v="≈ 70 µm" tag="LIT" small />
        <Row g={g} at={T.rho} k="Effective density" v="ρ_floc − ρ_w = 20 kg/m³" tag="ASSUMED" />
        <div style={{marginTop: 26, opacity: env(g, T.water, 1e9), fontFamily: FONT.sans, fontSize: 36, lineHeight: 1.25}}>
          A floc is <b style={{color: C.cyanLit}}>mostly water</b>: barely heavier than what it sinks through.
        </div>
        <svg width={600} height={120} style={{marginTop: 18, opacity: env(g, T.water + 0.4, 1e9)}}>
          <rect x={0} y={20} width={500 * out3(prog(g, T.water + 0.4, T.water + 1.2))} height={30} fill={C.water} />
          <text x={510} y={44} fill="#F2F3EF" fontFamily={FONT.narrow} fontSize={24}>water 1000</text>
          <rect x={0} y={70} width={510 * out3(prog(g, T.water + 0.6, T.water + 1.4))} height={30} fill={C.mudLit} />
          <text x={520} y={94} fill="#F2F3EF" fontFamily={FONT.narrow} fontSize={24}>floc 1020</text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
const Row: React.FC<{g: number; at: number; k: string; v: string; tag: 'LIT' | 'ASSUMED' | 'PREDICTED'; small?: boolean}> = ({g, at, k, v, tag, small}) => {
  const u = out5(prog(g, at, at + 0.6));
  return (
    <div style={{opacity: u, transform: `translateX(${(1 - u) * 40}px)`, borderTop: '1px solid rgba(242,243,239,0.25)', padding: small ? '10px 0' : '16px 0'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <span style={{fontFamily: FONT.narrow, fontSize: small ? 24 : 28, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.8}}>{k}</span>
        <Tag kind={tag} size={16} dark />
      </div>
      <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: small ? 34 : 48, marginTop: 4}}>{v}</div>
    </div>
  );
};

/** Floc falling 1 m with a stopwatch; Reynolds gauge. */
const Fall: React.FC<{T: Record<string, number>}> = ({T}) => {
  const g = useG();
  const minutes = 32.1 * smoother(prog(g, T.v, T.v + 2.6));
  const y = 250 + (minutes / 32.1) * 560;
  const re = 0.12 * out3(prog(g, T.re, T.re + 1.2));
  const ang = -90 + (re / 2) * 180;
  return (
    <AbsoluteFill>
      <Paper />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <rect x={300} y={200} width={300} height={680} rx={10} fill="#EAF2F6" stroke={C.ink} strokeWidth={3} />
        {Array.from({length: 11}, (_, i) => <line key={i} x1={600} x2={i % 5 ? 620 : 640} y1={250 + i * 56} y2={250 + i * 56} stroke={C.ink} strokeWidth={2} />)}
        <text x={655} y={258} fontFamily={FONT.narrow} fontSize={26} fill={C.ink2}>0</text>
        <text x={655} y={818} fontFamily={FONT.narrow} fontSize={26} fill={C.ink2}>1 m</text>
        <Floc x={450} y={y} r={30} rot={g * 20} seed={3} color="#6B4F2E" />
        {/* gauge */}
        <g transform="translate(1450 640)" opacity={env(g, T.re - 0.3, 1e9)}>
          <path d="M-260 0 A260 260 0 0 1 0 -260" fill="none" stroke={C.green} strokeWidth={40} />
          <path d="M0 -260 A260 260 0 0 1 260 0" fill="none" stroke={C.rule} strokeWidth={40} />
          <text x={-300} y={50} fontFamily={FONT.narrow} fontSize={28} fill={C.ink2}>0</text>
          <text x={-14} y={-300} fontFamily={FONT.narrow} fontSize={28} fill={C.ink2}>1</text>
          <text x={280} y={50} fontFamily={FONT.narrow} fontSize={28} fill={C.ink2}>2</text>
          <line x1={0} y1={0} x2={230 * Math.cos((ang * Math.PI) / 180 - Math.PI / 2 + Math.PI / 2 - Math.PI / 2)} y2={230 * Math.sin((ang * Math.PI) / 180 - Math.PI / 2 + Math.PI / 2 - Math.PI / 2)} stroke={C.ink} strokeWidth={8} strokeLinecap="round" transform={`rotate(${ang + 90 - 90} 0 0)`} style={{display: 'none'}} />
          <g transform={`rotate(${ang})`}><line x1={0} y1={0} x2={0} y2={-230} stroke={C.ink} strokeWidth={8} strokeLinecap="round" /></g>
          <circle r={18} fill={C.ink} />
          <text y={90} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={72} fill={C.ink}>Re = {re.toFixed(2)}</text>
          <text y={140} textAnchor="middle" fontFamily={FONT.narrow} fontSize={30} letterSpacing={3} fill={C.green} opacity={prog(g, T.valid - 0.2, T.valid + 0.3)}>✓ BELOW 1: STOKES' LAW HOLDS</text>
        </g>
      </svg>
      <div style={{position: 'absolute', left: 760, top: 200}}>
        <div style={{fontFamily: FONT.narrow, fontSize: 30, letterSpacing: '0.16em', color: C.ink2}}>SETTLING VELOCITY</div>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 120, color: C.ink, lineHeight: 1}}>1.87 <span style={{fontSize: 60}}>m/h</span></div>
        <div style={{fontFamily: FONT.sans, fontSize: 36, color: C.ink2, marginTop: 8}}>1 m in <b style={{color: C.ink}}>{minutes.toFixed(0)} min</b></div>
        <div style={{marginTop: 14}}><Tag kind="PREDICTED" /></div>
      </div>
    </AbsoluteFill>
  );
};

/** Overflow rate, area, and the IBC tote (one continuous iso view). */
const Area: React.FC<{T: Record<string, number>}> = ({T}) => {
  const g = useG();
  const cam = wcamAt([{t: T.sf, f: [0.5, 0.6, 0.3], k: 5.2}, {t: T.ibc, f: [0.5, 0.6, 0.3], k: 5.4}, {t: T.up, f: [0.5, 0.6, 0.6], k: 4.8}, {t: T.end, f: [0.5, 0.6, 0.6], k: 4.9}], g);
  cam.sx = 1300;
  const side = Math.sqrt(0.67);
  const sq = out3(prog(g, T.area, T.area + 1.2));
  const tote = drop(g, T.ibc, 3);
  const cut = smoother(prog(g, T.up - 0.2, T.up + 0.6));
  const ox = 0.5 - side / 2 + 0.0, oy = 0.6 - side / 2;
  const half = out3(prog(g, T.sf + 0.6, T.sf + 1.6));
  const vmax = lerp(1.87, 0.93, half);
  return (
    <AbsoluteFill>
      <Paper />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <IsoDefs />
        <g transform={camTransform(cam)}>
          {Array.from({length: 9}, (_, i) => (
            <g key={i}>
              <path d={pathD(topFace(roundRect(-1.5 + i * 0.5, -1.5, -1.49 + i * 0.5, 2.5), 0))} fill="#CDD2CB" />
              <path d={pathD(topFace(roundRect(-1.5, -1.5 + i * 0.5, 2.5, -1.49 + i * 0.5), 0))} fill="#CDD2CB" />
            </g>
          ))}
          {sq > 0 && <path d={pathD(topFace(roundRect(0.5 - (side * sq) / 2, 0.6 - (side * sq) / 2, 0.5 + (side * sq) / 2, 0.6 + (side * sq) / 2), 0.005))} fill={C.amber} fillOpacity={0.55} stroke={C.amber} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />}
          <g opacity={1 - 0.55 * cut}><Tote x={0} y={0} z={tote.dz} o={tote.o} level={0.85} /></g>
        </g>
      </svg>
      {/* cutaway arrows */}
      {cut > 0 && (() => {
        const p0 = scr(cam, 0.5, 0.6, 0.2), p1 = scr(cam, 0.5, 0.6, 1.1);
        return (
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: cut}}>
            <defs>
              <marker id="ua" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={C.cyan} /></marker>
            </defs>
            {[-90, -30, 30, 90].map((dx, i) => {
              const ph = ((g * 0.52 * 0.5 + i * 0.25) % 1);
              const yy = lerp(p0[1], p1[1], ph);
              return <line key={i} x1={p0[0] + dx} y1={yy + 50} x2={p0[0] + dx} y2={yy} stroke={C.cyan} strokeWidth={6} markerEnd="url(#ua)" opacity={0.85} />;
            })}
            {[-60, 0, 60].map((dx, i) => {
              const ph = ((g * 1.87 * 0.5 + i * 0.33) % 1);
              const yy = lerp(p1[1], p0[1], ph);
              return <Floc key={i} x={p0[0] + dx} y={yy} r={14} rot={g * 40} seed={i + 4} color="#6B4F2E" />;
            })}
          </svg>
        );
      })()}
      <div style={{position: 'absolute', left: 110, top: 150, width: 760}}>
        <div style={{fontFamily: FONT.narrow, fontSize: 28, letterSpacing: '0.16em', color: C.ink2}}>MAX OVERFLOW RATE · SAFETY FACTOR 2</div>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 96, color: C.ink, lineHeight: 1.05}}>{vmax.toFixed(2)} <span style={{fontSize: 48}}>m/h</span></div>
        <div style={{fontFamily: FONT.sans, fontSize: 30, color: C.ink2, opacity: env(g, T.sf + 0.6, 1e9)}}>1.87 ÷ 2</div>
        <div style={{marginTop: 40, opacity: env(g, T.area - 0.2, 1e9)}}>
          <Formula at={0} size={52} parts={[{t: 'A =', at: T.q}, {t: 'Q / v', at: T.q + 0.25}, {t: '= 0.625 / 0.93', at: T.q + 0.6}]} />
          <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 96, color: C.amber, marginTop: 8, opacity: prog(g, T.a67 - 0.2, T.a67 + 0.3)}}>0.67 m²</div>
          <div style={{fontFamily: FONT.narrow, fontSize: 26, color: C.ink2, letterSpacing: '0.12em', opacity: prog(g, T.a67, T.a67 + 0.4)}}>REQUIRED AREA · <Tag kind="PREDICTED" size={16} /></div>
        </div>
        <div style={{marginTop: 40, opacity: env(g, T.ibc + 0.3, 1e9)}}>
          <div style={{fontFamily: FONT.sans, fontSize: 40, color: C.ink}}>One IBC tote: <b>1.0 × 1.2 m = 1.2 m²</b></div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 110, top: 840, opacity: env(g, T.up + 0.4, 1e9)}}>
        <Compare g={g} at={T.up + 0.4} okAt={T.below} />
      </div>
    </AbsoluteFill>
  );
};
const Compare: React.FC<{g: number; at: number; okAt: number}> = ({g, at, okAt}) => {
  const u = out3(prog(g, at, at + 1.0));
  const sc = 260;
  return (
    <svg width={900} height={200}>
      <text y={28} fontFamily={FONT.narrow} fontSize={26} letterSpacing={3} fill={C.ink2}>UPFLOW (water)</text>
      <rect y={40} width={0.52 * sc * u} height={36} fill={C.cyan} />
      <text x={0.52 * sc * u + 14} y={70} fontFamily={FONT.sans} fontWeight={800} fontSize={34} fill={C.ink}>0.52 m/h</text>
      <text y={118} fontFamily={FONT.narrow} fontSize={26} letterSpacing={3} fill={C.ink2}>FLOC SETTLING</text>
      <rect y={130} width={1.87 * sc * u} height={36} fill={C.mudLit} />
      <text x={1.87 * sc * u + 14} y={160} fontFamily={FONT.sans} fontWeight={800} fontSize={34} fill={C.ink}>1.87 m/h</text>
      <text x={640} y={70} fontFamily={FONT.narrow} fontWeight={700} fontSize={30} letterSpacing={2} fill={C.green} opacity={prog(g, okAt, okAt + 0.4)}>✓ FLOCS SINK</text>
    </svg>
  );
};

export const Calc: React.FC = () => {
  const A = seg('SCENE_5A'), B = seg('SCENE_5B'), Cc = seg('SCENE_5C'), D = seg('SCENE_5D'), E = seg('SCENE_5E');
  const T1 = {a: A.start, fifteen: cue('15 cubic', A.start), drink: cue('enough for drinking', A.start), hour: cue('0625', A.start), run: cue('running', A.start), end: A.start + A.dur};
  const T2 = {a: B.start, temp: cue('28 degrees', B.start), size: cue('200 microns', B.start), rho: cue('only 20', B.start), water: cue('because flocs', B.start)};
  const T3 = {v: cue('settling velocity', Cc.start), re: cue('reynolds', Cc.start), valid: cue('so stokes', Cc.start)};
  const T4 = {sf: cue('safety factor', D.start), q: cue('required area', D.start), area: cue('required area', D.start), a67: cue('067', D.start), ibc: cue('one ibc', E.start), up: cue('brings the actual', E.start), below: cue('comfortably', E.start), end: E.start + E.dur};
  return (
    <>
      <Shot from={A.start - 0.3} to={B.start + 0.1} fi={0.4} name="volume">
        <Paper />
        <Chapter n="04" title="Calc 1 · Settler sizing" at={A.start} until={T1.fifteen} dark={false} />
        <Volume T={T1} />
      </Shot>
      <Shot from={B.start} to={Cc.start + 0.1} fi={0.4} name="micro">
        <Micro T={T2} />
      </Shot>
      <Shot from={Cc.start} to={D.start + 0.1} fi={0.4} name="fall">
        <Fall T={T3} />
      </Shot>
      <Shot from={D.start} to={E.start + E.dur + 0.2} fi={0.4} name="area">
        <Area T={T4} />
      </Shot>
    </>
  );
};
