import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, clamp01, env, lerp, out3, out5, prog, rand, smoother, soft} from '../kit/theme';
import {cue, seg} from '../kit/data';
import {Chapter, Count, Credit, Footage, Paper, Shot, Tag, Vignette, Words, useG} from '../kit/ui';
import {Flocculate} from '../kit/floc';

/** Stokes' law typeset in HTML, with highlightable terms. */
export const Stokes: React.FC<{at: number; rhoAt?: number; dAt?: number; size?: number; color?: string}> = ({at, rhoAt = 1e9, dAt = 1e9, size = 92, color = C.ink}) => {
  const g = useG();
  const part = (i: number) => out5(prog(g, at + i * 0.12, at + i * 0.12 + 0.6));
  const st = (i: number): React.CSSProperties => ({display: 'inline-block', opacity: part(i), transform: `translateY(${(1 - part(i)) * 20}px)`});
  const hr = soft(g - rhoAt, 8), hd = soft(g - dAt, 8);
  return (
    <div style={{fontFamily: FONT.sans, fontSize: size, color, display: 'flex', alignItems: 'center', gap: size * 0.25, whiteSpace: 'nowrap'}}>
      <span style={{...st(0), fontStyle: 'italic'}}>v<sub style={{fontSize: size * 0.45}}>s</sub></span>
      <span style={st(1)}>=</span>
      <span style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center'}}>
        <span style={{display: 'flex', gap: size * 0.18, alignItems: 'baseline'}}>
          <span style={{...st(2), fontStyle: 'italic'}}>g</span>
          <span style={{...st(3), position: 'relative', padding: `0 ${size * 0.08}px`}}>
            <span style={{position: 'absolute', inset: `${-size * 0.04}px ${-size * 0.06}px`, border: `4px solid ${C.amber}`, borderRadius: 8, opacity: clamp01(hr), transform: `scale(${0.9 + 0.1 * hr})`}} />
            (<i>ρ</i><sub style={{fontSize: size * 0.45}}>p</sub> − <i>ρ</i><sub style={{fontSize: size * 0.45}}>w</sub>)
          </span>
          <span style={{...st(4), fontStyle: 'italic', color: hd > 0.05 ? C.cyan : color, transform: `${st(4).transform} scale(${1 + 0.35 * hd})`, textShadow: hd > 0.05 ? `0 0 ${24 * hd}px rgba(11,127,184,0.55)` : 'none', fontWeight: hd > 0.05 ? 800 : 400}}>
            d<sup style={{fontSize: size * 0.55}}>2</sup>
          </span>
        </span>
        <span style={{height: 4, background: color, width: '100%', margin: `${size * 0.08}px 0`, transform: `scaleX(${part(2)})`}} />
        <span style={st(5)}>18 <i>μ</i></span>
      </span>
    </div>
  );
};

/** Two 1 m columns: silt and clay settling, the clock running in hours. */
const Race: React.FC<{at: number; dur: number}> = ({at, dur}) => {
  const g = useG();
  const hours = 10.4 * smoother(prog(g, at, at + dur));
  const cols = [
    {name: 'SILT', d: '5 µm', v: 0.0963, x: 520},
    {name: 'CLAY', d: '1 µm', v: 0.00385, x: 900},
  ];
  const top = 300, H = 600;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: env(g, at - 0.4, 1e9, 0.4)}}>
      {/* ruler */}
      {Array.from({length: 11}, (_, i) => (
        <g key={i}>
          <line x1={380} x2={i % 5 === 0 ? 350 : 362} y1={top + (i / 10) * H} y2={top + (i / 10) * H} stroke={C.ink} strokeWidth={2} />
          {i % 5 === 0 && <text x={340} y={top + (i / 10) * H + 8} textAnchor="end" fontFamily={FONT.narrow} fontSize={26} fill={C.ink2}>{(i / 10).toFixed(1)} m</text>}
        </g>
      ))}
      {cols.map((c, k) => {
        const depth = Math.min(1, c.v * hours);
        return (
          <g key={k}>
            <rect x={c.x - 110} y={top} width={220} height={H} fill="#EAF2F6" stroke={C.ink} strokeWidth={3} rx={6} />
            <rect x={c.x - 110} y={top} width={220} height={H} fill={C.mud} opacity={0.1 + 0.12 * (1 - depth)} rx={6} />
            {Array.from({length: 70}, (_, i) => {
              const px = c.x - 95 + rand(i * 5 + k * 999) * 190;
              const py = top + 10 + rand(i * 7 + k * 333) * 60 + depth * (H - 90);
              return <circle key={i} cx={px} cy={Math.min(top + H - 8, py)} r={k === 0 ? 4 : 2.4} fill={C.mudDeep} opacity={0.8} />;
            })}
            <text x={c.x} y={top - 58} textAnchor="middle" fontFamily={FONT.narrow} fontWeight={700} fontSize={40} letterSpacing={4} fill={C.ink}>{c.name}</text>
            <text x={c.x} y={top - 22} textAnchor="middle" fontFamily={FONT.sans} fontSize={26} fill={C.ink2}>{c.d} · {c.v < 0.01 ? c.v.toFixed(4) : c.v.toFixed(3)} m/h</text>
            <text x={c.x} y={top + H + 50} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={30} fill={k === 0 ? C.ink : C.red}>
              {k === 0 ? (depth >= 1 ? 'bottom in 10 h' : `${(depth * 100).toFixed(0)} cm`) : `${(depth * 100).toFixed(1)} cm`}
            </text>
          </g>
        );
      })}
      <g transform="translate(1180 330)">
        <text fontFamily={FONT.narrow} fontSize={28} letterSpacing={4} fill={C.ink2}>ELAPSED</text>
        <text y={110} fontFamily={FONT.sans} fontWeight={800} fontSize={120} fill={C.ink}>{hours.toFixed(1)} h</text>
        <text y={190} fontFamily={FONT.sans} fontSize={34} fill={C.ink2}>clay needs</text>
        <text y={250} fontFamily={FONT.sans} fontWeight={800} fontSize={60} fill={C.red}>≈ 11 days per metre</text>
      </g>
    </svg>
  );
};

/** log-scale bars: size x100 vs speed x10,000. */
const LogBars: React.FC<{a1: number; a2: number}> = ({a1, a2}) => {
  const g = useG();
  const dec = 150; // px per decade
  const u1 = out3(prog(g, a1, a1 + 1.2)), u2 = out3(prog(g, a2, a2 + 1.6));
  const Bar = ({y, u, decs, color, label, val}: {y: number; u: number; decs: number; color: string; label: string; val: string}) => (
    <g transform={`translate(1000 ${y})`}>
      <text y={-22} fontFamily={FONT.narrow} fontWeight={700} fontSize={30} letterSpacing={3} fill={C.ink}>{label}</text>
      <rect width={decs * dec * u + 8} height={56} fill={color} rx={4} />
      <text x={decs * dec * u + 24} y={42} fontFamily={FONT.sans} fontWeight={800} fontSize={48} fill={C.ink}>{val}</text>
    </g>
  );
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 5}, (_, i) => (
        <g key={i}>
          <line x1={1000 + i * dec} x2={1000 + i * dec} y1={380} y2={760} stroke={C.rule} strokeWidth={2} strokeDasharray="4 6" />
          <text x={1000 + i * dec} y={800} textAnchor="middle" fontFamily={FONT.narrow} fontSize={24} fill={C.ink2}>×{(10 ** i).toLocaleString('en-US')}</text>
        </g>
      ))}
      {u1 > 0 && <Bar y={470} u={u1} decs={2} color={C.mudLit} label="PARTICLE SIZE  d" val={`×${Math.round(10 ** (2 * u1))}`} />}
      {u2 > 0 && <Bar y={660} u={u2} decs={4} color={C.cyan} label="SETTLING SPEED  v ∝ d²" val={`×${Math.round(10 ** (4 * u2)).toLocaleString('en-US')}`} />}
      <text x={1000} y={880} fontFamily={FONT.narrow} fontSize={24} fill={C.ink2} letterSpacing={2}>LOG SCALE</text>
    </svg>
  );
};

const XCard: React.FC<{x: number; title: string; why: string; at: number; xAt: number}> = ({x, title, why, at, xAt}) => {
  const g = useG();
  const u = out5(prog(g, at, at + 0.6));
  const k = soft(g - xAt, 10);
  return (
    <div style={{position: 'absolute', left: x, top: 330, width: 640, padding: '36px 40px', background: 'rgba(11,16,20,0.82)', border: '1px solid rgba(242,243,239,0.25)', opacity: u, transform: `translateY(${(1 - u) * 50}px)`}}>
      <div style={{fontFamily: FONT.narrow, fontWeight: 700, fontSize: 50, letterSpacing: '0.12em', color: '#F2F3EF'}}>{title}</div>
      <div style={{fontFamily: FONT.sans, fontSize: 34, color: 'rgba(242,243,239,0.85)', marginTop: 12, opacity: prog(g, xAt - 0.2, xAt + 0.3)}}>{why}</div>
      <svg width={120} height={120} style={{position: 'absolute', right: 30, top: 30, opacity: clamp01(k)}}>
        <circle cx={60} cy={60} r={50} fill={C.red} transform={`scale(${k})`} style={{transformOrigin: '60px 60px'}} />
        <path d="M38 38 L82 82 M82 38 L38 82" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={k} />
      </svg>
    </div>
  );
};

export const Principle: React.FC = () => {
  const A = seg('SCENE_4A'), B = seg('SCENE_4B'), Cc = seg('SCENE_4C'), D = seg('SCENE_4D');
  const tGrav = cue('gravity sedimentation', A.start);
  const tStokes = cue('stokes', A.start);
  const tRho = cue('density difference', A.start);
  const tD = cue('diameter squared', A.start);
  const tKey = cue('key', B.start);
  const tSilt = cue('fine silt', B.start);
  const tSlow = cue('those settle', B.start);
  const tCoag = cue('coagulation', Cc.start);
  const t100 = cue('100', Cc.start);
  const t10k = cue('10000', Cc.start);
  const tWhy = cue('why not', D.start);
  const tFine = cue('too fine', D.start);
  const tPower = cue('continuous power', D.start);
  const tFails = cue('fails', D.start);
  const endD = D.start + D.dur;
  return (
    <>
      <Shot from={A.start - 0.2} to={B.start + 0.2} fi={0.4} name="stokes">
        <Paper />
        <Chapter n="03" title="The principle" at={A.start + 0.1} until={tStokes} dark={false} />
        <div style={{position: 'absolute', left: 160, top: 260}}>
          <Words text="Gravity sedimentation" at={tGrav} size={46} weight={600} font={FONT.narrow} color={C.ink2} style={{letterSpacing: '0.14em', textTransform: 'uppercase'}} />
        </div>
        <div style={{position: 'absolute', left: 160, top: 380}}><Stokes at={tStokes} rhoAt={tRho} dAt={tD} size={120} /></div>
        <div style={{position: 'absolute', left: 160, top: 780, display: 'flex', gap: 60, fontFamily: FONT.sans, fontSize: 34, color: C.ink2}}>
          <span style={{opacity: env(useG(), tRho + 0.1, 1e9)}}><b style={{color: C.amber}}>ρₚ − ρ_w</b> density difference</span>
          <span style={{opacity: env(useG(), tD + 0.1, 1e9)}}><b style={{color: C.cyan}}>d²</b> diameter, squared</span>
        </div>
        <Settle at={A.start} />
      </Shot>
      <Shot from={B.start} to={Cc.start + 0.2} fi={0.4} name="race">
        <Paper />
        <div style={{position: 'absolute', left: 1180, top: 120, transform: 'scale(0.55)', transformOrigin: 'left top'}}><Stokes at={B.start - 5} dAt={B.start - 5} size={110} /></div>
        <div style={{position: 'absolute', left: 1180, top: 760}}><Words text="Fine silt and clay barely move" at={tSilt} size={44} weight={700} color={C.ink} /></div>
        <div style={{position: 'absolute', left: 1180, top: 840}}><Tag kind="PREDICTED" /> <span style={{fontFamily: FONT.narrow, fontSize: 24, color: C.ink2, marginLeft: 10}}>Stokes' law, Δρ = 1650 kg/m³, μ = 0.84 mPa·s</span></div>
        <Race at={tSilt - 0.3} dur={tSlow + 2.2 - tSilt} />
      </Shot>
      <Shot from={Cc.start} to={D.start + 0.1} fi={0.4} name="flocs x10000">
        <Paper />
        <div style={{position: 'absolute', left: 160, top: 120}}><Words text="Make the particles bigger" at={tCoag} size={64} color={C.ink} /></div>
        <Flocculate at={tCoag + 0.2} dur={2.2} cx={520} cy={580} r={260} n={140} clusters={6} />
        <LogBars a1={t100 - 0.2} a2={t10k - 0.4} />
        <div style={{position: 'absolute', left: 1000, top: 250, fontFamily: FONT.sans, fontSize: 44, color: C.ink, opacity: env(useG(), t100 + 0.4, 1e9)}}>
          (×100)² = <b style={{color: C.cyan}}>×10,000</b>
        </div>
      </Shot>
      <Shot from={tWhy - 0.6} to={tFails - 0.1} fi={0.35} name="alternatives">
        <Footage src="stock/mixkit_44981.mp4" kb={{s0: 1.05, s1: 1.15}} grade="cool" />
        <AbsoluteFill style={{background: 'rgba(8,12,15,0.5)'}} />
        <div style={{position: 'absolute', left: 160, top: 150}}><Words text="Why not a cyclone or a centrifuge?" at={tWhy} size={64} color="#F2F3EF" /></div>
        <XCard x={160} title="HYDROCYCLONE" why="these particles are too fine" at={tWhy + 0.9} xAt={tFine} />
        <XCard x={1000} title="CENTRIFUGE" why="needs continuous power" at={tWhy + 1.3} xAt={tPower} />
        <Credit text="Footage: Mixkit (free licence)" />
      </Shot>
      <Shot from={tFails - 0.15} to={endD + 0.3} fi={0.2} name="power fails">
        <Footage src="stock/pexels_8223945.mp4" start={9} kb={{s0: 1.05, s1: 1.12}} grade="night" volume={0.5} />
        <Vignette amount={0.6} />
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <Words text="Power fails in a typhoon." at={tFails} per={0.09} size={96} color="#F2F3EF" />
        </AbsoluteFill>
        <Credit text="Footage: Sourav Majumdar / Pexels" />
      </Shot>
    </>
  );
};

/** Small column at the right of the equation: particles settling forever. */
const Settle: React.FC<{at: number}> = ({at}) => {
  const g = useG();
  const t = g - at;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: env(g, at + 0.6, 1e9)}}>
      <rect x={1440} y={200} width={300} height={700} rx={10} fill="#EAF2F6" stroke={C.ink} strokeWidth={3} />
      {Array.from({length: 60}, (_, i) => {
        const big = rand(i) > 0.6;
        const v = big ? 120 : 30;
        const y = 210 + ((rand(i + 9) * 680 + t * v) % 680);
        return <circle key={i} cx={1460 + rand(i + 3) * 260} cy={y} r={big ? 7 : 3} fill={big ? C.mudDeep : C.mudLit} />;
      })}
      <text x={1590} y={950} textAnchor="middle" fontFamily={FONT.narrow} fontSize={26} letterSpacing={3} fill={C.ink2}>BIG FALLS FAST · SMALL DRIFTS</text>
    </svg>
  );
};
