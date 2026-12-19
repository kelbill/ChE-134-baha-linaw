import React, {createContext, useContext, useEffect, useState} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, clamp01, env, fmt, inOut, lerp, out3, out5, prog, smoother, soft} from './theme';
import {FPS} from './data';

// ---------- fonts ----------------------------------------------------------------------------------------------
const FACES = [
  ['PS', 'fonts/PublicSans-VF.ttf', 'normal'],
  ['PS', 'fonts/PublicSans-Italic-VF.ttf', 'italic'],
  ['AN', 'fonts/ArchivoNarrow-VF.ttf', 'normal'],
] as const;
export const Fonts: React.FC = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(
      FACES.map(([fam, f, style]) => {
        const ff = new FontFace(fam, `url(${staticFile(f)})`, {weight: '100 900', style});
        return ff.load().then((x) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(x));
      }),
    ).then(() => continueRender(h), () => continueRender(h));
  }, [h]);
  return null;
};

// ---------- time ------------------------------------------------------------------------------------------------
type ShotInfo = {from: number; to: number};
const ShotCtx = createContext<ShotInfo>({from: 0, to: 1e9});
/** Global time in seconds (works inside any Shot). */
export const useG = () => {
  const f = useCurrentFrame();
  const s = useContext(ShotCtx);
  return s.from + f / FPS;
};
export const useShot = () => useContext(ShotCtx);

/** A shot on the global timeline [from, to] (seconds) with a dissolve in/out. */
export const Shot: React.FC<{from: number; to: number; fi?: number; fo?: number; children: React.ReactNode; name?: string}> = ({from, to, fi = 0.4, fo = 0.0, children, name}) => {
  const a = Math.round(from * FPS), b = Math.round(to * FPS);
  return (
    <Sequence from={a} durationInFrames={Math.max(1, b - a)} name={name} premountFor={30}>
      <ShotCtx.Provider value={{from: a / FPS, to: b / FPS}}>
        <Fade fi={fi} fo={fo}>{children}</Fade>
      </ShotCtx.Provider>
    </Sequence>
  );
};
const Fade: React.FC<{fi: number; fo: number; children: React.ReactNode}> = ({fi, fo, children}) => {
  const g = useG();
  const {from, to} = useShot();
  const o = Math.min(fi > 0 ? smoother(prog(g, from, from + fi)) : 1, fo > 0 ? 1 - smoother(prog(g, to - fo, to)) : 1);
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

// ---------- media -----------------------------------------------------------------------------------------------
export type KB = {s0?: number; s1?: number; x0?: number; x1?: number; y0?: number; y1?: number};
const kbStyle = (kb: KB, u: number): React.CSSProperties => {
  const e = inOut(u) * 0.5 + u * 0.5;
  const s = lerp(kb.s0 ?? 1.06, kb.s1 ?? 1.14, e);
  const x = lerp(kb.x0 ?? 0, kb.x1 ?? 0, e), y = lerp(kb.y0 ?? 0, kb.y1 ?? 0, e);
  return {transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: '50% 50%'};
};
export type Grade = 'none' | 'cam' | 'doc' | 'warm' | 'cool' | 'mud' | 'dark' | 'night';
const GRADE: Record<Grade, string> = {
  none: 'none',
  cam: 'brightness(0.9) contrast(1.12) saturate(1.06)',
  doc: 'contrast(1.06) saturate(0.88) brightness(0.98)',
  warm: 'contrast(1.06) saturate(0.95) sepia(0.12) brightness(0.98)',
  cool: 'contrast(1.08) saturate(0.8) hue-rotate(-6deg) brightness(0.96)',
  mud: 'contrast(1.05) saturate(1.05) sepia(0.35) brightness(0.92)',
  dark: 'contrast(1.1) saturate(0.7) brightness(0.55)',
  night: 'contrast(1.15) saturate(0.6) brightness(0.7) hue-rotate(-10deg)',
};
/** Stock / CAD footage filling the frame with a slow Ken Burns move across its shot. */
export const Footage: React.FC<{src: string; start?: number; rate?: number; kb?: KB; grade?: Grade; blur?: number; volume?: number; style?: React.CSSProperties}> = ({src, start = 0, rate = 1, kb = {}, grade = 'doc', blur = 0, volume = 0, style}) => {
  const g = useG();
  const {from, to} = useShot();
  const u = clamp01((g - from) / Math.max(0.1, to - from));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <AbsoluteFill style={kbStyle(kb, u)}>
        <OffthreadVideo
          src={staticFile(src)}
          startFrom={Math.round(start * FPS)}
          playbackRate={rate}
          muted={volume <= 0}
          volume={volume}
          style={{width: '100%', height: '100%', objectFit: 'cover', filter: `${GRADE[grade]}${blur ? ` blur(${blur}px)` : ''}`, ...style}}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const Photo: React.FC<{src: string; kb?: KB; grade?: Grade; blur?: number; pos?: string}> = ({src, kb = {}, grade = 'doc', blur = 0, pos = '50% 50%'}) => {
  const g = useG();
  const {from, to} = useShot();
  const u = clamp01((g - from) / Math.max(0.1, to - from));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <AbsoluteFill style={kbStyle({s0: 1.04, s1: 1.16, ...kb}, u)}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: `${GRADE[grade]}${blur ? ` blur(${blur}px)` : ''}`}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
/** Documentary finish over footage: vignette + a soft top/bottom burn for text. */
export const Vignette: React.FC<{amount?: number; bottom?: number}> = ({amount = 0.55, bottom = 0.35}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 78% 72% at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,${amount}) 100%)`}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,${bottom}) 100%)`}} />
  </AbsoluteFill>
);
/** Letterbox bars (cinematic cold open). */
export const Letterbox: React.FC<{k?: number}> = ({k = 1}) => (
  <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 74 * k, background: '#000'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 74 * k, background: '#000'}} />
  </>
);

// ---------- type ------------------------------------------------------------------------------------------------
/** Typed slate (date / place), mono with a block cursor, ~16 chars/s. */
export const Slate: React.FC<{lines: string[]; at: number; x?: number; y?: number; size?: number; color?: string; until?: number}> = ({lines, at, x = 96, y = 820, size = 30, color = '#F2F3EF', until = 1e9}) => {
  const g = useG();
  const o = env(g, at - 0.01, until, 0.01, 0.5);
  let budget = Math.max(0, (g - at) * 18);
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: FONT.mono, fontSize: size, color, letterSpacing: '0.08em', opacity: o, textShadow: '0 2px 12px rgba(0,0,0,0.6)'}}>
      {lines.map((l, i) => {
        const n = Math.min(l.length, Math.floor(budget));
        budget -= l.length + 3;
        const typing = n < l.length && n >= 0 && budget < 0 && budget > -l.length - 3;
        const blinkOn = Math.floor(g * 2.2) % 2 === 0;
        return (
          <div key={i} style={{height: size * 1.4, opacity: i === 0 ? 1 : 0.78, fontSize: i === 0 ? size : size * 0.72}}>
            {l.slice(0, Math.max(0, n))}
            {(typing || (i === lines.length - 1 && n === l.length && blinkOn && g - at < 3)) && <span style={{background: color, color: 'transparent'}}>_</span>}
          </div>
        );
      })}
    </div>
  );
};

/** Small source / licence credit, bottom-right. */
export const Credit: React.FC<{text: string; at?: number; until?: number; dark?: boolean}> = ({text, at, until, dark = false}) => {
  const g = useG();
  const sh = useShot();
  const o = env(g, at ?? sh.from + 0.3, until ?? sh.to, 0.5, 0.3);
  return (
    <div style={{position: 'absolute', right: 40, bottom: 30, fontFamily: FONT.narrow, fontSize: 21, letterSpacing: '0.04em', color: dark ? C.ink2 : 'rgba(242,243,239,0.82)', opacity: o, textShadow: dark ? 'none' : '0 1px 6px rgba(0,0,0,0.7)'}}>
      {text}
    </div>
  );
};

export type TagKind = 'LIT' | 'ASSUMED' | 'PREDICTED';
const TAG: Record<TagKind, {label: string; bg: string; fg: string; border: string}> = {
  LIT: {label: 'LITERATURE', bg: C.cyan, fg: '#FFFFFF', border: C.cyan},
  ASSUMED: {label: 'ASSUMPTION', bg: 'transparent', fg: C.amber, border: C.amber},
  PREDICTED: {label: 'PREDICTION', bg: C.ink, fg: '#FFFFFF', border: C.ink},
};
/** Value-type chip so literature values, assumptions and predictions are always told apart. */
export const Tag: React.FC<{kind: TagKind; size?: number; dark?: boolean; style?: React.CSSProperties}> = ({kind, size = 20, dark = false, style}) => {
  const t = TAG[kind];
  const bg = kind === 'PREDICTED' && dark ? '#F2F3EF' : t.bg, fg = kind === 'PREDICTED' && dark ? C.ink : t.fg;
  return (
    <span style={{display: 'inline-block', fontFamily: FONT.narrow, fontWeight: 700, fontSize: size, letterSpacing: '0.14em', padding: `${size * 0.18}px ${size * 0.5}px`, borderRadius: 3, background: bg, color: fg, border: `2px ${kind === 'ASSUMED' ? 'dashed' : 'solid'} ${kind === 'PREDICTED' && dark ? '#F2F3EF' : t.border}`, verticalAlign: 'middle', lineHeight: 1.1, ...style}}>
      {t.label}
    </span>
  );
};

/** Section marker: number + title, a hairline that draws from the left. */
export const Chapter: React.FC<{n: string; title: string; at: number; until?: number; dark?: boolean}> = ({n, title, at, until, dark = true}) => {
  const g = useG();
  const o = env(g, at, until ?? at + 3.2, 0.35, 0.5);
  const w = out5(prog(g, at, at + 0.9));
  const col = dark ? '#F2F3EF' : C.ink;
  return (
    <div style={{position: 'absolute', left: 96, top: 84, opacity: o, color: col}}>
      <div style={{fontFamily: FONT.narrow, fontSize: 26, letterSpacing: '0.3em', fontWeight: 700, color: C.cyanLit}}>{n}</div>
      <div style={{height: 2, width: 360 * w, background: col, opacity: 0.6, margin: '10px 0 12px'}} />
      <div style={{fontFamily: FONT.narrow, fontSize: 34, letterSpacing: '0.18em', fontWeight: 600, textTransform: 'uppercase', transform: `translateY(${(1 - out3(prog(g, at + 0.1, at + 0.8))) * 14}px)`}}>{title}</div>
    </div>
  );
};

/** Name lower third. */
export const LowerThird: React.FC<{name: string; role: string; at: number; until: number}> = ({name, role, at, until}) => {
  const g = useG();
  const o = env(g, at, until, 0.01, 0.4);
  const w = out5(prog(g, at, at + 0.7));
  return (
    <div style={{position: 'absolute', left: 110, bottom: 150, opacity: o}}>
      <div style={{width: 8 + 600 * w, height: 4, background: C.cyan}} />
      <div style={{overflow: 'hidden'}}>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 58, color: '#FFFFFF', letterSpacing: '-0.01em', marginTop: 14, transform: `translateY(${(1 - out5(prog(g, at + 0.15, at + 0.85))) * 80}px)`, textShadow: '0 2px 18px rgba(0,0,0,0.45)'}}>{name}</div>
      </div>
      <div style={{overflow: 'hidden'}}>
        <div style={{fontFamily: FONT.narrow, fontWeight: 600, fontSize: 28, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.86)', marginTop: 6, transform: `translateY(${(1 - out5(prog(g, at + 0.3, at + 1.0))) * 50}px)`}}>{role}</div>
      </div>
    </div>
  );
};

/** Word-by-word reveal of a line of text; each word rises and unblurs. */
export const Words: React.FC<{text: string; at: number; per?: number; size?: number; color?: string; weight?: number; font?: string; style?: React.CSSProperties; highlight?: string[]; hcolor?: string; times?: number[]}> = ({text, at, per = 0.12, size = 72, color = '#fff', weight = 800, font = FONT.sans, style, highlight = [], hcolor = C.cyanLit, times}) => {
  const g = useG();
  const ws = text.split(' ');
  return (
    <div style={{fontFamily: font, fontWeight: weight, fontSize: size, color, lineHeight: 1.08, letterSpacing: '-0.015em', ...style}}>
      {ws.map((w, i) => {
        const t0 = times?.[i] ?? at + i * per;
        const u = out5(prog(g, t0, t0 + 0.55));
        const hl = highlight.some((h) => w.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(h));
        return (
          <span key={i} style={{display: 'inline-block', marginRight: size * 0.24, opacity: u, transform: `translateY(${(1 - u) * size * 0.45}px)`, filter: `blur(${(1 - u) * 8}px)`, color: hl ? hcolor : color}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Animated number between two values over [a, b] seconds. */
export const Count: React.FC<{from?: number; to: number; a: number; b: number; d?: number; suffix?: string; prefix?: string; style?: React.CSSProperties}> = ({from = 0, to, a, b, d = 0, suffix = '', prefix = '', style}) => {
  const g = useG();
  const v = lerp(from, to, out3(prog(g, a, b)));
  return <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>{prefix}{fmt(v, d)}{suffix}</span>;
};

/** Pill label with a leader line from (x, y) to the anchor point (ax, ay). Screen pixels. */
export const Leader: React.FC<{x: number; y: number; ax: number; ay: number; text: string; sub?: string; at: number; until?: number; dark?: boolean; size?: number}> = ({x, y, ax, ay, text, sub, at, until = 1e9, dark = false, size = 30}) => {
  const g = useG();
  const o = env(g, at, until, 0.3, 0.3);
  const d = out5(prog(g, at, at + 0.6));
  const col = dark ? '#F2F3EF' : C.ink;
  const ex = lerp(ax, x, d), ey = lerp(ay, y, d);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <circle cx={ax} cy={ay} r={6 * soft(g - at)} fill={C.cyan} stroke="#fff" strokeWidth={2} />
        <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={col} strokeWidth={2} />
      </svg>
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(${x > ax ? '0' : '-100%'}, -50%) scale(${0.9 + 0.1 * soft(g - at - 0.25)})`, transformOrigin: x > ax ? 'left center' : 'right center', opacity: prog(g, at + 0.25, at + 0.5)}}>
        <div style={{background: dark ? 'rgba(16,23,28,0.86)' : '#FFFFFF', border: `2px solid ${col}`, padding: `${size * 0.22}px ${size * 0.5}px`, borderRadius: 4, boxShadow: '0 6px 18px rgba(0,0,0,0.12)'}}>
          <div style={{fontFamily: FONT.narrow, fontWeight: 700, fontSize: size, letterSpacing: '0.08em', textTransform: 'uppercase', color: col, whiteSpace: 'nowrap'}}>{text}</div>
          {sub && <div style={{fontFamily: FONT.sans, fontSize: size * 0.72, color: dark ? 'rgba(242,243,239,0.8)' : C.ink2, whiteSpace: 'nowrap', marginTop: 2}}>{sub}</div>}
        </div>
      </div>
    </div>
  );
};

/** Paper background with a faint engineering grid. */
export const Paper: React.FC<{grid?: boolean; tone?: string}> = ({grid = true, tone = C.paper}) => (
  <AbsoluteFill style={{background: tone}}>
    {grid && (
      <AbsoluteFill style={{backgroundImage: `linear-gradient(rgba(22,25,27,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(22,25,27,0.045) 1px, transparent 1px)`, backgroundSize: '48px 48px'}} />
    )}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 70% at 50% 45%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 60%, rgba(22,25,27,0.08) 100%)'}} />
  </AbsoluteFill>
);
/** Dark slate background for data scenes. */
export const Slab: React.FC<{tone?: string}> = ({tone = C.slate}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 75% at 50% 42%, ${C.slate2} 0%, ${tone} 70%, #0A0F12 100%)`}} />
);
export {clamp01, env, prog, out3, out5, smoother, soft, lerp};
