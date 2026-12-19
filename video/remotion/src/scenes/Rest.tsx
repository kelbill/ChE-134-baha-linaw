import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, clamp01, env, lerp, out3, out5, prog, rand, smoother, soft} from '../kit/theme';
import {cue, seg} from '../kit/data';
import {Chapter, Count, Credit, Footage, LowerThird, Paper, Shot, Slab, Tag, Vignette, Words, useG, useShot} from '../kit/ui';
import {IsoDefs} from '../kit/Prism';
import {pathD, roundRect, topFace} from '../kit/iso';
import {Box, camTransform, drop, scr, wcamAt} from '../kit/world';
import credits from '../data/credits.json';

const Big: React.FC<{k: string; v: React.ReactNode; tag?: 'LIT' | 'ASSUMED' | 'PREDICTED'; at: number; dark?: boolean; size?: number; sub?: string}> = ({k, v, tag, at, dark = false, size = 110, sub}) => {
  const g = useG();
  const u = out5(prog(g, at, at + 0.6));
  return (
    <div style={{opacity: u, transform: `translateY(${(1 - u) * 30}px)`, color: dark ? '#F2F3EF' : C.ink}}>
      <div style={{fontFamily: FONT.narrow, fontSize: 30, letterSpacing: '0.16em', opacity: 0.85, display: 'flex', gap: 16, alignItems: 'center'}}>{k}{tag && <Tag kind={tag} size={17} dark={dark} />}</div>
      <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 1.02, letterSpacing: '-0.02em'}}>{v}</div>
      {sub && <div style={{fontFamily: FONT.sans, fontSize: 30, opacity: 0.75, marginTop: 6}}>{sub}</div>}
    </div>
  );
};

/* ---------------- scene 6: resources ---------------- */
const Chem: React.FC<{T: Record<string, number>}> = ({T}) => {
  const g = useG();
  const cam = wcamAt([{t: T.a, f: [1.6, 0.6, 0.4], k: 3.0}, {t: T.end, f: [1.6, 0.6, 0.4], k: 3.2}], g);
  cam.sx = 1320;
  const bag = drop(g, T.alum, 2.5), tray = drop(g, T.sludge, 2.5);
  const fill = out3(prog(g, T.sludge + 0.3, T.sludge + 1.6));
  const [sx, sy] = scr(cam, 0.4, 0.55, 0.12);
  return (
    <AbsoluteFill>
      <Paper />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <IsoDefs />
        <g transform={camTransform(cam)}>
          <path d={pathD(topFace(roundRect(-2, -2, 5, 4), 0))} fill="#E3E6E0" />
          <g opacity={bag.o}>
            <Box x0={-0.2} y0={0} x1={1.0} y1={1.1} z0={0} z1={0.12} c={'#59646A'} />
            <Box x0={-0.1} y0={0.1} x1={0.9} y1={1.0} z0={0.12} z1={0.16} c={'#C9D0D4'} />
            <Box x0={0.05} y0={0.2} x1={0.75} y1={0.9} z0={0.16 + bag.dz} z1={0.62 + bag.dz} c={'#F7F7F4'} r={0.12} />
          </g>
          <g opacity={tray.o}>
            <Box x0={2.0} y0={-0.2} x1={3.6} y1={1.4} z0={tray.dz} z1={0.25 + tray.dz} c={'#B7BCB5'} />
            {fill > 0 && <Box x0={2.1} y0={-0.1} x1={3.5} y1={1.3} z0={0.06 + tray.dz} z1={0.06 + 0.17 * fill + tray.dz} c={C.sludge} side={'#5A4430'} />}
          </g>
        </g>
      </svg>
      <div style={{position: 'absolute', left: sx - 90, top: sy + 40, width: 180, textAlign: 'center', fontFamily: FONT.mono, fontSize: 34, color: C.ink, background: '#C9E6C9', border: '3px solid #59646A', opacity: bag.o}}>
        <Count to={450} a={T.alum + 0.3} b={T.alum + 1.3} /> g
      </div>
      <div style={{position: 'absolute', left: 120, top: 190, display: 'flex', flexDirection: 'column', gap: 46}}>
        <Big k="ALUM DOSE" v="30 mg/L" tag="ASSUMED" at={T.dose} sub="to be confirmed by jar test" size={92} />
        <Big k="ALUM NEEDED" v={<><Count to={450} a={T.alum} b={T.alum + 1.2} /> g/day</>} tag="PREDICTED" at={T.alum - 0.1} sub="15 m³/day × 30 g/m³" size={92} />
        <Big k="DRY SLUDGE" v={<><Count to={3.0} d={1} a={T.sludge} b={T.sludge + 1.2} /> kg/day</>} tag="PREDICTED" at={T.sludge - 0.1} sub="at the design turbidity load" size={92} />
      </div>
    </AbsoluteFill>
  );
};

const Gauge: React.FC<{T: Record<string, number>}> = ({T}) => {
  const g = useG();
  const o = env(g, T.hl - 0.3, 1e9);
  const u = out3(prog(g, T.nine - 0.2, T.nine + 0.8));
  const H = 620, top = 230, px = H / 1.0;
  const stamp = soft(g - T.nopump, 9);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <rect x={200} y={top} width={120} height={H} fill="#EAF2F6" stroke={C.ink} strokeWidth={3} />
        <rect x={200} y={top} width={120} height={H} fill={C.water} opacity={0.6} />
        {Array.from({length: 11}, (_, i) => <line key={i} x1={320} x2={i % 5 ? 340 : 356} y1={top + (i * H) / 10} y2={top + (i * H) / 10} stroke={C.ink} strokeWidth={2} />)}
        <text x={370} y={top + 10} fontFamily={FONT.narrow} fontSize={26} fill={C.ink2}>1.0 m available head</text>
        <rect x={420} y={top + H - 0.085 * px * u} width={120} height={0.085 * px * u} fill={C.red} />
        <text x={560} y={top + H - 0.085 * px - 10} fontFamily={FONT.sans} fontWeight={800} fontSize={64} fill={C.red} opacity={u}>≈ 9 cm</text>
        <text x={200} y={top + H + 44} fontFamily={FONT.narrow} fontSize={26} letterSpacing={2} fill={C.ink2} opacity={u}>CLEAN-BED HEADLOSS (KOZENY–CARMAN)</text>
      </svg>
      <div style={{position: 'absolute', left: 820, top: 260, width: 900}}>
        <div style={{fontFamily: FONT.sans, fontSize: 40, color: C.ink, opacity: env(g, T.hl, 1e9)}}>
          h<sub>L</sub>/L = 180 μ(1−ε)² v / ρgε³φ²d²
        </div>
        <div style={{fontFamily: FONT.narrow, fontSize: 26, color: C.ink2, marginTop: 8, opacity: env(g, T.hl + 0.3, 1e9)}}>ε = 0.40 · φ = 0.85 · d = 0.25 mm · L = 0.8 m · v = 0.2 m/h</div>
        <div style={{marginTop: 14, opacity: env(g, T.nine, 1e9)}}><Tag kind="PREDICTED" /></div>
        <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 52, color: C.ink, marginTop: 40, opacity: env(g, T.grav, 1e9)}}>Gravity alone is enough.</div>
      </div>
      <div style={{position: 'absolute', left: 900, top: 640, transform: `rotate(-8deg) scale(${0.6 + 0.4 * stamp})`, opacity: clamp01(stamp), border: `8px solid ${C.green}`, color: C.green, padding: '12px 36px', fontFamily: FONT.narrow, fontWeight: 700, fontSize: 88, letterSpacing: '0.12em'}}>
        NO PUMP NEEDED
      </div>
    </div>
  );
};

/** Slow sand filter beds in cutaway, then the headloss gauge. */
const Sand: React.FC<{T: Record<string, number>}> = ({T}) => {
  const g = useG();
  const cam = wcamAt([{t: T.a, f: [1.3, 0.7, 0.8], k: 2.9}, {t: T.end, f: [1.3, 0.7, 0.8], k: 3.05}], g);
  cam.sx = 1250;
  const b1 = drop(g, T.area, 2.5), b2 = drop(g, T.two, 2.5);
  const beds = smoother(prog(g, T.hl - 0.5, T.hl));
  const Bed = ({x, d}: {x: number; d: {dz: number; o: number}}) => (
    <g opacity={d.o * (1 - beds)}>
      <Box x0={x} y0={0} x1={x + 1.25} y1={1.25} z0={d.dz} z1={0.2 + d.dz} c={C.gravel} side={'#83817A'} />
      <Box x0={x} y0={0} x1={x + 1.25} y1={1.25} z0={0.2 + d.dz} z1={1.0 + d.dz} c={C.sand} side={C.sandDark} />
      <Box x0={x} y0={0} x1={x + 1.25} y1={1.25} z0={1.0 + d.dz} z1={1.9 + d.dz} c={C.water} side={'#7FC3E6'} o={0.75} />
    </g>
  );
  const drip = g - T.rate;
  const [x1, y1] = scr(cam, 2.7, 1.25, 1.45), [x2, y2] = scr(cam, 2.7, 1.25, 0.6), [x3, y3] = scr(cam, 2.7, 1.25, 0.1);
  const lo = env(g, T.two + 0.6, T.hl - 0.3);
  return (
    <AbsoluteFill>
      <Paper />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <IsoDefs />
        <g transform={camTransform(cam)}>
          <path d={pathD(topFace(roundRect(-1.5, -1.5, 4.5, 3), 0))} fill="#E3E6E0" opacity={1 - beds} />
          <Bed x={0} d={b1} />
          <Bed x={1.45} d={b2} />
        </g>
      </svg>
      {drip > 0 && beds < 1 && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: 1 - beds}}>
          {Array.from({length: 18}, (_, i) => {
            const bx = (i % 2 ? 1.45 : 0) + 0.2 + rand(i) * 0.85, by = 0.2 + rand(i + 7) * 0.85;
            const ph = (drip * 0.35 + rand(i + 3)) % 1;
            const [x, y] = scr(cam, bx, by, lerp(1.0, 0.25, ph));
            return <circle key={i} cx={x} cy={y} r={4} fill={C.cyan} opacity={0.8 * Math.sin(ph * Math.PI)} />;
          })}
        </svg>
      )}
      <div style={{position: 'absolute', inset: 0, opacity: lo, fontFamily: FONT.narrow, fontSize: 26, letterSpacing: '0.12em', color: C.ink}}>
        <div style={{position: 'absolute', left: x1 + 30, top: y1 - 14}}>WATER ~0.9 m</div>
        <div style={{position: 'absolute', left: x2 + 30, top: y2 - 14}}>FINE SAND 0.8 m · d = 0.25 mm</div>
        <div style={{position: 'absolute', left: x3 + 30, top: y3 - 14}}>GRAVEL</div>
      </div>
      <div style={{position: 'absolute', left: 120, top: 190, display: 'flex', flexDirection: 'column', gap: 40, opacity: 1 - beds}}>
        <Big k="FILTRATION RATE" v="0.2 m/h" tag="LIT" at={T.rate} size={88} sub="typical slow sand filter rate" />
        <Big k="FILTER AREA" v="3.1 m²" tag="PREDICTED" at={T.area} size={88} sub="0.625 m³/h ÷ 0.2 m/h" />
        <Big k="SPLIT INTO" v="2 beds" at={T.two} size={88} sub="1.25 × 1.25 m each" />
      </div>
      <Gauge T={T} />
    </AbsoluteFill>
  );
};

/* ---------------- scene 7: operation ---------------- */
const Dial: React.FC<{x: number; n: string; title: string; at: number; until: number; lo: string; hi: string; sweep: [number, number, number]; note: string; noteAt: number}> = ({x, n, title, at, until, lo, hi, sweep, note, noteAt}) => {
  const g = useG();
  const act = env(g, at, until, 0.3, 0.4);
  const u = smoother(prog(g, sweep[0], sweep[1])), w = smoother(prog(g, sweep[1], sweep[2]));
  const v = lerp(lerp(0.5, 0.08, u), 0.92, w);
  const ang = -120 + v * 240;
  const appear = out5(prog(g, at - 1.4, at - 0.8));
  return (
    <div style={{position: 'absolute', left: x, top: 240, width: 520, height: 640, background: '#FFFFFF', border: `3px solid ${act > 0.5 ? C.ink : C.rule}`, opacity: appear * (0.45 + 0.55 * act), boxShadow: act > 0.5 ? '0 18px 50px rgba(0,0,0,0.12)' : 'none', transform: `translateY(${(1 - appear) * 40}px) scale(${1 + 0.02 * act})`}}>
      <div style={{padding: '26px 34px 0'}}>
        <div style={{fontFamily: FONT.narrow, fontWeight: 700, fontSize: 30, letterSpacing: '0.2em', color: C.cyan}}>{n}</div>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 48, color: C.ink}}>{title}</div>
      </div>
      <svg width={520} height={300}>
        <path d="M110 230 A150 150 0 1 1 410 230" fill="none" stroke={C.rule} strokeWidth={26} strokeLinecap="round" />
        <g transform={`translate(260 180) rotate(${ang})`}><line x1={0} y1={0} x2={0} y2={-130} stroke={C.ink} strokeWidth={9} strokeLinecap="round" /></g>
        <circle cx={260} cy={180} r={18} fill={C.ink} />
        <text x={90} y={290} fontFamily={FONT.narrow} fontSize={26} fill={C.ink2}>{lo}</text>
        <text x={430} y={290} textAnchor="end" fontFamily={FONT.narrow} fontSize={26} fill={C.ink2}>{hi}</text>
      </svg>
      <div style={{padding: '0 34px', fontFamily: FONT.sans, fontSize: 30, color: C.ink, lineHeight: 1.3, opacity: env(g, noteAt, 1e9)}} dangerouslySetInnerHTML={{__html: note}} />
    </div>
  );
};

const Membrane: React.FC<{T: Record<string, number>}> = ({T}) => {
  const g = useG();
  const t = g - T.a;
  const sandTop = 560, sandBot = 760;
  return (
    <AbsoluteFill>
      <Slab />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <rect x={360} y={sandTop} width={1200} height={sandBot - sandTop} fill={C.sand} />
        {Array.from({length: 260}, (_, i) => <circle key={i} cx={365 + rand(i) * 1190} cy={sandTop + 5 + rand(i + 99) * (sandBot - sandTop - 10)} r={5 + rand(i + 7) * 5} fill={C.sandDark} opacity={0.7} />)}
        {Array.from({length: 42}, (_, i) => {
          const x = 380 + rand(i * 3) * 1160;
          const kind = i % 3;
          const y0 = 180 + rand(i * 3 + 1) * 120;
          const v = 90 + rand(i) * 40;
          let y = y0 + t * v;
          if (kind !== 2) y = Math.min(y, sandTop - 8 - rand(i + 11) * 24);
          else y = ((y0 + t * v - 180) % 880) + 180;
          if (kind === 0) return <circle key={i} cx={x} cy={y} r={11} fill={C.mudLit} />;
          if (kind === 1) return <rect key={i} x={x - 16} y={y - 5} width={32} height={10} rx={5} fill={C.green} opacity={prog(g, T.path - 0.5, T.path)} />;
          return <polygon key={i} points={[0, 1, 2, 3, 4, 5].map((k) => `${x + 9 * Math.cos((k * Math.PI) / 3)},${y + 9 * Math.sin((k * Math.PI) / 3)}`).join(' ')} fill="#B56FD0" opacity={prog(g, T.dis - 0.3, T.dis + 0.3)} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 360, top: 70, display: 'flex', flexDirection: 'column', gap: 10, fontFamily: FONT.narrow, fontSize: 32, letterSpacing: '0.12em', color: '#F2F3EF'}}>
        <span style={{opacity: env(g, T.rem, 1e9)}}><span style={{color: C.mudLit}}>●</span> PARTICLES <b style={{color: '#5FD08F'}}>✓ REMOVED</b></span>
        <span style={{opacity: env(g, T.path, 1e9)}}><span style={{color: C.green}}>▬</span> PATHOGENS <b style={{color: '#5FD08F'}}>✓ REMOVED</b></span>
        <span style={{opacity: env(g, T.dis, 1e9)}}><span style={{color: '#B56FD0'}}>⬢</span> DISSOLVED FUEL, PESTICIDES <b style={{color: '#FF7A63'}}>✕ PASS THROUGH</b></span>
      </div>
      <div style={{position: 'absolute', left: 360, top: 840}}><Words text="Hindi siya magic." at={T.magic - 0.1} size={96} color="#F2F3EF" /></div>
      <div style={{position: 'absolute', left: 1600, top: 640, fontFamily: FONT.narrow, fontSize: 28, letterSpacing: '0.16em', color: C.sandDark}}>SAND BED</div>
      <div style={{position: 'absolute', left: 120, top: 70, fontFamily: FONT.narrow, fontWeight: 700, fontSize: 26, letterSpacing: '0.2em', color: C.amber, opacity: env(g, T.a, 1e9)}}>LIMITATION</div>
    </AbsoluteFill>
  );
};

/* ---------------- scene 8: feasibility ---------------- */
const Materials: React.FC<{T: Record<string, number>}> = ({T}) => {
  const g = useG();
  const items: [string, number, string][] = [
    ['IBC totes', T.ibc, 'recycled 1,000 L'],
    ['Hollow blocks', T.hb, 'platform piers'],
    ['River sand', T.sand, 'filter media'],
    ['PVC pipes', T.pvc, 'hardware store'],
    ['Alum', T.alum, 'agri-supply store'],
  ];
  return (
    <div style={{position: 'absolute', left: 1090, top: 190, width: 740}}>
      <Words text="Everything is local." at={T.a} size={64} color="#F2F3EF" />
      <div style={{height: 24}} />
      {items.map(([k, at, sub], i) => {
        const u = out5(prog(g, at - 0.1, at + 0.5));
        return (
          <div key={i} style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', borderTop: '1px solid rgba(242,243,239,0.3)', padding: '18px 0', opacity: u, transform: `translateX(${(1 - u) * 50}px)`}}>
            <span style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 52, color: '#F2F3EF'}}><span style={{color: C.cyanLit, marginRight: 18}}>✓</span>{k}</span>
            <span style={{fontFamily: FONT.narrow, fontSize: 28, letterSpacing: '0.1em', color: 'rgba(242,243,239,0.7)'}}>{sub}</span>
          </div>
        );
      })}
    </div>
  );
};

const Meter: React.FC<{x: number; title: string; at: number; value: string; band: [number, number]; mark: number; scaleLbl: [string, string, string]; sub: string}> = ({x, title, at, value, band, mark, scaleLbl, sub}) => {
  const g = useG();
  const u = out5(prog(g, at, at + 0.7));
  const W = 700;
  return (
    <div style={{position: 'absolute', left: x, top: 320, width: W, opacity: u, transform: `translateY(${(1 - u) * 40}px)`, color: '#F2F3EF'}}>
      <div style={{fontFamily: FONT.narrow, fontSize: 30, letterSpacing: '0.16em', opacity: 0.85}}>{title}</div>
      <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 104, lineHeight: 1.05}}>{value}</div>
      <svg width={W} height={110} style={{marginTop: 20}}>
        <rect x={0} y={30} width={W} height={26} fill="rgba(242,243,239,0.18)" />
        <rect x={band[0] * W} y={30} width={(band[1] - band[0]) * W * out3(prog(g, at + 0.3, at + 1.1))} height={26} fill={C.green} />
        <polygon points={`${mark * W - 12},6 ${mark * W + 12},6 ${mark * W},26`} fill="#F2F3EF" opacity={prog(g, at + 0.8, at + 1.1)} />
        <text x={0} y={90} fontFamily={FONT.narrow} fontSize={24} fill="rgba(242,243,239,0.7)">{scaleLbl[0]}</text>
        <text x={W / 2} y={90} textAnchor="middle" fontFamily={FONT.narrow} fontSize={24} fill="rgba(242,243,239,0.7)">{scaleLbl[1]}</text>
        <text x={W} y={90} textAnchor="end" fontFamily={FONT.narrow} fontSize={24} fill="rgba(242,243,239,0.7)">{scaleLbl[2]}</text>
      </svg>
      <div style={{fontFamily: FONT.sans, fontSize: 28, opacity: 0.75}}>{sub}</div>
    </div>
  );
};

const CamShot: React.FC<{name: string; push?: [number, number]}> = ({name, push = [1.0, 1.05]}) => {
  const {from} = useShot();
  return <Footage src={`cam/${name}.mp4`} start={from - seg(name).start} kb={{s0: push[0], s1: push[1]}} grade="cam" />;
};

type Cr = {commons: Record<string, {title: string; artist: string; license: string}>; pexels: Record<string, {by: string}>};
const EndCard: React.FC<{at: number}> = ({at}) => {
  const g = useG();
  const cr = credits as unknown as Cr;
  const photos = Array.from(new Set(Object.values(cr.commons).map((c) => `${c.artist.replace(/\s+/g, ' ').trim()} (${c.license})`)));
  const vids = Array.from(new Set(Object.values(cr.pexels).map((p) => p.by.trim()))).join(', ');
  const refs = [
    'Panay News (2021). Flood hits 54 Miag-ao barangays.',
    'DOH via Philstar (2026). Leptospirosis cases after floods.',
    'Sphere Association (2018). The Sphere Handbook: 7.5 L/person/day.',
    'DOH AO 2017-0010. PNSDW 2017: turbidity ≤ 5 NTU; free chlorine 0.3–1.5 mg/L.',
    'Stokes settling, Kozeny–Carman headloss: ChE 134 course notes; Crittenden et al., MWH Water Treatment (2012).',
    'Barangay Mat-y profile; PSA 2020 census.',
  ];
  return (
    <AbsoluteFill style={{background: C.slate, padding: '80px 120px', color: '#F2F3EF', opacity: env(g, at, 1e9, 0.4)}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 30}}>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 84, letterSpacing: '0.04em', whiteSpace: 'nowrap'}}>BAHA<span style={{color: C.cyanLit}}>-</span>LINAW</div>
        <div style={{fontFamily: FONT.narrow, fontSize: 28, letterSpacing: '0.14em', opacity: 0.8, whiteSpace: 'nowrap'}}>MICHAEL R. VALE · CHE 134 PARTICLE TECHNOLOGY · UP VISAYAS</div>
      </div>
      <div style={{height: 2, background: C.cyanLit, width: 1680 * out5(prog(g, at, at + 1)), margin: '22px 0 28px'}} />
      <div style={{display: 'flex', gap: 80}}>
        <div style={{flex: 1.2}}>
          <div style={{fontFamily: FONT.narrow, fontWeight: 700, fontSize: 26, letterSpacing: '0.2em', color: C.cyanLit, marginBottom: 12}}>REFERENCES</div>
          {refs.map((r, i) => <div key={i} style={{fontFamily: FONT.sans, fontSize: 24, lineHeight: 1.35, marginBottom: 8, opacity: 0.9}}>{r}</div>)}
          <div style={{fontFamily: FONT.sans, fontSize: 22, marginTop: 18, opacity: 0.7, fontStyle: 'italic'}}>All design values are calculated predictions from a conceptual design, not test results.</div>
        </div>
        <div style={{flex: 1}}>
          <div style={{fontFamily: FONT.narrow, fontWeight: 700, fontSize: 26, letterSpacing: '0.2em', color: C.cyanLit, marginBottom: 12}}>FOOTAGE & PHOTOS</div>
          <div style={{fontFamily: FONT.sans, fontSize: 21, lineHeight: 1.4, opacity: 0.85}}>Photos via Wikimedia Commons: {photos.join('; ')}.</div>
          <div style={{fontFamily: FONT.sans, fontSize: 21, lineHeight: 1.4, opacity: 0.85, marginTop: 10}}>Video via Pexels (Pexels licence): {vids}. Satellite clip: Mixkit.</div>
          <div style={{fontFamily: FONT.sans, fontSize: 21, lineHeight: 1.4, opacity: 0.85, marginTop: 10}}>Maps © OpenStreetMap contributors (ODbL); Natural Earth. CAD: SketchUp model by the author. Narration: the author's own voice.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Rest: React.FC = () => {
  const g = useG();
  const A6 = seg('SCENE_6A'), B6 = seg('SCENE_6B'), C6 = seg('SCENE_6C');
  const A7 = seg('SCENE_7A'), B7 = seg('SCENE_7B'), C7 = seg('SCENE_7C'), D7 = seg('SCENE_7D');
  const A8 = seg('SCENE_8A'), B8 = seg('SCENE_8B'), C8 = seg('SCENE_8C'), O = seg('Outro_cam');
  const T6 = {a: A6.start, dose: cue('assumed alum', A6.start), alum: cue('450', A6.start), sludge: cue('3 kilograms', A6.start), end: A6.start + A6.dur};
  const TS = {a: B6.start, rate: cue('filtration rate', B6.start), area: cue('31 square', B6.start), two: cue('two beds', B6.start), hl: cue('kozeny', C6.start), nine: cue('9 centimeters', C6.start), grav: cue('so gravity', C6.start), nopump: cue('no pump', C6.start), end: C6.start + C6.dur};
  const t7 = {three: cue('three variables', A7.start), dose: cue('one the coagulant', A7.start), little: cue('a little', A7.start), much: cue('too much', A7.start), flow: cue('the floor rate', B7.start), push: cue('higher', B7.start), sand: cue('the sand size', B7.start), finer: cue('finer sand', B7.start), raises: cue('raises', B7.start)};
  const t7c = {unc: cue('biggest uncertainties', C7.start), jar: cue('so a', C7.start)};
  const TM = {a: D7.start, rem: cue('removes particles', D7.start), path: cue('pathogens', D7.start), dis: cue('dissolved', D7.start), magic: cue('indeed', D7.start)};
  const tBhw = cue('trained', A8.start);
  const TL = {a: B8.start, ibc: cue('ibc', B8.start), hb: cue('hello blocks', B8.start), sand: cue('riversand', B8.start), pvc: cue('pvc', B8.start), alum: cue('alum', B8.start)};
  const t8c = {succ: cue('success', C8.start), ntu: cue('below 5', C8.start), cl: cue('free chlorine', C8.start), pnsdw: cue('both from', C8.start), check: cue('check daily', C8.start)};
  const tO = {next: cue('teng', O.start), salamat: cue('salamat', O.start)};
  const oEnd = O.start + O.dur;
  return (
    <>
      {/* ---- 6 resources ---- */}
      <Shot from={A6.start - 0.3} to={T6.alum - 0.3} fi={0.4} name="jar test">
        <Footage src="stock/pexels_10639704.mp4" start={0.5} rate={0.7} kb={{s0: 1.08, s1: 1.18}} grade="doc" />
        <Vignette amount={0.6} bottom={0.65} />
        <Chapter n="05" title="Resources" at={A6.start} until={T6.dose} />
        <div style={{position: 'absolute', left: 120, bottom: 140}}>
          <Big k="ASSUMED ALUM DOSE" v="30 mg/L" tag="ASSUMED" at={T6.dose} dark sub="confirm with a jar test" />
        </div>
        <Credit text="Footage: Vincuk Konan / Pexels" />
      </Shot>
      <Shot from={T6.alum - 0.35} to={B6.start + 0.1} fi={0.35} name="chem">
        <Chem T={{...T6, dose: T6.alum - 0.3, a: T6.alum - 0.35}} />
      </Shot>
      <Shot from={B6.start} to={C6.start + C6.dur + 0.2} fi={0.4} name="sand filter">
        <Sand T={TS} />
      </Shot>
      {/* ---- 7 operation ---- */}
      <Shot from={A7.start} to={C7.start + 0.1} fi={0.4} name="variables">
        <Paper />
        <Chapter n="06" title="Operation" at={A7.start} until={t7.dose} dark={false} />
        <div style={{position: 'absolute', left: 120, top: 140}}><Words text="Three variables the operator controls" at={t7.three} size={54} color={C.ink} /></div>
        <Dial x={120} n="1" title="Coagulant dose" at={t7.dose} until={t7.flow - 0.2} lo="too little" hi="too much" sweep={[t7.little, t7.little + 0.8, t7.much + 0.3]} note="Too little: <b>small flocs</b>.<br/>Too much: <b>wasted alum</b>, re-stabilised particles." noteAt={t7.little} />
        <Dial x={700} n="2" title="Flow rate" at={t7.flow} until={t7.sand - 0.2} lo="low" hi="high" sweep={[t7.push - 0.3, t7.push - 0.2, t7.push + 0.9]} note="Push it higher and the <b>overflow rate beats the floc settling speed</b>." noteAt={t7.push} />
        <Dial x={1280} n="3" title="Sand size" at={t7.sand} until={C7.start + 1} lo="finer" hi="coarser" sweep={[t7.finer, t7.finer + 0.8, t7.raises + 0.4]} note="Finer sand filters better <b>but raises headloss</b>: a <b>trade-off</b>." noteAt={t7.finer} />
      </Shot>
      <Shot from={C7.start} to={D7.start + 0.1} fi={0.4} name="uncertainty">
        <Footage src="stock/pexels_8852698.mp4" start={2} rate={0.8} kb={{s0: 1.1, s1: 1.2}} grade="doc" />
        <Vignette amount={0.6} bottom={0.75} />
        <div style={{position: 'absolute', left: 120, bottom: 140, color: '#fff'}}>
          <div style={{display: 'flex', gap: 16, alignItems: 'center'}}><Tag kind="ASSUMED" /><span style={{fontFamily: FONT.narrow, fontSize: 30, letterSpacing: '0.14em'}}>BIGGEST UNCERTAINTY</span></div>
          <Words text="Floc size and density" at={t7c.unc + 0.4} size={80} color="#fff" style={{marginTop: 10}} />
          <Words text="→ a jar test with real floodwater comes first" at={t7c.jar} per={0.08} size={44} weight={600} color={C.cyanLit} style={{marginTop: 10}} />
        </div>
        <Credit text="Footage: Mikhail Nilov / Pexels" />
      </Shot>
      <Shot from={D7.start} to={A8.start + 0.1} fi={0.4} name="limitation">
        <Membrane T={TM} />
      </Shot>
      {/* ---- 8 feasibility ---- */}
      <Shot from={A8.start} to={tBhw - 0.2} fi={0.4} name="tricycles">
        <Footage src="stock/pexels_37463870.mp4" start={3} kb={{s0: 1.05, s1: 1.12}} grade="doc" />
        <Vignette amount={0.5} bottom={0.7} />
        <Chapter n="07" title="Feasibility" at={A8.start} />
        <div style={{position: 'absolute', left: 120, bottom: 140, color: '#fff'}}>
          <div style={{fontFamily: FONT.narrow, fontSize: 30, letterSpacing: '0.16em', opacity: 0.85}}>OPERATED BY</div>
          <Words text="the barangay water association" at={A8.start + 1.2} per={0.07} size={60} color="#fff" />
        </div>
        <Credit text="Footage: MNRD JON / Pexels" />
      </Shot>
      <Shot from={tBhw - 0.25} to={B8.start + 0.1} fi={0.3} name="town">
        <Footage src="stock/pexels_36724809.mp4" start={0} kb={{s0: 1.05, s1: 1.12}} grade="doc" />
        <Vignette amount={0.5} bottom={0.7} />
        <div style={{position: 'absolute', left: 120, bottom: 140, color: '#fff'}}>
          <div style={{fontFamily: FONT.narrow, fontSize: 30, letterSpacing: '0.16em', opacity: 0.85}}>OR</div>
          <Words text="trained barangay health workers" at={tBhw} per={0.07} size={60} color="#fff" />
        </div>
        <Credit text="Footage: XT7 Core / Pexels" />
      </Shot>
      <Shot from={B8.start} to={C8.start + 0.1} fi={0.4} name="local">
        <AbsoluteFill style={{background: C.slate}} />
        <div style={{position: 'absolute', left: 60, top: 140, width: 960, height: 800, overflow: 'hidden'}}>
          <Footage src="cad/orbit_360.mp4" rate={10 / (C8.start - B8.start + 0.2)} kb={{s0: 1.15, s1: 1.15}} grade="none" />
        </div>
        <div style={{position: 'absolute', left: 60, top: 960, fontFamily: FONT.narrow, fontSize: 24, letterSpacing: '0.14em', color: 'rgba(242,243,239,0.7)'}}>SKETCHUP MODEL · ORBIT</div>
        <Materials T={TL} />
      </Shot>
      <Shot from={C8.start} to={O.start + 0.1} fi={0.4} name="success">
        <Footage src="stock/pexels_4484511.mp4" start={4} rate={0.6} kb={{s0: 1.1, s1: 1.2}} grade="dark" />
        <AbsoluteFill style={{background: 'rgba(11,16,20,0.45)'}} />
        <div style={{position: 'absolute', left: 120, top: 150}}><Words text="The success indicator is simple" at={t8c.succ} size={60} color="#F2F3EF" /></div>
        <Meter x={120} title="TURBIDITY" at={t8c.ntu} value="< 5 NTU" band={[0, 0.25]} mark={0.12} scaleLbl={['0', '10', '20 NTU']} sub="treated water" />
        <Meter x={1000} title="FREE CHLORINE RESIDUAL" at={t8c.cl} value="0.3–1.5 mg/L" band={[0.15, 0.75]} mark={0.4} scaleLbl={['0', '1.0', '2.0 mg/L']} sub="enough to protect, not too much to drink" />
        <div style={{position: 'absolute', left: 120, top: 760, display: 'flex', gap: 16, alignItems: 'center', opacity: env(g, t8c.pnsdw, 1e9)}}>
          <Tag kind="LIT" dark />
          <span style={{fontFamily: FONT.narrow, fontSize: 28, letterSpacing: '0.1em', color: '#F2F3EF'}}>PHILIPPINE NATIONAL STANDARDS FOR DRINKING WATER 2017 (DOH AO 2017-0010)</span>
        </div>
        <div style={{position: 'absolute', left: 120, top: 860}}><Words text="Check daily: turbidity tube + chlorine test kit" at={t8c.check} per={0.07} size={46} weight={700} color={C.cyanLit} /></div>
        <Credit text="Footage: Jonathan Santos / Pexels" />
      </Shot>
      {/* ---- outro ---- */}
      <Shot from={O.start} to={oEnd + 0.05} fi={0.4} name="outro cam">
        <CamShot name="Outro_cam" />
        <Vignette amount={0.35} bottom={0.55} />
        <LowerThird name="Next step" role="Jar test, then a one-tote pilot run with real floodwater" at={tO.next} until={tO.salamat + 0.5} />
      </Shot>
      <Shot from={oEnd} to={oEnd + 4.2} fi={0.3} name="end card">
        <EndCard at={oEnd} />
      </Shot>
    </>
  );
};
