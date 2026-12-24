// ingilizcecim.com · 24 Aralık 2026 · "Prevent … from" — stil: iso-infographic (lemo-opuscar demosunun motoru engine.js: izometrik izdüşüm, 3 tonlu yüzler, pin, inset, kesit, insanlar; MIT)
// Anlatım: sistem/ANLATIM_SABLONU.md (açılış → sahne → soru → parçalar + kalıp → değişim → iki kontrol sorusu → özet). Zamanlama: ses/zaman.json
import { Iso, PAL, tri, hex, mix, clamp, lerp, seg, ss, eo, eio, back, hash, TAU, C30, pin, ring, cutLine, hatch, haloText, person, FONT } from './engine.js';

const W = 1080, H = 1920;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const Q = new URLSearchParams(location.search), KAPAK = Q.get('kapak') === '1';
const Z = await (await fetch('ses/zaman.json')).json();
const L = Object.fromEntries(Z.satirlar.map(l => [l.id, l]));
const DUR = Z.dur;
const T0 = id => L[id].t0, T1 = id => L[id].t1;
const norm = s => s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşüâ0-9]/g, '');
function wt(id, w, n = 0, frac = null) {          // bir satırda bir kelimenin başladığı an (whisper); yoksa oranla
  const l = L[id], k = l.kelimeler || [], target = norm(w); let c = 0;
  for (const x of k) if (norm(x.w).startsWith(target)) { if (c === n) return x.t0; c++; }
  const f = frac ?? Math.max(0, l.metin.toLocaleLowerCase('tr').indexOf(w.toLocaleLowerCase('tr'))) / l.metin.length;
  return l.t0 + (l.t1 - l.t0) * f;
}
const q12 = t => Math.floor(t * 12 + 1e-6) / 12;

// —— renk kodu (video boyunca sabit) ——
const RC = { oz: '#3C7FB1', fiil: '#C2402F', eng: '#4F8F3F', from: '#E08A2A', ing: '#7B5AA8', hl: '#E9BE5C' };
const INK = PAL.ink, PAPER = PAL.paper, BG = '#DCE4EC';

// —— önemli anlar ——
const tA = { s02: T0('s02'), cut: T0('s02') - .5, q1: T0('s03'), no: T0('s04'), parca: T0('s05'), kalip: T0('s07'), edat: T0('s08'), brit: T1('s08') - .6,
  neg: T0('s11'), soru: T0('s13'), us: T0('s15'), stop: wt('s16', 'stop', 0, .55), fog: T0('s17'), sira: T0('s18'), qa: T0('s19'), ansA: T0('s20'),
  qb: T0('s21a'), ansB: T0('s22'), ozet: T0('s24'), son: T0('s25'), end: T1('s25') + .2 };
const FREEZE = [[tA.q1, tA.no + .25], [wt('s19', 'heavy', 0, 0) + .4, tA.ansA + .4], [tA.qb, tA.ansB + .3]];
const tw = t => { for (const [a, b] of FREEZE) { if (t >= a && t < b) return a; } let s = 0; for (const [a, b] of FREEZE) if (t >= b) s += b - a; return t - s; };
const frozen = t => FREEZE.some(([a, b]) => t >= a && t < b);

// ================= motor: ekran ofsetli izometrik =================
class Iso2 extends Iso {
  constructor(g) { super(g, W, H); this.ox = 0; this.oy = 0; }
  P(x, y, z) { const p = super.P(x, y, z); return [p[0] + this.ox, p[1] + this.oy]; }
  unP(sx, sy, z = 0) { return super.unP(sx - this.ox, sy - this.oy, z); }
  vis(x, y, z, r) { const [sx, sy] = this.P(x, y, z), R = r * this.cam.k * 1.2 + 4; return sx > -R && sx < W + R && sy > -R && sy < H + R; }
}
const T3 = c => tri(c);
const SNOW = ['#FBFDFF', '#E4ECF4', '#C9D5E2'], ASPH = ['#8E96A3', '#7A828F', '#5F6673'], CONC = ['#D6D3CC', '#BDB9B0', '#9C978D'];
const GLASS = ['#BFD8EA', '#9CC3DD', '#7BA6C4'];

// —— tahta (diorama): üst yüz + kesitte katmanlar ——
function boardBase(iso, S, top, layers) {
  const gg = iso.g;
  iso.add(-1e6, () => {
    const zb = -layers.reduce((a, l) => a + l[0], 0);
    const c = [[0, 0, zb], [S, 0, zb], [S, S, zb], [0, S, zb]].map(p => iso.P(p[0] + 3, p[1] + 3, p[2] - 2));
    gg.save(); gg.filter = `blur(${Math.max(2, iso.cam.k * 2.5)}px)`; iso.poly(c, 'rgba(60,72,96,0.28)'); gg.restore();
    for (const ax of ['x', 'y']) {
      let z = 0;
      for (const [d, col] of layers) {
        const sh = tri(col)[ax === 'x' ? 2 : 1];
        const pts = ax === 'x' ? [[S, 0, z], [S, S, z], [S, S, z - d], [S, 0, z - d]] : [[0, S, z], [S, S, z], [S, S, z - d], [0, S, z - d]];
        iso.poly(pts.map(p => iso.P(...p)), sh); z -= d;
      }
      for (let i = 0; i < 40; i++) { const u = hash(i * 3.1 + (ax === 'x' ? 5 : 9)) * S, zz = -2.2 - hash(i * 7.7) * 3.5; const [px, py] = ax === 'x' ? iso.P(S, u, zz) : iso.P(u, S, zz); gg.beginPath(); gg.ellipse(px, py, .3 * iso.cam.k, .16 * iso.cam.k, 0, 0, TAU); gg.fillStyle = iso.col('#4E3A28', .45); gg.fill(); }
    }
    iso.poly([[0, 0, 0], [S, 0, 0], [S, S, 0], [0, S, 0]].map(p => iso.P(...p)), top);
  }, 0);
}
const flatR = (iso, x, y, w, d, c, z = .02, o = {}) => iso.flat([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, c, o);
function background(g, iso, col = BG) {
  g.fillStyle = col; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(70,90,120,.13)';
  const st = 44; for (let y = 0; y < H + st; y += st * .5) for (let x = ((y / (st * .5)) % 2) * st * .866; x < W + st; x += st * 1.732) g.fillRect(x - 1.3, y - 1.3, 2.6, 2.6);
}
function lampGlow(iso, x, y, z, r = 3, a = 1) { iso.add(1e5, () => { const [sx, sy] = iso.P(x, y, z), R = r * iso.cam.k, gg = iso.g; const gr = gg.createRadialGradient(sx, sy, 0, sx, sy, R); gr.addColorStop(0, `rgba(255,220,140,${.55 * a})`); gr.addColorStop(1, 'rgba(255,220,140,0)'); gg.fillStyle = gr; gg.fillRect(sx - R, sy - R, 2 * R, 2 * R); }, 2); }
function lamp(iso, x, y, h = 5) { iso.box(x - .15, y - .15, 0, .3, .3, h, T3('#5B6170')); iso.box(x - .5, y - .3, h, 1, .6, .3, T3('#5B6170')); iso.sphere(x, y, h - .15, .32, ['#FFF2C4', '#FFE08A', '#E8B850']); lampGlow(iso, x, y, h - .4, 4); }
function snowTree(iso, x, y, s = 1) { iso.cyl(x, y, 0, .25 * s, 1 * s, T3('#6E4E36'), { n: 8 }); iso.cone(x, y, .8 * s, 1.6 * s, 2.4 * s, T3('#3F6B4A'), { n: 9, rot: .4 }); iso.cone(x, y, 2.3 * s, 1.15 * s, 1.9 * s, ['#F4F8FB', '#D8E2EC', '#B9C7D6'], { n: 9, rot: .4, bias: .2 }); }
function windows(iso, b, lit = '#FFD98A', dark = '#3A4A63', seed = 1) {
  return (I) => { const k = I.cam.k; if (k < 4) return;
    for (let z = 1; z < b.h - .8; z += 1.7) for (let i = 0; i < Math.floor(b.w / 1.6); i++) { const u = b.x + .5 + i * 1.6, on = hash(i * 7 + z * 3 + seed) > .45; I.poly([[u, b.y + b.d + .01, z], [u + .8, b.y + b.d + .01, z], [u + .8, b.y + b.d + .01, z + .9], [u, b.y + b.d + .01, z + .9]].map(q => I.P(...q)), on ? lit : dark); }
    for (let z = 1; z < b.h - .8; z += 1.7) for (let i = 0; i < Math.floor(b.d / 1.6); i++) { const v = b.y + .5 + i * 1.6, on = hash(i * 5 + z * 11 + seed) > .5; I.poly([[b.x + b.w + .01, v, z], [b.x + b.w + .01, v + .8, z], [b.x + b.w + .01, v + .8, z + .9], [b.x + b.w + .01, v, z + .9]].map(q => I.P(...q)), on ? hex(mix(lit, '#9A6B2A', .25)) : dark); } };
}
function cityBlock(iso, x, y, w, d, h, col, seed) { const b = { x, y, w, d, h }; iso.box(x, y, 0, w, d, h, tri(col, .22, .2), { decal: windows(iso, b, '#FFD98A', '#3A4A63', seed) }); iso.box(x, y, h, w, d, .35, SNOW); }

// —— otobüs ——
function bus(iso, x, y, rot, col, st = {}) {
  iso.push(x, y, 0, rot);
  const W0 = iso.w(0, 0, 0);
  iso.add(W0[0] + W0[1] + 2, () => iso.sub(() => {
    const B = tri(col, .2, .24);
    for (const u of [-3.1, 3.0]) for (const v of [-1.35, 1.15]) iso.cyl(u, v, .55, .55, .2, T3('#25262B'), { axis: 'y', n: 12 });
    iso.box(-5, -1.3, .45, 10, 2.6, 2.9, B, { decal: (I) => {
      I.face3([[-4.4, 1.31, 1.75], [3.6, 1.31, 1.75], [3.6, 1.31, 2.9], [-4.4, 1.31, 2.9]], GLASS, { out: [0, 1, 0] });
      for (let u = -3.4; u < 3.6; u += 1.6) I.face3([[u, 1.32, 1.75], [u + .12, 1.32, 1.75], [u + .12, 1.32, 2.9], [u, 1.32, 2.9]], tri(col), { out: [0, 1, 0] });
      I.face3([[5.01, -1.0, 1.6], [5.01, 1.0, 1.6], [5.01, 1.0, 3.0], [5.01, -1.0, 3.0]], GLASS, { out: [1, 0, 0] });
      I.face3([[5.02, -1.0, .8], [5.02, -.5, .8], [5.02, -.5, 1.1], [5.02, -1.0, 1.1]], ['#FFF6CC', '#FFE89A', '#F2D06A'], { out: [1, 0, 0] });
      I.face3([[5.02, .5, .8], [5.02, 1.0, .8], [5.02, 1.0, 1.1], [5.02, .5, 1.1]], ['#FFF6CC', '#FFE89A', '#F2D06A'], { out: [1, 0, 0] });
      I.face3([[-4.4, 1.31, .7], [4.4, 1.31, .7], [4.4, 1.31, .9], [-4.4, 1.31, .9]], tri('#F4EFE2'), { out: [0, 1, 0] });
    } });
    if (st.snow !== false) iso.box(-4.9, -1.25, 3.35, 9.8, 2.5, .38, SNOW);
  }), 1);
  iso.pop();
}
// —— uçak (yolcu uçağı silüeti) ——
function plane(iso, x, y, z, rot, s = 1) {
  iso.push(x, y, z, rot, s);
  const W0 = iso.w(0, 0, 0);
  iso.add(W0[0] + W0[1] + W0[2], () => iso.sub(() => {
    const WH = ['#FBFBF8', '#E3E3DE', '#BDBDB6'];
    iso.prism([[-1.6, -6.2], [-.6, -6.2], [1.8, -.6], [1.8, .6], [-.6, 6.2], [-1.6, 6.2], [-1, .5], [-1, -.5]], -.1, .22, ['#E9E9E4', '#CFCFC9', '#AFAFA8']);
    iso.cyl(-5.2, 0, .2, .85, 11, WH, { axis: 'x', n: 14 });
    iso.sphere(5.8, 0, .2, .86, WH);
    iso.box(-5.4, -.12, .9, 1.6, .24, 2.2, T3('#C2402F'));
    iso.prism([[-5.6, -2.2], [-4.8, -2.2], [-4.4, 0], [-4.8, 2.2], [-5.6, 2.2]], .5, .14, ['#E9E9E4', '#CFCFC9', '#AFAFA8']);
    iso.box(-4.5, -.87, .1, 9.5, .02, .18, T3('#C2402F'), { cull: false });
  }), 1);
  iso.pop();
}

// ================= A: OTOGAR (gece, kar) =================
const SA = 60;
const HALL = { x: 38, y: 4, w: 18, d: 15, h: 7 };
const STUD = { x: 48.5, y: 15.2 };
const ROUTE = [[25, 21.5], [36, 23], [42, 28], [45.5, 36], [46.5, 46], [47, 55]];
function boardA(iso, t, st) {
  boardBase(iso, SA, SNOW[0], [[.7, '#E6EDF4'], [2.2, '#8A6A4C'], [2.6, '#6C503A'], [2.2, '#4E3A2B']]);
  // zemin: kar, asfalt peron alanı, yol
  flatR(iso, 3, 19, 34, 22, '#9AA2AE');
  for (let i = 0; i < 5; i++) flatR(iso, 5 + i * 6.4, 31, .25, 8, '#E9EEF3', .03);
  iso.flat([[40, 24], [46, 24], [50, 60], [44, 60]], .02, '#9AA2AE');
  iso.flat([[36, 19], [40, 24], [44, 36], [40, 41], [37, 41]], .02, '#9AA2AE');
  for (let i = 0; i < 6; i++) { const y0 = 28 + i * 5.2; iso.flat([[44.9 + i * .52, y0], [45.3 + i * .52, y0], [45.6 + i * .52, y0 + 2.4], [45.2 + i * .52, y0 + 2.4]], .04, '#F2F5F8'); }
  for (let i = 0; i < 22; i++) { const x = 4 + hash(i * 3.3) * 32, y = 20 + hash(i * 5.7) * 20; iso.flat([[x, y], [x + 1.6, y + .2], [x + 1.2, y + 1.1], [x - .2, y + .8]], .035, 'rgba(246,249,252,.85)'); }
  // peron + sundurma
  iso.box(4, 15, 0, 32, 4, .5, CONC, { bias: -20 });
  for (let x = 6; x <= 34; x += 7) iso.box(x, 16.6, .5, .35, .35, 4.2, T3('#5B6170'));
  iso.box(3.5, 14, 4.7, 33, 6, .5, T3('#C2402F'), { decal: (I) => I.face3([[3.5, 20.01, 4.7], [36.5, 20.01, 4.7], [36.5, 20.01, 5.2], [3.5, 20.01, 5.2]], tri('#F4EFE2'), { out: [0, 1, 0] }) });
  iso.box(3.6, 14.1, 5.2, 32.8, 5.8, .45, SNOW);
  iso.text3('PERON 3', 15, 20.2, 5.25, { plane: 'xz', size: 1.1, extrude: 0, tri: [INK, INK, INK], face: INK, weight: 600 });
  // otobüsler: bizimki (yeşil = engellenen) + diğerleri
  bus(iso, 20, 21.7, 0, RC.eng, {});
  bus(iso, 12, 35.5, 0, '#8D96A6', {});
  bus(iso, 30, 35.5, Math.PI, '#B09A70', {});
  // bekleme salonu (kesit)
  hall(iso, t, st);
  // şehir blokları (arka köşe)
  cityBlock(iso, 4, 3, 6, 5, 7, '#7C8BA8', 1); cityBlock(iso, 12, 2, 5, 6, 10, '#8E7F9F', 2); cityBlock(iso, 19, 3, 6, 5, 6, '#A08F7A', 3); cityBlock(iso, 27, 2, 6, 6, 9, '#7C98A0', 4);
  // ağaçlar, lambalar, yol kapalı bariyeri
  for (const [x, y, s] of [[4, 46, 1.1], [8, 52, 1.3], [3, 56, 1], [14, 50, 1.1], [12, 57, 1.2], [20, 54, 1], [26, 50, 1.2], [33, 56, 1.1], [38, 48, 1], [54, 30, 1.2], [56, 42, 1], [53, 52, 1.3], [57, 57, 1], [36, 52, 1.1]]) snowTree(iso, x, y, s);
  for (const [x, y] of [[8, 42], [22, 42], [36, 42], [42, 22], [50, 34]]) lamp(iso, x, y, 5);
  // YOL KAPALI: bariyer + kar yığını
  for (let i = 0; i < 4; i++) iso.box(43.6 + i * 1.6, 52.5, .3, 1.6, .5, .7, T3(i % 2 ? '#F4EFE2' : '#C2402F'));
  iso.box(43.8, 52.6, 0, .3, .3, .4, T3('#5B6170')); iso.box(49.8, 52.6, 0, .3, .3, .4, T3('#5B6170'));
  for (const [x, y, r] of [[45, 55.5, 1.6], [47.5, 56, 2], [49.5, 55, 1.4]]) iso.sphere(x, y, 0, r, SNOW, { squash: .55, hi: false });
  // insanlar
  peopleA(iso, t, st);
}
function hall(iso, t, st) {
  const { x, y, w, d, h } = HALL, cut = st.cut || 0;
  iso.box(x, y, 0, w, d, .3, CONC, { bias: -40 });
  iso.box(x, y, .3, w, .4, h, tri('#9FB3C8'));                    // arka duvar (−y)
  iso.box(x, y, .3, .4, d, h, tri('#9FB3C8'));                    // arka duvar (−x)
  const KN = 1.1;   // kesitte kalan diz duvarları (+x, +y)
  iso.box(x + w - .4, y, .3, .4, d, KN, tri('#9FB3C8'));
  iso.box(x, y + d - .4, .3, w, .4, KN, tri('#9FB3C8'));
  // iç: zemin, kalkış panosu, banklar, öğrenci
  iso.flat([[x + .4, y + .4], [x + w - .4, y + .4], [x + w - .4, y + d], [x + .4, y + d]], .32, '#E7D9BE', { layer: 1, depth: x + y + 1 });
  iso.box(x + 3, y + .42, 3.4, 9, .2, 2.6, T3('#2B3340'), { decal: (I) => {
    const k = I.cam.k; if (k < 6) return; const gg = I.g;
    const rows = [['22:30', 'SAMSUN', 'BEKLİYOR', '#E9BE5C'], ['22:45', 'ANKARA', 'BEKLİYOR', '#E9BE5C'], ['23:10', 'İSTANBUL', 'BEKLİYOR', '#E9BE5C']];
    rows.forEach((r, i) => { const z = 5.55 - i * .75; const [ax, ay] = I.P(x + 3.4, y + .63, z); gg.save(); gg.setTransform(C30 * k / 100 * 1, .5 * k / 100, 0, k / 100, ax, ay); gg.font = `600 46px ${FONT}`; gg.fillStyle = '#F4EFE2'; gg.fillText(r[0] + '  ' + r[1], 0, 0); gg.fillStyle = r[3]; gg.fillText(r[2], 520, 0); gg.restore(); });
  } });
  for (const bx of [x + 2, x + 8]) { iso.box(bx, y + 7, .3, 4.5, 1.2, .7, T3('#C2402F')); iso.box(bx, y + 7, 1, 4.5, .3, 1, T3('#C2402F')); }
  // ön cam duvar (+y) ve çatı: kesitte kayıp çıkar
  if (cut < 1) {
    const slide = eo(seg(cut, .25, 1)) * 7, al = 1 - seg(cut, .35, .9);
    const A0 = iso.alpha; iso.alpha = al;
    iso.box(x, y + d - .4 + slide, .3 + KN, w, .4, h - KN, GLASS, { decal: (I) => { for (let u = x + 1.5; u < x + w; u += 3) I.face3([[u, y + d + slide + .01, .3 + KN], [u + .2, y + d + slide + .01, .3 + KN], [u + .2, y + d + slide + .01, h + .3], [u, y + d + slide + .01, h + .3]], T3('#5B6170'), { out: [0, 1, 0] }); } });
    iso.box(x + w - .4 + slide, y, .3 + KN, .4, d, h - KN, tri('#9FB3C8'), { decal: windows(iso, { x: x + w - .4 + slide, y, w: .4, d, h }, '#FFD98A', '#3A4A63', 9) });
    iso.box(x - .3, y - .3, h + .3 + slide * 1.4, w + .6, d + .6, .6, T3('#5B6170'));
    iso.box(x - .2, y - .2, h + .9 + slide * 1.4, w + .4, d + .4, .45, SNOW);
    iso.alpha = A0;
  }
  if (cut > .6) { // kesit kenarları (taralı): diz duvarlarının üstü
    const a = seg(cut, .6, 1), zt = .3 + KN + .01;
    iso.add(5e4, () => { const gg = iso.g; gg.save(); gg.globalAlpha = a;
      hatch(gg, [iso.P(x, y + d - .4, zt), iso.P(x + w, y + d - .4, zt), iso.P(x + w, y + d, zt), iso.P(x, y + d, zt)], { sp: 5 });
      hatch(gg, [iso.P(x + w - .4, y, zt), iso.P(x + w, y, zt), iso.P(x + w, y + d, zt), iso.P(x + w - .4, y + d, zt)], { sp: 5 });
      gg.restore(); }, 2);
  }
}
function backpack(gg, h) { gg.fillStyle = '#2F4F6F'; gg.beginPath(); gg.roundRect(-.34 * h, -.66 * h, .16 * h, .34 * h, .04 * h); gg.fill(); gg.fillStyle = '#243E58'; gg.fillRect(-.34 * h, -.5 * h, .16 * h, .05 * h); }
function student(iso, x, y, z, o = {}) {
  iso.bill(x, y, z, (gg) => { const h = 3.1; if (o.bag !== false) backpack(gg, h);
    person(gg, { h, body: o.body || '#D9772B', skin: '#D9A47E', hair: '#2B2220', legs: '#33405A', arm: o.phone ? 2.55 : .25, face: o.face || 1,
      tool: o.phone ? (g2, ex, ey, hh) => { g2.save(); g2.translate(ex, ey); g2.rotate(.3); g2.fillStyle = '#1E2230'; g2.fillRect(-.03 * hh, -.02 * hh, .07 * hh, .14 * hh); g2.restore(); } : null }); }, { r: 3, bias: 3 });
}
function peopleA(iso, t, st) {
  const tq = q12(tw(t));
  student(iso, STUD.x, STUD.y, .3, { phone: true });
  iso.bill(HALL.x + 4, HALL.y + 7.6, 1, (gg) => person(gg, { h: 2.6, body: '#6C7A93', skin: '#C98B62', hair: '#8A8F98', legs: '#3B3F4A', arm: .3 }), { r: 3, bias: 1 });
  iso.bill(HALL.x + 10.5, HALL.y + 7.6, 1, (gg) => person(gg, { h: 2.7, body: '#8E5A7A', skin: '#D9A47E', hair: '#3A2620', legs: '#3B3F4A', arm: .2, face: -1 }), { r: 3, bias: 1 });
  // peronda bekleyen iki yolcu + bavul
  for (const [x, y, c, f] of [[9, 17.3, '#5A6E8C', 1], [27, 17, '#7A6B5A', -1]]) iso.bill(x, y, .5, (gg) => { person(gg, { h: 3, body: c, skin: '#D9A47E', hair: '#2B2220', legs: '#33405A', arm: .25, face: f, bob: 0 }); gg.fillStyle = '#8C3A2E'; gg.fillRect(.25 * 3 * f - .15, -.6, .45, .6); }, { r: 3, bias: 1 });
}
// —— kar yağışı (ekran uzayı, donunca durur) ——
function snowfall(g, t, n = 160, top = 0, bot = H) {
  const T = tw(t); g.save();
  for (let i = 0; i < n; i++) { const sp = 40 + hash(i) * 60, x0 = hash(i * 1.7) * W, y = top + ((hash(i * 2.3) * (bot - top) + T * sp) % (bot - top)), x = (x0 + Math.sin(T * .8 + i) * 18 + W) % W, r = 2 + hash(i * 4.1) * 3.4;
    g.globalAlpha = .55 + hash(i * 9) * .4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill(); }
  g.restore();
}

// ================= B: HAVALİMANI (sis) =================
const SB = 60;
function boardB(iso, t) {
  boardBase(iso, SB, '#A9B7A0', [[.7, '#93A58A'], [2.2, '#8A6A4C'], [2.6, '#6C503A'], [2.2, '#4E3A2B']]);
  flatR(iso, 4, 30, 52, 8, '#5E6673');
  for (let i = 0; i < 12; i++) flatR(iso, 9 + i * 3.8, 33.8, 1.8, .4, '#F1F1EC', .03);
  for (let j = 0; j < 6; j++) flatR(iso, 5.2, 30.8 + j * 1.15, 2.4, .55, '#F1F1EC', .03);
  iso.flat([[28, 38], [32, 38], [32, 44], [28, 44]], .02, '#7A828F');
  flatR(iso, 10, 44, 34, 8, '#9AA2AE');
  const TB = { x: 12, y: 48, w: 26, d: 8, h: 4.5 };
  iso.box(TB.x, TB.y, 0, TB.w, TB.d, TB.h, tri('#C7CBD1'), { decal: (I) => { for (let u = TB.x + 1; u < TB.x + TB.w - 1; u += 2.2) I.face3([[u, TB.y + TB.d + .01, 1.2], [u + 1.6, TB.y + TB.d + .01, 1.2], [u + 1.6, TB.y + TB.d + .01, 3.6], [u, TB.y + TB.d + .01, 3.6]], GLASS, { out: [0, 1, 0] }); } });
  iso.text3('HAVALİMANI', TB.x + 6, TB.y + TB.d + .02, 4.2, { plane: 'xz', size: 1.3, extrude: 0, tri: [INK, INK, INK], face: INK, weight: 600 });
  iso.cyl(44, 48, 0, 1.4, 11, tri('#C7CBD1'), { n: 14 }); iso.cyl(44, 48, 11, 2.4, 2, GLASS, { n: 14 }); iso.cyl(44, 48, 13, 2.6, .5, tri('#5B6170'), { n: 14 });
  plane(iso, 22, 46, .9, Math.PI / 2 * 3, .55); plane(iso, 34, 46.5, .9, Math.PI / 2 * 3, .55);
  for (const [x, y] of [[4, 8], [9, 4], [15, 9], [50, 6], [56, 12], [54, 22], [5, 20]]) { iso.cyl(x, y, 0, .25, 1, T3('#6E4E36'), { n: 8 }); iso.sphere(x, y, 2, 1.5, ['#9DB48C', '#7E9A6E', '#617C55'], { hi: false }); }
  // bekleme çemberi + inemeyen uçak
  const T = tw(t), a = (T * .32) % TAU, R = 10, cx = 32, cy = 16, z = 13;
  iso.add(4e4, () => { const pts = []; for (let i = 0; i <= 64; i++) { const b = i / 64 * TAU; pts.push(iso.P(cx + Math.cos(b) * R, cy + Math.sin(b) * R, z)); } const gg = iso.g; gg.save(); gg.setLineDash([10, 8]); gg.strokeStyle = INK; gg.lineWidth = 2; gg.beginPath(); pts.forEach((p, i) => i ? gg.lineTo(...p) : gg.moveTo(...p)); gg.stroke(); gg.restore(); }, 2);
  plane(iso, cx + Math.cos(a + 1.2) * R, cy + Math.sin(a + 1.2) * R, z, a + 1.2 + Math.PI / 2, 1);
  iso.line3([[cx, cy + R, z], [20, 34, .2]], INK, 2, { dash: [6, 8], layer: 2 });
}
function fog(g, t, a = 1) {
  const T = tw(t); g.save();
  for (let i = 0; i < 9; i++) { const y = 380 + i * 55 + Math.sin(i * 1.3) * 30, x = ((hash(i) * W + T * (14 + i * 3)) % (W + 600)) - 300, rw = 380 + hash(i * 3) * 260;
    const gr = g.createRadialGradient(x, y, 0, x, y, rw); gr.addColorStop(0, `rgba(246,248,250,${.32 * a})`); gr.addColorStop(1, 'rgba(246,248,250,0)'); g.fillStyle = gr; g.fillRect(x - rw, y - rw, rw * 2, rw * 2); }
  g.restore();
}

// ================= C: STADYUM (yağmur) =================
const SC = 60;
function boardC(iso, t) {
  boardBase(iso, SC, '#9DB08E', [[.7, '#7E9A6E'], [2.2, '#8A6A4C'], [2.6, '#6C503A'], [2.2, '#4E3A2B']]);
  for (let i = 0; i < 8; i++) flatR(iso, 10 + i * 5, 16, 5, 26, i % 2 ? '#6FA458' : '#7DB164');
  const lw = (pts) => iso.line3(pts.map(p => [p[0], p[1], .05]), '#F4F7F2', .22, { world: true, layer: 0, depth: -8e5 });
  lw([[10, 16], [50, 16], [50, 42], [10, 42], [10, 16]]); lw([[30, 16], [30, 42]]); lw([[10, 23], [16, 23], [16, 35], [10, 35]]); lw([[50, 23], [44, 23], [44, 35], [50, 35]]);
  iso.add(-7.9e5, () => { const pts = []; for (let i = 0; i <= 40; i++) { const b = i / 40 * TAU; pts.push(iso.P(30 + Math.cos(b) * 4, 29 + Math.sin(b) * 4, .05)); } const gg = iso.g; gg.save(); gg.strokeStyle = iso.col('#F4F7F2'); gg.lineWidth = .22 * iso.cam.k; gg.beginPath(); pts.forEach((p, i) => i ? gg.lineTo(...p) : gg.moveTo(...p)); gg.stroke(); gg.restore(); }, 0);
  for (const [x, y, r] of [[22, 25, 2.2], [36, 33, 2.8], [41, 22, 1.6], [18, 37, 1.8]]) { const p = []; for (let i = 0; i < 18; i++) { const b = i / 18 * TAU; p.push([x + Math.cos(b) * r * (1 + .2 * Math.sin(3 * b)), y + Math.sin(b) * r * .8]); } iso.flat(p, .06, 'rgba(120,160,200,.75)', { layer: 0, depth: -7.8e5 }); }
  for (const gx of [9.2, 50]) { iso.box(gx, 26.5, 0, .3, .2, 2.4, T3('#F4F7F2')); iso.box(gx, 31.3, 0, .3, .2, 2.4, T3('#F4F7F2')); iso.box(gx, 26.5, 2.4, .3, 5, .2, T3('#F4F7F2')); }
  for (let r = 0; r < 4; r++) iso.box(8, 4 + r * 2.4, 0, 44, 2.4, 1.2 + (3 - r) * 1.1, tri(r % 2 ? '#3C7FB1' : '#5A9BCB'));
  for (let r = 0; r < 3; r++) iso.box(53 + r * 2, 14, 0, 2, 30, 3.6 - r * 1.1, tri(r % 2 ? '#C2402F' : '#CF5140'));
  iso.box(22, 3, 5.6, 16, 1, 4, T3('#2B3340'), { decal: (I) => { const k = I.cam.k; const [ax, ay] = I.P(24, 4.02, 8.6); const gg = I.g; gg.save(); gg.setTransform(C30 * k / 100, .5 * k / 100, 0, k / 100, ax, ay); gg.font = `600 160px ${FONT}`; gg.fillStyle = '#E9BE5C'; gg.fillText('ERTELENDİ', 0, 0); gg.restore(); } });
  for (const [x, y] of [[6, 6], [56, 6], [6, 46], [56, 46]]) { iso.box(x, y, 0, .5, .5, 16, T3('#5B6170')); iso.box(x - 1.2, y - .4, 16, 2.9, 1.3, 1.6, T3('#E9E4D3')); lampGlow(iso, x, y, 16.5, 6, .8); }
  const T = tw(t);
  [[20, 28, '#C2402F'], [24, 34, '#C2402F'], [33, 24, '#C2402F'], [38, 30, '#F4EFE2'], [42, 36, '#F4EFE2'], [27, 38, '#F4EFE2']].forEach(([x, y, c], i) => {
    const f = clamp((T - tA.sira + 1) / 6), px = lerp(x, 30, f * .5), py = lerp(y, 44, f * .7);
    iso.bill(px, py, 0, (gg) => person(gg, { h: 2.9, body: c, skin: '#D9A47E', hair: '#2B2220', legs: '#2E3440', arm: .2, face: i % 2 ? 1 : -1, bob: Math.abs(Math.sin(q12(T) * 9 + i)) * .12 }), { r: 3, bias: 1 });
  });
  iso.bill(31, 21, 0, (gg) => person(gg, { h: 2.9, body: '#2B2D33', skin: '#C98B62', hair: '#2B2220', legs: '#2B2D33', arm: 2.8, face: 1 }), { r: 3, bias: 1 });
}
function rain(g, t, n = 220) {
  const T = tw(t); g.save(); g.beginPath(); g.rect(0, 0, W, 890); g.clip(); g.strokeStyle = 'rgba(90,120,160,.55)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) { const sp = 900 + hash(i) * 500, x = (hash(i * 1.7) * (W + 300) - T * 120) % (W + 300), y = (hash(i * 2.3) * H + T * sp) % H, xx = x < 0 ? x + W + 300 : x; g.moveTo(xx, y); g.lineTo(xx - 9, y + 30); }
  g.stroke(); g.restore();
}

// ================= D: GECE, GÜRÜLTÜ (oda kesiti + yol çalışması) =================
const SD = 50;
function boardD(iso, t) {
  boardBase(iso, SD, '#B9C3B0', [[.7, '#9CA98F'], [2.2, '#8A6A4C'], [2.6, '#6C503A'], [2.2, '#4E3A2B']]);
  flatR(iso, 0, 32, 50, 7, '#7A828F'); for (let i = 0; i < 8; i++) flatR(iso, 2 + i * 6.4, 35.3, 3, .35, '#E9EEF3', .03);
  flatR(iso, 0, 29, 50, 3, CONC[1]);
  const R = { x: 12, y: 8, w: 20, d: 16, h: 6 };
  iso.box(R.x, R.y, 0, R.w, R.d, .4, CONC, { bias: -40 });
  iso.box(R.x, R.y, .4, R.w, .4, R.h, tri('#B7A7C9')); iso.box(R.x, R.y, .4, .4, R.d, R.h, tri('#B7A7C9'));
  iso.box(R.x + R.w - .4, R.y, .4, .4, R.d, 1.2, tri('#B7A7C9')); iso.box(R.x, R.y + R.d - .4, .4, R.w, .4, 1.2, tri('#B7A7C9'));
  iso.box(R.x + .41, R.y + 5, 2.4, .05, 5, 2.6, ['#2E3B57', '#2E3B57', '#2E3B57']);
  iso.add(5e4, () => { const gg = iso.g, zt = 1.61; hatch(gg, [iso.P(R.x, R.y + R.d - .4, zt), iso.P(R.x + R.w, R.y + R.d - .4, zt), iso.P(R.x + R.w, R.y + R.d, zt), iso.P(R.x, R.y + R.d, zt)], { sp: 5 }); hatch(gg, [iso.P(R.x + R.w - .4, R.y, zt), iso.P(R.x + R.w, R.y, zt), iso.P(R.x + R.w, R.y + R.d, zt), iso.P(R.x + R.w - .4, R.y + R.d, zt)], { sp: 5 });
    for (const [u, v] of [[R.x, R.y], [R.x, R.y + .4]]) {} }, 2);
  iso.flat([[R.x + .4, R.y + .4], [R.x + R.w - .4, R.y + .4], [R.x + R.w - .4, R.y + R.d], [R.x + .4, R.y + R.d]], .42, '#D8C7A6', { layer: 1, depth: R.x + R.y + 1 });
  // yatak + uyuyamayan genç (yeşil = engellenen)
  iso.box(R.x + 3, R.y + 3, .42, 8, 5, .9, T3('#8A6844'));
  iso.box(R.x + 3.2, R.y + 3.2, 1.32, 7.6, 4.6, .45, T3('#F4EFE2'));
  iso.box(R.x + 3.4, R.y + 3.6, 1.77, 2, 3.8, .45, T3('#FBF8F0'));
  iso.box(R.x + 5.4, R.y + 3.3, 1.77, 5.2, 4.4, .55, tri(RC.eng));
  iso.sphere(R.x + 4.5, R.y + 5.5, 2.55, .75, ['#E8B993', '#D9A47E', '#B9835E']);
  iso.sphere(R.x + 4.2, R.y + 5.2, 2.85, .62, ['#3A2E2A', '#2B2220', '#1E1714'], { hi: false });
  iso.box(R.x + 12, R.y + .42, .42, 3, 1.6, 1.8, T3('#8A6844'));
  iso.box(R.x + 6, R.y + .42, 3.6, 3.2, .1, 1.6, T3('#2B3340'), { decal: (I) => { const k = I.cam.k; const [ax, ay] = I.P(R.x + 6.4, R.y + .53, 4.8); const gg = I.g; gg.save(); gg.setTransform(C30 * k / 100, .5 * k / 100, 0, k / 100, ax, ay); gg.font = `600 100px ${FONT}`; gg.fillStyle = '#7FE0A0'; gg.fillText('03:00', 0, 0); gg.restore(); } });
  // yol çalışması: kompresör + kırıcı (mavi = engelleyen gürültü)
  iso.box(30, 33, 0, 5, 3, 2.6, T3('#E9BE5C'), { decal: (I) => I.face3([[30.5, 36.01, .8], [34.5, 36.01, .8], [34.5, 36.01, 2.1], [30.5, 36.01, 2.1]], T3('#5B6170'), { out: [0, 1, 0] }) });
  for (const u of [31, 34]) iso.cyl(u, 36.1, .5, .5, .2, T3('#25262B'), { axis: 'y', n: 10 });
  for (let i = 0; i < 4; i++) iso.box(22 + i * 1.6, 31.6, 0, 1.4, .4, .9, T3(i % 2 ? '#F4EFE2' : '#E08A2A'));
  const T = tw(t), sh = (Math.floor(T * 24) % 2) * .06;
  iso.bill(27, 34.5, 0, (gg) => person(gg, { h: 3, body: '#E08A2A', skin: '#C98B62', hat: 'cap', hatColor: '#E9BE5C', legs: '#2E3440', arm: .1, face: -1, bob: sh, tool: (g2, ex, ey, hh) => { g2.fillStyle = '#3B3F4A'; g2.fillRect(ex - .06 * hh, ey, .12 * hh, .32 * hh); } }), { r: 3, bias: 1 });
  for (const [x, y] of [[4, 4], [6, 20], [42, 6], [44, 18], [40, 26]]) { iso.cyl(x, y, 0, .25, 1, T3('#6E4E36'), { n: 8 }); iso.sphere(x, y, 2, 1.5, ['#7E9A6E', '#617C55', '#4A6141'], { hi: false }); }
  lamp(iso, 8, 30.5, 5); lamp(iso, 40, 30.5, 5);
  // gürültü halkaları (mavi)
  iso.add(4.5e4, () => { const gg = iso.g, [sx, sy] = iso.P(27, 34.5, 2.6); gg.save(); for (let i = 0; i < 4; i++) { const f = ((T * .9 + i / 4) % 1), r = (2 + f * 14) * iso.cam.k; gg.globalAlpha = (1 - f) * .9; gg.strokeStyle = RC.oz; gg.lineWidth = 4; gg.beginPath(); gg.arc(sx, sy, r, -2.6, -1.2); gg.stroke(); } gg.restore(); }, 2);
}

// ================= ekran katmanı (kartlar, bloklar, altyazı) =================
function tw_(s, f) { g.font = f; return g.measureText(s).width; }
function cardBox(x, y, w, h, a = 1, o = {}) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a;
  g.fillStyle = 'rgba(46,37,34,.16)'; g.beginPath(); g.roundRect(x + 6, y + 9, w, h, 12); g.fill();
  g.beginPath(); g.roundRect(x, y, w, h, 12); g.fillStyle = o.fill || 'rgba(251,244,230,.97)'; g.fill();
  const bw = o.draw ?? 1; g.save(); g.beginPath(); g.rect(x - 4, y - 4, (w + 8) * bw, h + 8); g.clip(); g.beginPath(); g.roundRect(x, y, w, h, 12); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); g.restore();
  if (o.cube) cube(x + 30, y + 34, o.cube, 12);
  g.restore();
}
function cube(cx, cy, col, s = 12) { const T = tri(col), P = (u, v, z) => [cx + (u - v) * C30 * s, cy + ((u + v) * .5 - z) * s];
  const f = (pts, c) => { g.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = c; g.fill(); };
  f([[-.5, .5, -.5], [.5, .5, -.5], [.5, .5, .5], [-.5, .5, .5]], T[1]); f([[.5, -.5, -.5], [.5, .5, -.5], [.5, .5, .5], [.5, -.5, .5]], T[2]); f([[-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]], T[0]); }
function txt(s, x, y, size, o = {}) { g.save(); g.font = `${o.w || 600} ${size}px ${FONT}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; if (o.track) g.letterSpacing = o.track + 'px'; g.globalAlpha *= o.a ?? 1;
  if (o.halo) { g.lineJoin = 'round'; g.strokeStyle = 'rgba(251,244,230,.95)'; g.lineWidth = 8; g.strokeText(s, x, y); }
  g.fillStyle = o.col || INK; g.fillText(s, x, y); g.restore(); }
// zengin satır: [[metin, renk|null, {hl, strike}]] ortalı
function rich(parts, cx, y, size, o = {}) {
  const f = `${o.w || 600} ${size}px ${FONT}`; g.save(); g.font = f; g.globalAlpha *= o.a ?? 1;
  const ws = parts.map(p => g.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0); let x = cx - tot / 2;
  parts.forEach((p, i) => { const st = p[2] || {};
    if (st.hl) { g.fillStyle = hexA(st.hl, .55 * (st.hlA ?? 1)); g.fillRect(x - 4, y - size * .5, (ws[i] + 8) * (st.hlA ?? 1), size * 1.05); }
    g.fillStyle = p[1] || o.col || INK; g.textBaseline = 'middle'; g.fillText(p[0], x, y + 2);
    if (st.strike) { g.strokeStyle = RC.fiil; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 4, y + 2); g.lineTo(x - 4 + (ws[i] + 8) * st.strike, y + 2); g.stroke(); }
    x += ws[i]; });
  g.restore(); return { x0: cx - tot / 2, x1: cx + tot / 2 };
}
const hexA = (h, a) => { const r = tri(h)[1]; const c = [parseInt(r.slice(1, 3), 16), parseInt(r.slice(3, 5), 16), parseInt(r.slice(5, 7), 16)]; return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
function mark(x, y, ok, s = 26, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = s * .22;
  g.beginPath(); g.arc(x, y, s, 0, TAU); g.fillStyle = ok ? RC.eng : RC.fiil; g.fill(); g.strokeStyle = '#FBF4E6';
  g.beginPath(); if (ok) { g.moveTo(x - s * .45, y + s * .02); g.lineTo(x - s * .1, y + s * .38); g.lineTo(x + s * .5, y - s * .38); } else { g.moveTo(x - s * .38, y - s * .38); g.lineTo(x + s * .38, y + s * .38); g.moveTo(x + s * .38, y - s * .38); g.lineTo(x - s * .38, y + s * .38); } g.stroke(); g.restore(); }
// renk bloğu: izometrik levha (ön yüz + koyu kalınlık), altında görev etiketi
const BS = 35;
const blockW = (s, size = BS) => tw_(s, `600 ${size}px ${FONT}`) + size * .9;
function block(s, cx, cy, col, o = {}) {
  const size = o.size || BS, w = blockW(s, size), h = size * 1.6, sc = o.s ?? 1, a = o.a ?? 1; if (a <= 0 || sc <= 0) return w;
  const T = tri(col); g.save(); g.globalAlpha *= a; g.translate(cx, cy); g.scale(sc, sc);
  if (o.glow > 0) { g.fillStyle = `rgba(255,236,170,${.75 * o.glow})`; g.beginPath(); g.roundRect(-w / 2 - 12, -h / 2 - 12, w + 34, h + 34, 16); g.fill(); }
  const d = 9; g.fillStyle = T[2]; g.beginPath(); g.moveTo(-w / 2 + 6, h / 2); g.lineTo(w / 2, h / 2); g.lineTo(w / 2 + d, h / 2 + d); g.lineTo(-w / 2 + 6 + d, h / 2 + d); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(w / 2, -h / 2 + 6); g.lineTo(w / 2 + d, -h / 2 + 6 + d); g.lineTo(w / 2 + d, h / 2 + d); g.lineTo(w / 2, h / 2); g.closePath(); g.fill();
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 7); g.fillStyle = T[1]; g.fill();
  g.fillStyle = T[0]; g.fillRect(-w / 2 + 6, -h / 2 + 4, w - 12, 4);
  if (o.frame) { g.strokeStyle = INK; g.lineWidth = 3; g.setLineDash([9, 6]); g.beginPath(); g.roundRect(-w / 2 - 6, -h / 2 - 6, w + 12 + d, h + 12 + d, 10); g.stroke(); g.setLineDash([]); }
  g.font = `600 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col === RC.from || col === RC.hl ? INK : '#FFFFFF'; g.fillText(s, 0, 2);
  g.restore();
  if (o.label) txt(o.label, cx, cy + h / 2 + 30, o.lsize || 25, { w: 500, a: a * (o.la ?? 1), halo: true });
  return w;
}
// blok dizisi: id ile yer değiştirerek kayar
function blocks(parts, cx, y, o = {}) {
  const size = o.size || BS, gap = o.gap ?? 14;
  const lay = ps => { const ws = ps.map(p => blockW(p.txt, size) + 9), tot = ws.reduce((a, b) => a + b, 0) + gap * (ps.length - 1); let x = cx - tot / 2; const pos = {}; ps.forEach((p, i) => { pos[p.id] = x + ws[i] / 2 - 4; x += ws[i] + gap; }); return pos; };
  const now = lay(parts), old = o.from ? lay(o.from) : now, u = eio(o.u ?? 1);
  parts.forEach((p, i) => { const x0 = old[p.id] ?? now[p.id], x = lerp(x0, now[p.id], u), isNew = o.from && !(p.id in old);
    const pin_ = p.t0 != null ? back(seg(o.t, p.t0, p.t0 + .35), 2) : 1;
    block(p.txt, x, y, p.col, { size, s: (isNew ? back(seg(u, .2, 1), 2) : 1) * pin_, a: o.a ?? 1, glow: p.glow || 0, frame: p.frame, label: o.labels ? p.label : null, la: p.la ?? 1 }); });
  if (o.from) o.from.forEach(p => { if (!(p.id in now)) block(p.txt, old[p.id], y, p.col, { size, s: 1 - ss(seg(u, 0, .4)), a: o.a ?? 1 }); });
}
// sayaç (donma anı): halka + 3-2-1
function counter(x, y, t0, dur = 3, a = 1) {
  if (a <= 0) return; const f = clamp((tt_ - t0) / dur), n = Math.max(1, Math.ceil(dur - (tt_ - t0)));
  g.save(); g.globalAlpha *= a; g.beginPath(); g.arc(x, y, 46, 0, TAU); g.fillStyle = PAPER; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
  g.beginPath(); g.arc(x, y, 38, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - f)); g.strokeStyle = RC.from; g.lineWidth = 9; g.lineCap = 'round'; g.stroke();
  g.restore(); txt(String(n), x, y + 2, 44, { w: 600, a });
}
let tt_ = 0;

// —— altyazı: harita etiketi kartı, kelime kelime ——
const SUBY = 1395, SUBH = 132, SUBW = 900;
function subWords(l) { const ws = l.metin.split(/\s+/).filter(Boolean), k = l.kelimeler || []; const d = (l.t1 - l.t0) / ws.length;
  return ws.map((w, i) => ({ w, t0: k.length === ws.length ? k[i].t0 : l.t0 + i * d })); }
function colorOf(w, dil) { const n = w.toLowerCase().replace(/[^a-z'çğıöşü-]/g, '');
  if (/^(prevent|prevented|stop|stopped|didn't)$/.test(n)) return RC.fiil; if (n === 'from' || n.startsWith("from'")) return RC.from;
  if (/^(leaving|finishing|sleeping|landing|-ing|-ing'le)$/.test(n)) return RC.ing; return null; }
function subtitle(t) {
  const l = Z.satirlar.find(s => t >= s.t0 - .08 && t < s.t1 + .35); if (!l) return;
  const words = subWords(l), size = 44, f = `600 ${size}px ${FONT}`; g.font = f;
  // satırlara böl (≤ 2 satır göster; uzun satırda pencere kayar)
  const lines = []; let cur = [], cw = 0, maxw = SUBW - 110; for (const w of words) { const ww = g.measureText(w.w + ' ').width; if (cw + ww > maxw && cur.length) { lines.push(cur); cur = []; cw = 0; } cur.push(w); cw += ww; } if (cur.length) lines.push(cur);
  let li = 0; for (let i = 0; i < lines.length; i++) if (t >= lines[i][0].t0 - .05) li = i; const start = Math.max(0, li - (li % 2)); const show = lines.slice(start, start + 2);
  const a = seg(t, l.t0 - .08, l.t0 + .12) * (1 - seg(t, l.t1 + .15, l.t1 + .35));
  const x = (W - SUBW) / 2 - 10, y = SUBY;
  cardBox(x, y, SUBW, SUBH, a, { cube: l.dil === 'en' ? RC.hl : RC.oz, draw: eo(seg(t, l.t0 - .08, l.t0 + .15)) });
  g.save(); g.globalAlpha *= a; g.font = f; g.textBaseline = 'middle';
  show.forEach((ln, j) => { let xx = x + 70; const yy = y + (show.length === 1 ? SUBH / 2 : 40 + j * 54) + 2;
    for (const w of ln) { const on = t >= w.t0 - .05; const c = colorOf(w.w, l.dil); g.fillStyle = on ? (c || INK) : 'rgba(46,37,34,.28)'; g.fillText(w.w, xx, yy); xx += g.measureText(w.w + ' ').width; } });
  g.restore();
}

// ================= zaman çizelgesi: tahta ve kamera =================
const BOARDS = [['A', 0], ['B', tA.stop], ['C', tA.sira - .3], ['D', tA.qb - .3], ['A', tA.ozet - .3]];
function boardAt(t) { let i = 0; for (let j = 0; j < BOARDS.length; j++) if (t >= BOARDS[j][1]) i = j; return i; }
const mixK = (a, b, f) => Math.exp(lerp(Math.log(a), Math.log(b), f));
function camKey(t) {   // {x,y,z,k, cy}
  const keys = [
    [0, { x: 30, y: 30, z: 0, k: 9.6, cy: 760 }],
    [tA.cut - .2, { x: 30, y: 30, z: 0, k: 9.6, cy: 760 }],
    [tA.s02 + .6, { x: 46, y: 13.5, z: 1.5, k: 19, cy: 780 }],
    [tA.no - .1, { x: 46, y: 13.8, z: 1.5, k: 19.5, cy: 780 }],
    [tA.no + 1.1, { x: 36, y: 32, z: 0, k: 10.5, cy: 720 }],
    [tA.parca - .2, { x: 36, y: 32, z: 0, k: 10.5, cy: 720 }],
    [tA.parca + .9, { x: 32, y: 30, z: 0, k: 7.4, cy: 580 }],
  ];
  let a = keys[0], b = keys[0];
  for (let i = 0; i < keys.length; i++) { if (t >= keys[i][0]) { a = keys[i]; b = keys[i + 1] || keys[i]; } }
  const f = b === a ? 0 : eio(seg(t, a[0], b[0])); const A = a[1], B = b[1];
  return { x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f), z: lerp(A.z, B.z, f), k: mixK(A.k, B.k, f), cy: lerp(A.cy, B.cy, f) };
}
function drawBoard(id, t, cam, dx = 0) {
  const iso = new Iso2(g); iso.cam = { x: cam.x, y: cam.y, z: cam.z, k: cam.k }; iso.ox = dx; iso.oy = cam.cy - H / 2;
  iso.desat = cam.desat || 0;
  if (id === 'A') boardA(iso, t, { cut: seg(t, tA.cut, tA.cut + .9) });
  else if (id === 'B') boardB(iso, t); else if (id === 'C') boardC(iso, t); else boardD(iso, t);
  iso.flush(); iso.desat = 0; return iso;
}
const CAM = { B: { x: 30, y: 29, z: 1, k: 7.6, cy: 560 }, C: { x: 31, y: 27, z: 0, k: 7.6, cy: 560 }, D: { x: 23, y: 19, z: 1, k: 10, cy: 540 } };
function camFor(id, t) {
  if (id === 'A') { if (t >= tA.ozet - .3) { const f = eio(seg(t, tA.end - .2, tA.end + .9)); return { x: 30, y: 30, z: 0, k: mixK(6.4, 9.6, f), cy: lerp(545, 720, f) }; } return camKey(t); }
  const c = { ...CAM[id] }; return c;
}

// —— pinler ve etiketler (tahta üstü) ——
function boardLabels(iso, id, t) {
  if (id === 'A' && t < tA.ozet - .3) {
    const wide = t < tA.cut || t > tA.no + .9;
    const la = wide ? 1 : 0;
    if (t < tA.parca + .4) {
      const pa = t < tA.cut - .2 ? seg(t, .6, 1.6) : seg(t, tA.no + .9, tA.no + 1.9);
      pin(iso, 20, 21.7, 3.6, { a: pa * la, title: 'OTOBÜS', num: '22:30', unit: 'SAMSUN', dir: -1, up: 120, len: 50, ns: 36 });
      pin(iso, 47, 53, 1, { a: seg(t, tA.no + 1.2, tA.no + 2.2) * la, title: 'YOL KAPALI', num: 'KAR', unit: '', dir: 1, up: 110, len: 40, ns: 36, dot: RC.fiil });
    }
    // güzergâh: otobüsten yola; otobüs simgesi peronda kalır
    const ra = seg(t, tA.no + .9, tA.no + 2.2);
    if (ra > 0 && t < tA.parca + .6) {
      const pts = ROUTE.map(p => iso.P(p[0], p[1], .3)); const gg = iso.g;
      cutLine(gg, pts, ra, { dash: [12, 9], lw: 3 });
      const [bx, by] = iso.P(20, 21.7, 1.8); ring(gg, bx, by, 15 * iso.cam.k * .42, seg(t, tA.no + 1.5, tA.no + 2.2), tt_, 'BURADA KALDI', { ts: 24, ang: -2.6 });
      const [ex, ey] = iso.P(47, 52.8, .5); if (ra > .95) mark(ex, ey - 4, false, 20, seg(t, tA.no + 2.1, tA.no + 2.4));
    }
  }
  if (id === 'B') { pin(iso, 32, 26, 13, { a: seg(t, tA.fog, tA.fog + 1), title: 'SİS · İNİŞ YOK', num: 'BEKLEME', unit: 'turu', dir: 1, up: 100, len: 40, ns: 34 }); }
  if (id === 'C') { pin(iso, 40, 38, 0, { a: seg(t, tA.sira + .2, tA.sira + 1.2), title: 'ŞİDDETLİ YAĞMUR', num: 'MAÇ', unit: 'yarıda kaldı', dir: 1, up: 150, len: 40, ns: 34 }); }
  if (id === 'D') { pin(iso, 32, 34.5, 2.6, { a: seg(t, tA.qb + .2, tA.qb + 1.2), title: 'GÜRÜLTÜ', num: '03:00', unit: 'gece', dir: 1, up: 60, len: 70, ns: 34, dot: RC.oz }); }
}

// ================= sahne çizimi =================
const SENT = { // ana repliğin parçaları
  base: [{ id: 'oz', txt: 'The snow', col: RC.oz, label: 'özne · engelleyen' }, { id: 'v', txt: 'prevented', col: RC.fiil, label: 'fiil' }, { id: 'n', txt: 'the bus', col: RC.eng, label: 'engellenen' }, { id: 'f', txt: 'from', col: RC.from, label: 'edat' }, { id: 'i', txt: 'leaving', col: RC.ing, label: 'fiil -ing' }],
};
function phaseRow(t) {
  const B = SENT.base;
  const NEG = [B[0], { id: 'v2', txt: "didn't prevent", col: RC.fiil }, B[2], B[3], B[4]];
  const SOR = [{ id: 'did', txt: 'Did', col: RC.fiil }, B[0], { id: 'v3', txt: 'prevent', col: RC.fiil }, B[2], B[3], { id: 'i', txt: 'leaving?', col: RC.ing }];
  const US = [B[0], B[1], { id: 'n2', txt: 'us', col: RC.eng }, { ...B[3], frame: 1 }, { ...B[4], frame: 1 }];
  const FOG = [{ id: 'oz2', txt: 'The fog', col: RC.oz }, { id: 'v4', txt: 'stopped', col: RC.fiil }, { id: 'n3', txt: 'the plane', col: RC.eng }, B[3], { id: 'i2', txt: 'landing', col: RC.ing }];
  const gl = (id, t0) => 1 - seg(t, t0 + 1.6, t0 + 2.2);
  if (t < tA.neg - .2) return { parts: B, from: null, u: 1, tag: '' };
  if (t < tA.soru - .2) return { parts: NEG.map(p => p.id === 'v2' ? { ...p, glow: gl('v2', tA.neg) } : p), from: B, u: seg(t, tA.neg - .2, tA.neg + .35), tag: 'OLUMSUZ' };
  if (t < tA.us - .2) return { parts: SOR.map(p => ['did', 'v3'].includes(p.id) ? { ...p, glow: gl('d', tA.soru) } : p), from: NEG, u: seg(t, tA.soru - .2, tA.soru + .35), tag: 'SORU' };
  if (t < tA.stop - .1) return { parts: US.map(p => p.id === 'n2' ? { ...p, glow: gl('n', tA.us) } : p), from: SOR, u: seg(t, tA.us - .2, tA.us + .35), tag: 'ENGELLENEN DEĞİŞİR' };
  return { parts: FOG.map(p => p.id === 'v4' ? { ...p, glow: gl('s', tA.stop) } : p), from: US, u: seg(t, tA.stop - .1, tA.stop + .45), tag: 'STOP DA AYNI KALIP' };
}
function header(t, a = 1) {   // üst etiket (seri + konu), tek satır
  if (a <= 0) return; cube(78, 282, RC.from, 12);
  txt('DİLBİLGİSİ', 102, 282, 24, { w: 600, align: 'left', track: 3, a, halo: true });
  g.save(); g.textAlign = 'right'; g.restore();
  const f = `600 38px ${FONT}`; g.font = f; const parts = [['prevent', RC.fiil], [' … ', INK], ['from', RC.from], [' + fiil', INK], ['-ing', RC.ing]];
  const tot = parts.reduce((s, p) => s + g.measureText(p[0]).width, 0); rich(parts, 950 - tot / 2, 282, 38, { a, w: 600 });
}
function render(t) {
  tt_ = t;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const bi = boardAt(t), id = BOARDS[bi][0], tsw = BOARDS[bi][1];
  const bgc = id === 'A' ? BG : id === 'B' ? '#DDE2E3' : id === 'C' ? '#D9E2DA' : '#D6DCE6';
  background(g, null, bgc);
  // tahta geçişi: eski sola kayar, yeni sağdan gelir
  const sw = bi > 0 ? seg(t, tsw - .05, tsw + .6) : 1;
  const desat = frozen(t) ? .35 * ss(seg(t, FREEZE.find(([a, b]) => t >= a && t < b)[0], FREEZE.find(([a, b]) => t >= a && t < b)[0] + .3)) : 0;
  let iso;
  if (sw < 1) { const pid = BOARDS[bi - 1][0], pc = camFor(pid, tsw - .01); drawBoard(pid, tsw - .01, { ...pc }, -W * eio(sw)); }
  { const c = camFor(id, t); c.desat = desat; iso = drawBoard(id, t, c, W * (1 - eio(sw))); }
  // hava: kar / sis / yağmur (donunca durur)
  if (id === 'A') snowfall(g, t, t < tA.parca + .6 || t > tA.ozet ? 170 : 90, 230, t < tA.parca + .6 || t > tA.ozet ? 1380 : 860);
  if (id === 'B') fog(g, t, seg(t, tsw, tsw + .8));
  if (id === 'C') rain(g, t);
  if (sw >= 1 || true) boardLabels(iso, id, t);
  if (desat > 0) { g.fillStyle = `rgba(40,50,70,${desat * .25})`; g.fillRect(0, 0, W, H); }
  if (!KAPAK) header(t, t < tA.ozet - .3 ? 1 : 1 - seg(t, tA.end, tA.end + .5));
  if (KAPAK) { kapak(); return; }
  overlay(t);
  subtitle(t);
}
function overlay(t) {
  // 0. açılış: Türkçe cümle + iki çeviri
  {
    const a = seg(t, .1, .5) * (1 - seg(t, tA.cut - .3, tA.cut + .2));
    if (a > 0) {
      cardBox(60, 1128, 900, 248, a, { cube: RC.oz, draw: eo(seg(t, .1, .6)) });
      txt('Kar, otobüsün kalkmasını engelledi.', 525, 1180, 44, { w: 600, a });
      const o1 = back(seg(t, 1.0, 1.4)), o2 = back(seg(t, 1.6, 2.0));
      for (const [i, o, s1, s2] of [[0, o1, 'The snow prevented the bus ', 'to leave.'], [1, o2, 'The snow prevented the bus ', 'from leaving.']]) {
        if (o <= 0) continue; const yy = 1252 + i * 72;
        g.save(); g.translate(510, yy); g.scale(o, o); g.translate(-510, -yy);
        g.beginPath(); g.roundRect(100, yy - 30, 820, 60, 10); g.fillStyle = 'rgba(233,226,210,.9)'; g.fill();
        block(i ? 'B' : 'A', 140, yy - 3, RC.oz, { size: 26 });
        rich([[s1, INK], [s2, INK]], 560, yy, 34, { w: 500 });
        g.restore();
      }
    }
  }
  // 1. replik etiketi (öğrencinin üstünde)
  {
    const a = seg(t, tA.s02 - .1, tA.s02 + .3) * (1 - seg(t, tA.no - .1, tA.no + .3));
    if (a > 0 && t < tA.parca + .2) {
      const hl = seg(t, wt('s02', 'prevented'), wt('s02', 'leaving') + .4);
      cardBox(70, 1080, 880, 200, a, { cube: RC.hl, draw: eo(seg(t, tA.s02 - .1, tA.s02 + .3)) });
      txt('ÖĞRENCİ · TELEFONDA', 110, 1118, 22, { w: 600, align: 'left', track: 3, a });
      txt('Bad news.', 510, 1168, 44, { w: 500, a });
      rich([['The snow ', INK], ['prevented', INK, { hl: RC.hl, hlA: hl }], [' the bus ', INK], ['from leaving', INK, { hl: RC.hl, hlA: hl }], ['.', INK]], 510, 1232, 44, { a, w: 600 });
      // konuşma çizgisi öğrenciye
      g.save(); g.globalAlpha *= a * (t < tA.no + .6 ? 1 : 1 - seg(t, tA.no + .6, tA.no + 1)); g.strokeStyle = INK; g.lineWidth = 2; g.setLineDash([6, 6]);
      const c = camKey(t), px = 540 + (STUD.x - c.x - (STUD.y - c.y)) * C30 * c.k, py = c.cy + ((STUD.x - c.x + STUD.y - c.y) * .5 - (3.4 - c.z)) * c.k;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px, 1080); g.stroke(); g.restore();
    }
  }
  // 2. soru + sayaç + cevap
  {
    const a = seg(t, tA.q1 - .1, tA.q1 + .25) * (1 - seg(t, tA.parca - .3, tA.parca));
    if (a > 0) {
      cardBox(110, 820, 800, 120, a, { cube: RC.from });
      txt('Otobüs yola çıktı mı?', 520, 882, 46, { w: 600, a });
      counter(860, 880, T1('s03'), tA.no - T1('s03'), a * (1 - seg(t, tA.no - .05, tA.no + .2)));
      const na = back(seg(t, tA.no, tA.no + .35), 2);
      if (na > 0) { g.save(); g.translate(880, 880); g.scale(na, na); g.rotate(-.12); g.beginPath(); g.roundRect(-82, -40, 164, 80, 10); g.fillStyle = RC.fiil; g.fill(); g.restore(); txt('Hayır.', 880, 882, 40, { w: 600, col: '#fff', a: Math.min(1, na) }); }
      const ma = seg(t, wt('s04', 'bir'), wt('s04', 'bir') + .4) * a;
      if (ma > 0) { cardBox(80, 1120, 860, 190, ma, { cube: RC.fiil }); rich([['prevent', RC.fiil], [' … ', INK], ['from', RC.from], [' = bir işin olmasına engel olmak', INK]], 510, 1180, 34, { a: ma });
        const ga = seg(t, wt('s04', 'gerçekleşmedi', 0, .85) - .2, wt('s04', 'gerçekleşmedi', 0, .85) + .2) * ma; mark(230, 1250, false, 22, ga); txt('İş gerçekleşmez: otobüs kalkmadı.', 540, 1252, 34, { w: 500, a: ga }); }
    }
  }
  // 3. parçalar + kalıp + not   ve   4. değişim
  if (t >= tA.parca - .1 && t < tA.sira - .2) {
    const a = seg(t, tA.parca - .1, tA.parca + .3) * (1 - seg(t, tA.sira - .5, tA.sira - .2));
    const R = phaseRow(t);
    const split = seg(t, tA.parca + .3, tA.parca + 1.0);
    const lab = (id) => { const k = { oz: wt('s05b', 'the', 0, .05), v: wt('s05b', 'prevented', 0, .4), n: wt('s05b', 'the', 1, .75), f: T0('s06'), i: wt('s06', 'leaving', 0, .8) }[id]; return k ?? 0; };
    if (R.tag === '') {
      const parts = R.parts.map(p => ({ ...p, la: seg(t, lab(p.id) - .1, lab(p.id) + .3), glow: (t > lab(p.id) - .1 && t < lab(p.id) + .9) ? 1 - seg(t, lab(p.id) + .5, lab(p.id) + .9) : 0 }));
      // önce tek parça cümle, sonra bloklara ayrılır
      if (split < 1) { g.save(); g.globalAlpha *= a * (1 - split); cardBox(70, 860, 880, 120, 1, { cube: RC.hl }); rich([['The snow prevented the bus from leaving.', INK]], 510, 920, 44); g.restore(); }
      if (split > 0) blocks(parts.map(p => ({ ...p })), 495, 920, { a: a * split, labels: true, t, gap: 12 });
    } else {
      blocks(R.parts, 495, 920, { a, from: R.from, u: R.u, t, gap: 12, labels: false });
    }
    // genel kalıp
    const ka = seg(t, tA.kalip - .1, tA.kalip + .4) * (1 - seg(t, tA.neg - .4, tA.neg - .1));
    if (ka > 0) {
      cardBox(60, 1030, 900, 130, ka, { cube: RC.fiil });
      txt('GENEL KALIP', 110, 1060, 20, { w: 600, align: 'left', track: 3, a: ka });
      blocks([{ id: 'a', txt: 'Özne', col: RC.oz }, { id: 'b', txt: 'prevent', col: RC.fiil }, { id: 'c', txt: 'kişi / şey', col: RC.eng }, { id: 'd', txt: 'from', col: RC.from }, { id: 'e', txt: 'fiil -ing', col: RC.ing }], 520, 1108, { size: 30, a: ka, gap: 10 });
    }
    const ea = seg(t, tA.edat - .1, tA.edat + .4) * (1 - seg(t, tA.neg - .4, tA.neg - .1));
    if (ea > 0) {
      cardBox(60, 1185, 900, 150, ea, { cube: RC.from });
      rich([['from', RC.from], [' = edat  →  ardından fiil ', INK], ['-ing', RC.ing]], 520, 1225, 34, { a: ea });
      const ta = seg(t, wt('s08', 'yüzden') - .1, wt('s08', 'yüzden') + .3) * ea;
      mark(250, 1290, false, 20, ta); rich([['to leave', INK, { strike: seg(t, wt('s08', 'yüzden'), wt('s08', 'yüzden') + .5) }]], 370, 1292, 34, { a: ta });
      mark(610, 1290, true, 20, seg(t, wt('s08', 'from', 1, .8) - .1, wt('s08', 'from', 1, .8) + .3) * ea); rich([['from ', RC.from], ['leaving', RC.ing]], 750, 1292, 34, { a: seg(t, wt('s08', 'from', 1, .8) - .1, wt('s08', 'from', 1, .8) + .3) * ea });
    }
    const ba = seg(t, tA.brit - .1, tA.brit + .4) * (1 - seg(t, tA.neg - .4, tA.neg - .1));
    if (ba > 0) txt("Not: İngiliz İngilizcesinde from bazen düşer; sınavda from'lu hâl.", 520, 1360, 26, { w: 500, col: '#6E6A66', a: ba, halo: true });
    // değişim: tam cümle kartı
    if (R.tag) {
      const sent = { 'OLUMSUZ': [['The snow ', INK], ["didn't prevent", RC.fiil], [' the bus ', INK], ['from ', RC.from], ['leaving', RC.ing], ['.', INK]], 'SORU': [['Did', RC.fiil], [' the snow ', INK], ['prevent', RC.fiil], [' the bus ', INK], ['from ', RC.from], ['leaving', RC.ing], ['?', INK]],
        'ENGELLENEN DEĞİŞİR': [['The snow prevented ', INK], ['us', RC.eng], [' from ', RC.from], ['leaving', RC.ing], ['.', INK]], 'STOP DA AYNI KALIP': [['The fog ', INK], ['stopped', RC.fiil], [' the plane ', INK], ['from ', RC.from], ['landing', RC.ing], ['.', INK]] }[R.tag];
      const sa = seg(t, tA.neg - .2, tA.neg + .3) * a;
      cardBox(60, 1080, 900, 130, sa, { cube: RC.hl });
      txt(R.tag, 110, 1112, 21, { w: 600, align: 'left', track: 3, a: sa });
      g.save(); g.globalAlpha *= ss(R.u); rich(sent, 520, 1146, 38, { a: sa }); g.restore();
      if (R.tag === 'ENGELLENEN DEĞİŞİR' || R.tag === 'STOP DA AYNI KALIP') txt('from + -ing yerinde kalır', 520, 1260, 30, { w: 500, a: sa * seg(t, wt('s16', 'yerinde', 0, .2) - .1, wt('s16', 'yerinde', 0, .2) + .3), halo: true });
    }
  }
  // 5. kontrol a: seçmeli
  {
    const a = seg(t, tA.sira - .1, tA.sira + .3) * (1 - seg(t, tA.qb - .5, tA.qb - .2));
    if (a > 0) {
      txt('SIRA SENDE · 1', 520, 912, 24, { w: 600, track: 4, a, halo: true });
      const qa = seg(t, tA.qa - .1, tA.qa + .3) * a;
      cardBox(60, 940, 900, 120, qa, { cube: RC.from });
      rich([['Heavy rain ', INK], ['prevented', RC.fiil], [' the players ', INK], ['_____', INK], [' the match.', INK]], 520, 1002, 36, { a: qa });
      const opts = [['a)', 'to finish'], ['b)', 'from finishing'], ['c)', 'from finish']], ok = seg(t, tA.ansA, tA.ansA + .35);
      opts.forEach(([k, s], i) => { const oa = back(seg(t, wt('s19', ['finish', 'finishing', 'finish'][i], [0, 0, 1][i], [.62, .78, .92][i]) - .1, wt('s19', ['finish', 'finishing', 'finish'][i], [0, 0, 1][i], [.62, .78, .92][i]) + .25), 2) * qa, yy = 1105 + i * 86;
        if (oa <= 0) return; const good = i === 1; g.save(); g.globalAlpha *= Math.min(1, oa) * (good ? 1 : 1 - .55 * ok);
        g.beginPath(); g.roundRect(180, yy - 34, 660, 68, 10); g.fillStyle = good && ok > 0 ? hexA(RC.eng, .25 + .6 * ok) : 'rgba(251,244,230,.96)'; g.fill(); g.strokeStyle = good && ok > 0 ? RC.eng : INK; g.lineWidth = good && ok > 0 ? 4 : 2; g.stroke(); g.restore();
        txt(k, 230, yy + 2, 34, { w: 600, a: Math.min(1, oa) }); txt(s, 520, yy + 2, 36, { w: 500, a: Math.min(1, oa) * (good ? 1 : 1 - .55 * ok) });
        if (good) mark(790, yy, true, 22, ok); });
      counter(900, 1190, T1('s19'), tA.ansA - T1('s19'), qa * seg(t, T1('s19') - .1, T1('s19')) * (1 - seg(t, tA.ansA - .05, tA.ansA + .2)));
      const ea = seg(t, wt('s20', 'çünkü', 0, .5) - .1, wt('s20', 'çünkü', 0, .5) + .3) * a;
      if (ea > 0) rich([['from', RC.from], [' edat → fiil ', INK], ['-ing', RC.ing], [': from ', INK], ['finishing', RC.ing]], 520, 1355, 32, { a: ea });
    }
  }
  // 6. kontrol b: kendin kur
  {
    const a = seg(t, tA.qb - .1, tA.qb + .3) * (1 - seg(t, tA.ozet - .5, tA.ozet - .2));
    if (a > 0) {
      txt('SIRA SENDE · 2 · KENDİN KUR', 520, 918, 24, { w: 600, track: 4, a, halo: true });
      cardBox(60, 940, 900, 120, a, { cube: RC.oz });
      txt('Gürültü uyumamı engelledi.', 520, 1002, 44, { w: 600, a });
      counter(540, 1170, T1('s21'), tA.ansB - T1('s21'), a * seg(t, T1('s21') - .1, T1('s21')) * (1 - seg(t, tA.ansB - .05, tA.ansB + .2)));
      const ra = seg(t, tA.ansB - .05, tA.ansB + .2);
      if (ra > 0) {
        const tt = [wt('s22', 'noise', 0, .2), wt('s22', 'prevented', 0, .4), wt('s22', 'me', 0, .65), wt('s22', 'from', 0, .75), wt('s22', 'sleeping', 0, .85)];
        blocks([{ id: 'a', txt: 'The noise', col: RC.oz, t0: tt[0] - .2, label: 'engelleyen' }, { id: 'b', txt: 'prevented', col: RC.fiil, t0: tt[1] - .2, label: 'fiil' }, { id: 'c', txt: 'me', col: RC.eng, t0: tt[2] - .2, label: 'engellenen' }, { id: 'd', txt: 'from', col: RC.from, t0: tt[3] - .2, label: 'edat' }, { id: 'e', txt: 'sleeping', col: RC.ing, t0: tt[4] - .2, label: 'fiil -ing' }], 520, 1170, { a, t, labels: true, gap: 12, size: 38 });
      }
    }
  }
  // 7. özet + açılışa dönüş + kapanış
  {
    const a = seg(t, tA.ozet - .2, tA.ozet + .3) * (1 - seg(t, tA.end - .1, tA.end + .4));
    if (a > 0) {
      cardBox(60, 790, 900, 400, a, { cube: RC.from, draw: eo(seg(t, tA.ozet - .2, tA.ozet + .4)) });
      txt('ÖZET', 110, 826, 22, { w: 600, align: 'left', track: 4, a });
      const r1 = seg(t, tA.ozet, tA.ozet + .4) * a, r2 = seg(t, T0('s24') + 1.6, T0('s24') + 2.0) * a, r3 = seg(t, T0('s24') + 3.2, T0('s24') + 3.6) * a;
      txt('Ne zaman?', 110, 880, 30, { w: 600, align: 'left', a: r1, col: RC.fiil }); txt('Bir işin olmasına engel olunduğunu söylerken', 110, 922, 30, { w: 500, align: 'left', a: r1 }); txt('(iş gerçekleşmez).', 110, 960, 30, { w: 500, align: 'left', a: r1 });
      txt('Nasıl?', 110, 1016, 30, { w: 600, align: 'left', a: r2, col: RC.fiil });
      if (r2 > 0) blocks([{ id: 'a', txt: 'Özne', col: RC.oz }, { id: 'b', txt: 'prevent', col: RC.fiil }, { id: 'c', txt: 'kişi / şey', col: RC.eng }, { id: 'd', txt: 'from', col: RC.from }, { id: 'e', txt: 'fiil -ing', col: RC.ing }], 520, 1066, { size: 28, a: r2, gap: 10 });
      txt('Örnek:', 110, 1140, 30, { w: 600, align: 'left', a: r3, col: RC.fiil }); rich([['The snow ', INK], ['prevented', RC.fiil], [' the bus ', INK], ['from ', RC.from], ['leaving', RC.ing], ['.', INK]], 590, 1142, 30, { a: r3, w: 500 });
      // açılıştaki iki cümle
      const oa = seg(t, tA.son - .1, tA.son + .3) * a;
      if (oa > 0) {
        cardBox(60, 1215, 900, 165, oa, { cube: RC.oz });
        const st = seg(t, wt('s25', 'leave', 0, .55), wt('s25', 'leave', 0, .55) + .5), ok = seg(t, wt('s25', 'leaving', 0, .9) - .1, wt('s25', 'leaving', 0, .9) + .3);
        mark(120, 1262, false, 19, st); rich([['The snow prevented the bus ', INK], ['to leave', INK, { strike: st }], ['.', INK]], 540, 1264, 32, { a: oa, w: 500 });
        mark(120, 1334, true, 19, ok); rich([['The snow prevented the bus ', INK], ['from ', RC.from], ['leaving', RC.ing], ['.', INK]], 540, 1336, 32, { a: oa, w: 500 });
      }
    }
    // kapanış lejantı
    const ea = seg(t, tA.end, tA.end + .6);
    if (ea > 0) {
      cardBox(140, 1150, 800, 200, ea, { cube: RC.from });
      txt('ingilizcecim.com', 540, 1220, 60, { w: 600, a: ea });
      rich([['prevent', RC.fiil], [' … ', INK], ['from', RC.from], [' + fiil', INK], ['-ing', RC.ing]], 540, 1295, 34, { a: ea, w: 500 });
    }
  }
}
function kapak() {
  g.save(); g.fillStyle = 'rgba(220,228,236,.0)'; g.restore();
  cardBox(70, 1010, 940, 360, 1, { cube: RC.from });
  txt('DİLBİLGİSİ · YDT / YDS', 540, 1070, 30, { w: 600, track: 5 });
  rich([['prevent', RC.fiil], [' … ', INK], ['from', RC.from]], 540, 1180, 112, { w: 700 });
  rich([['+ fiil', INK], ['-ing', RC.ing]], 540, 1305, 80, { w: 600 });
}
function events() {
  const ev = [], add = (type, t) => ev.push({ type, t: +t.toFixed(3) });
  add('pop', 1.0); add('pop', 1.6); add('whoosh', tA.cut); add('click', tA.q1); add('click', T1('s03') + .1); add('click', T1('s03') + 1.1); add('click', T1('s03') + 2.1); add('thump', tA.no);
  add('pop', wt('s04', 'bir')); add('whoosh', tA.parca + .3);
  add('pop', wt('s05b', 'the', 0, .05)); add('pop', wt('s05b', 'prevented', 0, .4)); add('pop', wt('s05b', 'the', 1, .75)); add('pop', T0('s06')); add('ding', T0('s07')); add('pop', T0('s08')); add('ding', wt('s08', 'from', 1, .8));
  add('pop', tA.neg - .1); add('pop', tA.soru - .1); add('pop', tA.us - .1); add('whoosh', tA.stop - .05); add('pop', tA.stop + .3);
  add('whoosh', tA.sira - .3); add('pop', tA.qa); add('click', T1('s19') + .1); add('click', T1('s19') + 1.1); add('click', T1('s19') + 2.1); add('ding', tA.ansA);
  add('whoosh', tA.qb - .3); add('click', T1('s21') + .1); add('click', T1('s21') + 1.1); add('click', T1('s21') + 2.1); add('ding', tA.ansB);
  add('whoosh', tA.ozet - .3); add('pop', tA.son); add('ding', wt('s25', 'leaving', 0, .9)); add('ding', tA.end);
  return ev.filter(e => e.t >= 0 && e.t < DUR).sort((a, b) => a.t - b.t);
}
for (const w of [400, 500, 600, 700]) await document.fonts.load(`${w} 40px Jost`, 'ĞğŞşİıÇçÖöÜüAa');
window.DUR = DUR; window.EV = events(); window.TEXTS = Z.satirlar.map(s => s.metin);
window.render = async t => render(t);
render(parseFloat(Q.get('t') ?? '8'));
window.READY = true;
