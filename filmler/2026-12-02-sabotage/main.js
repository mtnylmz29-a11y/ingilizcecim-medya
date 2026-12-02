// ingilizcecim.com · sabotage (Kelimelerin Tarihçesi) — stil: eski-kagit-cizim (sararmış kâğıt, mürekkep çizgiler, el yazısı etiketler)
import { clamp, lerp, seg, ss, back, hash, TAU } from '/core/lib.js';
const W = 1080, H = 1920, GY = 1230;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const KAPAK = /kapak=1/.test(location.search);
const F = `'Fredoka'`;
const C = { paper: '#e8d9b4', paper2: '#d9c597', ink: '#2a2118', rust: '#b5441f', teal: '#2d5d7b', wood: '#c28e52', woodD: '#8f6232', skin: '#f0cfa0', cream: '#fbf1d3', gold: '#d9a02b', green: '#5f7d3a' };
let Z = null; const L = {};
const T0 = id => L[id].t0, T1 = id => L[id].t1;
const findW = (id, sub, d = 0) => { const k = L[id].kelimeler.find(w => w.w.toLowerCase().includes(sub)); return k ? k.t0 : L[id].t0 + d; };
const sm = (x, a, b) => ss(seg(x, a, b));
const rnd = (i, sd) => { const s = Math.sin(i * 12.9898 + sd * 78.233) * 43758.5453; return s - Math.floor(s); };
let SD = 0;
const J = (i, a = 2.4) => (rnd(i, SD) - .5) * 2 * a;

// ---- mürekkep çizgisi: noktalar, k=0..1 çizim ilerlemesi ----
function ink(pts, o = {}) {
  const { k = 1, lw = 7, col = C.ink, fill = null, close = false, dash = null, jit = 2.2 } = o;
  if (k <= 0) return;
  const P = pts.map((p, i) => [p[0] + J(i * 2, jit), p[1] + J(i * 2 + 1, jit)]);
  if (close) P.push(P[0]);
  let tot = 0; const seg_ = [];
  for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg_.push(d); tot += d; }
  let need = tot * Math.min(1, k), acc = 0;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = col; if (dash) g.setLineDash(dash);
  g.beginPath(); g.moveTo(P[0][0], P[0][1]);
  let last = P[0];
  for (let i = 1; i < P.length; i++) {
    if (acc + seg_[i - 1] <= need) { g.lineTo(P[i][0], P[i][1]); acc += seg_[i - 1]; last = P[i]; }
    else { const f = (need - acc) / seg_[i - 1]; g.lineTo(lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)); break; }
  }
  if (fill && k > .6) { const a = g.globalAlpha; g.globalAlpha = a * sm(k, .6, 1); g.fillStyle = fill; g.fill(); g.globalAlpha = a; }
  g.stroke(); g.restore();
}
const ellp = (cx, cy, rx, ry, n = 22) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; };
const rectp = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
function tx(str, x, y, size, col = C.ink, o = {}) {
  const { w = 700, align = 'center', a = 1, rot = 0, stroke = null } = o;
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.font = `${w} ${size}px ${F}`; g.textAlign = align; g.textBaseline = 'middle';
  if (stroke) { g.lineWidth = stroke[1]; g.strokeStyle = stroke[0]; g.lineJoin = 'round'; g.strokeText(str, 0, 0); }
  g.fillStyle = col; g.fillText(str, 0, 0); g.restore();
}
function chip(str, x, y, size, col, bg, a = 1, rot = 0) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.font = `700 ${size}px ${F}`;
  const w = g.measureText(str).width + size * 1.1, h = size * 1.5;
  g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, size * .35); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 2); g.restore();
}
function stamp(str, x, y, size, col, a, rot = -.1) {
  if (a <= 0) return;
  const sc = lerp(1.7, 1, back(a)); g.save(); g.globalAlpha *= Math.min(1, a * 2); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  g.font = `700 ${size}px ${F}`; const w = g.measureText(str).width + 70, h = size * 1.55;
  g.lineWidth = 9; g.strokeStyle = col; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 18); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 12); g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 3); g.restore();
}
// ---- nesneler ----
function clog(x, y, s, k, t, o = {}) {
  g.save(); g.translate(x, y); g.scale(s * (o.flip || 1), s); if (o.rot) g.rotate(o.rot);
  const body = [[-95, 0], [-95, -46], [-78, -78], [-40, -92], [-6, -78], [10, -52], [62, -44], [100, -24], [108, 0]];
  ink(body, { k, lw: 8, fill: C.wood, close: true });
  ink([[-78, -78], [-40, -58], [-6, -78]], { k: k > .8 ? 1 : 0, lw: 5 });
  ink([[-60, -30], [-10, -26]], { k: k > .9 ? 1 : 0, lw: 3, col: C.woodD }); ink([[-70, -14], [30, -10]], { k: k > .9 ? 1 : 0, lw: 3, col: C.woodD });
  ink([[40, -26], [78, -22]], { k: k > .9 ? 1 : 0, lw: 3, col: C.woodD });
  g.restore();
}
function face(cx, cy, r, mood = 'smile', look = 0) {
  ink(ellp(cx - r * .38 + look, cy - r * .1, 4.5, 6, 8), { lw: 3, col: C.ink, fill: C.ink, jit: .3 });
  ink(ellp(cx + r * .38 + look, cy - r * .1, 4.5, 6, 8), { lw: 3, col: C.ink, fill: C.ink, jit: .3 });
  if (mood === 'smile') ink([[cx - r * .3, cy + r * .28], [cx, cy + r * .5], [cx + r * .3, cy + r * .28]], { lw: 4, jit: .5 });
  else if (mood === 'o') ink(ellp(cx, cy + r * .4, 6, 7, 10), { lw: 4, jit: .4 });
  else ink([[cx - r * .28, cy + r * .42], [cx + r * .28, cy + r * .38]], { lw: 4, jit: .4 });
}
// kişi: ayaklar (x,y), s ölçek, w yürüme fazı, kıyafet rengi
function person(x, y, s, t, o = {}) {
  const { shirt = C.teal, walk = 0, mood = 'smile', arms = 'down', cap = false, dir = 1, apron = false, look = 0, shoes = true } = o;
  g.save(); g.translate(x, y); g.scale(s * dir, s);
  const sw = Math.sin(walk) * 30, bob = Math.abs(Math.cos(walk)) * 8 * (walk ? 1 : 0);
  g.translate(0, -bob);
  // bacaklar
  ink([[-14, -150], [-14 + sw, -18]], { lw: 11 }); ink([[14, -150], [14 - sw, -18]], { lw: 11 });
  if (shoes) { clog(-14 + sw + 14, 0, .28, 1, t); clog(14 - sw + 14, 0, .28, 1, t); }
  // gövde
  ink([[-40, -170], [-34, -300], [34, -300], [40, -170]], { lw: 8, fill: shirt, close: true });
  if (apron) ink([[-26, -250], [-30, -170], [30, -170], [26, -250]], { lw: 5, fill: C.cream, close: true });
  // kollar
  const A = { down: [[-38, -285], [-62, -215], [-58, -170]], up: [[-38, -285], [-70, -330], [-60, -390]], wave: [[-38, -285], [-75, -320], [-90 + Math.sin(t * 9) * 14, -375]], throw: [[-38, -285], [-70, -330], [-92, -300]] }[arms];
  ink(A, { lw: 9 });
  const B = arms === 'throw' ? [[38, -285], [70, -250], [80, -190]] : [[38, -285], [62, -215], [58, -170]];
  ink(B, { lw: 9 });
  // kafa
  ink(ellp(0, -350, 52, 56, 24), { lw: 8, fill: C.skin, close: true });
  if (cap) { ink([[-54, -362], [-40, -405], [0, -420], [40, -405], [54, -362]], { lw: 7, fill: C.rust, close: true }); }
  face(0, -345, 52, mood, look);
  g.restore();
}
function gear(x, y, r, a, k = 1) {
  const p = []; const n = 10;
  for (let i = 0; i < n * 2; i++) { const ang = a + i / (n * 2) * TAU, rr = i % 2 ? r * .82 : r; p.push([x + Math.cos(ang) * rr, y + Math.sin(ang) * rr]); const ang2 = a + (i + .5) / (n * 2) * TAU; p.push([x + Math.cos(ang2) * rr, y + Math.sin(ang2) * rr]); }
  ink(p, { k, lw: 6, fill: C.paper2, close: true, jit: 1 }); ink(ellp(x, y, r * .3, r * .3, 14), { k, lw: 6, fill: C.cream, jit: 1 });
}
function cloud(x, y, s, col = C.cream, k = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  ink([[-90, 20], [-80, -10], [-45, -28], [-10, -50], [30, -34], [70, -24], [100, 6], [80, 30]], { k, lw: 7, fill: col, close: true, jit: 1.6 }); g.restore();
}
function paperBG(t) {
  const gr = g.createRadialGradient(540, 960, 200, 540, 960, 1250); gr.addColorStop(0, C.paper); gr.addColorStop(1, C.paper2);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { const x = rnd(i, 3) * W, y = rnd(i, 7) * H, r = 40 + rnd(i, 9) * 130; const sg = g.createRadialGradient(x, y, 0, x, y, r); sg.addColorStop(0, 'rgba(150,110,50,.10)'); sg.addColorStop(1, 'rgba(150,110,50,0)'); g.fillStyle = sg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const vg = g.createRadialGradient(540, 960, 600, 540, 960, 1250); vg.addColorStop(0, 'rgba(60,35,10,0)'); vg.addColorStop(1, 'rgba(60,35,10,.38)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
function banner(str, y, k) {
  if (k <= 0) return; g.save(); g.globalAlpha *= sm(k, 0, .4); g.translate(0, (1 - back(k)) * -40);
  g.font = `700 54px ${F}`; const w = g.measureText(str).width + 90;
  ink([[540 - w / 2, y - 44], [540 + w / 2, y - 44], [540 + w / 2 - 14, y], [540 + w / 2, y + 44], [540 - w / 2, y + 44], [540 - w / 2 + 14, y]], { lw: 6, fill: C.cream, close: true, jit: 1.4 });
  tx(str, 540, y + 3, 54, C.ink); g.restore();
}
const ground = (y = GY) => { ink([[-20, y], [300, y + 6], [700, y - 4], [1100, y + 3]], { lw: 7 }); for (let i = 0; i < 9; i++) ink([[60 + i * 125, y + 26], [100 + i * 125, y + 24]], { lw: 3, col: C.woodD }); };
const talk = (t, ids) => ids.some(id => t >= T0(id) && t <= T1(id) + .1) ? 1 : 0;

// ---------- SAHNELER ----------
function sHook(t, s) {
  const u = t - s;
  const k = seg(u, .2, 1.5);
  g.save(); g.beginPath(); g.rect(0, 300, lerp(0, W, k), 300); g.clip();
  tx('SABOTAGE', 540, 420, 158, C.rust, { stroke: [C.ink, 14] }); g.restore();
  tx('baltalama', 540, 560, 76, C.ink, { a: seg(u, 1.4, 1.9), w: 600 });
  clog(540, 1070, 3.0, seg(u, 1.0, 3.2), t);
  const pop = seg(t, findW('s01', 'tahta', 3.4), findW('s01', 'tahta', 3.4) + .5);
  chip('tahta ayakkabı', 540, 1165, 56, C.ink, C.cream, pop, -.04);
  tx('takır!', 800, 900 + Math.sin(u * 14) * 6, 70, C.rust, { a: seg(u, 3.6, 3.9) * (u < 4.9 ? 1 : 0), rot: .15 });
}
function sVillage(t, s) {
  const u = t - s; banner("FRANSA · 1800'ler", 350, seg(u, .1, .6));
  g.save(); g.translate(0, -110); ground();
  // kulübe
  ink(rectp(90, 920, 330, 310), { k: seg(u, .2, 1.4), lw: 7, fill: C.cream, close: true });
  ink([[60, 930], [255, 780], [450, 930]], { k: seg(u, .8, 1.8), lw: 8, fill: C.rust, close: true });
  ink(rectp(215, 1050, 80, 180), { k: seg(u, 1.4, 2), lw: 6, fill: C.woodD, close: true });
  // ağaç
  ink([[930, GY], [930, 960]], { k: seg(u, .3, 1), lw: 12, col: C.woodD }); ink(ellp(930, 880, 120, 105, 20), { k: seg(u, .6, 1.8), lw: 7, fill: C.green, close: true });
  // köylü yürür
  const a = T0('s02') + .4, b = T1('s03') + .2, kx = seg(t, a, b);
  const px = lerp(60, 700, kx), step = t * 7;
  const walking = kx > 0 && kx < 1;
  person(px, GY + 6, 1.15, t, { shirt: C.teal, walk: walking ? step : 0, cap: true, apron: true, shoes: true });
  if (t > T0('s03')) for (let i = 0; i < 4; i++) { const ph = (t * 3.5 + i * .25) % 1; tx('takır', px + 120 + (i % 2) * 40, GY - 80 - ph * 150 - i * 12, 48 + (i % 2) * 8, C.rust, { a: (1 - ph) * seg(t, T0('s03') + .2, T0('s03') + .6) * (walking ? 1 : 0.3), rot: -.12 + i * .08 }); }
  g.restore();
  chip('sabo = tahta ayakkabı', 540, 520, 46, C.ink, C.cream, seg(t, findW('s02', 'sabo', .8), findW('s02', 'sabo', .8) + .4), .02);
}
function sEtym(t, s) {
  const u = t - s; banner('KELİMENİN YOLU', 330, seg(u, .1, .5));
  const t1 = T0('s04') + .1, t2 = findW('s04', 'gürültü', 1.6) - .1, t3 = findW('s04', 'savma', 5) - .2;
  const card = (y, k, big, small, icon) => {
    if (k <= 0) return; g.save(); g.globalAlpha *= sm(k, 0, .35); g.translate((1 - back(k)) * 80, 0);
    ink([[110, y - 95], [970, y - 100], [966, y + 95], [114, y + 100]], { lw: 7, fill: C.cream, close: true, jit: 2 });
    icon(260, y + 8);
    tx(big, 640, y - 24, 76, C.rust, { w: 700 }); tx(small, 640, y + 40, 46, C.ink, { w: 600 }); g.restore();
  };
  card(590, seg(t, t1, t1 + .5), 'sabot', 'tahta ayakkabı', (x, y) => clog(x - 20, y + 50, 1.0, 1, t));
  ink([[540, 692], [540, 738]], { k: seg(t, t2 - .3, t2), lw: 8 }); ink([[515, 720], [540, 744], [565, 720]], { k: seg(t, t2 - .1, t2 + .1), lw: 8 });
  card(840, seg(t, t2, t2 + .5), 'saboter', 'gürültüyle yürümek', (x, y) => { clog(x - 20, y + 50, .8, 1, t); tx('takır', x + 20, y - 62, 38, C.rust, { rot: -.2, a: .9 }); tx('takır', x + 60, y - 28, 30, C.rust, { rot: .15, a: .8 }); });
  ink([[540, 942], [540, 988]], { k: seg(t, t3 - .3, t3), lw: 8 }); ink([[515, 970], [540, 994], [565, 970]], { k: seg(t, t3 - .1, t3 + .1), lw: 8 });
  card(1090, seg(t, t3, t3 + .5), 'baştan savma', 'işi bozuk yapmak', (x, y) => { ink([[x - 70, y + 30], [x - 30, y - 40], [x + 5, y + 36], [x + 36, y - 38], [x + 74, y + 30]], { lw: 8, col: C.rust }); });
}
function sFactory(t, s) {
  const u = t - s; banner("1900'lerin başı", 350, seg(u, .1, .6));
  ground(1300);
  // fabrika
  ink([[60, 1300], [60, 720], [260, 720], [260, 600], [330, 600], [330, 720], [820, 720], [820, 1300]], { k: seg(u, .2, 2), lw: 8, fill: C.paper2, close: true });
  ink(rectp(400, 780, 100, 90), { k: seg(u, 1.2, 1.8), lw: 6, fill: C.cream, close: true }); ink(rectp(560, 780, 100, 90), { k: seg(u, 1.3, 1.9), lw: 6, fill: C.cream, close: true });
  ink(rectp(270, 470, 50, 130), { k: seg(u, .6, 1.4), lw: 8, fill: C.woodD, close: true });
  const stopT = findW('s05', 'aksat', 5.2), run = 1 - sm(t, stopT, stopT + .6);
  for (let i = 0; i < 4; i++) { const ph = (t * .5 + i * .25) % 1; { const ga = g.globalAlpha; cloud(300 + ph * 60, 440 - ph * 260, .35 + ph * .3, C.cream); g.globalAlpha = ga; } }
  // makine + dişliler
  ink(rectp(430, 1040, 330, 260), { k: seg(u, 1, 2.2), lw: 8, fill: C.paper2, close: true });
  const ang = t * 2.2 * run;
  gear(520, 1130, 74, ang, seg(u, 1.6, 2.6)); gear(660, 1130, 60, -ang * 1.25 + .3, seg(u, 1.8, 2.8));
  person(250, 1306, .86, t, { shirt: C.rust, mood: 'smile', cap: true, arms: t > stopT ? 'down' : 'wave', dir: 1 });
  person(880, 1306, .86, t, { shirt: C.green, mood: 'smile', arms: t > stopT ? 'down' : 'wave', dir: -1 });
  tx('durdu', 600, 990, 64, C.rust, { a: seg(t, stopT + .3, stopT + .6), rot: -.06 });
}
function sRumor(t, s) {
  const u = t - s;
  const rv = seg(t, T0('s06') - .1, T0('s06') + .4), kt = seg(t, T0('s07') + .1, T0('s07') + .6);
  stamp('RİVAYETE GÖRE', 540, 420, 76, C.rust, rv * (1 - sm(kt, 0, .3)));
  stamp('KANIT YOK', 540, 420, 90, C.teal, kt);
  g.save(); g.translate(0, -90); ground(1300);
  // makine
  ink(rectp(640, 1080, 310, 220), { lw: 8, fill: C.paper2, close: true }); gear(720, 1170, 52, t * 1.1, 1); gear(850, 1170, 44, -t * 1.4, 1);
  const th = seg(t, findW('s06', 'fırlat', 3.4) - .5, findW('s06', 'fırlat', 3.4) + .9);
  person(210, 1306, .95, t, { shirt: C.rust, mood: 'smile', arms: th > 0 && th < .5 ? 'throw' : 'down', cap: true });
  const cx = lerp(300, 740, th), cy = 1050 - Math.sin(th * Math.PI) * 330 + th * 80;
  if (th > 0 && th < 1) clog(cx, cy, .7, 1, t, { rot: th * 9 });
  // dashed "söylenti" kutusu
  ink([[40, 600], [1040, 600], [1040, 1330], [40, 1330]], { lw: 5, col: C.rust, dash: [18, 16], close: true, jit: 1.6, k: rv });
  // x işareti
  const xk = seg(kt, .3, 1);
  ink([[660, 1000], [820, 1130]], { k: xk, lw: 18, col: C.teal }); ink([[820, 1000], [660, 1130]], { k: Math.max(0, xk * 2 - 1), lw: 18, col: C.teal });
  g.restore();
}
function sEnglish(t, s) {
  const u = t - s; banner('İNGİLİZCEDE', 350, seg(u, .1, .5));
  tx('sabotage', 540, 590, 146, C.rust, { stroke: [C.ink, 12], a: seg(u, .2, .7) });
  const chips = [['işi aksatmak', 760], ['planı bozmak', 900], ['baltalamak', 1040]];
  chips.forEach((c, i) => chip(c[0], 540 + (i % 2 ? 60 : -60), c[1], 58, C.ink, i == 1 ? C.gold : C.cream, seg(u, 1.2 + i * 1.0, 1.7 + i * 1.0), (i - 1) * .04));
  clog(540, 1190, 1.1, seg(u, .5, 1.6), t);
}
function sExample(t, s) {
  const u = t - s; const l = L.s09;
  ground(1330);
  // piknik
  ink([[130, 1330], [560, 1330], [600, 1250], [170, 1250]], { k: seg(u, .2, 1.2), lw: 7, fill: C.rust, close: true });
  ink(rectp(330, 1190, 120, 60), { k: seg(u, .8, 1.5), lw: 6, fill: C.wood, close: true });
  person(760, 1336, .75, t, { shirt: C.green, mood: t > T0('s09') + (T1('s09') - T0('s09')) * .55 ? 'o' : 'smile', arms: 'down', cap: false });
  const rk = seg(t, T0('s09') + (T1('s09') - T0('s09')) * .5, T0('s09') + (T1('s09') - T0('s09')) * .75);
  cloud(300, 1120 - (1 - rk) * 100, 1.7, '#c9c2b0', rk);
  if (rk > .5) for (let i = 0; i < 9; i++) { const ph = (t * 1.8 + i * .13) % 1; ink([[200 + i * 28, 1180 + ph * 110], [194 + i * 28, 1204 + ph * 110]], { lw: 5, col: C.teal }); }
  // cümle kartı
  g.save();
  ink([[70, 450], [1010, 442], [1014, 900], [66, 908]], { k: seg(u, .1, .6), lw: 7, fill: C.cream, close: true, jit: 2 });
  const words = 'Bad weather can sabotage even the best planned school picnic.'.split(' ');
  const rows = [words.slice(0, 4), words.slice(4, 8), words.slice(8)];
  const tot = words.length, kw = l.kelimeler;
  let wi = 0;
  rows.forEach((r, ri) => { g.font = `700 70px ${F}`; const ws = r.map(w => g.measureText(w + ' ').width), tw = ws.reduce((a, b) => a + b, 0); let x = 540 - tw / 2;
    r.forEach((w, j) => { const idx = wi + j, kt0 = kw[Math.min(kw.length - 1, Math.floor(idx * kw.length / tot))].t0; const lit = t >= kt0 - .02;
      tx(w, x + ws[j] / 2 - 6, 540 + ri * 112, 70, lit ? (w.startsWith('sabotage') ? C.rust : C.ink) : 'rgba(42,33,24,.28)', { w: 700 }); x += ws[j]; }); wi += r.length; });
  const tr = seg(t, T0('s09') + (T1('s09') - T0('s09')) * .62, T0('s09') + (T1('s09') - T0('s09')) * .85);
  g.restore();
  const trs = ['Kötü hava, en iyi planlanmış', 'okul pikniğini bile baltalayabilir.'];
  tx(trs[0], 540, 1000 - 70, 48, C.teal, { a: tr, w: 600 }); tx(trs[1], 540, 1000 - 12, 48, C.teal, { a: tr, w: 600 });
}
function sEnd(t, s) {
  const u = t - s;
  tx('SABOTAGE', 540, 450, 140, C.rust, { stroke: [C.ink, 13], a: seg(u, .1, .5) });
  clog(540, 960, 2.6, seg(u, .2, 1.4), t, { rot: Math.sin(t * 5) * .04 * talk(t, ['s10']) });
  tx('takır takır', 560, 640 + Math.sin(t * 6) * 6, 62, C.rust, { a: seg(u, 1.0, 1.4), rot: .08 });
  const e = seg(t, T0('s11') - .1, T0('s11') + .4);
  if (e > 0) { g.save(); g.globalAlpha *= e; ink([[150, 1040], [930, 1034], [934, 1190], [146, 1196]], { lw: 8, fill: C.ink, close: true, jit: 1.6 }); tx('ingilizcecim.com', 540, 1116, 90, C.gold); g.restore(); }
}
let SC = [];
const buildScenes = () => { SC = [[sHook, 0], [sVillage, T0('s02') - .25], [sEtym, T0('s04') - .3], [sFactory, T0('s05') - .3], [sRumor, T0('s06') - .3], [sEnglish, T0('s08') - .3], [sExample, T0('s09') - .3], [sEnd, T0('s10') - .25]]; };
const sceneAt = t => { let i = 0; for (let j = 0; j < SC.length; j++) if (t >= SC[j][1]) i = j; return i; };
// ---- altyazı ----
function caption(t) {
  let cur = null; for (const id in L) { const l = L[id]; if (t >= l.t0 - .05 && t <= l.t1 + .35) cur = l; }
  if (!cur || cur.id === 's09') return;
  const words = cur.metin.split(' '), kw = cur.kelimeler;
  const started = kw.filter(w => t >= w.t0).length, ai = Math.min(words.length - 1, Math.max(0, Math.round((started - 1) * words.length / kw.length)));
  g.save(); g.font = `700 50px ${F}`;
  const lines = [[]]; let wsum = 0;
  words.forEach((w, i) => { const wd = g.measureText(w + ' ').width; if (wsum + wd > 900 && lines[lines.length - 1].length) { lines.push([]); wsum = 0; } lines[lines.length - 1].push(i); wsum += wd; });
  const lh = 66, h = lines.length * lh + 40, y0 = 1500 - h;
  g.fillStyle = 'rgba(251,241,211,.96)'; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.roundRect(60, y0, 960, h, 26); g.fill(); g.stroke();
  lines.forEach((ln, li) => { const ws = ln.map(i => g.measureText(words[i] + ' ').width), tw = ws.reduce((a, b) => a + b, 0); let x = 540 - tw / 2;
    ln.forEach((i, j) => { g.fillStyle = i === ai && started > 0 ? C.rust : C.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(words[i], x, y0 + 20 + lh / 2 + li * lh); x += ws[j]; }); });
  g.restore();
}
window.render = t => {
  SD = Math.floor(t * 8); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  paperBG(t);
  if (!Z) return;
  if (KAPAK) { cover(t); return; }
  const i = sceneAt(t), [f, s] = SC[i];
  if (i > 0 && t < s + .5) { const k = seg(t, s, s + .5); g.globalAlpha = 1 - k; SC[i - 1][0](Math.min(t, s), SC[i - 1][1]); g.globalAlpha = k; f(t, s); g.globalAlpha = 1; }
  else f(t, s);
  caption(t);
};
function cover(t) {
  banner('KELİMELERİN TARİHÇESİ', 360, 1);
  tx('SABOTAGE', 540, 560, 168, C.rust, { stroke: [C.ink, 15] });
  tx('tahta ayakkabıdan baltalamaya', 540, 700, 56, C.ink, { w: 600 });
  clog(400, 1180, 2.4, 1, t, { rot: -.05 }); person(780, 1330, 1.0, t, { shirt: C.teal, cap: true, apron: true, arms: 'wave' });
  tx('takır!', 560, 920, 76, C.rust, { rot: -.1 }); ground(1330);
  tx('YDT / YDS kelimesi', 540, 1500, 50, C.ink, { w: 600 });
}
(async () => {
  Z = await (await fetch('ses/zaman.json')).json(); Z.satirlar.forEach(l => L[l.id] = l);
  await Promise.all([document.fonts.load(`700 64px ${F}`, 'ğşİıçüöÜÇŞĞ'), document.fonts.load(`600 46px ${F}`, 'ğşİıçüöÜÇŞĞ')]);
  await document.fonts.ready;
  buildScenes();
  const endT = T1('s11') + .8;
  window.DUR = Math.max(Z.dur, endT + 2.2);
  const e = [{ t: .5, type: 'pop' }];
  for (let i = 1; i < SC.length; i++) e.push({ t: SC[i][1], type: 'whoosh' });
  e.push({ t: T0('s01') + 3.4, type: 'pop' }, { t: T0('s03') + .5, type: 'thump' }, { t: T0('s03') + 1.2, type: 'thump' }, { t: T0('s04') + .2, type: 'pop' }, { t: findW('s04', 'gürültü', 1.6), type: 'pop' }, { t: findW('s04', 'savma', 5), type: 'pop' }, { t: findW('s05', 'aksat', 5.2), type: 'thump' }, { t: T0('s06') + .1, type: 'click' }, { t: findW('s06', 'fırlat', 3.4), type: 'whoosh' }, { t: T0('s07') + .3, type: 'thump' }, { t: T0('s08') + 1.2, type: 'pop' }, { t: T0('s08') + 2.2, type: 'pop' }, { t: T0('s08') + 3.2, type: 'pop' }, { t: T0('s09') + (T1('s09') - T0('s09')) * .55, type: 'thump' }, { t: T0('s11'), type: 'ding' });
  window.EV = e.filter(x => x.t > 0).sort((a, b) => a.t - b.t);
  window.READY = true;
})();
