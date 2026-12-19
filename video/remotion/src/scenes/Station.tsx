import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, clamp01, env, lerp, out3, out5, prog, smoother, soft} from '../kit/theme';
import {cue, seg} from '../kit/data';
import {Chapter, Credit, Footage, Leader, Paper, Shot, useG} from '../kit/ui';
import {IsoDefs} from '../kit/Prism';
import {roundRect, V3} from '../kit/iso';
import {Box, Cyl, Pier, Pipe, Tote, WaterSlab, camTransform, drop, scr, wcamAt} from '../kit/world';
import {Flocculate} from '../kit/floc';

const PZ = 1.5; // platform top

const World: React.FC<{T: Record<string, number>}> = ({T}) => {
  const g = useG();
  const cam = wcamAt(
    [
      {t: T.start - 0.2, f: [8.6, 2.6, 1.0], k: 1.0},
      {t: T.pump, f: [4.0, 2.6, 2.8], k: 1.55},
      {t: T.feeder - 0.6, f: [4.4, 2.4, 2.8], k: 1.6},
      {t: T.feeder + 0.2, f: [5.8, 2.6, 2.7], k: 1.85},
      {t: T.next - 0.9, f: [6.2, 2.4, 2.6], k: 1.9},
      {t: T.next + 0.5, f: [9.0, 2.0, 2.0], k: 1.9},
      {t: T.clear - 0.4, f: [9.3, 2.0, 2.0], k: 1.95},
      {t: T.clear + 0.8, f: [12.3, 1.8, 2.0], k: 1.95},
      {t: T.chlor, f: [13.6, 2.2, 2.0], k: 2.0},
      {t: T.whole - 0.3, f: [13.9, 2.3, 2.0], k: 2.05},
      {t: T.whole + 0.9, f: [8.4, 2.8, 1.0], k: 1.08},
      {t: T.end, f: [8.4, 2.8, 1.0], k: 1.13},
    ],
    g,
  );
  const plat = drop(g, T.start, 0.0);
  const d = (k: string, h = 2.5) => drop(g, T[k], h);
  const pump = d('pump'), tank = d('tank'), feeder = d('feeder'), drum = d('drum'), t1 = d('tote1'), t2 = d('tote2'), f1 = d('filter'), f2 = drop(g, T.filter + 0.25, 2.5), cl = d('chlor'), st = d('storage');
  const flood = smoother(prog(g, T.whole + 0.2, T.whole + 1.6)) * 1.0;
  const piers: [number, number][] = [];
  for (const x of [2.4, 5.0, 7.5, 10.0, 12.6, 15.2]) for (const y of [0.8, 4.2]) piers.push([x, y]);
  const flowAt = T.gravity;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <IsoDefs />
        <g transform={camTransform(cam)}>
          {/* ground and river */}
          <Box x0={-4} y0={-3} x1={20} y1={6.6} z0={-0.35} z1={0} c={'#DADDD4'} side={'#BFC3B9'} />
          <Box x0={-4} y0={6.6} x1={20} y1={9.2} z0={-0.35} z1={-0.12} c={C.water} side={C.waterDeep} />
          <Box x0={-4} y0={9.2} x1={20} y1={11} z0={-0.35} z1={0} c={'#DADDD4'} side={'#BFC3B9'} />
          {piers.filter(([, y]) => y < 2).map(([x, y], i) => <Pier key={'pb' + i} x={x} y={y} z1={PZ - 0.2} />)}
          {piers.filter(([, y]) => y > 2).map(([x, y], i) => <Pier key={'pf' + i} x={x} y={y} z1={PZ - 0.2} />)}
          <WaterSlab poly={roundRect(-4, -3, 20, 11)} z0={0} z1={flood} c={C.mud} o={0.82} />
          {/* platform */}
          <Box x0={2} y0={0.4} x1={15.6} y1={4.6} z0={PZ - 0.2} z1={PZ} c={C.concrete} side={'#AEB2AB'} o={plat.o || 1} />
          {/* units, back to front */}
          <g opacity={tank.o}>
            {[[3.5, 1.1], [4.5, 1.1], [3.5, 2.1], [4.5, 2.1]].map(([x, y], i) => <Box key={i} x0={x - 0.06} y0={y - 0.06} x1={x + 0.06} y1={y + 0.06} z0={PZ} z1={4.2 + tank.dz} c={'#6F7A80'} />)}
            <Box x0={3.3} y0={0.9} x1={4.7} y1={2.3} z0={4.2 + tank.dz} z1={4.32 + tank.dz} c={'#8C979C'} />
            <Cyl x={4.0} y={1.6} r={0.72} z0={4.32 + tank.dz} z1={5.85 + tank.dz} c={'#2E6E9E'} />
          </g>
          <g opacity={pump.o}>
            <Box x0={2.3} y0={3.55} x1={2.95} y1={4.2} z0={PZ + pump.dz} z1={PZ + 0.18 + pump.dz} c={'#5E6A70'} />
            <Cyl x={2.62} y={3.87} r={0.22} z0={PZ + 0.18 + pump.dz} z1={PZ + 0.62 + pump.dz} c={'#3C8C64'} />
          </g>
          <g opacity={feeder.o}>
            {[[5.05, 3.05], [5.45, 3.05], [5.05, 3.45], [5.45, 3.45]].map(([x, y], i) => <Box key={i} x0={x - 0.03} y0={y - 0.03} x1={x + 0.03} y1={y + 0.03} z0={PZ} z1={2.6 + feeder.dz} c={'#6F7A80'} />)}
            <Cyl x={5.25} y={3.25} r={0.24} z0={2.6 + feeder.dz} z1={3.05 + feeder.dz} c={'#F4F4F2'} />
          </g>
          <Cyl x={6.3} y={2.2} r={0.4} z0={PZ + drum.dz} z1={2.45 + drum.dz} c={'#2F6FA8'} o={drum.o} />
          <Tote x={7.6} y={1.4} z={PZ + t1.dz} o={t1.o} level={0.82} />
          <Tote x={9.0} y={1.4} z={PZ + t2.dz} o={t2.o} level={0.82} />
          <g opacity={f1.o}>
            <Box x0={10.8} y0={1.0} x1={12.05} y1={2.25} z0={PZ + f1.dz} z1={2.75 + f1.dz} c={C.concrete} side={'#B5B9B2'} />
            <Box x0={10.9} y0={1.1} x1={11.95} y1={2.15} z0={2.6 + f1.dz} z1={2.7 + f1.dz} c={C.water} />
          </g>
          <g opacity={f2.o}>
            <Box x0={12.25} y0={1.0} x1={13.5} y1={2.25} z0={PZ + f2.dz} z1={2.75 + f2.dz} c={C.concrete} side={'#B5B9B2'} />
            <Box x0={12.35} y0={1.1} x1={13.4} y1={2.15} z0={2.6 + f2.dz} z1={2.7 + f2.dz} c={C.water} />
          </g>
          <g opacity={cl.o}>
            <Cyl x={14.3} y={1.0} r={0.18} z0={PZ + cl.dz} z1={2.0 + cl.dz} c={'#F4F4F2'} />
            <Cyl x={14.3} y={1.0} r={0.1} z0={2.0 + cl.dz} z1={2.1 + cl.dz} c={C.red} />
          </g>
          <g opacity={st.o}>
            <Cyl x={14.75} y={2.95} r={0.66} z0={PZ + st.dz} z1={3.15 + st.dz} c={'#3C7FAE'} />
            {[0, 1, 2].map((i) => <Box key={i} x0={14.2 + i * 0.35} y0={3.7} x1={14.28 + i * 0.35} y1={3.95} z0={1.85 + st.dz} z1={1.92 + st.dz} c={'#C9CED1'} />)}
          </g>
        </g>
      </svg>
      {/* pipes in screen space */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <Pipe cam={cam} g={g} at={T.pump + 0.3} flowAt={T.pump + 0.9} color={C.mudLit} pts={[[2.62, 7.6, -0.1], [2.62, 4.75, 0.1], [2.62, 4.75, 1.62], [2.62, 4.2, 1.62]]} />
        <Pipe cam={cam} g={g} at={T.tank + 0.4} flowAt={T.tank + 1.0} color={C.mudLit} pts={[[2.95, 3.87, 1.85], [3.15, 3.87, 1.85], [3.15, 3.87, 6.05], [3.15, 1.6, 6.05], [3.6, 1.6, 6.05]]} />
        <Pipe cam={cam} g={g} at={T.gravity - 0.4} flowAt={flowAt} color={C.mudLit} pts={[[4.0, 2.3, 4.3], [4.0, 2.75, 4.3], [4.0, 2.75, 2.3], [5.9, 2.75, 2.3], [5.9, 2.4, 2.3]]} />
        <Pipe cam={cam} g={g} at={T.feeder + 0.4} flowAt={T.feeder + 0.8} color={'#FFFFFF'} w={3} pts={[[5.25, 3.25, 2.6], [5.25, 2.75, 2.35]]} />
        <Pipe cam={cam} g={g} at={T.tote1 + 0.3} flowAt={T.tote1 + 0.6} color={C.mudLit} pts={[[6.7, 2.2, 1.75], [7.6, 2.0, 1.75]]} />
        <Pipe cam={cam} g={g} at={T.tote2 + 0.3} flowAt={T.tote2 + 0.6} color={'#A8C9D8'} pts={[[8.6, 2.0, 2.45], [9.0, 2.0, 1.75]]} />
        <Pipe cam={cam} g={g} at={T.filter + 0.4} flowAt={T.filter + 0.8} color={C.cyanLit} pts={[[10.0, 2.0, 2.5], [10.4, 2.0, 2.5], [10.4, 1.6, 2.85], [10.9, 1.6, 2.85]]} />
        <Pipe cam={cam} g={g} at={T.chlor + 0.2} flowAt={T.chlor + 0.5} color={C.cyanLit} pts={[[13.5, 1.6, 1.75], [14.75, 1.6, 1.75], [14.75, 2.3, 1.75]]} />
      </svg>
      {/* labels */}
      <Lbl g={g} cam={cam} p={[2.6, 3.9, 2.2]} dx={-220} dy={-120} text="Raw water pump" sub="fills the tank, then rests" at={T.pump + 0.2} until={T.feeder - 0.4} />
      <Lbl g={g} cam={cam} p={[4.0, 1.6, 5.9]} dx={230} dy={-90} text="Elevated head tank" sub="everything after flows by gravity" at={T.tank + 0.2} until={T.feeder - 0.4} />
      <Lbl g={g} cam={cam} p={[5.25, 3.25, 3.1]} dx={-200} dy={-150} text="Drip feeder" sub="adds alum, the coagulant" at={T.feeder + 0.4} until={T.next - 0.3} />
      <Lbl g={g} cam={cam} p={[6.3, 2.2, 2.5]} dx={-280} dy={-200} text="Baffled drum" sub="gentle mixing: flocculation" at={T.drum + 0.3} until={T.flocs - 0.4} />
      <Lbl g={g} cam={cam} p={[8.1, 2.0, 2.7]} dx={-120} dy={-190} text="2 × IBC tote settlers" sub="recycled 1,000 L totes" at={T.tote1 + 0.5} until={T.clear - 0.2} />
      <Lbl g={g} cam={cam} p={[11.4, 1.6, 2.8]} dx={-120} dy={-200} text="Slow sand filter" sub="two beds" at={T.filter + 0.4} until={T.whole - 0.3} />
      <Lbl g={g} cam={cam} p={[14.3, 1.0, 2.1]} dx={60} dy={-220} text="Chlorine" sub="small dose" at={T.chlor + 0.2} until={T.whole - 0.3} />
      <Lbl g={g} cam={cam} p={[14.75, 2.95, 3.2]} dx={180} dy={-60} text="Storage + faucets" at={T.storage + 0.2} until={T.whole - 0.3} />
      <Lbl g={g} cam={cam} p={[15.6, 4.6, PZ]} dx={160} dy={60} text="+1.5 m platform" at={T.whole + 0.3} until={T.end + 1} />
      <Lbl g={g} cam={cam} p={[2.0, 6.0, 1.0]} dx={-60} dy={140} text="Historical flood level" sub="~1 m (design basis)" at={T.whole + 1.0} until={T.end + 1} />
      <Badge g={g} at={T.gravity} until={T.feeder - 0.3} />
      <Flocculate at={T.mix} dur={2.0} cx={1500} cy={330} r={170} until={T.next - 0.2} />
    </AbsoluteFill>
  );
};
const Lbl: React.FC<{g: number; cam: ReturnType<typeof wcamAt>; p: V3; dx: number; dy: number; text: string; sub?: string; at: number; until: number}> = ({cam, p, dx, dy, text, sub, at, until}) => {
  const [ax, ay] = scr(cam, ...p);
  return <Leader ax={ax} ay={ay} x={ax + dx} y={ay + dy} text={text} sub={sub} at={at} until={until} size={30} />;
};
const Badge: React.FC<{g: number; at: number; until: number}> = ({g, at, until}) => {
  const o = env(g, at, until, 0.3, 0.3);
  return (
    <div style={{position: 'absolute', left: 960, top: 940, transform: `translateX(-50%) translateY(${(1 - out5(prog(g, at, at + 0.6))) * 30}px)`, opacity: o, background: C.ink, color: '#F2F3EF', padding: '14px 30px', fontFamily: FONT.narrow, fontWeight: 700, fontSize: 30, letterSpacing: '0.14em', borderRadius: 4, whiteSpace: 'nowrap'}}>
      GRAVITY FLOW <span style={{color: C.cyanLit}}>·</span> NO ELECTRICITY ONCE THE TANK IS FULL
    </div>
  );
};

export const Station: React.FC = () => {
  const S = seg('SCENE_3_V2');
  const a = S.start;
  const T: Record<string, number> = {
    start: a,
    pump: cue('pumped', a),
    tank: cue('elevated', a),
    gravity: cue('flows by gravity', a),
    feeder: cue('first', a),
    drum: cue('baffle', a),
    mix: cue('gentle', a),
    flocs: cue('bigger flocs', a),
    next: cue('next', a),
    tote1: cue('two settling', a),
    tote2: cue('two settling', a) + 0.35,
    clear: cue('the clear', a),
    filter: cue('slow sand', a),
    chlor: cue('chlorine', a),
    storage: cue('storage', a),
    whole: cue('the whole station', a),
    end: S.start + S.dur,
  };
  const cadAt = T.whole + 1.7;
  return (
    <>
      <Shot from={a - 0.3} to={cadAt + 0.3} fi={0.4} name="station iso">
        <Paper />
        <World T={T} />
        <Chapter n="02" title="The system" at={a} until={T.pump + 0.2} dark={false} />
      </Shot>
      <Shot from={cadAt} to={seg('SCENE_4A').start + 0.2} fi={0.35} name="cad flood">
        <Footage src="cad/flood_rise.mp4" rate={3.03 / (seg('SCENE_4A').start + 0.2 - cadAt)} kb={{s0: 1.0, s1: 1.05}} grade="none" />
        <div style={{position: 'absolute', left: 96, top: 84, fontFamily: FONT.narrow, fontWeight: 700, fontSize: 28, letterSpacing: '0.2em', color: C.ink, background: 'rgba(242,243,239,0.9)', padding: '8px 16px'}}>SKETCHUP MODEL · FLOODWATER RISING TO 1 M</div>
      </Shot>
    </>
  );
};
