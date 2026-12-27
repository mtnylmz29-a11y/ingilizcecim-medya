// The magnet factory: one long hall (floor, back wall with a window band, columns, roof trusses, pipes) and six
// stations along +x. Machines.update(id, t) poses every moving part as a pure function of (shot, time).
import * as THREE from "three";
import { Batch, V, lam, quad, boxGeo } from "./build";
import { ctex, rng } from "./paint";
import { X } from "./consts";
import { CUE, SHOTS, clamp01, smooth } from "./story";
export { X };

const M4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));
const cyl = (r0: number, r1: number, h: number, n = 28, open = false) => new THREE.CylinderGeometry(r0, r1, h, n, 1, open);
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const C = (key: string, color: string, both = false) => lam("f_" + key, () => ({ color, side: both ? THREE.DoubleSide : THREE.FrontSide }));
const MAT = {
  steel: () => C("steel", "#aeb6c2"), dark: () => C("dark", "#4a5262"), blue: () => C("blue", "#3f7fb4"), teal: () => C("teal", "#3c9a94"), yellow: () => C("yellow", "#f0b93a"),
  red: () => C("red", "#cf4a3c"), copper: () => C("copper", "#d9803e"), cream: () => C("cream", "#e9e2d2"), brick: () => C("brick", "#b8603f"), black: () => C("black", "#2c303a"),
  magnet: () => C("magnet", "#6f7a90"), nut: () => C("nut", "#f3f1ea"), powder: () => C("powder", "#5b606c"), grain: () => C("grain", "#ffc83a"), grainTip: () => C("grainTip", "#e2553c"),
  neo: () => C("neo", "#d8cfae"), iron: () => C("iron", "#8a93a0"), boron: () => C("boron", "#6b4636"), white: () => C("white", "#f2f0ea"), wood: () => C("wood", "#b98a5a"),
};
const glow = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), fog: false });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

const concrete = () => ctex("concrete", 1024, 1024, (g, r) => {
  g.fillStyle = "#c9c4bb"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 46; i++) { const v = 188 + r() * 26; g.fillStyle = `rgba(${v},${v - 4},${v - 12},.35)`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "#9d978d"; g.lineWidth = 7; g.strokeRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(120,114,106,.5)"; g.lineWidth = 3;
  for (let i = 0; i < 5; i++) { let x = r() * 900 + 60, y = r() * 900 + 60; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
});
const panel = () => ctex("panel", 512, 512, (g) => {
  g.fillStyle = "#d9d4c6"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#cbc5b6"; for (let i = 0; i < 8; i++) g.fillRect(i * 64, 0, 10, 512);
});
/** painted number board (font is loaded before the world is built, see Bridge.tsx) */
const numTex = (n: string) => ctex("num" + n, 256, 256, (g) => {
  g.fillStyle = "#ffd84a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#241726"; g.lineWidth = 14; g.strokeRect(7, 7, 242, 242);
  g.fillStyle = "#241726"; g.font = "900 200px RubikCap"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, 128, 142);
});

export const hallStatic = (root: THREE.Object3D) => {
  const b = new Batch(), x0 = -16, x1 = 62, zb = -5;
  const floor = lam("f_floor", () => ({ map: concrete() })), wall = lam("f_wall", () => ({ map: panel() }));
  b.add(quad(V(x0, 0, 26), V(x1, 0, 26), V(x1, 0, zb), V(x0, 0, zb), (x1 - x0) / 4, 31 / 4), floor);
  for (const z of [2.7, -3.6]) b.add(quad(V(x0, 0.02, z + 0.07), V(x1, 0.02, z + 0.07), V(x1, 0.02, z - 0.07), V(x0, 0.02, z - 0.07), 1, 1), MAT.yellow()); // flat paint, no sides: a raised strip crawled with ink dots
  // back wall: solid to 3.3 m, window band 3.3-5.7, solid above
  b.add(boxGeo(V(x0, 0, zb - 0.4), V(x1, 1.25, zb + 0.06)), MAT.teal());
  b.add(boxGeo(V(x0, 1.25, zb - 0.4), V(x1, 3.3, zb), 2), wall);
  b.add(boxGeo(V(x0, 5.7, zb - 0.4), V(x1, 7.6, zb), 2, true), wall);
  for (let x = x0; x <= x1; x += 4.5) {
    b.add(boxGeo(V(x - 0.3, 0, zb - 0.45), V(x + 0.3, 7.6, zb + 0.28)), MAT.blue());
    for (const k of [1.4, 2.8]) b.add(boxGeo(V(x + 0.3 + k - 0.05, 3.3, zb - 0.25), V(x + 0.3 + k + 0.05, 5.7, zb - 0.1)), MAT.cream());
    b.add(boxGeo(V(x + 0.3, 4.46, zb - 0.25), V(x + 4.2, 4.56, zb - 0.1)), MAT.cream());
  }
  // end walls
  b.add(quad(V(x0, 0, 26), V(x0, 0, zb), V(x0, 7.6, zb), V(x0, 7.6, 26), 8, 2), wall);
  b.add(quad(V(x1, 0, zb), V(x1, 0, 26), V(x1, 7.6, 26), V(x1, 7.6, zb), 8, 2), wall);
  // pipes along the wall
  for (const [y, m, r] of [[2.75, MAT.red(), 0.11], [2.35, MAT.steel(), 0.08]] as const) b.add(cyl(r, r, x1 - x0, 14), m, M4((x0 + x1) / 2, y, zb + 0.42, 0, 0, Math.PI / 2));
  b.build(root);
  // roof + trusses + lamps: no shadows (the sun comes in over the camera)
  const t = new Batch();
  t.add(quad(V(x0, 7.6, zb), V(x1, 7.6, zb), V(x1, 7.6, 12), V(x0, 7.6, 12), 20, 4), wall);
  for (let x = x0; x <= x1; x += 4.5) {
    t.add(boxGeo(V(x - 0.12, 7.1, zb), V(x + 0.12, 7.4, 12), 0, true), MAT.blue()); t.add(boxGeo(V(x - 0.1, 6.2, zb), V(x + 0.1, 6.4, 12), 0, true), MAT.blue());
    for (let z = zb; z < 11; z += 1.7) { const L = Math.hypot(1.7, 0.8), a = Math.atan2(0.8, 1.7) * (Math.round((z - zb) / 1.7) % 2 ? 1 : -1); t.add(box(0.1, 0.1, L), MAT.blue(), M4(x, 6.75, z + 0.85, a, 0, 0)); }
  }
  X.forEach((x) => { t.add(cyl(0.02, 0.02, 1.4, 6), MAT.black(), M4(x + 3.4, 6.6, -1.6)); t.add(cyl(0.14, 0.42, 0.34, 20), MAT.teal(), M4(x + 3.4, 5.8, -1.6)); });
  // crane rail over the stations
  t.add(boxGeo(V(x0, 5.95, -0.32), V(x1, 6.2, -0.12), 0, true), MAT.yellow());
  t.build(root, false);
  const lampG = new THREE.SphereGeometry(0.16, 14, 10), lampM = glow(1.6, 1.4, 1.0);
  X.forEach((x) => root.add(mesh(lampG, lampM, x + 3.4, 5.62, -1.6)));
  // number boards on the wall behind stations 1-5
  for (let i = 0; i < 5; i++) { const m = lam("f_num" + i, () => ({ map: numTex(String(i + 1)) })); const o = mesh(boxGeo(V(-0.62, -0.62, 0), V(0.62, 0.62, 0.08)), m, X[i] + 1.7, 2.05, zb + 0.62); root.add(o); }
};

// ---------------- timing helpers ----------------
const setAt = (id: number) => SHOTS[id - 1].set;
const seg = (t: number, a: number, d: number) => smooth((t - a) / d);
const order = ["hero", "melt", "mill", "press", "cut", "magnetize", "ask", "block", "formula", "trap", "test", "end"];
const after = (id: number, s: string) => order.indexOf(setAt(id)) > order.indexOf(s);

/** grinding sparks while the wheel is in the block */
export const sparksAt = (t: number) => {
  const out: { u: number; n: number; x: number; y: number; z: number }[] = [];
  for (const [a, b] of CUE.cuts) if (t > a && t < b) for (let n = 0; n < 2; n++) out.push({ u: ((t * 5 + n * 0.5) % 1), n, x: cutX(t) - 0.12 - 0.2 * n, y: 1.36 + 0.12 * n, z: 0.42 });
  return out;
};
const CUTS = [-0.24, 0.24];
const cutX = (t: number) => X[3] + 0.9 + (t < CUE.cuts[0][1] + 0.12 ? CUTS[0] : CUTS[1]);

/** hex nut lying flat (axis y): two ring caps, six flats, the bore — built by hand so the caps are always there */
const hexNut = () => {
  const N = 24, R = 0.13, r = 0.065, h = 0.045, p: number[] = [];
  const out = (i: number): [number, number] => { const a = (i * 2 * Math.PI) / N, m = ((a % (Math.PI / 3)) - Math.PI / 6), d = (R * Math.cos(Math.PI / 6)) / Math.cos(m); return [d * Math.cos(a), d * Math.sin(a)]; };
  const inn = (i: number): [number, number] => { const a = (i * 2 * Math.PI) / N; return [r * Math.cos(a), r * Math.sin(a)]; };
  const quad4 = (a: number[], b: number[], c: number[], d: number[]) => p.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < N; i++) {
    const [ax, az] = out(i), [bx, bz] = out(i + 1), [cx, cz] = inn(i), [dx, dz] = inn(i + 1);
    quad4([cx, h, cz], [dx, h, dz], [bx, h, bz], [ax, h, az]); quad4([ax, -h, az], [bx, -h, bz], [dx, -h, dz], [cx, -h, cz]);
    quad4([ax, h, az], [bx, h, bz], [bx, -h, bz], [ax, -h, az]); quad4([dx, h, dz], [cx, h, cz], [cx, -h, cz], [dx, -h, dz]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.computeVertexNormals(); return g;
};
const HAND = { y: 2.35, low: 1.45, z: 0.78, ring: -0.25 };
/** the hanging piece at the magnetizer: position and whether it is a magnet yet */
export const pieceAt = (id: number, t: number): [number, number, number] => {
  const s = setAt(id);
  if (s === "hero") { const d = seg(t, 0.15, 0.8) - seg(t, CUE.lift, 0.75); return [X[4], HAND.y - (HAND.y - HAND.low) * d, HAND.z]; }
  if (s === "magnetize") {
    const back = seg(t, CUE.insert, 0.8) - seg(t, CUE.flash + 0.45, 0.55), d = seg(t, CUE.flash + 0.8, 0.55) - 0.62 * seg(t, CUE.flash + 2.0, 0.7);
    return [X[4], HAND.y - (HAND.y - HAND.low - 0.06) * d, HAND.z + (HAND.ring - HAND.z) * back];
  }
  if (after(id, "magnetize")) return [X[4], 1.95 + 0.02 * Math.sin(t * 1.6), HAND.z];
  return [X[4], HAND.y, HAND.z];
};
export const GRAB = CUE.flash + 1.12;

export class Machines {
  private lumps: THREE.Mesh[] = []; private crucible = new THREE.Group(); private melt: THREE.Mesh; private stream: THREE.Mesh; private mould: THREE.Mesh;
  private chunks: THREE.Mesh[] = []; private wheel = new THREE.Group(); private trickle: THREE.Mesh; private pile: THREE.Mesh;
  private ram = new THREE.Group(); private grains: THREE.InstancedMesh; private tips: THREE.InstancedMesh; private coilL: THREE.MeshBasicMaterial; private gr: { x: number; y: number; z: number; a: number; b: number }[] = [];
  private block: THREE.Mesh[] = []; private blockM: THREE.MeshBasicMaterial; private hot: THREE.Mesh[] = []; private saw = new THREE.Group(); private sawDisc: THREE.Mesh;
  private hand = new THREE.Group(); private rod: THREE.Mesh; private trolley: THREE.Mesh; private piece: THREE.Mesh; private nuts: THREE.Mesh[] = []; private halo: THREE.Mesh; private lamp: THREE.Mesh; private ok: THREE.Material; private off: THREE.Material;
  private probe = new THREE.Group(); private needle: THREE.Mesh; private tlamps: THREE.Mesh[] = [];
  private dummy = new THREE.Object3D(); private nutPose: { p: THREE.Vector3; ry: number; q: THREE.Vector3; e: THREE.Euler; d: number }[] = [];

  constructor(R: THREE.Object3D) {
    const b = new Batch();
    const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => b.add(g, m, M4(x, y, z, rx, ry, rz));
    // ---- 1 vacuum induction furnace (cutaway shell) ----
    { const x = X[0], z = -1.0;
      b.add(new THREE.CylinderGeometry(1.55, 1.55, 3.0, 40, 1, true, Math.PI * 0.62, Math.PI * 0.76), C("shell", "#4a8fc0", true), M4(x, 1.75, z));
      const flange = (y: number) => { const g = new THREE.TorusGeometry(1.55, 0.09, 10, 40, Math.PI * 0.76); g.rotateX(Math.PI / 2); g.rotateY(-Math.PI * 0.12 + Math.PI); return g; void y; };
      for (const y of [0.3, 3.25]) b.add(flange(y), MAT.steel(), M4(x, y, z));
      add(cyl(1.75, 1.85, 0.25, 40), MAT.dark(), x, 0.125, z);
      add(cyl(0.16, 0.16, 1.6, 14), MAT.steel(), x - 1.5, 3.3, z - 0.9); add(cyl(0.26, 0.26, 0.3, 14), MAT.red(), x - 1.5, 4.15, z - 0.9); // vacuum line
      for (const s of [-1, 1]) add(box(0.16, 1.0, 0.3), MAT.yellow(), x + s * 0.98, 0.75, z);
      const cr = this.crucible; cr.position.set(x + 0.62, 2.0, z);
      const inG = new THREE.Group(); inG.position.set(-0.62, -2.0, 0); cr.add(inG);
      const pot = new THREE.LatheGeometry([[0, 0.92], [0.55, 0.92], [0.66, 1.05], [0.7, 2.0], [0.58, 2.0], [0.54, 1.15], [0, 1.1]].map(([a, c]) => new THREE.Vector2(a, c)), 36);
      inG.add(mesh(pot, C("pot", "#e6d9c4", true)));
      for (let i = 0; i < 5; i++) { const g = new THREE.TorusGeometry(0.79, 0.06, 10, 40); g.rotateX(Math.PI / 2); inG.add(mesh(g, MAT.copper(), 0, 1.1 + i * 0.19, 0)); }
      this.melt = mesh(cyl(0.57, 0.57, 0.02, 32), glow(3.2, 1.3, 0.28), 0, 1.7, 0); this.melt.castShadow = false; inG.add(this.melt); R.add(cr);
      for (const [k, m] of [MAT.neo(), MAT.iron(), MAT.boron()].entries()) { const g = new THREE.DodecahedronGeometry(0.24, 0); const o = mesh(g, m); this.lumps.push(o); R.add(o); }
      this.stream = mesh(cyl(0.06, 0.09, 1, 12), glow(1.35, 0.36, 0.02)); this.stream.castShadow = false; R.add(this.stream);
      add(box(1.1, 0.4, 0.9), MAT.dark(), x + 1.62, 0.45, z + 0.25); this.mould = mesh(box(0.9, 0.06, 0.7), glow(2.6, 1.0, 0.22), x + 1.62, 0.64, z + 0.25); this.mould.castShadow = false; R.add(this.mould);
    }
    // ---- 2 mill ----
    { const x = X[1], z = -0.9;
      add(box(2.4, 0.3, 1.6), MAT.dark(), x, 0.15, z); for (const s of [-1, 1]) add(box(0.22, 1.1, 1.2), MAT.teal(), x + s * 0.85, 0.8, z);
      add(cyl(1.0, 1.0, 1.1, 40), MAT.teal(), x, 1.75, z, Math.PI / 2); add(cyl(1.08, 1.08, 0.12, 40), MAT.steel(), x, 1.75, z + 0.55, Math.PI / 2);
      b.add(new THREE.CylinderGeometry(0.75, 0.28, 0.85, 4, 1, true), C("hop", "#f0b93a", true), M4(x - 0.1, 3.05, z, 0, Math.PI / 4)); 
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.3; add(cyl(0.05, 0.05, 0.24, 8), MAT.steel(), x + 1.0 * Math.cos(a), 1.75 + 1.0 * Math.sin(a), z + 0.66, Math.PI / 2); }
      add(cyl(0.17, 0.2, 1.05, 16), MAT.steel(), x + 1.18, 1.5, z + 0.1, 0, 0, 0.95); // spout
      const w = this.wheel; w.position.set(x, 1.75, z + 0.74); w.add(mesh(new THREE.TorusGeometry(0.62, 0.07, 10, 40), MAT.red()));
      for (let i = 0; i < 3; i++) { const o = mesh(box(1.2, 0.09, 0.07), MAT.red()); o.rotation.z = (i * Math.PI) / 3; w.add(o); } const hub = mesh(cyl(0.15, 0.15, 0.16, 18), MAT.steel()); hub.rotation.x = Math.PI / 2; w.add(hub); R.add(w);
      add(box(1.5, 0.12, 1.2), MAT.wood(), x + 1.85, 0.37, z + 0.35); for (const [dx, dz] of [[-0.6, -0.45], [0.6, -0.45], [-0.6, 0.45], [0.6, 0.45]]) add(box(0.1, 0.32, 0.1), MAT.wood(), x + 1.85 + dx, 0.16, z + 0.35 + dz);
      add(cyl(0.68, 0.6, 0.1, 32), MAT.white(), x + 1.75, 0.48, z + 0.35);
      const pg = new THREE.LatheGeometry([[0.56, 0], [0.42, 0.1], [0.26, 0.26], [0.1, 0.42], [0, 0.46]].map(([a, c]) => new THREE.Vector2(a, c)), 32); this.pile = mesh(pg, C("pile", "#6a707e", true), x + 1.75, 0.535, z + 0.35); R.add(this.pile);
      this.trickle = mesh(cyl(0.045, 0.08, 1, 10), MAT.powder()); R.add(this.trickle);
      const r = rng(5); for (let i = 0; i < 6; i++) { const o = mesh(new THREE.DodecahedronGeometry(0.17 + 0.05 * r(), 0), MAT.magnet()); this.chunks.push(o); R.add(o); }
    }
    // ---- 3 press with field coils (die shown open at the front) ----
    { const x = X[2], z = -0.7;
      add(box(3.3, 0.35, 1.7), MAT.dark(), x, 0.175, z); for (const s of [-1, 1]) add(box(0.3, 4.0, 0.7), MAT.blue(), x + s * 1.45, 2.3, z - 0.3);
      add(box(3.3, 0.55, 0.95), MAT.blue(), x, 4.4, z - 0.3); add(cyl(0.3, 0.3, 0.7, 24), MAT.steel(), x, 4.95, z - 0.3);
      add(box(1.9, 0.75, 1.2), MAT.steel(), x, 0.72, z); // anvil: top 1.095
      add(box(0.14, 1.55, 0.9), MAT.steel(), x - 0.86, 1.87, z); add(box(0.14, 1.55, 0.9), MAT.steel(), x + 0.86, 1.87, z); add(box(1.72, 1.55, 0.1), MAT.black(), x, 1.87, z - 0.36);
      this.coilL = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0) });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = new THREE.TorusGeometry(0.55, 0.075, 10, 36); g.rotateY(Math.PI / 2); add(g, MAT.copper(), x + s * (1.03 + i * 0.13), 1.75, z + 0.25); }
      const rm = this.ram; rm.add(mesh(cyl(0.2, 0.2, 2.2, 20), MAT.steel(), 0, 1.35, 0)); rm.add(mesh(box(1.52, 0.34, 0.6), MAT.yellow(), 0, 0.17, 0)); rm.position.set(x, 2.7, z); R.add(rm);
      const r = rng(11), gA = new THREE.CylinderGeometry(0.03, 0.045, 0.13, 7); gA.rotateZ(-Math.PI / 2); gA.translate(-0.03, 0, 0); const gB = new THREE.ConeGeometry(0.065, 0.1, 7); gB.rotateZ(-Math.PI / 2); gB.translate(0.08, 0, 0);
      for (let k = 0; k < 2; k++) for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) this.gr.push({ x: -0.66 + i * 0.22 + (j % 2 ? 0.05 : -0.05) + (r() - 0.5) * 0.04, y: 0.09 + j * 0.185 + (r() - 0.5) * 0.03, z: 0.14 + k * 0.17, a: r() * Math.PI * 2, b: (r() - 0.5) * 1.4 });
      this.grains = new THREE.InstancedMesh(gA, MAT.grain(), this.gr.length); this.tips = new THREE.InstancedMesh(gB, MAT.grainTip(), this.gr.length);
      for (const m of [this.grains, this.tips]) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; R.add(m); }
    }
    // ---- 4 sintering furnace, roller table, diamond wheel ----
    { const x = X[3], z = -0.4;
      const g = [box(2.0, 0.9, 1.9), box(2.0, 0.9, 1.9), box(2.0, 0.9, 0.4), box(2.0, 0.9, 0.4)];
      add(g[0], MAT.brick(), x - 2.0, 0.45, z); add(g[1], MAT.brick(), x - 2.0, 2.35, z); add(g[2], MAT.brick(), x - 2.0, 1.4, z - 0.75); add(g[3], MAT.brick(), x - 2.0, 1.4, z + 0.75);
      add(box(2.15, 0.14, 2.05), MAT.dark(), x - 2.0, 2.87, z); add(cyl(0.22, 0.26, 2.6, 18), MAT.steel(), x - 2.4, 4.2, z - 0.4);
      const in1 = mesh(box(0.06, 0.88, 1.08), glow(1.3, 0.3, 0.02), x - 1.5, 1.4, z); in1.castShadow = false; R.add(in1); this.hot.push(in1);
      add(box(4.0, 0.12, 0.12), MAT.blue(), x + 1.0, 0.92, z - 0.5); add(box(4.0, 0.12, 0.12), MAT.blue(), x + 1.0, 0.92, z + 0.5);
      for (let i = 0; i < 14; i++) add(cyl(0.09, 0.09, 0.92, 14), MAT.steel(), x - 0.85 + i * 0.285, 0.95, z, Math.PI / 2);
      for (const dx of [-0.8, 1.0, 2.8]) for (const s of [-1, 1]) add(box(0.12, 0.88, 0.12), MAT.blue(), x + dx, 0.44, z + s * 0.5);
      add(box(0.35, 3.0, 0.4), MAT.teal(), x + 0.9, 1.5, z - 1.15); add(box(0.4, 0.35, 1.4), MAT.teal(), x + 0.9, 3.1, z - 0.6);
      this.blockM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0) }); void this.blockM;
      for (let i = 0; i < 3; i++) { const o = mesh(box(0.46, 0.4, 0.62), lam("f_hot" + i, () => ({ color: "#8f98a8", emissive: new THREE.Color("#ff6a1a"), emissiveIntensity: 0 }))); this.block.push(o); R.add(o); }
      const sw = this.saw; this.sawDisc = mesh(cyl(0.5, 0.5, 0.035, 40), C("disc", "#dfe5ec")); this.sawDisc.rotation.z = Math.PI / 2; sw.add(this.sawDisc);
      const h = mesh(cyl(0.13, 0.13, 0.14, 18), MAT.red()); h.rotation.z = Math.PI / 2; sw.add(h); sw.add(mesh(box(0.12, 1.2, 0.12), MAT.yellow(), 0.14, 0.55, 0));
      for (let i = 0; i < 4; i++) { const o = mesh(box(0.045, 0.16, 0.05), MAT.dark()); const a = (i * Math.PI) / 2; o.position.set(0, 0.36 * Math.cos(a), 0.36 * Math.sin(a)); o.rotation.x = a; const holder = this.sawDisc; void holder; o.userData.a = a; sw.add(o); }
      R.add(sw);
    }
    // ---- 5 magnetizer: big coil, capacitor cabinet, crane hand, tray of steel nuts ----
    { const x = X[4], z = HAND.ring;
      for (let i = 0; i < 5; i++) { const g = new THREE.TorusGeometry(0.98, 0.085, 12, 56); add(g, i % 4 === 0 ? MAT.dark() : MAT.copper(), x, HAND.y, z - 0.3 + i * 0.15); }
      add(box(1.5, 0.3, 0.9), MAT.dark(), x, 1.17, z - 0.15); add(box(0.9, 1.05, 0.7), MAT.blue(), x, 0.52, z - 0.15);
      add(box(1.25, 2.3, 0.9), MAT.cream(), x + 2.15, 1.15, z - 1.4); add(box(1.0, 0.7, 0.05), MAT.black(), x + 2.15, 1.75, z - 0.93); add(box(1.0, 0.08, 0.05), MAT.dark(), x + 2.15, 1.05, z - 0.93); add(box(1.0, 0.08, 0.05), MAT.dark(), x + 2.15, 0.85, z - 0.93);
      this.off = MAT.red(); this.ok = C("green", "#53c06a"); this.lamp = mesh(new THREE.SphereGeometry(0.16, 18, 12), this.off, x + 2.15, 2.42, z - 1.4); R.add(this.lamp);
      add(box(1.9, 0.1, 0.95), MAT.wood(), x, 1.05, HAND.z); for (const [dx, dz] of [[-0.85, 0.38], [0.85, 0.38], [-0.85, -0.38], [0.85, -0.38]]) add(box(0.1, 1.0, 0.1), MAT.wood(), x + dx, 0.5, HAND.z + dz);
      const hd = this.hand; hd.add(mesh(box(0.8, 0.12, 0.3), MAT.yellow(), 0, 0.33, 0)); for (const s of [-1, 1]) { hd.add(mesh(box(0.08, 0.42, 0.26), MAT.yellow(), s * 0.385, 0.14, 0)); }
      this.piece = mesh(box(0.68, 0.4, 0.4), MAT.magnet()); hd.add(this.piece); R.add(hd);
      this.rod = mesh(cyl(0.045, 0.045, 1, 10), MAT.black()); R.add(this.rod); this.trolley = mesh(box(0.5, 0.22, 0.5), MAT.red()); R.add(this.trolley);
      const ng = hexNut(), r = rng(23);
      for (let i = 0; i < 9; i++) {
        const o = mesh(ng, MAT.nut()); this.nuts.push(o); R.add(o);
        const k = i % 5, two = i > 4;
        this.nutPose.push({ p: V(x + [-0.55, -0.28, 0.02, 0.3, 0.58, -0.42, -0.12, 0.17, 0.45][i], 1.147, HAND.z + (two ? 0.27 : 0.02) + (r() - 0.5) * 0.08), ry: r() * 3,
          q: two ? V([-0.19, 0.15, -0.27, 0.02][i - 5], [0.04, -0.03, -0.345, -0.345][i - 5], [0.247, 0.247, 0.1, 0.17][i - 5]) : V(-0.28 + k * 0.14, -0.25 - (k % 2) * 0.09, 0.02 + 0.06 * (k % 3 - 1)), e: two && i < 7 ? new THREE.Euler(Math.PI / 2, r() * 2, 0) : new THREE.Euler(0.12 * (k % 3 - 1), r() * 3, 0), d: r() * 0.16 });
      }
      this.halo = mesh(new THREE.TorusGeometry(0.98, 0.14, 12, 56), glow(1.4, 2.4, 3.6), x, HAND.y, z + 0.32); this.halo.castShadow = false; R.add(this.halo);
    }
    // ---- 6 test bench: four magnets, a probe on a rail, a dial ----
    { const x = X[5], z = -0.2;
      add(box(3.2, 0.12, 1.2), MAT.wood(), x + 0.5, 1.05, z); for (const [dx, dz] of [[-1.45, 0.5], [1.45, 0.5], [-1.45, -0.5], [1.45, -0.5]]) add(box(0.12, 1.0, 0.12), MAT.wood(), x + 0.5 + dx, 0.5, z + dz);
      for (let i = 0; i < 4; i++) { add(box(0.44, 0.08, 0.5), MAT.dark(), x - 0.35 + i * 0.62, 1.15, z + 0.1); add(box(0.34, 0.24, 0.34), MAT.magnet(), x - 0.35 + i * 0.62, 1.31, z + 0.1); const o = mesh(new THREE.SphereGeometry(0.055, 12, 8), this.off, x - 0.35 + i * 0.62, 1.17, z + 0.42); this.tlamps.push(o); R.add(o); }
      add(box(0.08, 1.35, 0.08), MAT.steel(), x - 0.85, 1.75, z - 0.3); add(box(0.08, 1.35, 0.08), MAT.steel(), x + 2.0, 1.75, z - 0.3); add(box(2.95, 0.08, 0.08), MAT.steel(), x + 0.58, 2.4, z - 0.3);
      const p = this.probe; p.add(mesh(box(0.26, 0.24, 0.24), MAT.red(), 0, 2.4, -0.3)); p.add(mesh(box(0.08, 0.08, 0.45), MAT.red(), 0, 2.4, -0.08)); p.add(mesh(cyl(0.035, 0.05, 0.75, 12), MAT.yellow(), 0, 2.03, 0.1)); p.position.set(x - 0.35, 0, z); R.add(p);
      add(cyl(0.42, 0.42, 0.14, 36), MAT.teal(), x + 1.55, 3.0, z - 0.3, Math.PI / 2); add(cyl(0.35, 0.35, 0.16, 36), MAT.white(), x + 1.55, 3.0, z - 0.29, Math.PI / 2); add(box(0.12, 0.6, 0.08), MAT.steel(), x + 1.55, 2.65, z - 0.35);
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 - (i * 1.24) / 6); add(box(0.025, 0.08, 0.02), i > 4 ? MAT.red() : MAT.black(), x + 1.55 + 0.28 * Math.cos(a), 3.0 + 0.28 * Math.sin(a), z - 0.205, 0, 0, a - Math.PI / 2); }
      const ng = box(0.028, 0.27, 0.02); ng.translate(0, 0.11, 0); this.needle = mesh(ng, MAT.red(), x + 1.55, 3.0, z - 0.19); R.add(this.needle);
    }
    // simple stock at the far ends so the hall does not look empty
    for (const [x, z, h] of [[4.4, -3.9, 1.2], [13.4, -4.0, 0.8], [22.6, -4.0, 1.2], [31.8, -4.0, 0.8], [40.6, -4.0, 1.2], [49.5, -3.4, 1.2], [-5, -3, 1.2], [-6.6, -2.6, 0.8]]) { add(box(1.3, h, 1.0), MAT.wood(), x, h / 2, z); add(box(1.36, 0.1, 1.06), MAT.yellow(), x, h * 0.75, z); }
    b.build(R);
  }

  update(id: number, t: number) {
    const s = setAt(id), S = SHOTS[id - 1], a = S.a / 30;
    // 1 melt + pour
    const melted = after(id, "melt") || s === "melt", pour = s === "melt" ? seg(t, CUE.pour, 0.8) - seg(t, CUE.pour + 1.9, 0.5) * 0 : 0;
    this.lumps.forEach((o, k) => { const u = s === "melt" ? (t - CUE.drops[k]) / 0.75 : -1; o.visible = s === "melt" && u > -0.35 && u < 1.0; o.position.set(X[0] + (k - 1) * 0.55 * (1 - Math.max(0, u) * 0.45), u < 0 ? 6.0 : 6.0 - 4.4 * u * u, -1.0); o.rotation.set(t * 2.2 + k, t * 1.6, k); });
    this.crucible.rotation.z = -0.95 * pour; this.crucible.position.set(X[0] + 0.62 + 0.78 * pour, 2.0 + 0.45 * pour, -1.0); this.melt.visible = melted;
    this.melt.position.y = 1.35 + (s === "melt" ? 0.42 * seg(t, CUE.drops[0] + 0.6, CUE.meltDone - CUE.drops[0]) - 0.3 * pour : 0.4);
    const mk = s === "melt" ? 0.35 + 0.65 * seg(t, CUE.drops[2], 0.8) : 0.8, fl = 1 + 0.05 * Math.sin(t * 11); (this.melt.material as THREE.MeshBasicMaterial).color.setRGB(1.3 * mk * fl, 0.3 * mk * fl, 0.02);
    const st = s === "melt" && pour > 0.72; this.stream.visible = st; if (st) { const g = seg(t, CUE.pour + 0.5, 0.25), y1 = 2.4 - 1.74 * g; this.stream.scale.set(1 + 0.08 * Math.sin(t * 19), 2.4 - y1 + 0.01, 1); this.stream.position.set(X[0] + 1.5, (2.4 + y1) / 2, -1.0); }
    this.mould.visible = s === "melt" ? t > CUE.pour + 0.7 : true; const mg = s === "melt" ? 1 : 0.25; (this.mould.material as THREE.MeshBasicMaterial).color.setRGB(1.25 * mg, 0.28 * mg, 0.02); this.mould.position.y = 0.6 + 0.06 * (s === "melt" ? seg(t, CUE.pour + 0.7, 1.2) : 1);
    // 2 mill
    const run = s === "mill" ? smooth((t - CUE.grind) / 0.6) : 1; this.wheel.rotation.z = -(s === "mill" ? 7 * Math.max(0, t - CUE.grind) * run : 5 * t);
    this.chunks.forEach((o, i) => { const u = s === "mill" ? (t - a - 0.1 - i * 0.2) / 0.55 : -1; o.visible = s === "mill" && u > -0.3 && u < 1; const uu = Math.max(0, u); o.position.set(X[1] - 0.1 + (i % 3 - 1) * 0.16, 5.4 - 2.25 * uu * uu, -0.9 + (i % 2 ? 0.1 : -0.1)); o.rotation.set(t * 3 + i, t * 2 + i, 0); });
    const pk = s === "mill" ? 0.12 + 0.88 * smooth((t - CUE.grind - 0.3) / 2.6) : after(id, "mill") ? 1 : 0.6; this.pile.scale.set(0.55 + 0.45 * pk, Math.max(0.05, pk), 0.55 + 0.45 * pk);
    this.trickle.visible = s === "mill" ? t > CUE.grind + 0.25 : false; { const y0 = 1.22, y1 = 0.535 + 0.4 * pk; this.trickle.scale.set(1 + 0.12 * Math.sin(t * 23), Math.max(0.02, y0 - y1), 1); this.trickle.position.set(X[1] + 1.66, (y0 + y1) / 2, -0.66); }
    // 3 press
    let al = 1, pr = 1, up = 0;
    if (s === "press") { al = seg(t, CUE.field, 0.7); pr = seg(t, CUE.pressed, 0.8); } else if (!after(id, "press")) { al = 0; pr = 0; }
    if (s === "formula") pr = 0.5 - 0.5 * Math.cos(Math.max(0, t - a) * 2.2);
    if (s === "trap") { const w = seg(t, CUE.wrong, 0.25) - seg(t, CUE.right - 0.1, 0.25); pr = 0.35 * (1 - w) * (1 - seg(t, CUE.right, 0.4)) + seg(t, CUE.right, 0.45); up = w * (0.62 + 0.28 * Math.abs(Math.sin((t - CUE.wrong) * 7))); al = 1 - 0.75 * w; }
    const H = 1.33 * (1 - 0.36 * pr) + 0.35 * up; this.ram.position.set(X[2], 1.095 + H + 0.08 + (s === "press" && t < CUE.pressed ? 0.35 : 0) * (1 - pr), -0.7 + 0.12);
    this.gr.forEach((g, i) => {
      const d = this.dummy, hop = up * 0.12 * Math.sin(t * 17 + i * 2.1); d.position.set(X[2] + g.x, 1.095 + 0.03 + (g.y * H) / 1.33 + Math.max(0, hop), -0.7 + g.z - 0.02);
      const shake = s === "press" && al < 0.99 && t > CUE.field - 0.5 ? 0.12 * Math.sin(t * 31 + i) : 0; let an = g.a > Math.PI ? g.a - 2 * Math.PI : g.a; an = an * (1 - al) + shake * (1 - al);
      d.rotation.set(0, g.b * (1 - al), an); d.scale.setScalar(1); d.updateMatrix(); this.grains.setMatrixAt(i, d.matrix); this.tips.setMatrixAt(i, d.matrix);
    });
    this.grains.instanceMatrix.needsUpdate = this.tips.instanceMatrix.needsUpdate = true;
    // 4 sinter + cut
    { const roll = s === "cut" ? seg(t, a + 0.1, Math.max(0.6, CUE.cuts[0][0] - 0.25 - a)) : 1, heat = s === "cut" ? 1 - clamp01((t - a - 0.5) / Math.max(0.6, CUE.cuts[0][0] - a - 0.3)) : 0.0;
      const c0 = s === "cut" ? seg(t, CUE.cuts[0][1], 0.3) : 1, c1 = s === "cut" ? seg(t, CUE.cuts[1][1], 0.3) : 1, cx = X[3] - 1.7 + 2.6 * roll;
      this.block.forEach((o, i) => { o.position.set(cx + (i - 1) * 0.48 + (i === 0 ? -0.13 * c0 : 0) + (i === 2 ? 0.13 * c1 : 0), 1.245, -0.4); if (i !== 1 || true) o.scale.x = 1.045 - 0.045 * (i === 0 ? c0 : i === 2 ? c1 : 1); const m = o.material as THREE.MeshLambertMaterial; m.color.setRGB(0.27 + 2.2 * heat, 0.31 + 0.55 * heat, 0.38 - 0.22 * heat); });
      const k = s === "cut" ? CUE.cuts.map(([p, q]) => seg(t, p - 0.25, 0.25) - seg(t, q - 0.08, 0.2)).reduce((x, y) => Math.max(x, y), 0) : 0;
      this.saw.position.set(s === "cut" ? cutX(t) : X[3] + 0.9, 2.45 - 0.84 * k, -0.4); this.saw.children.forEach((c) => { if (c.userData.a !== undefined) { const an = c.userData.a - t * 26; c.position.set(0, 0.36 * Math.cos(an), 0.36 * Math.sin(an)); c.rotation.x = an; } });
    }
    // 5 magnetizer
    { const [px, py, pz] = pieceAt(id, t); this.hand.position.set(px, py, pz); this.trolley.position.set(px, 5.82, pz); this.rod.scale.y = 5.72 - (py + 0.39); this.rod.position.set(px, (5.72 + py + 0.39) / 2, pz);
      const on = s === "magnetize" ? t >= CUE.flash : after(id, "magnetize"); this.lamp.material = on ? this.ok : this.off;
      const h = s === "magnetize" ? (t < CUE.flash ? 0.45 * seg(t, CUE.insert + 0.5, 0.6) * (0.6 + 0.4 * Math.sin(t * 38)) : Math.max(0, 1.6 - (t - CUE.flash) * 3.2)) : 0; this.halo.visible = h > 0.08; (this.halo.material as THREE.MeshBasicMaterial).color.setRGB(0.5 * h, 1.3 * h + 0.25, 2.6 * h + 0.9);
      this.nuts.forEach((o, i) => { const n = this.nutPose[i], u = s === "magnetize" ? clamp01((t - GRAB - n.d) / 0.17) ** 2 : on ? 1 : 0;
        o.position.set(n.p.x + (px + n.q.x - n.p.x) * u, n.p.y + (py + n.q.y - n.p.y) * u, n.p.z + (pz + n.q.z - n.p.z) * u); o.rotation.set(n.e.x * u, n.ry * (1 - u) + n.e.y * u, n.e.z * u); });
    }
    // 6 test
    { const go = s === "test" && t >= CUE.answer, u = go ? Math.min(3, (t - CUE.answer) / 0.62) : 0, i = Math.floor(u), f = i >= 3 ? 0 : smooth((u - i - 0.45) / 0.55); this.probe.position.x = X[5] - 0.35 + 0.62 * (i + f); this.probe.position.y = go && i < 3 ? 0.12 * Math.sin(Math.PI * f) : go ? 0 : 0.2;
      const near = go ? 1 - Math.sin(Math.PI * f) * 0.8 : 0; this.needle.rotation.z = 1.9 - 2.9 * near + 0.05 * Math.sin(t * 22) * near; this.tlamps.forEach((o, k) => { o.material = go && u > k + 0.12 ? this.ok : this.off; });
    }
  }
}
