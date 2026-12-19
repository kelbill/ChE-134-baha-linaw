import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, env, mix, out3, out5, prog, rand, smoother, soft} from '../kit/theme';
import {cue, seg} from '../kit/data';
import {Chapter, Count, Credit, Footage, Photo, Shot, Tag, Vignette, Words, useG} from '../kit/ui';
import {MapLabel, MapView, PLACES, Pin} from '../kit/map';

/** 2,000 dots, one per resident, filling a 50 x 40 grid. */
const People: React.FC<{at: number}> = ({at}) => {
  const g = useG();
  const n = Math.round(2000 * out3(prog(g, at, at + 1.6)));
  const cols = 50;
  return (
    <div style={{position: 'absolute', right: 110, top: 250, width: 560, padding: 28, background: 'rgba(11,16,20,0.78)', border: '1px solid rgba(242,243,239,0.25)', opacity: env(g, at - 0.2, 1e9, 0.4)}}>
      <svg width={504} height={404}>
        {Array.from({length: 2000}, (_, i) => (
          <circle key={i} cx={5 + (i % cols) * 10.1} cy={5 + Math.floor(i / cols) * 10.1} r={3.2} fill={i < n ? C.cyanLit : 'rgba(242,243,239,0.1)'} />
        ))}
      </svg>
      <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 84, color: '#F2F3EF', lineHeight: 1, marginTop: 18, letterSpacing: '-0.02em'}}>
        ≈ <Count to={2000} a={at} b={at + 1.6} />
      </div>
      <div style={{fontFamily: FONT.narrow, fontSize: 28, letterSpacing: '0.18em', color: 'rgba(242,243,239,0.85)', marginTop: 6}}>RESIDENTS · 1 DOT = 1 PERSON</div>
      <div style={{marginTop: 12, fontFamily: FONT.narrow, fontSize: 21, color: 'rgba(242,243,239,0.7)'}}><Tag kind="LIT" size={18} /> &nbsp;Mat-y barangay profile (PSA 2020)</div>
    </div>
  );
};

const Tile: React.FC<{x: number; src: string; start: number; label: string; at: number; mudAt: number}> = ({x, src, start, label, at, mudAt}) => {
  const g = useG();
  const u = out5(prog(g, at, at + 0.7));
  const m = smoother(prog(g, mudAt, mudAt + 1.2));
  return (
    <div style={{position: 'absolute', left: x, top: 200, width: 540, height: 620, overflow: 'hidden', opacity: u, transform: `translateY(${(1 - u) * 60}px)`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
      <AbsoluteFill>
        <Footage src={src} start={start} rate={0.8} kb={{s0: 1.15, s1: 1.25}} grade="doc" />
      </AbsoluteFill>
      <AbsoluteFill style={{background: C.mud, mixBlendMode: 'multiply', opacity: 0.75 * m}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)'}} />
      <div style={{position: 'absolute', left: 30, bottom: 26, fontFamily: FONT.narrow, fontWeight: 700, fontSize: 40, letterSpacing: '0.16em', color: '#fff'}}>{label}</div>
      <div style={{position: 'absolute', left: 30, top: 26, fontFamily: FONT.narrow, fontWeight: 700, fontSize: 24, letterSpacing: '0.2em', color: C.mudLit, opacity: m, background: 'rgba(0,0,0,0.55)', padding: '4px 10px'}}>CONTAMINATED</div>
    </div>
  );
};

/** Schematic of cases after a flood (shape only, not data). */
const SpikeCard: React.FC<{at: number}> = ({at}) => {
  const g = useG();
  const u = out3(prog(g, at + 0.6, at + 2.4));
  const W = 760, H = 260;
  const f = (x: number) => 0.08 + 0.85 * Math.exp(-Math.pow((x - 0.55) / 0.12, 2));
  const pts = Array.from({length: 80}, (_, i) => [(i / 79) * W, H - f(i / 79) * H] as const).slice(0, Math.max(2, Math.round(80 * u)));
  return (
    <div style={{position: 'absolute', left: 160, top: 180, width: 1600, opacity: env(g, at, 1e9, 0.4)}}>
      <div style={{display: 'flex', gap: 16, alignItems: 'center'}}><Tag kind="LIT" dark /><span style={{fontFamily: FONT.narrow, fontSize: 26, letterSpacing: '0.18em', color: 'rgba(242,243,239,0.8)'}}>DEPARTMENT OF HEALTH</span></div>
      <Words text="Leptospirosis spikes weeks after every major flood" at={at + 0.2} size={84} color="#F2F3EF" highlight={['leptospirosis']} hcolor={C.amber} style={{marginTop: 18, width: 1500}} />
      <svg width={W + 40} height={H + 70} style={{marginTop: 30}}>
        <line x1={0} y1={H} x2={W} y2={H} stroke="rgba(242,243,239,0.45)" strokeWidth={2} />
        <line x1={W * 0.2} y1={0} x2={W * 0.2} y2={H} stroke={C.cyanLit} strokeWidth={2} strokeDasharray="6 6" opacity={prog(g, at + 0.6, at + 1)} />
        <text x={W * 0.2 + 10} y={24} fill={C.cyanLit} fontFamily={FONT.narrow} fontSize={24} letterSpacing="2" opacity={prog(g, at + 0.6, at + 1)}>FLOOD</text>
        <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.amber} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <text x={0} y={H + 40} fill="rgba(242,243,239,0.6)" fontFamily={FONT.narrow} fontSize={24} letterSpacing="2">WEEKS →  ·  schematic shape, not case data</text>
      </svg>
    </div>
  );
};

export const Problem: React.FC = () => {
  const S = seg('SCENE_2_V2');
  const end = S.start + S.dur;
  const tMaty = cue('barangay maty', S.start);
  const t2000 = cue('2000', S.start);
  const tMost = cue('most households', S.start);
  const tDeep = cue('deep wells', S.start);
  const tHand = cue('hand pumps', S.start);
  const tSpr = cue('springs', S.start);
  const tThose = cue('and those are', S.start);
  const tDoh = cue('doh', S.start);
  const tDia = cue('diarrhea', S.start);
  const tSo = cue('so the problem', S.start);
  const tNo = cue('there is no', S.start);
  const tNeed = cue('need it most', S.start);
  return (
    <>
      <Shot from={S.start - 0.3} to={tMost + 0.1} fi={0.5} name="map maty">
        <MapView
          keys={[
            {t: S.start - 0.3, lon: 122.24, lat: 10.71, k: 55},
            {t: tMaty + 0.6, lon: 122.25, lat: 10.648, k: 300},
          ]}
          rivers={{at: S.start - 3}}
          drift={0.02}
          overlay={(cam) => (
            <>
              <Pin cam={cam} lon={PLACES.maty[0]} lat={PLACES.maty[1]} text="BARANGAY MAT-Y" sub="Miag-ao, Iloilo" at={tMaty + 0.2} big />
              <Pin cam={cam} lon={PLACES.upv[0]} lat={PLACES.upv[1]} text="UP VISAYAS" at={tMaty + 0.9} color={C.amber} side="l" />
              <MapLabel cam={cam} lon={122.24} lat={10.628} text="Panay Gulf" at={S.start} size={30} italic spacing={0.04} color="rgba(150,190,205,0.75)" />
              <MapLabel cam={cam} lon={122.236} lat={10.645} text="Miag-ao" at={S.start + 0.4} until={tMaty + 0.4} size={30} />
            </>
          )}
        />
        <People at={t2000} />
        <Chapter n="01" title="The problem" at={S.start + 0.1} until={tMaty + 0.3} />
        <Credit text="Map data © OpenStreetMap contributors" />
      </Shot>
      <Shot from={tMost} to={tDoh + 0.1} fi={0.4} name="sources">
        <AbsoluteFill style={{background: '#0B1014'}} />
        <Tile x={110} src="stock/pexels_40237493.mp4" start={1} label="DEEP WELLS" at={tDeep - 0.2} mudAt={tThose + 0.6} />
        <Tile x={690} src="stock/pexels_12192712.mp4" start={6} label="HAND PUMPS" at={tHand - 0.2} mudAt={tThose + 0.9} />
        <Tile x={1270} src="stock/pexels_37415701.mp4" start={4} label="SPRINGS" at={tSpr - 0.2} mudAt={tThose + 1.2} />
        <div style={{position: 'absolute', left: 110, top: 100}}><Words text="Where Mat-y gets its water" at={tMost + 0.1} size={48} weight={700} color="#F2F3EF" /></div>
        <div style={{position: 'absolute', left: 110, top: 880}}><Words text="the same sources floodwater contaminates" at={tThose + 0.6} size={48} weight={700} color={C.mudLit} /></div>
        <Credit text="Footage: Saad Bin Hasan, Hamza Awan, Huey Freeman / Pexels" />
      </Shot>
      <Shot from={tDoh} to={tDia + 0.1} fi={0.35} name="doh">
        <Footage src="stock/pexels_38550052.mp4" start={2} kb={{s0: 1.1, s1: 1.2}} grade="dark" blur={6} />
        <AbsoluteFill style={{background: 'rgba(11,16,20,0.55)'}} />
        <SpikeCard at={tDoh} />
        <Credit text="DOH via Philstar (2026) · Footage: Somogro Bangladesh / Pexels" />
      </Shot>
      <Shot from={tDia} to={tSo + 0.1} fi={0.35} name="evac">
        <Photo src="img/rescue_nalgae.jpg" kb={{s0: 1.05, s1: 1.2, x0: 20, x1: -20}} grade="doc" />
        <Vignette amount={0.6} bottom={0.65} />
        <div style={{position: 'absolute', left: 110, bottom: 120}}>
          <Words text="Evacuation centres:" at={tDia + 0.2} size={40} weight={600} font={FONT.narrow} color="rgba(255,255,255,0.85)" style={{letterSpacing: '0.12em', textTransform: 'uppercase'}} />
          <Words text="diarrhoea outbreaks are a known risk" at={tDia + 0.5} size={68} color="#fff" />
        </div>
        <Credit text="Photo: Bro. Jeffrey Pioquinto, SJ / Wikimedia Commons, CC BY 2.0" />
      </Shot>
      <Shot from={tSo} to={end + 0.25} fi={0.4} name="punch">
        <Footage src="stock/pexels_37415701.mp4" start={6} rate={0.5} kb={{s0: 1.2, s1: 1.3}} grade="dark" blur={3} />
        <AbsoluteFill style={{background: 'rgba(8,12,15,0.6)'}} />
        <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 160}}>
          <Words text="No clean water," at={tNo} size={130} color="#F2F3EF" />
          <Words text="right when people need it most." at={tNeed - 0.9} per={0.1} size={88} weight={700} color={C.cyanLit} style={{marginTop: 18}} />
          <Words text="walang malinis at sapat na tubig" at={tSo + 0.3} per={0.08} size={34} weight={500} font={FONT.sans} color="rgba(242,243,239,0.6)" style={{marginTop: 40, fontStyle: 'italic'}} />
        </AbsoluteFill>
      </Shot>
    </>
  );
};
