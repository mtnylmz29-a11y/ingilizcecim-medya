// ingilizcecim.com · window (Kelimelerin Tarihçesi) — stil: silhouette-hikaye (bej kâğıt, siyah siluetler, ufuk, güneş, krem altyazı kutusu)
import { clamp, lerp, seg, ss, back, TAU } from '/core/lib.js';
const W = 1080, H = 1920, GY = 1240;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const KAPAK = /kapak=1/.test(location.search);
const F = `'Fredoka'`;
const C = { paper: '#efe3c8', paper2: '#e2cfa6', sil: '#1d1a17', orange: '#e0751f', sun: '#f2a23a', cream: '#fbf3df', sky: '#9fc3d6', glass: '#bfe0ec', dark: '#24201c', red: '#c2492a' };
let Z = null; const L = {};
const T0 = id => L[id].t0, T1 = id => L[id].t1;
const findW = (id, sub, d = 0) => { const k = L[id].kelimeler.find(w => w.w.toLowerCase().includes(sub)); return k ? k.t0 : L[id].t0 + d; };
const sm = (x, a, b) => ss(seg(x, a, b));
const rnd = (i, sd) => { const s = Math.sin(i * 12.9898 + sd * 78.233) * 43758.5453; return s - Math.floor(s); };

function tx(str, x, y, size, col = C.sil, o = {}) {
  const { w = 700, align = 'center', a = 1, rot = 0, stroke = null } = o;
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.font = `${w} ${size}px ${F}`; g.textAlign = align; g.textBaseline = 'middle';
  if (stroke) { g.lineWidth = stroke[1]; g.strokeStyle = stroke[0]; g.lineJoin = 'round'; g.strokeText(str, 0, 0); }
  g.fillStyle = col; g.fillText(str, 0, 0); g.restore();
}
function chip(str, x, y, size, col, bg, a = 1, rot = 0) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= Math.min(1, a * 1.5); g.translate(x, y); g.rotate(rot); const sc = lerp(.6, 1, back(Math.min(1, a))); g.scale(sc, sc); g.font = `700 ${size}px ${F}`;
  const w = g.measureText(str).width + size * 1.1, h = size * 1.5;
  g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, size * .4); g.fill(); g.lineWidth = 5; g.strokeStyle = C.sil; g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 2); g.restore();
}
// üst başlık kutusu (koyu zemin + beyaz büyük harf)
function header(str, y, k) {
  if (k <= 0) return; g.save(); g.globalAlpha *= sm(k, 0, .4); g.translate(0, (1 - back(Math.min(1, k))) * -30);
  g.font = `700 52px ${F}`; const w = g.measureText(str).width + 80;
  g.fillStyle = C.dark; g.beginPath(); g.roundRect(540 - w / 2, y - 46, w, 92, 16); g.fill();
  g.fillStyle = C.orange; g.fillRect(540 - w / 2 + 24, y + 30, w - 48, 6);
  tx(str, 540, y + 2, 52, '#fff'); g.restore();
}
function paperBG() {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, C.paper); gr.addColorStop(1, C.paper2);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,90,50,${.04 + rnd(i, 2) * .05})`; g.fillRect(rnd(i, 3) * W, rnd(i, 5) * H, 2 + rnd(i, 7) * 3, 2 + rnd(i, 8) * 3); }
  const vg = g.createRadialGradient(540, 900, 600, 540, 900, 1300); vg.addColorStop(0, 'rgba(80,50,20,0)'); vg.addColorStop(1, 'rgba(80,50,20,.25)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
function sun(x, y, r, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; const gr = g.createRadialGradient(x, y, r * .2, x, y, r * 2.2); gr.addColorStop(0, 'rgba(242,162,58,.45)'); gr.addColorStop(1, 'rgba(242,162,58,0)'); g.fillStyle = gr; g.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4); g.fillStyle = C.sun; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); }
function horizon(y = GY) { g.fillStyle = C.sil; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 60) g.lineTo(x, y - Math.sin(x * .01) * 8); g.lineTo(W, y + 30); g.lineTo(0, y + 30); g.fill(); g.fillRect(0, y + 28, W, 4); }
function ground(y = GY) { g.fillStyle = 'rgba(29,26,23,.12)'; g.fillRect(0, y, W, 300); g.fillStyle = C.sil; g.fillRect(0, y - 3, W, 6); }
// rüzgâr çizgileri
function wind(x, y, len, t, a = 1, n = 4, dir = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.strokeStyle = C.sil; g.lineCap = 'round'; g.lineWidth = 6;
  for (let i = 0; i < n; i++) { const ph = (t * .9 + i / n) % 1, yy = y + i * 38 - n * 19, xx = x + dir * ph * len; g.globalAlpha = a * Math.sin(ph * Math.PI);
    g.beginPath(); g.moveTo(xx - dir * 120, yy); g.bezierCurveTo(xx - dir * 60, yy - 18, xx - dir * 20, yy + 14, xx, yy); g.arc(xx, yy - 16, 16, Math.PI / 2, -Math.PI * (dir > 0 ? .1 : .9), dir < 0); g.stroke(); }
  g.restore();
}
// göz ikonu (barışçıl, yumuşak)
function eye(x, y, s, open = 1, col = C.sil) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 9; g.strokeStyle = col; g.fillStyle = C.cream;
  const h = 70 * open; g.beginPath(); g.moveTo(-120, 0); g.quadraticCurveTo(0, -h * 1.6, 120, 0); g.quadraticCurveTo(0, h * 1.6, -120, 0); g.closePath(); g.fill(); g.stroke();
  if (open > .2) { g.fillStyle = col; g.beginPath(); g.arc(0, 0, 38 * Math.min(1, open * 1.3), 0, TAU); g.fill(); g.fillStyle = C.cream; g.beginPath(); g.arc(12, -12, 10, 0, TAU); g.fill(); }
  g.restore();
}
// siluet kişi: ayak (x,y), s ölçek
function person(x, y, s, t, o = {}) {
  const { walk = 0, hat = false, arms = 'down', dir = 1, hair = false, dress = false, wave = 0 } = o;
  g.save(); g.translate(x, y); g.scale(s * dir, s); g.fillStyle = C.sil; g.strokeStyle = C.sil; g.lineCap = 'round';
  const sw = Math.sin(walk) * 26, bob = walk ? Math.abs(Math.cos(walk)) * 6 : 0; g.translate(0, -bob);
  g.lineWidth = 22; g.beginPath(); g.moveTo(-12, -150); g.lineTo(-12 + sw, -6); g.moveTo(12, -150); g.lineTo(12 - sw, -6); g.stroke();
  g.beginPath(); if (dress) { g.moveTo(-32, -300); g.lineTo(32, -300); g.lineTo(62, -120); g.lineTo(-62, -120); } else { g.moveTo(-40, -300); g.lineTo(40, -300); g.lineTo(46, -145); g.lineTo(-46, -145); } g.closePath(); g.fill();
  g.lineWidth = 18; g.beginPath(); g.moveTo(-34, -285);
  if (arms === 'up') { g.lineTo(-70, -340); g.lineTo(-74 + Math.sin(t * 8) * 10 * wave, -400); } else if (arms === 'point') { g.lineTo(-90, -300); g.lineTo(-150, -320); } else { g.lineTo(-56, -215); g.lineTo(-54, -160); }
  g.moveTo(34, -285); g.lineTo(56, -215); g.lineTo(54, -160); g.stroke();
  g.beginPath(); g.arc(0, -345, 46, 0, TAU); g.fill();
  if (hat) { g.beginPath(); g.ellipse(0, -378, 78, 14, 0, 0, TAU); g.fill(); g.beginPath(); g.roundRect(-44, -440, 88, 66, 14); g.fill(); }
  if (hair) { g.beginPath(); g.ellipse(-30, -320, 22, 60, .25, 0, TAU); g.fill(); g.beginPath(); g.ellipse(30, -320, 22, 60, -.25, 0, TAU); g.fill(); }
  g.restore();
}
// ahşap uzun ev (çatı deliği)
function longhouse(x, y, s, t, smoke = 0, windA = 0) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = C.sil;
  g.beginPath(); g.moveTo(-330, 0); g.lineTo(-330, -170); g.lineTo(-60, -360); g.lineTo(-20, -360); g.lineTo(-20, -330); g.lineTo(20, -330); g.lineTo(20, -360); g.lineTo(60, -360); g.lineTo(330, -170); g.lineTo(330, 0); g.closePath(); g.fill();
  // çatı deliği (ışık)
  g.fillStyle = C.sun; g.beginPath(); g.roundRect(-18, -358, 36, 26, 6); g.fill();
  // kapı (ışık)
  g.fillStyle = 'rgba(242,162,58,.9)'; g.beginPath(); g.roundRect(-45, -120, 90, 120, [40, 40, 0, 0]); g.fill();
  // çatı kirişleri
  g.strokeStyle = C.sil; g.lineWidth = 14; g.beginPath(); g.moveTo(-90, -380); g.lineTo(-40, -330); g.moveTo(90, -380); g.lineTo(40, -330); g.stroke();
  g.restore();
  if (smoke > 0) for (let i = 0; i < 6; i++) { const ph = (t * .35 + i / 6) % 1; g.save(); g.globalAlpha = smoke * (1 - ph) * .55; g.fillStyle = '#6d635a'; g.beginPath(); g.arc(x + Math.sin(ph * 6 + i) * 30 * s + ph * 80, y - 360 * s - ph * 330, (24 + ph * 50) * s, 0, TAU); g.fill(); g.restore(); }
  if (windA > 0) wind(x + 130 * s, y - 470 * s, 260, t, windA, 3, -1);
}
function cottage(x, y, s, glass = 0, lit = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = C.sil;
  g.beginPath(); g.moveTo(-240, 0); g.lineTo(-240, -230); g.lineTo(0, -400); g.lineTo(240, -230); g.lineTo(240, 0); g.closePath(); g.fill();
  g.fillRect(120, -380, 50, 110);
  // pencere
  g.fillStyle = glass > 0 ? C.glass : `rgba(242,162,58,${lit})`; g.fillRect(-150, -190, 120, 110);
  if (glass > 0) { g.save(); g.globalAlpha = glass; g.strokeStyle = C.sil; g.lineWidth = 10; g.beginPath(); g.moveTo(-90, -190); g.lineTo(-90, -80); g.moveTo(-150, -135); g.lineTo(-30, -135); g.stroke(); g.restore(); }
  g.fillStyle = 'rgba(242,162,58,.85)'; g.beginPath(); g.roundRect(40, -150, 90, 150, [40, 40, 0, 0]); g.fill();
  g.restore();
}
function ship(x, y, s, t) {
  g.save(); g.translate(x, y + Math.sin(t * 2) * 6); g.rotate(Math.sin(t * 1.6) * .03); g.scale(s, s); g.fillStyle = C.sil;
  g.beginPath(); g.moveTo(-260, -40); g.quadraticCurveTo(-280, -150, -230, -170); g.lineTo(-215, -150); g.quadraticCurveTo(-240, -100, -200, -40); g.lineTo(200, -40); g.quadraticCurveTo(240, -100, 215, -150); g.lineTo(230, -170); g.quadraticCurveTo(280, -150, 260, -40); g.quadraticCurveTo(0, 40, -260, -40); g.fill();
  g.fillRect(-8, -420, 16, 390);
  g.fillStyle = C.cream; g.strokeStyle = C.sil; g.lineWidth = 8; g.beginPath(); g.moveTo(-150, -400); g.lineTo(150, -400); g.quadraticCurveTo(170, -250, 150, -110); g.lineTo(-150, -110); g.quadraticCurveTo(-170, -250, -150, -400); g.fill(); g.stroke();
  g.fillStyle = C.red; for (let i = 0; i < 3; i++) g.fillRect(-150 + i * 100, -400, 50, 290);
  g.restore();
}
function sea(y, t) { g.fillStyle = 'rgba(29,26,23,.85)'; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 20) g.lineTo(x, y + Math.sin(x * .03 + t * 2) * 8); g.lineTo(W, H); g.lineTo(0, H); g.fill(); }
const talk = (t, ids) => ids.some(id => t >= T0(id) && t <= T1(id) + .1) ? 1 : 0;

// ---------- SAHNELER ----------
function sHook(t, s) {
  const u = t - s;
  tx('WINDOW', 540, 420, 170, C.sil, { a: sm(u, .1, .5) });
  tx('pencere', 540, 560, 74, C.orange, { a: seg(u, .8, 1.2), w: 600 });
  sun(540, 1000, 150, seg(u, .2, .8));
  // pencere çerçevesi içinde göz
  const k = seg(u, .3, 1.2);
  g.save(); g.globalAlpha *= k; g.fillStyle = C.sil; g.beginPath(); g.roundRect(290, 760, 500, 480, 30); g.fill(); g.fillStyle = C.sky; g.beginPath(); g.roundRect(320, 790, 440, 420, 18); g.fill(); g.restore();
  const op = sm(t, findW('s01', 'göz', 3), findW('s01', 'göz', 3) + .5);
  eye(540, 1000, 1.3, op);
  wind(820, 1000, 300, t, seg(u, 1.2, 1.8) * (1 - op * .5), 4, -1);
  chip('rüzgârın gözü', 540, 1330, 60, C.cream, C.orange, op, -.03);
}
function sHouse(t, s) {
  const u = t - s; header('İSKANDİNAVYA · 1000 YIL ÖNCE', 330, seg(u, .1, .5));
  sun(820, 900, 110, 1); horizon(GY - 40);
  // dağlar
  g.fillStyle = 'rgba(29,26,23,.35)'; g.beginPath(); g.moveTo(0, GY - 40); g.lineTo(160, 900); g.lineTo(330, GY - 40); g.lineTo(420, 960); g.lineTo(600, GY - 40); g.fill();
  ground(GY);
  const smk = seg(t, T0('s03') + .3, T0('s03') + 1.2), wa = seg(t, T0('s04'), T0('s04') + .6);
  longhouse(560, GY, 1.05, t, smk, wa);
  // aile
  const wk = seg(t, T0('s02') + .3, T1('s02')), px = lerp(-60, 170, wk);
  person(px, GY, .85, t, { hat: true, walk: wk > 0 && wk < 1 ? t * 7 : 0 });
  person(px + 120, GY, .6, t, { hair: true, dress: true, walk: wk > 0 && wk < 1 ? t * 8 : 0, arms: t > T0('s03') + .5 ? 'point' : 'down', dir: -1 });
  chip('cam yok!', 800, 620, 54, C.sil, C.cream, seg(t, findW('s02', 'cam', 2.5), findW('s02', 'cam', 2.5) + .4), .04);
  chip('duman ↑', 820, 760, 50, C.sil, C.cream, seg(t, findW('s03', 'duman', 1.5), findW('s03', 'duman', 1.5) + .4), -.04);
  chip('rüzgâr ↓', 280, 700, 50, C.cream, C.orange, wa, .03);
}
function sEtym(t, s) {
  const u = t - s; header('ESKİ İSKANDİNAVCA', 330, seg(u, .1, .5));
  const a0 = seg(t, T0('s05') + .2, T0('s05') + .8);
  tx('vindauga', 540, 520, 128, C.orange, { a: a0, stroke: [C.sil, 10] });
  const k1 = seg(t, findW('s06', 'vindr', .1) - .1, findW('s06', 'vindr', .1) + .4), k2 = seg(t, findW('s06', 'auga', 1.5) - .1, findW('s06', 'auga', 1.5) + .4);
  const card = (x, k, big, small, icon) => { if (k <= 0) return; g.save(); g.globalAlpha *= sm(k, 0, .3); g.translate(x, 860 + (1 - back(k)) * 60);
    g.fillStyle = C.cream; g.strokeStyle = C.sil; g.lineWidth = 7; g.beginPath(); g.roundRect(-210, -200, 420, 400, 26); g.fill(); g.stroke();
    icon(); tx(big, 0, 90, 70, C.sil); tx(small, 0, 158, 50, C.orange, { w: 600 }); g.restore(); };
  card(285, k1, 'vindr', 'rüzgâr', () => wind(60, -60, 120, t, 1, 3, 1));
  card(795, k2, 'auga', 'göz', () => eye(0, -60, .9, 1));
  tx('+', 540, 860, 110, C.sil, { a: k2 });
  const k3 = seg(t, findW('s06', 'gözü', 3.2) - .2, findW('s06', 'gözü', 3.2) + .3);
  chip('= rüzgâr gözü', 540, 1200, 66, C.cream, C.orange, k3, -.02);
  // küçük siluet kız işaret eder
  person(940, 1340, .42, t, { hair: true, dress: true, arms: k3 > 0 ? 'up' : 'down', wave: 1 });
}
function sShip(t, s) {
  const u = t - s; header('DENİZİ AŞAN KELİME', 330, seg(u, .1, .5));
  sun(260, 820, 90, 1);
  sea(1120, t);
  tx('İSKANDİNAVYA', 860, 560, 44, C.sil, { a: seg(u, .3, .7) }); tx('İNGİLTERE', 210, 560, 44, C.sil, { a: seg(u, .6, 1) });
  g.save(); g.strokeStyle = C.orange; g.lineWidth = 7; g.setLineDash([22, 18]); g.beginPath(); g.moveTo(860, 610); g.quadraticCurveTo(540, 520, 210, 610); g.globalAlpha = seg(u, .4, 1.2); g.stroke(); g.restore();
  const k = seg(t, T0('s07'), T1('s07') + .3); ship(lerp(900, 330, ss(k)), 1120, .95, t);
  chip('vindauga', lerp(900, 330, ss(k)), 790, 50, C.cream, C.orange, seg(u, .8, 1.2));
  wind(1000, 880, 240, t, .8, 3, -1);
}
function sEngland(t, s) {
  const u = t - s; header("İNGİLTERE · 1200'LER", 330, seg(u, .1, .5));
  horizon(GY - 30); ground(GY);
  g.fillStyle = 'rgba(29,26,23,.5)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(880 + i * 60, GY - 200 - i * 30, 90, 0, TAU); g.fill(); } g.fillRect(900, GY - 200, 24, 200);
  cottage(420, GY, 1.05, 0, 1);
  const w1 = seg(t, findW('s08', 'windou', 2.5) - .1, findW('s08', 'windou', 2.5) + .3);
  chip('windou', 310, 760, 64, C.cream, C.orange, w1, -.04);
  person(760, GY, .8, t, { hat: true, arms: w1 > 0 ? 'point' : 'down', dir: 1 });
}
function sGlass(t, s) {
  const u = t - s; header('ZAMANLA CAM GELDİ', 330, seg(u, .1, .5));
  sun(540, 560, 80, .8);
  const gk = seg(t, findW('s10', 'cam', 1.2), findW('s10', 'cam', 1.2) + .8);
  // büyük pencere
  g.fillStyle = C.sil; g.beginPath(); g.roundRect(240, 680, 600, 640, 24); g.fill();
  g.fillStyle = C.sky; g.fillRect(280, 720, 520, 560);
  g.save(); g.globalAlpha = gk; g.fillStyle = C.glass; g.fillRect(280, 720, 520, 560); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(320, 1100); g.lineTo(420, 760); g.lineTo(470, 760); g.lineTo(370, 1100); g.fill(); g.restore();
  g.strokeStyle = C.sil; g.lineWidth = 22; g.save(); g.globalAlpha = gk; g.beginPath(); g.moveTo(540, 720); g.lineTo(540, 1280); g.moveTo(280, 1000); g.lineTo(800, 1000); g.stroke(); g.restore();
  wind(760, 960, 300, t, 1 - gk, 4, -1);
  chip('cam', 700, 820, 56, C.sil, C.cream, gk, .05);
  const nk = seg(t, findW('s10', 'kaldı', 3.5) - .3, findW('s10', 'kaldı', 3.5) + .2);
  chip('adı aynı kaldı: rüzgâr gözü', 540, 1230, 50, C.cream, C.orange, nk, -.02);
  person(150, 1400, .55, t, { hair: true, dress: true, arms: 'up', wave: nk });
}
function sExample(t, s) {
  const u = t - s; const l = L.s11;
  // oda: siluet pencere + perde
  const op = seg(t, findW('s11', 'opened', .6) - .1, findW('s11', 'window', 1.2) + .3);
  g.fillStyle = C.sil; g.fillRect(560, 900, 380, 420); g.fillStyle = C.sky; g.fillRect(590, 930, 320, 360);
  sun(800, 1020, 50, op);
  // kanatlar açılır
  g.fillStyle = C.glass; g.strokeStyle = C.sil; g.lineWidth = 8;
  const wd = 160 * (1 - op * .8);
  g.fillRect(590, 930, wd, 360); g.strokeRect(590, 930, wd, 360); g.fillRect(910 - wd, 930, wd, 360); g.strokeRect(910 - wd, 930, wd, 360);
  // perde dalgalanır
  const bl = op * (Math.sin(t * 4) * .5 + .5);
  g.fillStyle = C.orange; g.beginPath(); g.moveTo(540, 880); g.quadraticCurveTo(470 - bl * 60, 1100, 530 - bl * 90, 1330); g.lineTo(590, 1330); g.lineTo(600, 880); g.fill();
  wind(900, 1100, 260, t, op, 3, -1);
  ground(1340);
  person(380, 1340, .8, t, { hair: true, dress: true, arms: op > 0 && op < 1 ? 'point' : 'down', dir: -1 });
  // cümle kartı
  g.save(); g.fillStyle = C.cream; g.strokeStyle = C.sil; g.lineWidth = 6; g.globalAlpha *= seg(u, .1, .5); g.beginPath(); g.roundRect(60, 420, 960, 400, 26); g.fill(); g.stroke(); g.restore();
  const words = l.metin.split(' '); const rows = [words.slice(0, 4), words.slice(4, 8), words.slice(8)];
  const tot = words.length, kw = l.kelimeler; let wi = 0;
  rows.forEach((r, ri) => { g.font = `700 64px ${F}`; const ws = r.map(w => g.measureText(w + ' ').width), tw = ws.reduce((a, b) => a + b, 0); let x = 540 - tw / 2;
    r.forEach((w, j) => { const idx = wi + j, kt0 = kw[Math.min(kw.length - 1, Math.floor(idx * kw.length / tot))].t0; const lit = t >= kt0 - .02;
      tx(w, x + ws[j] / 2 - 6, 510 + ri * 96, 64, lit ? (w.startsWith('window') ? C.orange : C.sil) : 'rgba(29,26,23,.25)'); x += ws[j]; }); wi += r.length; });
  const tr = seg(t, T0('s11') + (T1('s11') - T0('s11')) * .6, T0('s11') + (T1('s11') - T0('s11')) * .85);
  tx('Odaya biraz temiz hava girsin diye', 540, 1440, 44, C.sil, { a: tr, w: 600 }); tx('pencereyi açtı.', 540, 1494, 44, C.sil, { a: tr, w: 600 });
}
function sEnd(t, s) {
  const u = t - s;
  tx('WINDOW', 540, 440, 150, C.sil, { a: seg(u, .1, .5) });
  tx('= rüzgâr gözü', 540, 580, 68, C.orange, { a: seg(u, .4, .8) });
  sun(540, 900, 120, 1);
  g.fillStyle = C.sil; g.beginPath(); g.roundRect(340, 720, 400, 380, 24); g.fill(); g.fillStyle = C.sky; g.fillRect(370, 750, 340, 320);
  eye(540, 910, 1.0, 1);
  wind(760, 910, 260, t, .9, 3, -1);
  const e = seg(t, T0('s13') - .1, T0('s13') + .4);
  if (e > 0) { g.save(); g.globalAlpha *= e; g.fillStyle = C.dark; g.beginPath(); g.roundRect(150, 1150, 780, 150, 24); g.fill(); tx('ingilizcecim.com', 540, 1226, 86, C.sun); g.restore(); }
}
let SC = [];
const buildScenes = () => { SC = [[sHook, 0], [sHouse, T0('s02') - .25], [sEtym, T0('s05') - .25], [sShip, T0('s07') - .25], [sEngland, T0('s08') - .25], [sGlass, T0('s10') - .25], [sExample, T0('s11') - .25], [sEnd, T1('s11') + .15]]; };
const sceneAt = t => { let i = 0; for (let j = 0; j < SC.length; j++) if (t >= SC[j][1]) i = j; return i; };
function caption(t) {
  let cur = null; for (const id in L) { const l = L[id]; if (t >= l.t0 - .05 && t <= l.t1 + .35) cur = l; }
  if (!cur || cur.id === 's11') return;
  const words = cur.metin.split(' '), kw = cur.kelimeler;
  const started = kw.filter(w => t >= w.t0).length, ai = Math.min(words.length - 1, Math.max(0, Math.round((started - 1) * words.length / kw.length)));
  g.save(); g.font = `700 50px ${F}`;
  const lines = [[]]; let wsum = 0;
  words.forEach((w, i) => { const wd = g.measureText(w + ' ').width; if (wsum + wd > 880 && lines[lines.length - 1].length) { lines.push([]); wsum = 0; } lines[lines.length - 1].push(i); wsum += wd; });
  const lh = 66, h = lines.length * lh + 40, y0 = 1520 - h;
  g.fillStyle = 'rgba(251,243,223,.97)'; g.strokeStyle = C.sil; g.lineWidth = 5; g.beginPath(); g.roundRect(60, y0, 960, h, 22); g.fill(); g.stroke();
  lines.forEach((ln, li) => { const ws = ln.map(i => g.measureText(words[i] + ' ').width), tw = ws.reduce((a, b) => a + b, 0); let x = 540 - tw / 2;
    ln.forEach((i, j) => { g.fillStyle = i === ai && started > 0 ? C.orange : C.sil; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(words[i], x, y0 + 20 + lh / 2 + li * lh); x += ws[j]; }); });
  g.restore();
}
window.render = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  paperBG();
  if (!Z) return;
  if (KAPAK) { cover(t); return; }
  const i = sceneAt(t), [f, s] = SC[i];
  if (i > 0 && t < s + .5) { const k = seg(t, s, s + .5); g.globalAlpha = 1 - k; SC[i - 1][0](Math.min(t, s), SC[i - 1][1]); g.globalAlpha = k; f(t, s); g.globalAlpha = 1; }
  else f(t, s);
  caption(t);
};
function cover(t) {
  sun(820, 900, 110, 1); horizon(GY - 40); ground(GY);
  longhouse(560, GY, 1.05, t, 1, 1);
  person(170, GY, .85, t, { hat: true }); person(290, GY, .6, t, { hair: true, dress: true, arms: 'point', dir: -1 });
  g.fillStyle = C.dark; g.beginPath(); g.roundRect(150, 300, 780, 84, 16); g.fill(); tx('KELİMELERİN TARİHÇESİ', 540, 344, 48, '#fff');
  tx('WINDOW', 540, 500, 168, C.sil, { stroke: [C.cream, 12] });
  chip('= rüzgâr gözü', 540, 650, 60, C.cream, C.orange, 1, -.02);
  tx('YDT / YDS kelimesi', 540, 1430, 50, C.sil, { w: 600 });
}
(async () => {
  Z = await (await fetch('ses/zaman.json')).json(); Z.satirlar.forEach(l => L[l.id] = l);
  await Promise.all([document.fonts.load(`700 64px ${F}`, 'ğşİıçüöÜÇŞĞâ'), document.fonts.load(`600 46px ${F}`, 'ğşİıçüöÜÇŞĞâ')]);
  await document.fonts.ready;
  buildScenes();
  const endT = T1('s13') + .8;
  window.DUR = Math.max(Z.dur, endT + 2.0);
  const e = [{ t: .5, type: 'pop' }];
  for (let i = 1; i < SC.length; i++) e.push({ t: SC[i][1], type: 'whoosh' });
  e.push({ t: findW('s01', 'göz', 3), type: 'ding' }, { t: findW('s06', 'vindr', .1), type: 'pop' }, { t: findW('s06', 'auga', 1.5), type: 'pop' }, { t: findW('s08', 'windou', 2.5), type: 'pop' }, { t: findW('s10', 'cam', 1.2), type: 'ding' }, { t: T0('s13'), type: 'ding' });
  window.EV = e.filter(x => x.t > 0).sort((a, b) => a.t - b.t);
  window.READY = true;
})();
