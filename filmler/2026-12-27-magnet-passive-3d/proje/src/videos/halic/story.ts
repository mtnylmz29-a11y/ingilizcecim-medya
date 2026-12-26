// Timeline of the Haliç short (1453): shots follow the voice lines in zaman.json (sistem/lemo/ses.py output);
// camera grammar from the bridge template (glides 18-40 f, creeping push-ins on every hold, cuts on big jumps,
// flip kicks on impacts). Every camera key is anchored on a line start or a word, so a re-voiced line moves its shots.
import Z from "./zaman.json";
import { D0, V3 } from "./consts";
import { trackPose, groundY, CHX, TENT } from "./halic";
export { D0 };
export type { V3 };
export const FPS = 30;

export type Line = { id: string; metin: string; t0: number; t1: number; kelimeler: { w: string; t0: number; t1: number }[] };
const fix = (l: Line, t: number) => Math.max(l.t0, Math.min(l.t1, t)); // ses.py is fixed (23 Dec 2026): word times are right, only clamp
export const LINES: Line[] = (Z as { dur: number; satirlar: Line[] }).satirlar.map((l) => ({ ...l, kelimeler: l.kelimeler.map((k) => ({ ...k, t0: fix(l, k.t0), t1: fix(l, k.t1) })) }));
export const DUR = (Z as { dur: number }).dur;
export const TOTAL = Math.round(DUR * FPS);
const L0 = (i: number) => Math.round(LINES[i - 1].t0 * FPS);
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
export type Crowd = "haul" | "work" | "slide" | "sailors" | "council" | "guards" | "victory" | "none";
export type FleetMode = "none" | "chain" | "inside" | "outside" | "both";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; fleet: FleetMode; cue?: number; tau: (t: number) => number };
const S = (id: number, a: number, b: number, light: Light, crowd: Crowd, fleet: FleetMode, cue?: number): ShotDef => ({ id, a, b, light, crowd, fleet, cue, tau: (t) => t });
const G = W(3, "gemiler") - 3;
export const SHOTS: ShotDef[] = [
  S(1, 0, B(2), "day", "haul", "none"),                              // hook: a galley hauled over a hill
  S(2, B(2), B(3), "day", "none", "outside"),                        // the Horn, the walls, the chain
  S(3, B(3), G, "day", "council", "none", W(3, "tepeyi") / FPS),     // the Sultan points at the hill
  S(4, G, B(4), "day", "slide", "none"),                             // down the ramp into the Horn
  S(5, B(4), B(5), "day", "none", "both"),                           // Zincire rağmen ... (Turkish sentence)
  S(6, B(5), B(6), "day", "guards", "inside"),                       // Despite the chain, ...
  S(7, B(6), B(7), "day", "sailors", "inside"),                      // Although there was a chain, ...
  S(8, B(7), B(8), "day", "none", "both"),                           // what is the difference? (freeze + countdown)
  S(9, B(8), B(9), "day", "none", "inside"),                         // despite + noun: the chain
  S(10, B(9), B(10), "day", "guards", "inside"),                     // although + clause
  S(11, B(10), B(11), "golden", "council", "none", 0),               // the trap
  S(12, B(11), B(13), "day", "sailors", "chain"),                    // quiz
  S(13, B(13), TOTAL, "golden", "none", "both"),                     // summary + end card
];
export const XFADE: Record<number, number> = { 5: 8, 6: 6, 8: 6, 9: 6, 11: 8, 12: 8, 13: 8 };
export const FLASH_AT = B(2);
/** shot 4: the camera cuts to the water at SLIDE_CUT; the galley then goes over the quay edge and down the ramp */
const CUT4 = W(3, "üstünden") - 4;
export const SLIDE_CUT = CUT4 / FPS;
export const SLIDE = (k: number) => {
  const s = SHOTS[3], kc = (CUT4 - s.a) / (s.b - s.a);
  return k < kc ? 0.74 + 0.06 * (k / kc) : 0.925 + 0.135 * Math.min(1, ((k - kc) / (0.93 - kc)) ** 1.35);
};
/** the moment the bow meets the water */
export const SPLASH_T = (() => { const s = SHOTS[3]; for (let f = CUT4; f < s.b; f += 0.5) if (trackPose(SLIDE((f - s.a) / (s.b - s.a))).z < 24.5) return f / FPS; return s.b / FPS; })();

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** the template's bridge physics is gone; world/cast still take this (inert) state */
export type BridgeState = { bounce: number; drop: number; snap: number; collapsed: boolean };
export const bridgeState = (_id: number, _t: number): BridgeState => ({ bounce: 0, drop: 0, snap: 0, collapsed: false });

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

/** slipway ship frame at progress u: keel point p, ahead (fx, fz), right (rx, rz) */
const shipFrame = (u: number) => { const p = trackPose(u); return { p, fx: Math.sin(p.yaw), fz: Math.cos(p.yaw), rx: Math.cos(p.yaw), rz: -Math.sin(p.yaw) }; };
const on = (x: number, z: number, dy: number): V3 => [x, groundY(x, z) + dy, z];
const sh = (id: number) => SHOTS[id - 1];
const prog = (id: number, f: number) => clamp01((f - sh(id).a) / Math.max(1, sh(id).b - sh(id).a));
const hookU = (f: number) => 0.405 + 0.03 * prog(1, f);
const slideU = (f: number) => SLIDE(prog(4, f));

// shot 1: from below the slipway looking up at the galley on the hill against the sky; punch on "tepeye"
const S1a = (f: number): Shot => { const { p, fx, fz, rx, rz } = shipFrame(hookU(f)); const c = on(p.x + fx * 24 + rx * 10, p.z + fz * 24 + rz * 10, 1.5);
  return dolly(c, [p.x + fx * 9, p.y + 3.4, p.z + fz * 9], pushK(f, 0, 0.0022), { fov: 48, roll: -0.03 }); };
const S1b = (f: number): Shot => { const { p, fx, fz, rx, rz } = shipFrame(hookU(f)); const c = on(p.x + fx * 24 - rx * 7, p.z + fz * 24 - rz * 7, 1.3);
  return dolly(c, [p.x + fx * 12, p.y + 2.2, p.z + fz * 12], pushK(f, W(1, "karadan") - 10, 0.002, 0.006, 32), { fov: 44, roll: 0.04 }); };
// shot 2: aerial over the Horn toward the mouth (walls left, chain far), then down to the chain at water level on "zincir"
const S2a = (f: number) => zoom([40, 32, 46], [CHX + 6, 2, -6], 46, pushK(f, sh(2).a, 0.0018));
const S2b = (f: number) => dolly([CHX + 7, 1.3, -8], [CHX, 0.45, 3], pushK(f, W(2, "dev") - 6, 0.0025, 0.006, 30), { fov: 40, roll: 0.035 });
// shot 3: the council at the map table (the pashas doubt, the Sultan points)
const TX = TENT[0], TZ = TENT[2], TY = groundY(TX, TZ);
const S3 = (f: number) => dolly([TX - 1.6, TY + 2.3, TZ - 19.6], [TX + 0.1, TY + 1.75, TZ - 11.4], pushK(f, sh(3).a, 0.003, 0.005, 40), { fov: 42, roll: 0.02 });
// shot 4: down the slope with the galley, then from the water as it slides in (kick at the splash)
const S4a = (f: number): Shot => { const { p, fx, fz, rx, rz } = shipFrame(slideU(f)); const c = on(p.x + fx * 22 + rx * 9, p.z + fz * 22 + rz * 9, 2.0);
  return { pos: [c[0], Math.max(c[1], 2.2), c[2]], look: [p.x, p.y + 3, p.z], fov: 44 }; };
const S4b = (f: number): Shot => { const q = trackPose(slideU(f)), k = smooth((36 - q.z) / 30); return { pos: [51, 11, -20], look: [25 + 1.5 * k, 4.4 - 1.6 * k, 24 - 14 * k], fov: 46, roll: 0.02 }; };
// shots 5 / 8: wide aerial: galleys inside, the chain at the mouth, the city
const AIR = (id: number) => (f: number) => zoom([70, 44, 40], [-20, 6, -4], 48, pushK(f, sh(id).a, 0.0014));
// shot 6: Byzantine guards on the wall, the galleys inside the Horn behind them
const WY = D0 + 9.1;
const S6 = (f: number) => dolly([-8.0, WY + 2.3, -36.2], [12, WY + 2.6, -32.6], pushK(f, sh(6).a, 0.002), { fov: 46 });
// shot 7: a galley inside the Horn, her crew at the bow
const S7 = (f: number) => dolly([8.5, 4.6, -3.2], [-4.5, 3.7, -6.4], pushK(f, sh(7).a, 0.002), { fov: 42, roll: -0.03 });
// shot 9: the chain close-up, galleys inside behind it
const S9 = (f: number) => dolly([CHX - 9, 1.6, -6], [CHX + 3, 1.7, 2], pushK(f, sh(9).a, 0.0018, 0.004, 30), { fov: 40, roll: -0.03 });
// shot 10: guard MS (shock)
const S10 = (f: number) => dolly([-0.1, WY + 1.75, -35.4], [2.6, WY + 1.68, -34.9], pushK(f, sh(10).a, 0.0005), { fov: 60, roll: 0.03 });
// shot 11: golden; the Sultan at the table
const S11 = (f: number) => dolly([TX - 1.6, TY + 2.0, TZ - 18.0], [TX + 0.1, TY + 2.2, TZ - 11.4], pushK(f, sh(11).a, 0.0014, 0.004, 30), { fov: 40 });
// shot 12: the crew stopped at the chain (quiz)
const S12 = (f: number) => dolly([CHX + 6.5, 3.4, 5.2], [CHX - 6, 3.6, 2], pushK(f, sh(12).a, 0.0012), { fov: 42, roll: -0.02 });
// shot 13: golden crane over the Horn full of galleys
const S13 = (f: number): Shot => { const u = glide(prog(13, f)); return { pos: [30 - 10 * u, 10 + 24 * u, 46 + 6 * u], look: [-6, 1 + 2 * u, -2], fov: 44 + 4 * u, roll: 0 }; };

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W(1, "karadan") - 10, cut: true, s: S1b }],
  2: [{ f: sh(2).a, s: S2a }, { f: W(2, "dev") - 6, cut: true, s: S2b }],
  3: [{ f: sh(3).a, s: S3 }],
  4: [{ f: sh(4).a, s: S4a }, { f: CUT4, cut: true, s: S4b }],
  5: [{ f: sh(5).a, s: AIR(5) }],
  6: [{ f: sh(6).a, s: S6 }],
  7: [{ f: sh(7).a, s: S7 }],
  8: [{ f: sh(8).a, s: AIR(8) }],
  9: [{ f: sh(9).a, s: S9 }],
  10: [{ f: sh(10).a, s: S10 }],
  11: [{ f: sh(11).a, s: S11 }],
  12: [{ f: sh(12).a, s: S12 }],
  13: [{ f: sh(13).a, s: S13 }],
};

/** impact kick: the galley hits the water (shot 4) */
const KICKS: [number, number][] = [[SPLASH_T, 1.2]];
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
export const DOF: Dof[] = [
  { f: 0, cInf: 6 },
  { f: W(1, "karadan") - 10, cInf: 9 },
  { f: sh(2).a, cInf: 0 },
  { f: W(2, "dev") - 6, cInf: 12 },
  { f: sh(3).a, cInf: 7 },
  { f: sh(4).a, cInf: 0 },
  { f: sh(6).a, cInf: 8, focus: () => [2.2, WY + 1.5, -34.9] },
  { f: sh(7).a, cInf: 8 },
  { f: sh(8).a, cInf: 0 },
  { f: sh(9).a, cInf: 11 },
  { f: sh(10).a, cInf: 11 },
  { f: sh(11).a, cInf: 8 },
  { f: sh(12).a, cInf: 9 },
  { f: sh(13).a, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => { const d = dofAt(f); return d.focus ? d.focus(f) : camAt(id, f).look; };

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
