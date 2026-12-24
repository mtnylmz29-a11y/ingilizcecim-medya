// 1453 Haliç set: Galata hill heightfield (north bank), the greased-log slipway over it, the boom chain across the
// harbour mouth on floating logs, Constantinople's sea walls + a domed church (south bank), Galata tower, the Sultan's
// tent, and the Ottoman galleys (kadırga). Coordinates follow the bridge template: the Golden Horn runs along x
// between z = -30 and 30, water at y = 0, quay tops at y = D0. The harbour mouth (chain) is at x = CHX: the fleet
// waits at x < CHX, the slipway lands the ships inside at x ~ 24.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house } from "./build";
import { ctex, rep, stoneHD, roofHD, beamHD, planksHD, grassHD, rng } from "./paint";
import { twoTone } from "./shade";
import { D0, V3 } from "./consts";

export const CHX = -60;

// ---------------- terrain ----------------
const g2 = (x: number, z: number, cx: number, cz: number, sx: number, sz: number) => Math.exp(-(((x - cx) / sx) ** 2 + ((z - cz) / sz) ** 2));
const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** ground height on the north bank (Galata hill); flat D0 on the quay and everywhere south */
export const groundY = (x: number, z: number) => {
  if (z < 36) return D0;
  const h = 30 * g2(x, z, -25, 125, 78, 60) + 12 * g2(x, z, 75, 105, 60, 50);
  return D0 + h * sm((z - 37) / 26);
};

/** the slipway: a smooth path from the fleet's beach (outside the chain) over the crest into the Horn */
const TRACK_XZ: [number, number][] = [[-98, 18], [-96, 40], [-84, 70], [-58, 100], [-25, 114], [4, 100], [20, 72], [25, 44], [26, 18]];
export const TRACK = new THREE.CatmullRomCurve3(TRACK_XZ.map(([x, z]) => V(x, z < 30 ? 0 : groundY(x, z) + 0.45, z)), false, "centripetal");
/** surface a keel rides on along the slipway: hill/quay, then the timber ramp that leaves the quay edge (z = 30), then afloat */
export const FLOAT_Y = -1.15, RAMP_K = 7 / 13;
const rideY = (x: number, z: number) => (z >= 30 ? groundY(x, z) + 0.55 : Math.max(FLOAT_Y, D0 + 0.55 - (30 - z) * RAMP_K));
/** ship pose on the slipway at u (0 = in the water outside, 1 = the track's end; past 1 it glides straight on, 1.07 = afloat
 *  inside): keel point, heading yaw, pitch. The hull rests on two points 5.5 m fore and aft and never sinks below the surface. */
export const trackPose = (u: number) => {
  const len = TRACK.getLength(), c = Math.max(0, Math.min(1, u)), p = TRACK.getPointAt(c), t = TRACK.getTangentAt(Math.max(0.001, Math.min(0.999, c)));
  const h = Math.hypot(t.x, t.z) || 1, fx = t.x / h, fz = t.z / h, over = Math.max(0, u - 1) * len;
  const x = p.x + fx * over, z = p.z + fz * over, r = 5.5;
  const a = rideY(x + fx * r, z + fz * r), b = rideY(x - fx * r, z - fz * r);
  return { x, y: Math.max((a + b) / 2, rideY(x, z)), z, yaw: Math.atan2(fx, fz), pitch: -Math.atan2(a - b, 2 * r) };
};

const flagCres = () => ctex("ottoFlag", 256, 160, (g) => { g.fillStyle = "#c0262b"; g.fillRect(0, 0, 256, 160); });

/** north bank heightfield (z 30..330, x -330..330), grass painted; a gravel band along the slipway */
const hillGeo = () => {
  const nx = 165, nz = 75, x0 = -330, x1 = 330, z0 = 30, z1 = 330;
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2;
    p.setXYZ(i, x, groundY(x, z), z);
    uv.setXY(i, x / 8, z / 8);
  }
  g.computeVertexNormals();
  return g;
};

// ---------------- the slipway: greased logs across the path + two guide beams ----------------
export const slipLogs = (b: Batch) => {
  const greased = twoTone(new THREE.MeshPhongMaterial({ color: "#8a5a34", specular: "#fff1c8", shininess: 55 }), 0.15);
  const L = TRACK.getLength(), n = Math.floor(L / 1.25), cyl = new THREE.CylinderGeometry(0.22, 0.22, 4.6, 10);
  cyl.rotateZ(Math.PI / 2);
  for (let i = 0; i < n; i++) {
    const u = i / n, pt = TRACK.getPointAt(u);
    if (pt.z < 36.6) continue;
    const t = TRACK.getTangentAt(u), yaw = Math.atan2(t.x, t.z), y = groundY(pt.x, pt.z) + 0.24;
    b.add(cyl, greased, new THREE.Matrix4().compose(V(pt.x, y, pt.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), V(1, 1, 1)));
  }
  // a packed-earth strip under the logs: ONE ribbon draped over the hill (separate flat tiles stuck out of the slope as black outlines)
  const dirt = lam("slipDirt", () => ({ color: "#b89466", side: THREE.DoubleSide }));
  const pos: number[] = [], idx: number[] = [], nn = 220, mm = 6; let rows = 0;
  for (let i = 0; i <= nn; i++) {
    const pt = TRACK.getPointAt(i / nn); if (pt.z < 37) continue;
    const t = TRACK.getTangentAt(i / nn), h = Math.hypot(t.x, t.z) || 1;
    for (let k = 0; k <= mm; k++) { const o = (k / mm - 0.5) * 6, x = pt.x + (t.z / h) * o, z = pt.z - (t.x / h) * o; pos.push(x, groundY(x, z) + 0.09, z); }
    if (rows++) for (let k = 0; k < mm; k++) { const q = (rows - 1) * (mm + 1) + k, r = q - (mm + 1); idx.push(r, q, q + 1, r, q + 1, r + 1); }
  }
  const rib = new THREE.BufferGeometry(); rib.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); rib.setIndex(idx); rib.computeVertexNormals();
  const nr = rib.attributes.normal as THREE.BufferAttribute; if (nr.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; rib.setIndex(idx); rib.computeVertexNormals(); }
  b.add(rib, dirt);
  // timber launching ramps from the quay edge down into the water (inside the Horn, and the fleet's beach outside the chain)
  const plank = lam("rampWood", () => ({ map: rep(planksHD(), 1, 2) })), len = 15.5, ang = Math.atan(RAMP_K);
  for (const x of [TRACK_XZ[8][0], TRACK_XZ[0][0]]) {
    const at = (s: number, dy: number, dx = 0) => new THREE.Matrix4().compose(V(x + dx, D0 + 0.05 - s * Math.sin(ang) + dy * Math.cos(ang), 30.4 - s * Math.cos(ang) + dy * -Math.sin(ang)), new THREE.Quaternion().setFromEuler(new THREE.Euler(-ang, 0, 0)), V(1, 1, 1));
    b.add(new THREE.BoxGeometry(6.4, 0.3, len), plank, at(len / 2, -0.15));
    for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.35, 0.45, len), plank, at(len / 2, 0.15, s * 3.05));
    for (let s = 0.7; s < len; s += 1.25) b.add(cyl, greased, at(s, 0.2));
    for (let z = 32; z < 36.5; z += 1.25) b.add(cyl, greased, new THREE.Matrix4().makeTranslation(x, D0 + 0.24, z));
  }
};

// ---------------- the boom chain on floating logs ----------------
export const CHAIN_PTS = (): THREE.Vector3[] => Array.from({ length: 81 }, (_, i) => { const z = -32 + i * 0.8; return V(CHX, 0.42 + 0.05 * Math.sin(i * 0.9), z); });
export const chainFloats = (b: Batch) => {
  const wood = lam("floatLog", () => ({ map: beamHD() }));
  const cyl = new THREE.CylinderGeometry(0.42, 0.42, 3.2, 12); cyl.rotateX(Math.PI / 2);
  for (let z = -29; z <= 29; z += 3.6) b.add(cyl, wood, new THREE.Matrix4().makeTranslation(CHX, 0.12, z));
  // anchor towers at both ends (Kentenarion on the city side, the Galata end)
  const st = lam("wallStone", () => ({ map: stoneHD("wallStoneHD", ["#d9c4a2", "#cdb592", "#e0ccab", "#c4ab88"], "#9a8466") }));
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(CHX - 3.5, 0, s * 33 - 3.5), V(CHX + 3.5, D0 + 13, s * 33 + 3.5), 3), st);
    for (let k = -1; k <= 1; k += 2) for (let j = -1; j <= 1; j += 2)
      b.add(boxGeo(V(CHX + k * 2.6 - 0.8, D0 + 13, s * 33 + j * 2.6 - 0.8), V(CHX + k * 2.6 + 0.8, D0 + 14.4, s * 33 + j * 2.6 + 0.8), 1), st);
  }
};

// ---------------- Constantinople: sea wall with towers, houses, a great dome ----------------
const WALL_Z = -33.5;
export const WALK_Y = D0 + 9.12;
export const cityWalls = (b: Batch) => {
  const st = lam("wallStone", () => ({ map: stoneHD("wallStoneHD", ["#d9c4a2", "#cdb592", "#e0ccab", "#c4ab88"], "#9a8466") }));
  const brickBand = lam("wallBrick", () => ({ color: "#b8644a" }));
  // curtain wall 9 m over the quay, crenellations, a red brick course (Byzantine banding)
  b.add(boxGeo(V(-330, D0 - 0.5, WALL_Z - 2.2), V(330, D0 + 9, WALL_Z + 0.4), 3), st);
  b.add(boxGeo(V(-330, D0 + 4.2, WALL_Z + 0.4), V(330, D0 + 4.8, WALL_Z + 0.45)), brickBand);
  for (let x = -330; x < 330; x += 2.4) b.add(boxGeo(V(x, D0 + 9, WALL_Z - 0.1), V(x + 1.3, D0 + 10.3, WALL_Z + 0.4), 1), st);
  // walkway behind the parapet where the guards stand
  // (its top must stay clear of the wall's own top face at D0 + 9: coplanar faces flickered frame to frame)
  b.add(boxGeo(V(-330, D0 + 8.95, WALL_Z - 2.25), V(330, WALK_Y, WALL_Z - 0.1), 2.2), lam("walkway", () => ({ map: stoneHD("walkHD", ["#d9c4a2", "#cfb994", "#e0ccab", "#c9b08a"], "#a8926e") })));
  for (let x = -300; x <= 300; x += 36) {
    b.add(boxGeo(V(x - 3.6, D0 - 0.5, WALL_Z - 4.5), V(x + 3.6, D0 + 14, WALL_Z + 1.6), 3), st);
    b.add(boxGeo(V(x - 3.62, D0 + 7.2, WALL_Z + 1.6), V(x + 3.62, D0 + 7.8, WALL_Z + 1.65)), brickBand);
    for (let k = -3; k <= 3; k += 2) b.add(boxGeo(V(x + k * 1.0 - 0.45, D0 + 14, WALL_Z + 1.0), V(x + k * 1.0 + 0.45, D0 + 15.2, WALL_Z + 1.6), 1), st);
  }
};
export const city = (b: Batch) => {
  const r = rng(29);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  for (const zf of [44, 58, 72, 88, 104]) {
    let x = -150 + r() * 6;
    while (x < 150) {
      const w = pick([7, 9]), hgt = pick([7, 8.4, 9.8]), cx = x + w / 2, cz = -(zf + r() * 3);
      if (Math.hypot(cx - 20, cz + 92) > 26 && r() > 0.12) house(b, cx, cz, 0, w, 8, hgt + (zf - 40) * 0.06, Math.floor(r() * 8), D0 + (zf - 44) * 0.12);
      x += w + 0.6 + r() * 2.5;
    }
  }
  // the great domed church on the city's hill (generic Byzantine dome on a drum, four half-domes, buttress towers)
  const plaster = lam("domeWall", () => ({ map: stoneHD("domeWallHD", ["#e8c9a0", "#e0bf94", "#edd2ab", "#d9b78b"], "#b8936a") }));
  const lead = twoTone(new THREE.MeshPhongMaterial({ color: "#8d98a6", specular: "#cfd6de", shininess: 40 }), 0.15);
  const y0 = D0 + 7.2, cx = 20, cz = -92;
  b.add(boxGeo(V(cx - 22, y0 - 7.2, cz - 18), V(cx + 22, y0 + 14, cz + 18), 4), plaster);
  b.add(new THREE.CylinderGeometry(12.5, 12.5, 5, 40), plaster, new THREE.Matrix4().makeTranslation(cx, y0 + 16.5, cz));
  b.add(new THREE.SphereGeometry(12.8, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), lead, new THREE.Matrix4().compose(V(cx, y0 + 19, cz), new THREE.Quaternion(), V(1, 0.62, 1)));
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(9, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), lead, new THREE.Matrix4().compose(V(cx + s * 15, y0 + 14, cz), new THREE.Quaternion(), V(1, 0.55, 1)));
  for (const [dx, dz] of [[-20, 16], [20, 16], [-20, -16], [20, -16]]) b.add(boxGeo(V(cx + dx - 2.4, y0 - 7.2, cz + dz - 2.4), V(cx + dx + 2.4, y0 + 18, cz + dz + 2.4), 2), plaster);
};

// ---------------- Galata: the tower (stood since 1348) and a few houses on the eastern slope ----------------
export const galata = (b: Batch) => {
  const st = lam("galataStone", () => ({ map: stoneHD("galataHD", ["#d8cbb5", "#cdbfa7", "#e1d5c0", "#c2b49b"], "#9c8f7a") }));
  const x = 78, z = 92, y = groundY(x, z);
  b.add(new THREE.CylinderGeometry(5.2, 6, 34, 32), st, new THREE.Matrix4().makeTranslation(x, y + 17, z));
  b.add(new THREE.CylinderGeometry(6.4, 6.4, 1.4, 32), st, new THREE.Matrix4().makeTranslation(x, y + 34.7, z));
  b.add(new THREE.ConeGeometry(6.6, 13, 32), lam("galataRoof", () => ({ map: roofHD("#8f97a8", true) })), new THREE.Matrix4().makeTranslation(x, y + 41.9, z));
  const r = rng(41);
  for (let i = 0; i < 26; i++) {
    const hx = 48 + r() * 80, hz = 48 + r() * 60;
    if (Math.hypot(hx - x, hz - z) < 11) continue;
    house(b, hx, hz, Math.PI + (r() - 0.5) * 0.3, 7, 8, 7 + r() * 3, Math.floor(r() * 8), groundY(hx, hz) - 0.4);
  }
};

// ---------------- the Sultan's tent (otağ) on the crest beside the slipway ----------------
export const TENT: V3 = [-12, 0, 134];
export const tent = (b: Batch) => {
  const [x, , z] = TENT, y = groundY(x, z);
  // otağ: crimson cloth, narrow gold seams, a tulip medallion per panel, gold hem (no circus stripes)
  const cloth = lam("tentCloth", () => ({ map: ctex("tentOtag", 2048, 512, (g) => {
    g.fillStyle = "#a51f2c"; g.fillRect(0, 0, 2048, 512);
    for (let i = 0; i < 16; i++) {
      const x = i * 128 + 64;
      g.fillStyle = "#d8a83a"; g.fillRect(i * 128 - 4, 0, 8, 512);
      g.beginPath(); g.moveTo(x, 130); g.bezierCurveTo(x + 44, 190, x + 40, 260, x, 300); g.bezierCurveTo(x - 40, 260, x - 44, 190, x, 130); g.fill();
      g.fillStyle = "#a51f2c"; g.beginPath(); g.moveTo(x, 168); g.bezierCurveTo(x + 22, 205, x + 20, 250, x, 272); g.bezierCurveTo(x - 20, 250, x - 22, 205, x, 168); g.fill();
    }
    g.fillStyle = "#d8a83a"; g.fillRect(0, 452, 2048, 14); g.fillRect(0, 484, 2048, 28); g.fillRect(0, 26, 2048, 12);
  }), side: THREE.DoubleSide }));
  b.add(new THREE.CylinderGeometry(7, 7, 4.2, 32, 1, true), cloth, new THREE.Matrix4().makeTranslation(x, y + 2.1, z));
  b.add(new THREE.ConeGeometry(7.6, 4.4, 32, 1, true), cloth, new THREE.Matrix4().makeTranslation(x, y + 6.4, z));
  b.add(new THREE.CylinderGeometry(0.12, 0.12, 2.4), lam("gold", () => ({ color: "#d8a83a" })), new THREE.Matrix4().makeTranslation(x, y + 9.4, z));
  // map table in front of the open side
  const wood = lam("tableWood", () => ({ map: rep(planksHD(), 0.4, 0.4) }));
  b.add(boxGeo(V(x - 1.3, y + 0.95, z - 13.3), V(x + 1.3, y + 1.05, z - 11.7)), wood);
  for (const [dx, dz] of [[-1.1, -13.1], [1.1, -13.1], [-1.1, -11.9], [1.1, -11.9]]) b.add(boxGeo(V(x + dx - 0.06, y, z + dz - 0.06), V(x + dx + 0.06, y + 0.95, z + dz + 0.06)), wood);
};
/** the parchment map on the table (unlit, so it reads in any light) */
export const mapCard = () => {
  const t = ctex("mapCard", 512, 320, (g) => {
    g.fillStyle = "#ecd9ab"; g.fillRect(0, 0, 512, 320);
    g.strokeStyle = "#6a4a2a"; g.lineWidth = 6; g.strokeRect(8, 8, 496, 304);
    g.fillStyle = "#7fb0d6"; g.beginPath(); g.moveTo(0, 170); g.bezierCurveTo(160, 150, 300, 175, 512, 120); g.lineTo(512, 165); g.bezierCurveTo(300, 215, 160, 195, 0, 215); g.fill();
    g.fillRect(0, 170, 70, 150);
    g.fillStyle = "#a9c98a"; g.beginPath(); g.ellipse(250, 90, 150, 55, 0, 0, 7); g.fill();
    g.strokeStyle = "#c0352f"; g.lineWidth = 9; g.setLineDash([18, 10]); g.beginPath(); g.moveTo(40, 165); g.bezierCurveTo(120, 40, 330, 40, 380, 160); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#c0352f"; g.beginPath(); g.moveTo(380, 172); g.lineTo(364, 140); g.lineTo(396, 142); g.fill();
    g.strokeStyle = "#3a3a3a"; g.lineWidth = 5; g.beginPath(); g.moveTo(70, 170); g.lineTo(70, 210); g.stroke();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.375), new THREE.MeshBasicMaterial({ map: t, color: 0xe8e8e8 }));
  m.rotation.x = -Math.PI / 2;
  const [x, , z] = TENT;
  m.position.set(x, groundY(x, z) + 1.07, z - 12.5);
  return m;
};

// ---------------- galleys ----------------
/** a kadırga: lofted hull (deck edge -> bilge -> keel), raised stern deck, mast with a lateen yard and sail, oars,
 *  red pennant. Local frame: bow toward +z, keel at y = 0, length 18 m. */
export const makeShip = (seed: number) => {
  const grp = new THREE.Group();
  const L = 18, W = 2.3, D = 2.0, N = 24;
  const half = (u: number) => W * Math.sin(Math.PI * Math.min(1, Math.max(0.0001, u))) ** 0.55;
  const pos: number[] = [], uvs: number[] = [], idx: number[] = [];
  const ring = (u: number): [number, number][] => { const w = half(u); return [[-w, D], [-0.85 * w, D * 0.45], [0, 0], [0.85 * w, D * 0.45], [w, D]]; };
  for (let i = 0; i <= N; i++) {
    const u = i / N, z = (u - 0.5) * L, sh = 0.5 * (2 * u - 1) ** 4; // sheer: ends rise 0.5 m
    ring(u).forEach(([x, y], k) => { pos.push(x, y + sh, z); uvs.push(z / 3, k / 4); });
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, c = (i + 1) * 5 + k; idx.push(a, c, c + 1, a, c + 1, a + 1); }
  const hull = new THREE.BufferGeometry();
  hull.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); hull.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  hull.setIndex(idx); hull.computeVertexNormals();
  const hullM = lam("hullWood" + (seed % 2), () => ({ map: rep(beamHD(), 1, 1), color: seed % 2 ? "#c98a55" : "#b07448", side: THREE.DoubleSide }));
  const deckM = lam("deckWood", () => ({ map: rep(planksHD(), 0.15, 0.4) }));
  const red = lam("shipRed", () => ({ color: "#b8323a" })), gold = lam("gold", () => ({ color: "#d8a83a" }));
  const add = (g: THREE.BufferGeometry, m: THREE.Material, mx?: THREE.Matrix4) => { const o = new THREE.Mesh(g, m); if (mx) o.applyMatrix4(mx); o.castShadow = true; o.receiveShadow = true; grp.add(o); return o; };
  add(hull, hullM);
  // deck: outline of the deck edge
  const dk: number[] = [];
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N, z0 = (u0 - 0.5) * L, z1 = (u1 - 0.5) * L, w0 = half(u0), w1 = half(u1), y0 = D - 0.12 + 0.5 * (2 * u0 - 1) ** 4, y1 = D - 0.12 + 0.5 * (2 * u1 - 1) ** 4;
    dk.push(-w0, y0, z0, w1, y1, z1, w0, y0, z0, -w0, y0, z0, -w1, y1, z1, w1, y1, z1); // counter-clockwise from above (it was culled: ships looked full of water)
  }
  const deck = new THREE.BufferGeometry(); deck.setAttribute("position", new THREE.Float32BufferAttribute(dk, 3));
  const duv: number[] = []; for (let i = 0; i < dk.length; i += 3) duv.push(dk[i] / 1.5, dk[i + 2] / 3);
  deck.setAttribute("uv", new THREE.Float32BufferAttribute(duv, 2));
  deck.computeVertexNormals(); add(deck, deckM);
  // red gunwale stripe (thin boxes along both sides)
  for (let i = 1; i < N - 1; i++) for (const s of [-1, 1]) {
    const u = (i + 0.5) / N, z = (u - 0.5) * L, w = half(u), y = D - 0.18 + 0.5 * (2 * u - 1) ** 4;
    add(new THREE.BoxGeometry(0.12, 0.26, L / N + 0.05), red, new THREE.Matrix4().makeTranslation(s * (w + 0.02), y, z));
  }
  // stern castle
  add(new THREE.BoxGeometry(3.4, 1.3, 3.2), hullM, new THREE.Matrix4().makeTranslation(0, D + 0.75, -L / 2 + 2.6));
  add(new THREE.BoxGeometry(3.6, 0.15, 3.4), red, new THREE.Matrix4().makeTranslation(0, D + 1.45, -L / 2 + 2.6));
  // oars (10 a side), dipping toward the water
  const oar = new THREE.BoxGeometry(0.09, 0.09, 4.4), oars = new THREE.Group(); oars.name = "oars"; grp.add(oars);
  for (let k = 0; k < 10; k++) for (const s of [-1, 1]) {
    const z = -5 + k * 1.15, w = half(z / L + 0.5);
    const m = new THREE.Matrix4().compose(V(s * (w + 1.7), D - 0.9, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * Math.PI / 2, s * 0.42, "YXZ")), V(1, 1, 1));
    const o = new THREE.Mesh(oar, hullM); o.applyMatrix4(m); o.castShadow = true; oars.add(o);
  }
  // mast, lateen yard, sail
  const mastM = lam("mast", () => ({ color: "#7a4f33" }));
  add(new THREE.CylinderGeometry(0.16, 0.2, 11, 10), mastM, new THREE.Matrix4().makeTranslation(0, D + 5.5, 2));
  const yardA = V(0, D + 2.5, 8.6), yardB = V(0, D + 13, -5.5);
  const yd = new THREE.CylinderGeometry(0.1, 0.1, yardA.distanceTo(yardB), 8);
  add(yd, mastM, new THREE.Matrix4().compose(yardA.clone().add(yardB).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), yardB.clone().sub(yardA).normalize()), V(1, 1, 1)));
  const sailT = ctex("sailCanvas", 256, 256, (g) => {
    g.fillStyle = "#f4ead2"; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(160,130,90,.55)"; g.lineWidth = 3; for (let x = 0; x < 256; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    g.fillStyle = "#c0352f"; g.fillRect(0, 0, 256, 26);
  });
  // sail: laced along the whole yard, belly in the middle, all of it sheeted to one clew
  const sA = yardA.clone().lerp(yardB, 0.03), sB = yardA.clone().lerp(yardB, 0.97), sC = V(0.9, D + 1.2, -4.6), nS = 28, nR = 20;
  const sp: number[] = [], su: number[] = [], si: number[] = [];
  for (let i = 0; i <= nS; i++) for (let k = 0; k <= nR; k++) {
    const s = i / nS, r = k / nR, q = sA.clone().lerp(sB, s).lerp(sC, r);
    q.x += 0.14 * (1 - r) + 0.75 * Math.sin(Math.PI * r) * Math.sin(Math.PI * s);
    sp.push(q.x, q.y, q.z); su.push(s, 1 - r);
    if (i < nS && k < nR) { const a = i * (nR + 1) + k, c = a + nR + 1; si.push(a, a + 1, c, a + 1, c + 1, c); }
  }
  const sail = new THREE.BufferGeometry();
  sail.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); sail.setAttribute("uv", new THREE.Float32BufferAttribute(su, 2)); sail.setIndex(si);
  sail.computeVertexNormals();
  add(sail, lam("sail", () => ({ map: sailT, side: THREE.DoubleSide })));
  // pennant at the masthead
  const pen = new THREE.PlaneGeometry(2.2, 0.7); pen.translate(-1.1, 0, 0); pen.rotateY(Math.PI / 2);
  add(pen, lam("pennant", () => ({ map: flagCres(), side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(0, D + 10.6, 2));
  add(new THREE.SphereGeometry(0.22, 10, 8), gold, new THREE.Matrix4().makeTranslation(0, D + 11.1, 2));
  return grp;
};
export const SHIP = { L: 18, D: 2.0 };

export const northBank = (b: Batch) => {
  b.add(hillGeo(), lam("grassHD", () => ({ map: grassHD() })));
};
