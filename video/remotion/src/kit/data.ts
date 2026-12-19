import tl from '../data/timeline.json';

export const FPS = 30;
export const TOTAL: number = tl.total;
export type Word = {w: string; s: number; e: number};
export type Seg = {scene: number; name: string; start: number; dur: number; words: Word[]};
export const SEGS = tl.segments as Seg[];
export const WORDS: Word[] = SEGS.flatMap((s) => s.words);
export const seg = (name: string) => {
  const s = SEGS.find((x) => x.name === name);
  if (!s) throw new Error('no segment ' + name);
  return s;
};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
// word stream as one string, so "Mat-y" matches whether whisper split it or not
const POS: number[] = [];
let CAT = '';
for (const w of WORDS) {
  POS.push(CAT.length);
  CAT += norm(w.w);
}
const find = (phrase: string, after: number): [number, number] => {
  const p = norm(phrase);
  for (let i = 0; i < WORDS.length; i++) {
    if (WORDS[i].s < after - 1e-3) continue;
    if (CAT.startsWith(p, POS[i])) {
      const endChar = POS[i] + p.length - 1;
      let j = i;
      while (j + 1 < POS.length && POS[j + 1] <= endChar) j++;
      return [i, j];
    }
  }
  throw new Error(`cue not found: "${phrase}" after ${after}`);
};
/** Start time (s) of the first occurrence of `phrase` at or after `after`. */
export const cue = (phrase: string, after = 0) => WORDS[find(phrase, after)[0]].s;
/** End time (s) of that phrase. */
export const cueEnd = (phrase: string, after = 0) => WORDS[find(phrase, after)[1]].e;
