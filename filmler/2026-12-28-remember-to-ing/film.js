// Remember to mu, remember -ing mi? — ingilizcecim.com, 2026-12-28 (crayon-world motoru; dünya, sahneler ve kartlar bu filme ait)
// Kamera birisidir: lise son sınıf öğrencisinin gözü. Yalnızca elleri ve çanta askısı görünür; annesi telefonda ses.
// Sabah 07.50 apartman kapısı → öğlen 12.30 dershane sırası → kartlar (aynı kâğıtta, mum boya çerçeveli) → son: kilitli kapı.
// Zamanlama ses/zaman.json'dan gelir (satırların t0/t1'i ve kelimeler).
import * as THREE from 'three';
import { makeComp } from './engine/gl.js';
import * as C from './engine/crayon.js';
import { makeNPR, snap, shapes, silhouette, region, mesh, REG, REGM, RW, RH } from './engine/npr.js';
import { clamp, lerp, seg, eio, hash } from '/core/lib.js';

const W = 1080, H = 1920;
const PAPER = [0.957, 0.937, 0.890];
// Mum boya kutusu: çivit çizgi, krem, gri-mavi duvar, toprak kahve kapı, hardal, zeytin (+ ten, tuğla, gök, mor)
const P = { line: '#2c2f6b', cream: '#f1dcb0', wall: '#9db0c6', wall2: '#8ea3bd', earth: '#8a5a35', mustard: '#d9a23a', olive: '#8a8f3a', skin: '#f4c49a', brick: '#c8452f', sky: '#8cc3e8', white: '#ffffff', plum: '#8a4f8c', tile: '#e3c08d', wood: '#d9932f' };
// Dilbilgisi renk kodu (video boyunca sabit)
const G = { ozne: '#27408b', rem: '#e0701c', to: '#1f6fd1', ing: '#2f9a44', nes: '#8a3f9a', deg: '#f2c81e', degT: '#b88a00', x: '#d23b2f' };

// ───────── bölgeler (her biri bir çizim tarifi)
const R = {
  floor: region({ col: P.tile, p: .5, ang: .08, gap: 13, w: 13, ow: 6 }),
  wall: region({ col: P.wall, p: .5, ang: 1.25, gap: 13, w: 13, ow: 6 }),
  wall2: region({ col: P.wall2, p: .55, ang: 1.4, gap: 12, w: 13, ow: 7 }),
  ceil: region({ col: P.white, p: 0, nofill: 1, ow: 6 }),
  door: region({ col: P.earth, p: .85, ang: 1.5, gap: 9, w: 11, ow: 8, shade: 1 }),
  frame: region({ col: P.cream, p: .7, ang: .3, gap: 8, w: 10, ow: 7 }),
  brass: region({ col: P.mustard, p: .95, ang: .6, gap: 5, w: 7, ow: 6, shade: 1 }),
  plate: region({ col: P.white, p: 0, nofill: 1, ow: 5 }),
  mat: region({ col: P.olive, p: .8, ang: .9, gap: 8, w: 10, ow: 6 }),
  pot: region({ col: P.brick, p: .85, ang: .5, gap: 8, w: 10, ow: 7, shade: 1 }),
  leaf: region({ col: P.olive, p: .85, ang: .9, gap: 9, w: 11, ow: 7, shade: 1 }),
  shoe: region({ col: P.plum, p: .85, ang: .4, gap: 7, w: 9, ow: 6 }),
  sw: region({ col: P.white, p: 0, nofill: 1, ow: 5 }),
  lamp: region({ col: P.white, p: 0, nofill: 1, ow: 6 }),
  bulb: region({ col: '#f2d43a', p: .95, ang: .4, gap: 5, w: 7, ow: 5 }),
  // dershane
  wood: region({ col: P.wood, p: .6, ang: .15, gap: 11, w: 12, ow: 7, shade: 1 }),
  leg: region({ col: P.earth, p: .85, ang: 1.5, gap: 7, w: 9, ow: 6 }),
  chair: region({ col: P.earth, p: .7, ang: .4, gap: 9, w: 11, ow: 7, shade: 1 }),
  page: region({ col: P.white, p: 0, nofill: 1, ow: 5 }),
  pencil: region({ col: P.mustard, p: .95, ang: .2, gap: 4, w: 6, ow: 5 }),
  phone: region({ col: P.line, p: .9, ang: .6, gap: 6, w: 8, ow: 6 }),
  screen: region({ col: P.sky, p: .3, ang: .5, gap: 7, w: 9, ow: 4 }),
  board: region({ col: P.white, p: 0, nofill: 1, ow: 7 }),
  win: region({ col: P.sky, p: .45, ang: .7, gap: 11, w: 12, ow: 7, cross: 1 }),
  winf: region({ col: P.white, p: 0, nofill: 1, ow: 6 }),
  clock: region({ col: P.white, p: 0, nofill: 1, ow: 6 }),
  bag: region({ col: P.plum, p: .75, ang: .6, gap: 9, w: 11, ow: 7, shade: 1 }),
  // eller (ön plan)
  sleeve: region({ col: P.olive, p: .8, ang: .7, gap: 8, w: 10, ow: 9, grp: 'fg', shade: 1 }),
  hand: region({ col: P.skin, p: .75, ang: .5, gap: 7, w: 9, ow: 9, grp: 'fg', shade: 1 }),
  key: region({ col: P.mustard, p: .95, ang: .3, gap: 5, w: 7, ow: 6, grp: 'fg' }),
  strap: region({ col: P.plum, p: .85, ang: 1.3, gap: 7, w: 9, ow: 8, grp: 'fg' }),
  fgpen: region({ col: P.mustard, p: .95, ang: .2, gap: 4, w: 6, ow: 6, grp: 'fg' }),
};

let comp, N, scene, cam, LY, Z, L = {}, SC, DURV, WORLD = {}, ARM = {}, HANDS = {};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
const sph = (r, ...a) => new THREE.SphereGeometry(r, 24, 16, ...a);
const put = (m, x, y, z, parent = scene) => { m.position.set(x, y, z); parent.add(m); return m; };
const grp = (x, y, z, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const DX = 40;   // dershane dünyası x = 40'ta

// ───────── apartman koridoru (kapı z = -1'de, kamera +z'den bakar)
function buildCorridor() {
  const g = WORLD.cor = grp(0, 0, 0);
  put(mesh(box(2.8, .02, 7), R.floor), 0, -.01, 2.2, g);
  put(mesh(box(.05, 2.8, 7), R.wall), -1.4, 1.4, 2.2, g);
  put(mesh(box(.05, 2.8, 7), R.wall), 1.4, 1.4, 2.2, g);
  put(mesh(box(2.8, 2.8, .05), R.wall2), 0, 1.4, -1.03, g);
  put(mesh(box(2.8, .05, 7), R.ceil), 0, 2.8, 2.2, g);
  // kapı, kasa, kol, kilit, numara, gözetleme deliği
  put(mesh(box(.92, 2.02, .05), R.door), 0, 1.01, -.98, g);
  put(mesh(box(.08, 2.12, .07), R.frame), -.5, 1.06, -.985, g); put(mesh(box(.08, 2.12, .07), R.frame), .5, 1.06, -.985, g);
  put(mesh(box(1.08, .08, .07), R.frame), 0, 2.1, -.985, g);
  put(mesh(box(.07, .2, .02), R.brass), .34, .98, -.95, g);          // kol plakası
  put(mesh(box(.16, .028, .035), R.brass), .28, 1.03, -.925, g);      // kol
  const lk = put(mesh(cyl(.024, .024, .03, 16), R.brass), .34, .91, -.94, g); lk.rotation.x = Math.PI / 2;   // kilit göbeği
  WORLD.lock = new THREE.Vector3(.34, .91, -.92);
  put(mesh(box(.16, .1, .01), R.plate), 0, 1.66, -.95, g);
  const pe = put(mesh(cyl(.014, .014, .02, 12), R.brass), 0, 1.5, -.95, g); pe.rotation.x = Math.PI / 2;
  put(mesh(box(.9, .015, .5), R.mat), 0, .008, -.55, g);
  // saksı + bitki, ayakkabılar, ışık düğmesi, tavan lambası
  put(mesh(cyl(.14, .1, .3, 18), R.pot), -1.08, .15, -.62, g);
  for (const [dx, dy, dz, r] of [[0, .48, 0, .2], [-.08, .62, .04, .14], [.09, .6, -.03, .15]]) put(mesh(sph(r), R.leaf), -1.08 + dx, dy, -.62 + dz, g);
  put(mesh(box(.11, .07, .26), R.shoe), .92, .035, -.62, g); put(mesh(box(.11, .07, .26), R.shoe), 1.06, .035, -.58, g);
  const sw = put(mesh(box(.012, .13, .09), R.sw), 1.37, 1.15, -.55, g);
  WORLD.bulbOn = put(mesh(sph(.09), R.bulb), 0, 2.6, .5, g);
  put(mesh(cyl(.16, .25, .16, 20, 1, true), R.lamp, THREE.DoubleSide), 0, 2.66, .5, g);
  put(mesh(cyl(.01, .01, .1, 6), R.lamp), 0, 2.76, .5, g);
  // yan duvarda komşu kapısı (uzakta)
  put(mesh(box(.05, 2.0, .9), R.door), -1.37, 1.0, 2.6, g);
  put(mesh(box(.06, .03, .14), R.brass), -1.34, 1.0, 2.3, g);
}

// ───────── dershane sırası (öğlen)
function buildDesk() {
  const g = WORLD.desk = grp(DX, 0, 0);
  put(mesh(box(7, .02, 7), R.floor), 0, -.01, -.5, g);
  put(mesh(box(7, 3, .05), R.wall2), 0, 1.5, -3.2, g);
  put(mesh(box(.05, 3, 7), R.wall), -2.6, 1.5, -.5, g);
  // pencere (gök), tahta, saat
  put(mesh(box(1.1, .9, .02), R.win), -1.3, 1.65, -3.16, g);
  for (const [x, y, w, h] of [[-1.3, 2.12, 1.18, .06], [-1.3, 1.18, 1.18, .06], [-1.88, 1.65, .06, 1], [-.72, 1.65, .06, 1], [-1.3, 1.65, .04, .9]]) put(mesh(box(w, h, .04), R.winf), x, y, -3.14, g);
  put(mesh(box(1.7, .85, .03), R.board), .75, 1.6, -3.15, g);
  const ck = put(mesh(cyl(.16, .16, .03, 28), R.clock), 1.95, 2.25, -3.15, g); ck.rotation.x = Math.PI / 2;
  WORLD.clockC = new THREE.Vector3(DX + 1.95, 2.25, -3.13);
  WORLD.boardC = new THREE.Vector3(DX + .75, 1.6, -3.13);
  // sıralar ve sandalyeler
  const desk = (x, z, ours) => {
    put(mesh(box(1.2, .04, .6), R.wood), x, .74, z, g);
    for (const sx of [-.55, .55]) for (const sz of [-.25, .25]) put(mesh(box(.04, .72, .04), R.leg), x + sx, .36, z + sz, g);
    if (!ours) { put(mesh(box(.42, .04, .4), R.chair), x, .45, z + .55, g); put(mesh(box(.42, .4, .04), R.chair), x, .7, z + .76, g); for (const sx of [-.18, .18]) put(mesh(box(.03, .45, .03), R.leg), x + sx, .22, z + .55, g); }
  };
  desk(0, 0, true); desk(0, -1.35); desk(-1.45, -1.35); desk(1.45, -1.35); desk(-1.45, 0);
  put(mesh(box(.32, .3, .16), R.bag), -1.2, .9, -1.7, g);   // öndeki sırada bir çanta
  // açık defter, kalem, telefon
  const nb = grp(-.06, .765, .04, g); nb.rotation.y = .08;
  put(mesh(box(.21, .008, .29), R.page), -.108, 0, 0, nb); put(mesh(box(.21, .008, .29), R.page), .108, 0, 0, nb);
  WORLD.nb = nb;
  const ph = WORLD.phone = grp(.27, .766, .2, g); ph.rotation.y = -.18;
  put(mesh(box(.1, .012, .2), R.phone), 0, 0, 0, ph);
  put(mesh(box(.086, .004, .175), R.screen), 0, .008, 0, ph);
}

// ───────── eller: sağ kol (anahtar), sol kol (masada), çanta askısı (kameraya bağlı)
function buildArm(withKey) {
  const a = grp(0, 0, 0);
  const sl = put(mesh(cyl(.05, .062, .9, 14), R.sleeve), 0, 0, .49, a); sl.rotation.x = Math.PI / 2;
  const cuff = put(mesh(cyl(.054, .054, .04, 14), R.sleeve), 0, 0, .05, a); cuff.rotation.x = Math.PI / 2;
  const hd = put(mesh(sph(.05), R.hand), 0, 0, -.015, a); hd.scale.set(1.0, .62, 1.25);
  const th = put(mesh(new THREE.CapsuleGeometry(.014, .04, 4, 8), R.hand), -.045, .005, -.03, a); th.rotation.set(Math.PI / 2, 0, .5);
  for (let i = 0; i < 4; i++) { const f = put(mesh(new THREE.CapsuleGeometry(.0105, .045, 4, 8), R.hand), -.026 + i * .017, -.006, -.075, a); f.rotation.x = Math.PI / 2 + .25; }
  if (withKey) {
    const k = a.key = grp(-.005, 0, -.085, a);
    const bow = put(mesh(new THREE.TorusGeometry(.018, .006, 6, 16), R.key), 0, 0, 0, k);
    put(mesh(box(.007, .018, .06), R.key), 0, 0, -.045, k);
  }
  return a;
}
function buildHands() {
  ARM.key = buildArm(true);
  ARM.left = buildArm(false); ARM.right = buildArm(false);
  const pen = put(mesh(cyl(.0055, .0055, .16, 8), R.fgpen), .0, -.01, -.09, ARM.right); pen.rotation.set(Math.PI / 2, 0, 0); pen.rotation.z = .5;
  HANDS.strap = put(mesh(box(.05, .45, .02), R.strap), -.2, -.28, -.3, cam); HANDS.strap.rotation.set(-.2, 0, .32);
}

function build() {
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(60, W / H, .01, 200); scene.add(cam);
  buildCorridor(); buildDesk(); buildHands();
}

// ───────── zaman çizelgesi (zaman.json)
const T = id => L[id].t0, E = id => L[id].t1;
function plan() {
  SC = [
    ['open', 0], ['door', T('s02') - .35], ['desk', T('s04') - .35], ['q', T('s07') - .25], ['parts', T('s09') - .3],
    ['change', T('s12') - .9], ['quiz1', T('s19') - .3], ['quiz2', T('s22') - .3], ['sum', T('s25') - .3], ['end', E('s26') + .35],
  ];
}
const scene_ = t => { let s = SC[0]; for (const x of SC) if (t >= x[1]) s = x; return s; };
const nextStart = name => { const i = SC.findIndex(s => s[0] === name); return i + 1 < SC.length ? SC[i + 1][1] : DURV; };
// kelime zamanı: metindeki n. karakterin söylendiği an (zaman.json kelimelerinden orantılı)
function charTime(id, frac) {
  const l = L[id], k = l.kelimeler; if (!k || !k.length) return lerp(l.t0, l.t1, frac);
  const a = k[0].t0, b = Math.min(l.t1, k[k.length - 1].t1); return lerp(a, b, frac);
}
function wordAt(id, word) {   // metinde bir kelimenin başladığı an
  const m = L[id].metin, i = m.indexOf(word); return charTime(id, i < 0 ? 0 : i / m.length);
}

// ───────── kamera: view offset ile bakılan nokta ekranın istenen yüksekliğine (cy) düşer
function setCam(pos, look, fov, cy) {
  const Hv = 3840, oy = Hv / 2 - cy;
  const full = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * Hv / H) * 180 / Math.PI;
  cam.fov = full; cam.aspect = W / Hv; cam.setViewOffset(W, Hv, 0, oy, W, H); cam.updateProjectionMatrix();
  cam.position.set(...pos); cam.lookAt(...look);
}
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

// her sahnenin dünyası, kamerası ve kâğıt sınırı: mask = 'top' (dünya üstte), 'bot' (dünya altta), edge = sınır y
function pose(t, kapak) {
  const [name, t0] = scene_(t), t1 = nextStart(name), u = clamp((t - t0) / Math.max(.1, t1 - t0));
  const show = { cor: false, desk: false, key: false, left: false, right: false, strap: false };
  let m = { mask: 'bot', edge: 1560, blob: false };
  WORLD.bulbOn.visible = true;
  if (name === 'open') {
    show.cor = true; m = { mask: 'bot', edge: 1565 };
    setCam(mix([.05, 1.3, 3.6], [.05, 1.3, 3.0], eio(u)), [.1, 1.05, -1], 60, 1720);
  } else if (name === 'door') {   // sabah 07.50: kapıya yürür, sağ el anahtarı kilide sokar, tam dönmeden kesilir
    show.cor = show.key = show.strap = true; m = { mask: 'top', edge: 1300, blob: true };
    const w = eio(clamp((t - t0) / 1.6));
    const pos = mix([.0, 1.62, 3.2], [.1, 1.52, .78], w);
    const bob = Math.sin(t * 7.5) * .012 * (1 - w);
    setCam([pos[0], pos[1] + bob, pos[2]], mix([.05, 1.25, -1], [.2, 1.0, -1], w), 70, 700);
    // kol: aşağıdan girer (s03 başında), kilide gider, çevirmeye başlar
    const ta = T('s03') - .5, reach = eio(clamp((t - ta) / 1.3)), turn = eio(clamp((t - (ta + 1.6)) / 1.1)) * .8;
    const from = [.75, .85, .2], to = [WORLD.lock.x + .02, WORLD.lock.y + .01, WORLD.lock.z + .13];
    ARM.key.position.set(...mix(from, to, reach)); ARM.key.position.y -= .5 * (1 - reach) ** 2;
    ARM.key.rotation.set(.35 + .12 * (1 - reach), .75, -turn);
    show.key = t > ta - .2;
  } else if (name === 'desk') {   // öğlen 12.30: sıraya bakış, defter açık, telefon titrer
    show.desk = show.left = show.right = true; m = { mask: 'top', edge: 1300, blob: true };
    const w = eio(u);
    setCam(mix([DX + .12, 1.34, .82], [DX + .14, 1.28, .74], w), [DX + .12, .74, -.2], 62, 720);
    ARM.left.position.set(DX - .26, .79, .25); ARM.left.rotation.set(-.15, .35, .15);
    ARM.right.position.set(DX + .05, .8, .3); ARM.right.rotation.set(-.2, -.25, -.2);
    const ring = t < T('s06') - .2; WORLD.phone.position.x = .27 + (ring ? Math.sin(t * 70) * .002 : 0);
  } else if (name === 'quiz1') {
    show.desk = true;
    setCam([DX + .6, 1.3, 1.6], [DX + .2, 1.0, -1.2], 60, 1745 - 40 * eio(u));
  } else if (name === 'quiz2') {   // çıkarken ışık: lamba ve düğme
    show.cor = true; WORLD.bulbOn.visible = t < E('s23') + .6;
    setCam([.35, 1.35, 2.7], [0, 2.5, .5], 64, 1745);
  } else if (name === 'end') {   // son: kâğıttan geri çekilir, kilitli kapı son kez
    show.cor = true; m = { mask: 'top', edge: 1300, blob: false };
    setCam(mix([.12, 1.5, .5], [.05, 1.55, 3.9], eio(clamp((t - t0) / 2.4))), [.12, 1.1, -1], 58, 720);
  } else {   // kart ekranları: altta koridor şeridi (q donar)
    show.cor = true;
    const tt = name === 'q' ? t0 : t;
    setCam([.15 + .1 * Math.sin(tt * .2), 1.25, 2.9], [.2, 1.05, -1], 64, 1700);
  }
  if (kapak) { m = { mask: 'top', edge: 1180, blob: false }; }
  WORLD.cor.visible = show.cor; WORLD.desk.visible = show.desk;
  ARM.key.visible = show.key; ARM.left.visible = show.left; ARM.right.visible = show.right; HANDS.strap.visible = show.strap;
  return { name, t0, t1, m };
}

// ───────── yardımcılar: proje, metin, kart, işaretler
const _v = new THREE.Vector3();
const proj = v => { _v.copy(v).project(cam); return _v.z < 1 ? [(_v.x * .5 + .5) * W, (.5 - _v.y * .5) * H] : null; };
const MC = document.createElement('canvas').getContext('2d');
const tw = (s, size) => { MC.font = `400 ${size}px "Patrick Hand"`; let w = 0; for (const c of [...s]) w += MC.measureText(c).width; return w; };
const rv = (t, a, d = .6) => Math.floor(clamp((t - a) / d) * 24) / 24;
function tx(s, x, y, o = {}) { return C.text(LY.tx, s, x, y, { font: 'Patrick Hand', size: o.size ?? 56, col: o.col ?? P.line, reveal: o.reveal ?? 1, seed: o.seed ?? (x * .37 + y * .11), align: o.align ?? 'center', stroke: o.stroke ?? Math.max(1.2, (o.size ?? 56) / 40) }); }
// renkli cümle: segs = [[metin, renk, vurgu]]; vurgu = arkasına sarı mum boya
function rich(segs, x, y, size, o = {}) {
  const ws = segs.map(s => tw(s[0], size)), tot = ws.reduce((a, b) => a + b, 0);
  let cx = o.align === 'left' ? x : x - tot / 2; const reveal = o.reveal ?? 1, n = segs.reduce((a, s) => a + s[0].length, 0); let used = 0;
  segs.forEach((s, i) => {
    const r = clamp((reveal * n - used) / s[0].length); used += s[0].length;
    if (s[2] && r > 0) hl(cx - 6, y - size * .72, cx + ws[i] * r + 6, y + size * .16, s[2], i * 3 + y);
    if (r > 0) tx(s[0], cx, y, { size, col: s[1] ?? P.line, reveal: r, align: 'left', seed: y * .3 + i * 7 });
    cx += ws[i];
  });
  return [x - (o.align === 'left' ? 0 : tot / 2), tot];
}
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function hl(x0, y0, x1, y1, col, seed) { C.fill(LY.hl, rect(x0, y0, x1, y1), { col, p: .55, ang: .15, gap: 8, w: 11, over: 4, seed, hand: 1 }); }
function frameBox(x0, y0, x1, y1, col = P.line, seed = 1, draw = 1, tint) {
  if (tint) C.fill(LY.hl, rect(x0, y0, x1, y1), { col: tint, p: .22, ang: .5, gap: 13, w: 14, over: 2, seed: seed + 5, hand: 1, draw });
  const pts = [[x0 + 4, y0 + 2], [lerp(x0, x1, .5), y0 - 3], [x1 - 3, y0 + 3], [x1 + 2, lerp(y0, y1, .5)], [x1 - 2, y1 - 2], [lerp(x0, x1, .5), y1 + 3], [x0 + 3, y1 - 3], [x0 - 2, lerp(y0, y1, .5)]];
  C.line(LY.tx, pts, { col, w: 6, p: .9, seed, closed: true, draw });
}
// parça kartı: renkli çerçeve + açık renkli dolgu + metin + altına görev
function chip(s, x, y, size, col, label, a, t, seed = 1) {
  const r = rv(t, a, .5); if (r <= 0) return 0;
  const w = tw(s, size) + 56;
  frameBox(x, y - size * 1.08, x + w, y + size * .45, col, seed, r, col);
  tx(s, x + w / 2, y, { size, col: P.line, reveal: r });
  if (label) tx(label, x + w / 2, y + size * .45 + 46, { size: Math.max(36, Math.round(size * .7)), col, reveal: rv(t, a + .3, .5) });
  return w;
}
function chipRow(items, y, size, t, gap = 16) {   // items: [metin, renk, görev, an]
  const ws = items.map(i => tw(i[0], size) + 56), tot = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let x = W / 2 - tot / 2; const xs = [];
  items.forEach((it, i) => { xs.push(x); chip(it[0], x, y, size, it[1], it[2], it[3], t, i * 11 + y); x += ws[i] + gap; });
  return xs.map((x0, i) => [x0, x0 + ws[i]]);
}
const ln = (pts, col, w = 7, seed = 3, draw = 1) => C.line(LY.tx, pts, { col, w, p: .92, seed, closed: false, draw });
function check(x, y, s, col, draw = 1, seed = 9) { ln([[x - s * .5, y], [x - s * .12, y + s * .4], [x + s * .6, y - s * .5]], col, Math.max(6, s * .14), seed, draw); }
function cross(x, y, s, col, draw = 1) { ln([[x - s / 2, y - s / 2], [x + s / 2, y + s / 2]], col, Math.max(6, s * .13), 21, clamp(draw * 2)); ln([[x + s / 2, y - s / 2], [x - s / 2, y + s / 2]], col, Math.max(6, s * .13), 23, clamp(draw * 2 - 1)); }
function arrow(x0, y, x1, col, seed = 5, draw = 1) {
  ln(C.bez([[x0, y], [lerp(x0, x1, .3), y - 18], [lerp(x0, x1, .7), y + 14], [x1, y]], 14), col, 6, seed, draw);
  const d = Math.sign(x1 - x0); if (draw > .9) { ln([[x1 - d * 26, y - 18], [x1, y], [x1 - d * 24, y + 20]], col, 6, seed + 1); }
}
// kapı karalaması (asma kilit: kapalı / açık / soru)
function doorDoodle(x, y, s, state, r = 1, seed = 40) {
  if (r <= 0) return;
  C.fill(LY.hl, rect(x - s * .42, y - s, x + s * .42, y + s * .05), { col: P.earth, p: .7, ang: 1.5, gap: 7, w: 9, over: 3, seed, hand: 1, draw: r });
  C.line(LY.tx, rect(x - s * .42, y - s, x + s * .42, y + s * .05), { col: P.line, w: 5, p: .9, seed, closed: true, draw: r });
  C.dab(LY.hl, x + s * .26, y - s * .48, s * .05, { col: P.mustard, p: .95, seed });
  const lx = x + s * .62, ly = y - s * .2, lw = s * .26;
  C.fill(LY.hl, rect(lx - lw / 2, ly - lw * .35, lx + lw / 2, ly + lw * .45), { col: P.mustard, p: .9, ang: .4, gap: 4, w: 6, over: 1, seed: seed + 2 });
  C.line(LY.tx, rect(lx - lw / 2, ly - lw * .35, lx + lw / 2, ly + lw * .45), { col: P.line, w: 4, p: .9, seed: seed + 3, closed: true });
  const open = state === 'open' ? lw * .45 : 0;
  ln(C.ellipse(lx - lw * .02 + (state === 'open' ? lw * .25 : 0), ly - lw * .35 - open * .4, lw * .32, lw * .42, 14, Math.PI, Math.PI * 2), P.line, 4.5, seed + 4);
  if (state === 'q') tx('?', x, y - s * .3, { size: Math.round(s * .7), col: '#ffffff', seed });
}
// el sıkışan iki kişi (anı)
function shake(x, y, s, r = 1) {
  if (r <= 0) return;
  for (const d of [-1, 1]) {
    const hx = x + d * s * .42;
    C.dab(LY.hl, hx, y - s * .78, s * .15, { col: P.skin, p: .8, seed: 60 + d });
    C.line(LY.tx, C.handCircle(hx, y - s * .78, s * .15, 61 + d), { col: P.line, w: 4.5, p: .9, seed: 62 + d, closed: true, draw: r });
    C.fill(LY.hl, [[hx - s * .17, y - s * .6], [hx + s * .17, y - s * .6], [hx + s * .2, y], [hx - s * .2, y]], { col: d < 0 ? P.olive : P.plum, p: .75, ang: .6, gap: 6, w: 8, over: 2, seed: 64 + d, hand: 1, draw: r });
    ln([[hx, y - s * .45], [x, y - s * .32]], P.line, 5, 66 + d, r);
  }
  C.dab(LY.hl, x, y - s * .32, s * .07, { col: P.skin, p: .9, seed: 69 });
}
// sayaç: üç çentik + büyük rakam
function counter(x, y, t, a, b) {
  if (t < a || t >= b) return;
  const k = Math.min(3, Math.floor((t - a) / ((b - a) / 3)) + 1);
  for (let i = 0; i < k; i++) ln([[x - 70 + i * 50, y - 30], [x - 60 + i * 50, y + 34]], P.line, 9, 80 + i, clamp((t - a - i * (b - a) / 3) / .3));
  tx(String(4 - k), x + 120, y + 30, { size: 110, col: P.mustard, seed: 90 + k });
}

// ───────── altyazı: kâğıdın alt şeridi (y ≈ 1420–1530), kelime zamanlarıyla öbek öbek
const RULES = w => {
  const s = w.toLowerCase().replace(/[^a-zçğıöşü'\-]/g, '');
  if (/^(remember|forget|forgot)/.test(s)) return G.rem;
  if (/^(locking|watching|meeting)/.test(s)) return G.ing;
  if (s === 'did' || s === "don't") return G.degT;
  return null;
};
let SUBS = [];
function buildSubs() {
  SUBS = [];
  for (const l of Z.satirlar) {
    let words = l.metin.split(' ');
    if (l.id === 's20') words = words.map(w => w === 'blank' ? '_____' : w);
    const groups = []; let cur = [];
    for (const w of words) { if (cur.length && (cur.join(' ') + ' ' + w).length > 25) { groups.push(cur); cur = []; } cur.push(w); if (/[.?!:]$/.test(w) && cur.join(' ').length > 12) { groups.push(cur); cur = []; } }
    if (cur.length) groups.push(cur);
    let pos = 0; const full = l.metin.length;
    groups.forEach(gp => { const a = charTime(l.id, pos / full); pos += gp.join(' ').length + 1; SUBS.push({ id: l.id, en: l.dil === 'en', words: gp, a }); });
  }
  SUBS.forEach((s, i) => { const nx = SUBS[i + 1]; const end = E(s.id) + .35; s.b = nx && nx.id === s.id ? nx.a : Math.min(end, nx ? nx.a : end); });
}
const WHO = { s03: 'Annem:', s05: 'Annem:', s06: 'Ben:' };
function subtitle(t) {
  const s = SUBS.find(x => t >= x.a && t < x.b); if (!s) return;
  const size = s.en ? 84 : 76, y = 1485;
  // İngilizce: to + fiil mavi; Türkçe satırlarda da anahtar kelimeler renkli
  const segs = []; let blueNext = false;
  s.words.forEach((w, i) => {
    let col = RULES(w);
    const bare = w.toLowerCase().replace(/[^a-z]/g, '');
    if (blueNext) { col = G.to; blueNext = false; }
    if (bare === 'to' && i + 1 <= s.words.length) { col = G.to; blueNext = s.en || /watch/.test(s.words[i + 1] || ''); }
    if (w.startsWith('_')) col = G.ing;
    segs.push([w + (i < s.words.length - 1 ? ' ' : ''), col ?? P.line]);
  });
  if (WHO[s.id] && s === SUBS.find(x => x.id === s.id)) segs.unshift([WHO[s.id] + ' ', P.plum]);
  rich(segs, W / 2, y, size, { reveal: rv(t, s.a, .35) });
}

// ───────── kartlar (sahneye göre)
const EN1 = [['I ', G.ozne], ['remember ', G.rem], ['to lock ', G.to], ['the door.', G.nes]];
const EN2 = [['I ', G.ozne], ['remember ', G.rem], ['locking ', G.ing], ['the door.', G.nes]];
function cards(t, S) {
  const { name, t0 } = S;
  if (name === 'open') {
    tx('Kapıyı kilitlediğimi hatırlıyorum.', W / 2, 430, { size: 64, reveal: rv(t, .3, 1.4) });
    ln([[170, 470], [910, 474]], P.mustard, 6, 7, rv(t, 1.6, .6));
    rich(EN1, W / 2, 650, 62, { reveal: rv(t, 2.2, 1.1) });
    rich(EN2, W / 2, 780, 62, { reveal: rv(t, 3.0, 1.1) });
    if (t > 4.2) tx('?', W / 2, 1020, { size: 190, col: P.mustard, reveal: rv(t, 4.2, .4) });
    tx('İkisi de doğru. Anlam aynı mı?', W / 2, 1130, { size: 46, col: P.plum, reveal: rv(t, wordAt('s01', 'Ama'), .8) });
  } else if (name === 'door' || name === 'desk') {
    const hour = name === 'door' ? '07.50' : '12.30';
    tx(hour, 210, 365, { size: 96, col: P.line, reveal: rv(t, t0 + .2, .5) });
    tx(name === 'door' ? 'sabah' : 'öğlen', 210, 430, { size: 44, col: P.plum, reveal: rv(t, t0 + .5, .4) });
    if (name === 'desk') {   // telefon ekranı yazısı (3D'den izdüşüm)
      const p = proj(new THREE.Vector3(DX + .27, .78, .2));
      if (p) { const ans = t > T('s06') - .2; C.text(LY.tx2, 'Annem', p[0], p[1] - 22, { font: 'Patrick Hand', size: 40, col: P.line, seed: 3 }); C.text(LY.tx2, ans ? '00:21' : 'arıyor', p[0], p[1] + 22, { font: 'Patrick Hand', size: 36, col: P.line, seed: 4 });
        if (!ans) for (const d of [-1, 1]) for (let k = 0; k < 2; k++) ln(C.ellipse(p[0] + d * (70 + k * 18), p[1] - 10, 14 + k * 10, 26 + k * 12, 10, d > 0 ? -.9 : Math.PI - .9, d > 0 ? .9 : Math.PI + .9), P.line, 4, 30 + k + d, (Math.floor(t * 6) % 2) ? 1 : .6); }
      // anı karalaması: sabahki anahtar dönüşü, kâğıdın köşesinde "klik"
      const a = wordAt('s06', 'I heard') - .2;
      if (t > a) { const r = rv(t, a, .7); doorDoodle(150, 590, 110, 'closed', r, 140); tx('klik', 300, 545, { size: 50, col: G.ing, reveal: rv(t, a + .5, .3) }); }
    }
  } else if (name === 'q') {
    const A = T('s07'), ans = T('s08');
    tx('Hangi cümlede kilitleme', 80, 345, { size: 68, align: 'left', reveal: rv(t, A, .6) });
    tx('zaten olmuş?', 80, 430, { size: 68, align: 'left', reveal: rv(t, A + .4, .5) });
    counter(830, 380, t, E('s07') + .1, ans);
    frameBox(60, 480, 1020, 890, P.line, 11, rv(t, t0, .4), P.cream);
    tx('07.50 · sabah', 110, 565, { size: 64, col: P.plum, align: 'left', reveal: rv(t, t0 + .2, .4) });
    rich([['Remember ', G.rem], ['to lock', G.to]], 110, 690, 100, { align: 'left', reveal: rv(t, t0 + .3, .6) });
    rich([['the door!', G.nes]], 110, 800, 100, { align: 'left', reveal: rv(t, t0 + .7, .5) });
    doorDoodle(878, 850, 170, 'open', rv(t, t0 + .5, .5), 150);
    frameBox(60, 920, 1020, 1330, P.line, 13, rv(t, t0 + .2, .4), P.cream);
    tx('12.30 · öğlen', 110, 1005, { size: 64, col: P.plum, align: 'left', reveal: rv(t, t0 + .4, .4) });
    rich([['I ', G.ozne], ['remember', G.rem]], 110, 1130, 100, { align: 'left', reveal: rv(t, t0 + .5, .6) });
    rich([['locking ', G.ing], ['it.', G.nes]], 110, 1240, 100, { align: 'left', reveal: rv(t, t0 + .9, .5) });
    doorDoodle(878, 1290, 170, t > ans ? 'closed' : 'open', rv(t, t0 + .7, .5), 160);
    if (t > ans) {
      tx('henüz yapılmadı', 520, 565, { size: 60, col: G.to, align: 'left', reveal: rv(t, wordAt('s08', 'Sabah'), .6) });
      cross(950, 560, 60, G.x, rv(t, wordAt('s08', 'Sabah') + .3, .4));
      tx('yapıldı → anı', 520, 1005, { size: 60, col: G.ing, align: 'left', reveal: rv(t, wordAt('s08', 'Öğlen'), .6) });
      check(955, 1000, 80, G.ing, rv(t, wordAt('s08', 'Öğlen') + .2, .4));
    }
  } else if (name === 'parts') {
    const a = T('s09') + .3, b = T('s10');
    chipRow([['Remember', G.rem, 'hatırlamak', a], ['to lock', G.to, 'yapılacak iş', a + .5]], 385, 100, t);
    tx('önce hatırla  →  sonra yap', W / 2, 590, { size: 66, col: G.to, reveal: rv(t, wordAt('s09', 'Önce'), .7) });
    const k1 = a + 1.3, k2 = b + 1.5;
    if (t > k1) { frameBox(70, 630, 1010, 790, G.to, 71, rv(t, k1, .4), '#dfeaf8'); rich([['remember ', G.rem], ['+ to + fiil', G.to]], W / 2, 700, 68, { reveal: rv(t, k1 + .2, .6) }); tx('= yapılacak işi unutmamak', W / 2, 765, { size: 58, reveal: rv(t, k1 + .5, .6) }); }
    chipRow([['remember', G.rem, 'hatırlamak', b + .2], ['locking', G.ing, 'yapılmış iş', b + .7]], 930, 100, t);
    tx('önce yap  →  sonra hatırla', W / 2, 1135, { size: 66, col: G.ing, reveal: rv(t, wordAt('s10', 'Önce'), .7) });
    if (t > k2) { frameBox(70, 1175, 1010, 1335, G.ing, 73, rv(t, k2, .4), '#e0f1e0'); rich([['remember ', G.rem], ['+ fiil-ing', G.ing]], W / 2, 1245, 68, { reveal: rv(t, k2 + .2, .6) }); tx('= yapılmış işi hatırlamak (anı)', W / 2, 1310, { size: 58, reveal: rv(t, k2 + .5, .6) }); }
  } else if (name === 'change') {
    const cT = wordAt('s15', 'Forget') - .15;
    const blk = (y0, a, lab, labCol, tint, seed) => { frameBox(60, y0, 1020, y0 + 470, P.line, seed, rv(t, a, .4), tint); tx(lab, 110, y0 + 88, { size: 66, col: labCol, align: 'left', reveal: rv(t, a + .1, .4) }); };
    if (t < cT) {
      const a = T('s12') - .7, b = T('s14') - .5;
      blk(275, a, 'Soru', P.plum, P.cream, 21);
      rich([['Did ', P.line, G.deg], ['you ', G.ozne], ['remember', G.rem]], 110, 480, 102, { align: 'left', reveal: rv(t, T('s12') - .1, .6) });
      rich([['to lock ', G.to], ['it?', G.nes]], 110, 590, 102, { align: 'left', reveal: rv(t, T('s12') + .3, .5) });
      doorDoodle(878, 690, 170, 'q', rv(t, T('s12') + .6, .5), 175);
      if (t > b) {
        blk(780, b, 'Olumsuz', P.plum, P.cream, 23);
        rich([['I ', G.ozne], ["don't ", P.line, G.deg], ['remember', G.rem]], 110, 985, 102, { align: 'left', reveal: rv(t, T('s14') - .1, .6) });
        rich([['locking ', G.ing], ['it.', G.nes]], 110, 1095, 102, { align: 'left', reveal: rv(t, T('s14') + .3, .5) });
        doorDoodle(878, 1200, 170, 'q', rv(t, T('s14') + .6, .5), 170);
        tx('kilitledim mi? emin değilim', 110, 1195, { size: 58, col: P.plum, align: 'left', reveal: rv(t, T('s15'), .6) });
      }
    } else {
      const d = wordAt('s17', 'kilitlemedim'), e = T('s18') - .6;
      blk(275, cT, 'forget de aynı', G.rem, P.cream, 25);
      rich([['I ', G.ozne], ['forgot ', G.rem, G.deg], ['to lock', G.to]], 110, 480, 102, { align: 'left', reveal: rv(t, T('s16') - .1, .6) });
      rich([['the door.', G.nes]], 110, 590, 102, { align: 'left', reveal: rv(t, T('s16') + .3, .5) });
      doorDoodle(878, 690, 170, 'open', rv(t, T('s16') + .6, .5), 180);
      if (t > d) { tx('= kilitlemedim', 110, 690, { size: 62, col: G.x, align: 'left', reveal: rv(t, d, .5) }); cross(570, 672, 54, G.x, rv(t, d + .3, .4)); }
      if (t > e) {
        blk(780, e, 'forget + -ing', G.rem, P.cream, 27);
        rich([["I'll ", G.ozne], ['never ', P.line], ['forget', G.rem, G.deg]], 110, 985, 102, { align: 'left', reveal: rv(t, T('s18') - .1, .6) });
        rich([['meeting ', G.ing], ['you.', G.nes]], 110, 1095, 102, { align: 'left', reveal: rv(t, T('s18') + .3, .5) });
        shake(860, 1245, 170, rv(t, T('s18') + .5, .8));
        tx('= bir anı', 110, 1195, { size: 62, col: G.ing, align: 'left', reveal: rv(t, T('s18') + 1, .4) });
      }
    }
  } else if (name === 'quiz1') {
    const ans = T('s21');
    tx('Sıra sende', W / 2, 335, { size: 66, col: P.plum, reveal: rv(t, t0 + .2, .4) });
    frameBox(60, 385, 1020, 770, P.line, 91, rv(t, t0 + .2, .4), P.cream);
    if (t < ans) rich([['I ', G.ozne], ['remember ', G.rem], ['_______', P.line]], W / 2, 525, 100, { reveal: rv(t, T('s19'), .6) });
    else rich([['I ', G.ozne], ['remember ', G.rem], ['watching', G.ing, G.deg]], W / 2, 525, 100);
    tx('this film when', W / 2, 635, { size: 100, reveal: rv(t, T('s19') + .4, .6) });
    tx('I was ten.', W / 2, 740, { size: 100, reveal: rv(t, T('s19') + .8, .6) });
    tx('a)  to watch', 150, 910, { size: 98, col: G.to, align: 'left', reveal: rv(t, wordAt('s19', 'to watch'), .4) });
    tx('b)  watching', 150, 1060, { size: 98, col: G.ing, align: 'left', reveal: rv(t, wordAt('s19', 'watching'), .4) });
    counter(W / 2 - 60, 1230, t, E('s20') + .1, ans);
    if (t > ans) {
      frameBox(110, 965, 800, 1105, G.ing, 95, rv(t, ans, .5), '#e0f1e0');
      check(900, 1040, 90, G.ing, rv(t, ans + .4, .3));
      cross(800, 890, 60, G.x, rv(t, ans + .5, .4));
      tx('izlemek geçmişte kaldı → anı', W / 2, 1250, { size: 60, col: G.ing, reveal: rv(t, wordAt('s21', 'Çünkü'), .7) });
    }
  } else if (name === 'quiz2') {
    const ans = T('s23');
    tx('Şimdi kendin kur', W / 2, 335, { size: 66, col: P.plum, reveal: rv(t, t0 + .2, .4) });
    frameBox(60, 385, 1020, 735, P.line, 97, rv(t, t0 + .2, .4), P.cream);
    tx('Çıkarken ışıkları', W / 2, 520, { size: 92, reveal: rv(t, T('s22') + .5, .8) });
    tx('kapatmayı unutma.', W / 2, 640, { size: 92, reveal: rv(t, T('s22') + 1.2, .8) });
    counter(W / 2 - 60, 880, t, E('s22') + .1, ans);
    if (t < ans) {   // büyük ampul çizimi: ışık yanık, sayaç dönerken boş kalmasın
      const r0 = rv(t, E('s22') - .6, .6), bx = W / 2, by = 1130;
      if (r0 > 0) {
        C.dab(LY.hl, bx, by, 118, { col: '#f2d43a', p: .95, seed: 301 });
        ln(C.ellipse(bx, by, 125, 125, 30, 0, Math.PI * 2), P.line, 8, 302, r0);
        for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + .3; ln([[bx + Math.cos(an) * 160, by + Math.sin(an) * 160], [bx + Math.cos(an) * 215, by + Math.sin(an) * 215]], P.mustard, 9, 310 + k, r0); }
        C.fill(LY.hl, rect(bx - 62, by + 112, bx + 62, by + 190), { col: P.mustard, p: .8, ang: .4, gap: 6, w: 8, over: 2, seed: 320, hand: 1 });
        C.line(LY.tx, rect(bx - 62, by + 112, bx + 62, by + 190), { col: P.line, w: 6, p: .9, seed: 321, closed: true, draw: r0 });
      }
    }
    if (t > ans) {
      chipRow([['Remember', G.rem, null, ans], ['to turn off', G.to, null, ans + .5]], 830, 84, t);
      chipRow([['the lights', G.nes, null, ans + 1.0], ['when you leave', P.line, null, ans + 1.5]], 990, 84, t);
      rich([["Don't ", P.line], ['forget ', G.rem], ['to turn off', G.to]], W / 2, 1140, 76, { reveal: rv(t, ans + 2.3, .7) });
      tx('de olur.', W / 2, 1220, { size: 62, col: P.plum, reveal: rv(t, ans + 2.8, .3) });
      tx('to → iş henüz yapılmadı', W / 2, 1320, { size: 66, col: G.to, reveal: rv(t, wordAt('s24', 'çünkü'), .6) });
    }
  } else if (name === 'sum') {
    const a = T('s25'), b = T('s25') + 1.3, c = wordAt('s25', 'Doğru'), d = T('s26');
    frameBox(50, 265, 1030, 1390, P.line, 99, rv(t, a - .2, .5), P.cream);
    tx('Ne zaman?', 100, 350, { size: 66, col: P.plum, align: 'left', reveal: rv(t, a, .4) });
    rich([['to ', G.to], ['→ yapılacak iş', P.line]], 100, 445, 76, { align: 'left', reveal: rv(t, a + .3, .7) });
    rich([['-ing ', G.ing], ['→ yapılmış iş (anı)', P.line]], 100, 540, 76, { align: 'left', reveal: rv(t, b, .7) });
    tx('Nasıl?', 100, 650, { size: 66, col: P.plum, align: 'left', reveal: rv(t, b + .8, .4) });
    rich([['remember / forget ', G.rem], ['+ to + fiil', G.to]], 100, 740, 64, { align: 'left', reveal: rv(t, b + 1, .7) });
    rich([['remember / forget ', G.rem], ['+ fiil-ing', G.ing]], 100, 825, 64, { align: 'left', reveal: rv(t, b + 1.5, .7) });
    ln([[100, 880], [980, 876]], P.mustard, 6, 41, rv(t, c - .2, .5));
    tx('Kapıyı kilitlediğimi hatırlıyorum.', W / 2, 965, { size: 62, reveal: rv(t, c, .7) });
    rich(EN2, W / 2, 1090, 76, { reveal: rv(t, d, .7) });
    rich(EN1, W / 2, 1230, 60, { reveal: rv(t, d + 1, .6) });
    tx('= kapıyı kilitlemeyi unutmam', W / 2, 1310, { size: 56, col: P.plum, reveal: rv(t, d + 1.4, .6) });
  } else if (name === 'end') {
    tx('ingilizcecim.com', W / 2, 1450, { size: 84, col: P.line, reveal: rv(t, t0 + .3, .8) });
    rich([['remember ', G.rem], ['to ', G.to], ['· ', P.line], ['remember ', G.rem], ['-ing', G.ing]], W / 2, 1530, 56, { reveal: rv(t, t0 + 1, .6) });
  }
}

// ───────── kâğıt sınırı: dünyanın çizildiği alan (kalan kâğıt boş)
function maskPath(g, m) {
  g.beginPath();
  const pts = Array.from({ length: 20 }, (_, i) => [i * 60 - 30, m.edge + 18 * Math.sin(i * 1.7) + 10 * Math.sin(i * 4.3)]);
  if (m.mask === 'bot') { g.moveTo(-30, H + 30); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W + 30, m.edge); g.lineTo(W + 30, H + 30); }
  else { g.moveTo(-30, -30); g.lineTo(W + 30, -30); g.lineTo(W + 30, m.edge); [...pts].reverse().forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(-30, -30); }
  g.closePath();
  if (m.blob) {   // sol üst köşede saat ve anı için boş kâğıt
    const B = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [205 + Math.cos(a) * (190 + 14 * Math.sin(i * 2.1)), 470 + Math.sin(a) * (230 + 12 * Math.sin(i * 3.3))]; });
    g.moveTo(...B[0]); B.forEach(p => g.lineTo(...p)); g.closePath();
  }
}
function applyMask(Lr, m) { const g = Lr.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; maskPath(g, m); g.fill('evenodd'); g.restore(); }

export async function init() {
  Z = await (await fetch('ses/zaman.json')).json();
  for (const l of Z.satirlar) L[l.id] = l;
  DURV = Z.dur; plan(); buildSubs();
  comp = makeComp(document.getElementById('gl'), W, H);
  N = makeNPR();
  build();
  const Lf = () => C.layer();
  LY = { bg: [Lf(), Lf()], ch: [Lf(), Lf()], fg: [Lf(), Lf()], hl: Lf(), tx: Lf(), tx2: Lf(), sil: document.createElement('canvas'), knock: Lf() };
  LY.sil.width = RW; LY.sil.height = RH;
  try { await document.fonts.load('60px "Patrick Hand"', 'ĞğŞşİıÇçÖöÜü'); } catch (e) { }
}
export const DUR = () => DURV;
export function EV() {
  const ev = [];
  const s = n => SC.find(x => x[0] === n)[1];
  ev.push({ t: T('s03') + .9, type: 'click' }, { t: wordAt('s06', 'click') - .05, type: 'click' });
  ev.push({ t: T('s08'), type: 'ding' }, { t: T('s21'), type: 'ding' }, { t: T('s23'), type: 'ding' }, { t: T('s26') + .6, type: 'ding' });
  for (const n of ['q', 'parts', 'change', 'quiz1', 'quiz2', 'sum', 'end']) ev.push({ t: s(n) + .05, type: 'whoosh' });
  for (const [a, b] of [[E('s07'), T('s08')], [E('s20'), T('s21')], [E('s22'), T('s23')]]) for (let i = 0; i < 3; i++) ev.push({ t: a + .1 + i * (b - a - .1) / 3, type: 'pop' });
  return ev.filter(e => e.t > 0 && e.t < DURV).sort((a, b) => a.t - b.t);
}

const _a = new THREE.Vector3();
function anc(r) { const m = REGM[r]?.find(x => x.visible && x.parent?.visible !== false) ?? REGM[r]?.[0]; if (!m) return undefined; m.getWorldPosition(_a).project(cam); return [(_a.x * .5 + .5) * W, (.5 - _a.y * .5) * H]; }
function openLines(rings) {
  const out = [];
  for (const r of rings) {
    let cur = []; const on = ([x, y]) => x > 3 && x < W - 3 && y > 3 && y < H - 3;
    for (const p of r) { if (on(p)) cur.push(p); else { if (cur.length > 3) out.push(cur); cur = []; } }
    if (cur.length > 3) out.push(cur);
    if (out.length && r.every(on)) { out.pop(); out.push([...r, r[0]]); }
  }
  return out;
}

let LAST = null;
export function frame(t, kapak = false) {
  const step = Math.floor(t * 12 + 1e-6), tq = step / 12;
  C.BOIL.step = step; C.BOIL.amp = 0;
  const S = pose(tq, kapak);
  scene.updateMatrixWorld(true);
  const SN = snap(N, scene, cam), SH = shapes(SN);
  for (const k of ['bg', 'ch', 'fg']) LY[k].forEach(C.clear);
  C.clear(LY.hl); C.clear(LY.tx); C.clear(LY.tx2);
  const order = Object.keys(SH).map(Number).sort((a, b) => SH[b].n - SH[a].n);
  for (const r of order) {
    const g = REG[r], s = SH[r]; if (!g || !s.rings.length) continue;
    const [F, Ln] = LY[g.grp];
    const p = g.p * (1.05 - .25 * s.shade), anchor = anc(r);
    if (!g.nofill) C.fill(F, s.rings, { col: g.col, p, ang: g.ang, gap: g.gap, w: g.w, over: g.over, seed: r * 7.3, anchor, hand: 1, cross: g.cross, crossP: .55 });
    if (s.dark.length) C.fill(F, s.dark, { col: g.col, p: Math.min(1, g.p + .15), ang: g.ang + 1.1, gap: g.gap * .8, w: g.w * .9, over: 3, seed: r * 7.3 + 50, anchor });
    if (g.ow) openLines(s.rings).forEach((l, i) => C.line(Ln, l, { col: P.line, w: g.ow, p: .92, seed: r * 13 + i, closed: false, taper: .08 }));
  }
  // dünyaya yapışık küçük çizimler: defter çizgileri, tahta, saat, lamba ışığı, kilit deliği
  worldDoodles(tq, S);
  for (const k of ['bg', 'ch', 'fg']) LY[k].forEach(Lr => applyMask(Lr, S.m)); applyMask(LY.tx2, S.m);
  if (!kapak) { cards(tq, S); subtitle(tq); }
  else coverTitle();
  comp.paperCam(0, 0, 1);
  comp.begin(PAPER, [0, 0]);
  const knockL = regs => { const gg = LY.knock.g; C.clear(LY.knock); gg.imageSmoothingEnabled = true; gg.drawImage(silhouette(SN, regs, LY.sil), 0, 0, W, H); applyMask(LY.knock, S.m); comp.knock(LY.knock.c, PAPER, [0, 0]); };
  const grpRegs = k => new Set(REG.filter(g => g && g.grp === k).map(g => g.id));
  comp.crayon(LY.bg[0].c, { goff: [0, 0] }); comp.crayon(LY.bg[1].c, { goff: [0, 0] });
  knockL(grpRegs('fg')); comp.crayon(LY.fg[0].c, { goff: [0, 0] }); comp.crayon(LY.fg[1].c, { goff: [0, 0] });
  comp.crayon(LY.tx2.c, { goff: [0, 0] });
  comp.crayon(LY.hl.c, { goff: [0, 0] });
  comp.crayon(LY.tx.c, { goff: [0, 0] });
  comp.finish({ vig: .22, emb: .5, poff: [0, 0] });
}

function worldDoodles(t, S) {
  const Lw = LY.tx2;
  const lnW = (pts, col, w, seed) => { const q = pts.map(p => proj(p)); if (q.every(Boolean)) C.line(Lw, q, { col, w, p: .85, seed, closed: false }); };
  if (WORLD.desk.visible) {
    // defter çizgileri
    const nb = WORLD.nb; nb.updateMatrixWorld(true);
    for (const side of [-1, 1]) for (let i = 0; i < 7; i++) { const z = -.1 + i * .035; lnW([nb.localToWorld(new THREE.Vector3(side * .108 - .085, .006, z)), nb.localToWorld(new THREE.Vector3(side * .108 + .085, .006, z))], P.sky, 3, 200 + i + side * 10); }
    lnW([nb.localToWorld(new THREE.Vector3(-.19, .006, -.12)), nb.localToWorld(new THREE.Vector3(-.06, .006, -.12))], P.line, 4, 230);
    // tahtada birkaç satır
    const b = WORLD.boardC; for (let i = 0; i < 3; i++) lnW([new THREE.Vector3(b.x - .6, b.y + .22 - i * .18, b.z), new THREE.Vector3(b.x - .05 + .2 * hash(i), b.y + .22 - i * .18, b.z)], P.line, 4, 240 + i);
    // saat 12.30: akrep 12-1 arası, yelkovan 6
    const c = WORLD.clockC; lnW([c, new THREE.Vector3(c.x + .03, c.y + .09, c.z)], P.line, 5, 250); lnW([c, new THREE.Vector3(c.x, c.y - .13, c.z)], P.line, 4, 251);
  }
  if (WORLD.cor.visible) {
    const kp = proj(WORLD.lock); if (kp && !ARM.key.visible) C.dab(Lw, kp[0], kp[1], 4, { col: P.line, p: .95, seed: 260 });
    const pl = proj(new THREE.Vector3(0, 1.645, -.94)); if (pl) { const d = cam.position.distanceTo(new THREE.Vector3(0, 1.66, -.95)); C.text(Lw, '12', pl[0], pl[1] + 6 / d, { font: 'Patrick Hand', size: Math.max(14, 34 / d), col: P.line, seed: 4 }); }
    if (WORLD.bulbOn.visible) { const bp = proj(new THREE.Vector3(0, 2.55, .5)); if (bp) for (let i = 0; i < 6; i++) { const a = Math.PI * (.15 + .7 * i / 5); C.line(Lw, [[bp[0] + Math.cos(a) * 60, bp[1] + Math.sin(a) * 60], [bp[0] + Math.cos(a) * 95, bp[1] + Math.sin(a) * 95]], { col: P.mustard, w: 6, p: .9, seed: 270 + i, closed: false }); } }
  }
}

function coverTitle() {
  tx('DİLBİLGİSİ · YDT · YDS', W / 2, 1265, { size: 46, col: P.plum });
  rich([['Remember ', G.rem], ['to', G.to], [' mu,', P.line]], W / 2, 1420, 140);
  rich([['remember ', G.rem], ['-ing', G.ing], [' mi?', P.line]], W / 2, 1570, 140);
}
