import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, env, lerp, mix, out3, out5, prog, rand, smoother, soft} from '../kit/theme';
import {cue, seg} from '../kit/data';
import {Count, Credit, Footage, Letterbox, LowerThird, Photo, Shot, Slate, Tag, Vignette, useG, useShot} from '../kit/ui';
import {MapLabel, MapView, PLACES, Pin} from '../kit/map';

/** A glass of well water turning brown and turbid, particles drifting in it. */
const TurbidGlass: React.FC<{at: number}> = ({at}) => {
  const g = useG();
  const u = smoother(prog(g, at, at + 1.6));
  const water = mix('#9ED3EA', '#8C6A40', u);
  const pts = Array.from({length: 260}, (_, i) => {
    const x0 = rand(i * 3 + 1), y0 = rand(i * 3 + 2), r = rand(i * 3 + 3);
    const t = g - at;
    const x = 760 + x0 * 400 + Math.sin(t * (0.6 + r) + i) * 10;
    const y = 400 + ((y0 * 480 + t * (6 + 14 * r)) % 480);
    return {x, y, r: 1.2 + r * 3.2, o: (0.25 + 0.6 * r) * prog(g, at + rand(i) * 1.2, at + rand(i) * 1.2 + 0.5)};
  });
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 70% at 50% 50%, #1C262C 0%, #0B1014 80%)'}}>
      <svg width={1920} height={1080}>
        <defs>
          <clipPath id="glass"><path d="M740 330 L1180 330 L1150 900 Q1148 920 1128 920 L792 920 Q772 920 770 900 Z" /></clipPath>
          <linearGradient id="gsh" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
            <stop offset="0.18" stopColor="#fff" stopOpacity="0.05" />
            <stop offset="0.8" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <g clipPath="url(#glass)">
          <rect x={700} y={392} width={520} height={560} fill={water} opacity={0.92} />
          <ellipse cx={960} cy={392} rx={228} ry={16} fill={mix('#CFEAF5', '#A88452', u)} opacity={0.9} />
          {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={mix('#E2C9A0', '#4A361E', rand(i * 7))} opacity={p.o * u} />)}
          <rect x={700} y={300} width={520} height={640} fill="url(#gsh)" />
        </g>
        <path d="M740 330 L1180 330 L1150 900 Q1148 920 1128 920 L792 920 Q772 920 770 900 Z" fill="none" stroke="rgba(235,245,250,0.7)" strokeWidth={3} />
        <ellipse cx={960} cy={330} rx={220} ry={14} fill="none" stroke="rgba(235,245,250,0.55)" strokeWidth={2.5} />
      </svg>
      <div style={{position: 'absolute', left: 1260, top: 470, fontFamily: FONT.narrow, color: '#F2F3EF'}}>
        <div style={{fontSize: 30, letterSpacing: '0.3em', opacity: env(g, at + 0.3, 1e9), color: C.mudLit, fontWeight: 700}}>TURBIDITY</div>
        <div style={{fontSize: 96, fontWeight: 700, fontFamily: FONT.sans, letterSpacing: '-0.02em', lineHeight: 1, opacity: env(g, at + 0.6, 1e9)}}>
          brown<span style={{color: C.mudLit}}>.</span>
        </div>
        <div style={{fontSize: 96, fontWeight: 700, fontFamily: FONT.sans, letterSpacing: '-0.02em', lineHeight: 1, opacity: env(g, at + 1.0, 1e9)}}>
          turbid<span style={{color: C.mudLit}}>.</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 300, top: 470, fontFamily: FONT.narrow, fontSize: 28, letterSpacing: '0.2em', color: 'rgba(242,243,239,0.7)', opacity: env(g, at, 1e9), textAlign: 'right', width: 400}}>
        WELL WATER<br />AFTER A FLOOD
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC<{at: number; subAt: number; tailAt: number}> = ({at, subAt, tailAt}) => {
  const g = useG();
  const letters = 'BAHA-LINAW'.split('');
  const line = out5(prog(g, at + 0.2, at + 1.4));
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 210, color: '#FFFFFF', letterSpacing: `${lerp(0.32, 0.06, out5(prog(g, at, at + 1.8)))}em`, display: 'flex', marginTop: -60, textShadow: '0 8px 40px rgba(0,0,0,0.45)'}}>
        {letters.map((l, i) => {
          const u = out5(prog(g, at + i * 0.045, at + i * 0.045 + 0.8));
          return <span key={i} style={{opacity: u, transform: `translateY(${(1 - u) * 40}px)`, filter: `blur(${(1 - u) * 10}px)`, color: l === '-' ? C.cyanLit : '#fff'}}>{l}</span>;
        })}
      </div>
      <svg width={900} height={30} style={{marginTop: 4}}>
        <line x1={450 - 420 * line} x2={450 + 420 * line} y1={15} y2={15} stroke={C.cyanLit} strokeWidth={2.5} />
        <rect x={443} y={8} width={14} height={14} transform="rotate(45 450 15)" fill={C.cyanLit} opacity={line} />
      </svg>
      <div style={{fontFamily: FONT.narrow, fontWeight: 600, fontSize: 40, letterSpacing: '0.2em', color: '#F2F3EF', marginTop: 22, opacity: env(g, subAt, 1e9, 0.6), textTransform: 'uppercase'}}>
        A flood-resilient water station for Barangay Mat-y
      </div>
      <div style={{fontFamily: FONT.sans, fontStyle: 'italic', fontSize: 30, color: 'rgba(242,243,239,0.75)', marginTop: 14, opacity: env(g, tailAt, 1e9, 0.6)}}>built on particle technology</div>
    </AbsoluteFill>
  );
};

const CamShot: React.FC<{name: string; push?: [number, number]}> = ({name, push = [1.0, 1.06]}) => {
  const {from} = useShot();
  return <Footage src={`cam/${name}.mp4`} start={from - seg(name).start} kb={{s0: push[0], s1: push[1], y0: 0, y1: -10}} grade="cam" />;
};

export const ColdOpen: React.FC = () => {
  const S = seg('Intro_cam');
  const end = S.start + S.dur;
  const tMiag = cue('miag');
  const tHouse = cue('a house');
  const tWater = cue('water that');
  const t2021 = cue('in 2021');
  const tRivers = cue('three rivers');
  const tOver = cue('overflowed');
  const tFlash = cue('flash');
  const tAfter = cue('after the flood');
  const tBrown = cue('brown');
  const tRisk = cue('risk');
  const tName = cue('my name');
  const tThis = cue('this is');
  const tRes = cue('flood resilient');
  const tBuilt = cue('built on');
  return (
    <>
      <Shot from={0} to={tHouse + 0.1} fi={1.0} name="rain">
        <Footage src="stock/pexels_6107944.mp4" start={12} kb={{s0: 1.12, s1: 1.04}} grade="cool" volume={0.35} />
        <Vignette amount={0.6} />
        <Letterbox />
        <Slate lines={['MIAG-AO, ILOILO', '10.64° N  122.24° E  ·  PANAY ISLAND']} at={0.5} x={110} y={850} until={tHouse + 0.1} />
      </Shot>
      <Shot from={tHouse} to={tWater + 0.1} fi={0.35} name="aerial flood">
        <Footage src="stock/pexels_32927359.mp4" start={2} kb={{s0: 1.05, s1: 1.15, x0: 20, x1: -20}} grade="doc" />
        <Vignette />
        <Letterbox />
      </Shot>
      <Shot from={tWater} to={t2021 + 0.1} fi={0.3} name="mud water">
        <Footage src="stock/pexels_37415701.mp4" start={1} rate={0.7} kb={{s0: 1.15, s1: 1.25}} grade="warm" volume={0.25} />
        <Vignette />
        <Letterbox />
      </Shot>
      <Shot from={t2021} to={tAfter + 0.1} fi={0.4} name="map 2021">
        <MapView
          keys={[
            {t: t2021, lon: 122.4, lat: 11.9, k: 0.85},
            {t: t2021 + 0.5, lon: 122.4, lat: 11.9, k: 0.95},
            {t: tRivers + 0.9, lon: 122.24, lat: 10.71, k: 62},
          ]}
          rivers={{at: tRivers + 0.2, hl: tOver - 0.2, flood: [tFlash - 0.3, tAfter + 1]}}
          overlay={(cam, g) => (
            <>
              <MapLabel cam={cam} lon={121.3} lat={15.6} text="Luzon" at={t2021 + 0.1} until={tRivers} size={34} />
              <MapLabel cam={cam} lon={124.6} lat={7.7} text="Mindanao" at={t2021 + 0.1} until={tRivers} size={34} />
              <MapLabel cam={cam} lon={122.55} lat={11.15} text="Panay" at={t2021 + 0.4} until={tRivers + 0.6} size={36} />
              <MapLabel cam={cam} lon={122.3} lat={10.6} text="Panay Gulf" at={tRivers + 0.8} size={30} italic spacing={0.04} color="rgba(150,190,205,0.75)" />
              <Pin cam={cam} lon={PLACES.miagao[0]} lat={PLACES.miagao[1]} text="MIAG-AO" at={t2021 + 0.7} big side="r" />
              <Slate lines={['2021', 'FLASH FLOODS · SOUTHERN ILOILO']} at={t2021 + 0.05} x={110} y={110} size={64} until={tAfter + 0.1} />
              <div style={{position: 'absolute', left: 110, bottom: 130, opacity: env(g, tFlash - 0.2, 1e9, 0.4), color: '#F2F3EF'}}>
                <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 170, lineHeight: 0.9, letterSpacing: '-0.03em'}}>
                  <Count to={54} a={tFlash - 0.1} b={tFlash + 1.2} />
                </div>
                <div style={{fontFamily: FONT.narrow, fontSize: 34, letterSpacing: '0.18em', fontWeight: 600, marginTop: 10}}>BARANGAYS HIT</div>
                <div style={{marginTop: 14}}><Tag kind="LIT" /> <span style={{fontFamily: FONT.narrow, fontSize: 22, marginLeft: 10, opacity: 0.8}}>Panay News, 2021</span></div>
              </div>
              <div style={{position: 'absolute', right: 110, top: 120, opacity: env(g, tRivers + 0.3, 1e9), fontFamily: FONT.narrow, fontSize: 28, letterSpacing: '0.2em', color: C.cyanLit, textAlign: 'right'}}>
                3 RIVERS OVERFLOWED
              </div>
            </>
          )}
        />
        <Credit text="Map data © OpenStreetMap contributors · Natural Earth" at={tRivers + 0.5} />
      </Shot>
      <Shot from={tAfter} to={tBrown - 0.15} fi={0.35} name="pump">
        <Footage src="stock/pexels_40237493.mp4" start={0.5} rate={0.8} kb={{s0: 1.1, s1: 1.2, x0: -30, x1: 0}} grade="warm" volume={0.3} />
        <Vignette />
        <Slate lines={['AFTER THE FLOOD', 'wells · hand pumps · springs']} at={tAfter + 0.2} x={110} y={860} size={34} />
      </Shot>
      <Shot from={tBrown - 0.2} to={tRisk + 0.1} fi={0.3} name="turbid glass">
        <TurbidGlass at={tBrown - 0.1} />
      </Shot>
      <Shot from={tRisk} to={tName + 0.1} fi={0.3} name="wading">
        <Photo src="img/wading_flood.jpg" kb={{s0: 1.05, s1: 1.18, y0: 10, y1: -20}} grade="doc" />
        <Vignette amount={0.65} bottom={0.5} />
        <div style={{position: 'absolute', left: 110, bottom: 140, color: '#fff'}}>
          <RiskLine at={tRisk + 0.3} />
        </div>
        <Credit text="Photo: Bagoto / Wikimedia Commons, CC BY-SA 4.0" />
      </Shot>
      <Shot from={tName} to={tThis + 0.1} fi={0.25} name="cam name">
        <CamShot name="Intro_cam" push={[1.0, 1.03]} />
        <Vignette amount={0.35} bottom={0.55} />
        <LowerThird name="Michael R. Vale" role="ChE 134 Particle Technology · UP Visayas" at={tName + 0.4} until={tThis + 0.1} />
      </Shot>
      <Shot from={tThis} to={tBuilt + 0.9} fi={0.4} name="title">
        <Photo src="img/tumagbok_river.jpg" kb={{s0: 1.08, s1: 1.2, y0: 0, y1: -30}} grade="dark" />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(11,16,20,0.2), rgba(11,16,20,0.7))'}} />
        <Title at={tThis + 0.45} subAt={tRes} tailAt={tBuilt} />
        <Credit text="Tumagbok River, Miag-ao · Photo: Patrickroque01 / Wikimedia Commons, CC BY-SA 4.0" />
      </Shot>
      <Shot from={tBuilt + 0.8} to={end + 0.3} fi={0.4} name="cam end">
        <CamShot name="Intro_cam" push={[1.04, 1.08]} />
        <Vignette amount={0.35} />
      </Shot>
    </>
  );
};

const RiskLine: React.FC<{at: number}> = ({at}) => {
  const g = useG();
  const u = out3(prog(g, at, at + 1.4));
  const pts = Array.from({length: 40}, (_, i) => {
    const x = (i / 39) * 520;
    const y = 120 - 110 * Math.pow(i / 39, 2.2) * u;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <div style={{opacity: env(g, at - 0.1, 1e9)}}>
      <svg width={560} height={140}>
        <polyline points={pts.slice(0, Math.max(2, Math.round(40 * u))).join(' ')} fill="none" stroke={C.red} strokeWidth={5} strokeLinecap="round" />
        <line x1={0} y1={122} x2={540} y2={122} stroke="rgba(255,255,255,0.4)" strokeWidth={2} />
      </svg>
      <div style={{fontFamily: FONT.narrow, fontWeight: 700, fontSize: 40, letterSpacing: '0.16em'}}>WATERBORNE DISEASE RISK</div>
      <div style={{fontFamily: FONT.sans, fontSize: 24, opacity: 0.7, marginTop: 4}}>schematic, not to scale</div>
    </div>
  );
};
