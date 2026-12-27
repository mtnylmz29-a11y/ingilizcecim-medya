// Timeline of the magnet factory short (Present Simple Passive): shots follow the voice lines in zaman.json (sistem/lemo/ses.py output);
// camera grammar from the bridge template (glides 18-40 f, creeping push-ins on every hold, cuts on big jumps,
// flip kicks on impacts). Every camera key is anchored on a line start or a word, so a re-voiced line moves its shots.
import Z from "./zaman.json";
import { D0, V3, X } from "./consts";
export { D0 };
export type { V3 };
export const FPS = 30;

export type Line = { id: string; metin: string; t0: number; t1: number; kelimeler: { w: string; t0: number; t1: number }[] };
const fix = (l: Line, t: number) => Math.max(l.t0, Math.min(l.t1, t)); // ses.py is fixed (23 Dec 2026): word times are right, only clamp
export const LINES: Line[] = (Z as { dur: number; satirlar: Line[] }).satirlar.map((l) => ({ ...l, kelimeler: l.kelimeler.map((k) => ({ ...k, t0: fix(l, k.t0), t1: fix(l, k.t1) })) }));
export const DUR = (Z as { dur: number }).dur;
export const TOTAL = Math.round(DUR * FPS);
export const L0 = (i: number) => Math.round(LINES[i - 1].t0 * FPS);
/** frame of the first word in line i that starts with `w` (case-insensitive), else the line start */
export const W = (i: number, w: string) => {
  const k = LINES[i - 1].kelimeler.find((x) => x.w.toLocaleLowerCase("tr").replace(/[^a-zçğıöşü0-9]/g, "").startsWith(w));
  return Math.round((k ? k.t0 : LINES[i - 1].t0) * FPS);
};
/** shot boundaries sit ~4 f before a line starts (the picture leads the voice) */
const B = (i: number) => Math.max(0, L0(i) - 4);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Set = "hero" | "melt" | "mill" | "press" | "cut" | "magnetize" | "ask" | "block" | "formula" | "trap" | "test" | "end";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: Set };
const S = (id: number, a: number, b: number, set: Set): ShotDef => ({ id, a, b, light: "day", set });
export const SHOTS: ShotDef[] = [
  S(1, 0, B(2), "hero"),          // the piece does not pick up the nuts; then the hall with five stations
  S(2, B(2), B(4), "melt"),       // 1
  S(3, B(4), B(6), "mill"),       // 2
  S(4, B(6), B(8), "press"),      // 3
  S(5, B(8), B(10), "cut"),       // 4
  S(6, B(10), B(12), "magnetize"),// 5
  S(7, B(12), B(13), "ask"),
  S(8, B(13), B(14), "block"),
  S(9, B(14), B(15), "formula"),
  S(10, B(15), B(19), "trap"),
  S(11, B(19), B(22), "test"),
  S(12, B(22), TOTAL, "end"),
];
export const XFADE: Record<number, number> = { 7: 8, 9: 6, 11: 8, 12: 8 };
export const FLASH_AT = -99;
const at = (i: number, w: string) => W(i, w) / FPS;
const E0 = (i: number) => LINES[i - 1].t0, E1 = (i: number) => LINES[i - 1].t1;
/** every action is tied to a spoken word */
export const CUE = {
  lift: at(1, "değil") - 0.1, hallCut: at(1, "mıknatıs") > at(1, "değil") ? at(1, "mıknatıs") : at(1, "olması") - 0.45,
  drops: [at(2, "neodimyum") - 0.15, at(2, "demir") - 0.15, at(2, "bor") - 0.1], meltDone: E1(2), pour: E0(3) + 0.1,
  grind: at(4, "alyuvardan") - 0.2, fine: E0(5), field: at(6, "manyetik") - 0.1, pressed: at(7, "pressed") - 0.35,
  cuts: [[at(8, "şekli") - 0.1, at(8, "şekli") + 0.75], [at(9, "cut") - 0.25, at(9, "cut") + 0.55]] as [number, number][],
  insert: at(10, "son") - 0.1, flash: E1(10) - 0.15, wrong: E0(16) - 0.1, right: E0(18) - 0.1, answer: E0(20) - 0.05,
};
export const SPLASH_T = CUE.flash; // the audio script's accent

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

const sh = (id: number) => SHOTS[id - 1];
const prog = (id: number, f: number) => clamp01((f - sh(id).a) / Math.max(1, sh(id).b - sh(id).a));
const HC = Math.round(CUE.hallCut * FPS);
const P5 = L0(5) - 2, P7 = L0(7) - 2, P9 = L0(9) - 2;
const D = (id: number, x: number, pos: V3, look: V3, rate: number, rest: Partial<Cam> = {}, f0?: number) => (f: number): Shot =>
  dolly([x + pos[0], pos[1], pos[2]], [x + look[0], look[1], look[2]], pushK(f, f0 ?? sh(id).a, rate), rest);
/** wide view along the hall, drifting down the line of stations */
const HALL = (id: number, a: number, x0: number, dx: number) => (f: number): Shot => { const u = clamp01((f - a) / Math.max(1, sh(id).b - a)); return { pos: [x0 + dx * u, 3.5, 10.6], look: [x0 + 15 + dx * u, 1.7, -2.6], fov: 50, roll: 0 }; };
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: D(1, X[4], [0.6, 2.35, 7.8], [-0.48, 1.85, 0.4], 0.0018, { fov: 42, roll: -0.02 }, 0) }, { f: HC, cut: true, s: HALL(1, HC, -9, 6) }],
  2: [{ f: sh(2).a, s: D(2, X[0], [0.5, 4.9, 8.8], [-0.5, 2.6, -1.0], 0.0014, { fov: 46 }) }, { f: L0(3) - 2, cut: true, s: D(2, X[0], [2.4, 3.6, 6.4], [0.75, 1.95, -0.9], 0.0016, { fov: 44, roll: 0.02 }, L0(3)) }],
  3: [{ f: sh(3).a, s: D(3, X[1], [0.4, 2.9, 10.4], [-0.35, 2.45, -0.6], 0.0014, { fov: 46 }) }, { f: P5, cut: true, s: D(3, X[1], [2.5, 1.85, 3.7], [1.6, 0.98, -0.5], 0.0022, { fov: 40, roll: -0.02 }, P5) }],
  4: [{ f: sh(4).a, s: D(4, X[2], [0.5, 2.7, 10.4], [-0.72, 2.2, -0.4], 0.0016, { fov: 46 }) }, { f: P7, cut: true, s: D(4, X[2], [0.7, 2.3, 4.4], [0, 1.85, -0.4], 0.0016, { fov: 42, roll: 0.02 }, P7) }],
  5: [{ f: sh(5).a, s: D(5, X[3], [2.3, 3.0, 8.0], [0.55, 1.7, -0.4], 0.0014, { fov: 48 }) }, { f: P9, cut: true, s: D(5, X[3], [2.4, 2.6, 4.6], [0.95, 1.72, -0.4], 0.0016, { fov: 42, roll: -0.02 }, P9) }],
  6: [{ f: sh(6).a, s: D(6, X[4], [0.4, 2.6, 9.6], [-0.7, 2.0, 0.0], 0.0016, { fov: 44 }) }, { f: Math.round((CUE.flash + 0.55) * FPS), cut: true, s: D(6, X[4], [1.0, 2.15, 5.4], [0, 1.72, 0.6], 0.002, { fov: 42, roll: 0.02 }, Math.round(CUE.flash * FPS)) }],
  7: [{ f: sh(7).a, s: HALL(7, sh(7).a, 1, 2.5) }],
  8: [{ f: sh(8).a, s: D(8, X[4], [-0.9, 2.1, 5.2], [0.35, 1.85, 0.3], 0.0012, { fov: 42 }) }],
  9: [{ f: sh(9).a, s: D(9, X[2], [0.6, 2.4, 9.4], [-0.75, 2.2, -0.3], 0.001, { fov: 44 }) }],
  10: [{ f: sh(10).a, s: D(10, X[2], [0.4, 2.4, 9.0], [-0.75, 2.35, -0.2], 0.0009, { fov: 45, roll: -0.015 }) }],
  11: [{ f: sh(11).a, s: D(11, X[5], [0.8, 2.9, 9.8], [0.28, 2.72, -0.4], 0.0003, { fov: 44 }) }],
  12: [{ f: sh(12).a, s: HALL(12, sh(12).a, 14, 3) }],
};

/** impact kick: the magnetizing pulse */
const KICKS: [number, number][] = [[CUE.flash, 1.3]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const Ld = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * Ld * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const XX = (x: number, y: number, z: number) => () => [x, y, z] as V3;
export const DOF: Dof[] = [
  { f: 0, cInf: 12 }, { f: HC, cInf: 0 }, { f: sh(2).a, cInf: 6, focus: XX(X[0], 2, -0.6) }, { f: sh(3).a, cInf: 6 }, { f: P5, cInf: 11 },
  { f: sh(4).a, cInf: 6 }, { f: P7, cInf: 9 }, { f: sh(5).a, cInf: 6 }, { f: P9, cInf: 9 }, { f: sh(6).a, cInf: 6 }, { f: Math.round((CUE.flash + 0.55) * FPS), cInf: 11 },
  { f: sh(7).a, cInf: 0 }, { f: sh(8).a, cInf: 12, focus: XX(X[4], 1.9, 0.9) }, { f: sh(9).a, cInf: 8 }, { f: sh(10).a, cInf: 8 }, { f: sh(11).a, cInf: 8 }, { f: sh(12).a, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => { const d = dofAt(f); return d.focus ? d.focus(f) : camAt(id, f).look; };

