// ingilizcecim.com · The more…, the more… — stil: ip-hikaye-3b (yarı 3B taş salon + kalın konturlu 2B karakterler + kırmızı iplik)
import { clamp, lerp, seg, back, TAU } from '/core/lib.js';
const W = 1080, H = 1920, GY = 1350;
const c = document.getElementById('c'), g = c.getContext('2d');
const KAPAK = /kapak=1/.test(location.search);
const F = `'Fredoka'`, S = `'IM Fell English'`;
const INK = '#17100d', RED = '#d92f2a', ORG = '#e8551f', CREAM = '#fdf0d2', GOLD = '#ffc247', GRN = '#2f9a5b';
let Z = null; const L = {};
const T0 = id => L[id].t0, T1 = id => L[id].t1;

function shape(path, fill, lw = 7, stroke = INK) { g.beginPath(); path(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = stroke; g.stroke(); } }
const ci = (x, y, r) => () => g.arc(x, y, r, 0, TAU);
const el = (x, y, rx, ry, rot = 0) => () => g.ellipse(x, y, rx, ry, rot, 0, TAU);
const rr = (x, y, w, h, r) => () => g.roundRect(x, y, w, h, r);
const poly = pts => () => { pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
const line = (pts, col, lw) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = lw; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
function txt(s, x, y, size, col = INK, { font = F, wt = '700', align = 'center', ow = 0, oc = INK, it = '' } = {}) {
  g.save(); g.font = `${it} ${font === S ? '400' : wt} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle';
  if (ow) { g.lineWidth = ow; g.lineJoin = 'round'; g.strokeStyle = oc; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
const tw = (s, size, font = F, it = '') => { g.save(); g.font = `${it} ${font === S ? '400' : '700'} ${size}px ${font}`; const w = g.measureText(s).width; g.restore(); return w; };
function pop(x, y, k, fn, rot = 0) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); const s = back(Math.min(k, 1), .6); g.scale(s, s); fn(); g.restore(); }
function talk(t, ids) { for (const id of ids) { const l = L[id]; if (!l || t < l.t0 || t > l.t1) continue; for (const k of (l.kelimeler || [])) if (t >= k.t0 && t <= k.t1) return .3 + .7 * Math.abs(Math.sin(t * 17)); return .15; } return 0; }

// ---------- yarı 3B taş salon ----------
const VX = 540, VY = 820;
function brickRow(x0, y0, x1, h, off, base) {
  for (let x = x0 - off; x < x1; x += 150) { const v = ((x * 7 + y0 * 13) % 37 + 37) % 37; shape(rr(x + 3, y0 + 3, 144, h - 6, 6), base, 0); g.fillStyle = `rgba(${v > 18 ? '255,220,170' : '40,15,5'},${(v % 9) / 90})`; g.fillRect(x + 3, y0 + 3, 144, h - 6); }
}
function flame(x, y, t, s = 1) {
  const f = Math.sin(t * 11 + x) * .12 + Math.sin(t * 17 + y) * .08;
  const gr = g.createRadialGradient(x, y - 30, 8, x, y - 30, 300 * s); gr.addColorStop(0, `rgba(255,180,70,${.55 + f * .4})`); gr.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = gr; g.fillRect(x - 300 * s, y - 330 * s, 600 * s, 600 * s);
  g.save(); g.translate(x, y); g.scale(s, s);
  shape(poly([[-22, 0], [22, 0], [10, 80], [-10, 80]]), '#5a3a24', 5); shape(rr(-30, -10, 60, 18, 6), '#c98a2c', 5);
  for (const [r, col, h] of [[28, '#ff7a1f', 80], [18, '#ffc02e', 56], [9, '#fff1b0', 32]]) shape(() => { g.moveTo(-r, -22); g.quadraticCurveTo(-r, -8, 0, -8); g.quadraticCurveTo(r, -8, r, -22); g.quadraticCurveTo(r * .7, -h * .6, f * 60, -h - f * 40); g.quadraticCurveTo(-r * .7, -h * .6, -r, -22); }, col, 0);
  g.restore();
}
function column(x, top, bot, wt) {
  const wb = wt * .76;
  const gr = g.createLinearGradient(x - wt / 2, 0, x + wt / 2, 0); gr.addColorStop(0, '#6e130f'); gr.addColorStop(.35, '#d3412f'); gr.addColorStop(.55, '#e65b3d'); gr.addColorStop(1, '#7c1712');
  g.fillStyle = 'rgba(30,10,4,.35)'; g.beginPath(); g.ellipse(x + 14, bot + 8, wt * .75, 24, 0, 0, TAU); g.fill();
  shape(poly([[x - wt / 2, top], [x + wt / 2, top], [x + wb / 2, bot], [x - wb / 2, bot]]), gr, 5);
  shape(el(x, top, wt * .74, 30), '#2b1a14', 5); shape(rr(x - wt * .8, top - 62, wt * 1.6, 40, 6), '#d99b35', 5);
  shape(rr(x - wt * .6, bot - 6, wt * 1.2, 30, 8), '#a98a6a', 5);
}
function hall(t, tone = 0) {
  const wall = ['#b9743f', '#a86a48', '#bd8138', '#8e5a4c'][tone];
  g.fillStyle = '#3a1f14'; g.fillRect(0, 0, W, H);
  for (let r = 0; r < 12; r++) brickRow(0, 250 + r * 72, W, 72, r % 2 ? 75 : 0, wall);
  // tavan kirişleri
  shape(poly([[0, 0], [W, 0], [W, 150], [860, 280], [220, 280], [0, 150]]), '#4a2a1a', 6);
  for (let i = -3; i <= 3; i++) line([[VX + i * 210, 0], [VX + i * 105, 278]], '#2c170d', 22);
  // kemerli pencere
  const arch = () => { g.moveTo(390, 1090); g.lineTo(390, 640); g.arc(540, 640, 150, Math.PI, 0); g.lineTo(690, 1090); g.closePath(); };
  const sky = g.createLinearGradient(0, 490, 0, 1090); sky.addColorStop(0, tone === 3 ? '#1d2450' : '#ff9d4d'); sky.addColorStop(1, tone === 3 ? '#4a4f86' : '#ffd88a');
  shape(arch, sky, 0);
  g.save(); g.beginPath(); arch(); g.clip();
  if (tone === 3) { g.fillStyle = '#fff6cf'; for (const [x, y] of [[450, 600], [620, 570], [560, 700], [430, 780], [650, 760]]) { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); } g.beginPath(); g.arc(600, 640, 40, 0, TAU); g.fill(); }
  else { g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(590, 760, 60, 0, TAU); g.fill(); }
  shape(poly([[380, 980], [470, 860], [540, 940], [620, 830], [700, 960], [700, 1100], [380, 1100]]), tone === 3 ? '#2b2c52' : '#a4522f', 0);
  g.restore();
  g.beginPath(); arch(); g.lineWidth = 34; g.strokeStyle = '#d9b178'; g.stroke(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  line([[540, 490], [540, 1090]], '#5a3520', 12);
  // zemin (perspektif karolar)
  const FY = 1090;
  g.fillStyle = '#7d4a2c'; g.fillRect(0, FY, W, H - FY);
  const rows = [FY, 1128, 1180, 1252, 1352, 1490, 1680, 1930];
  for (let r = 0; r < rows.length - 1; r++) for (let i = -9; i < 9; i++) {
    const px = (i0, y) => VX + i0 * 150 * (y - VY) / (1352 - VY);
    if ((i + r) % 2) shape(poly([[px(i, rows[r]), rows[r]], [px(i + 1, rows[r]), rows[r]], [px(i + 1, rows[r + 1]), rows[r + 1]], [px(i, rows[r + 1]), rows[r + 1]]]), '#9a603a', 0);
  }
  for (const y of rows) line([[0, y], [W, y]], 'rgba(40,18,8,.45)', 4);
  line([[0, FY], [W, FY]], INK, 7);
  column(310, 440, 1130, 74); column(770, 440, 1130, 74);
  column(62, 330, 1300, 126); column(1018, 330, 1300, 126);
  flame(200, 760, t, .9); flame(880, 760, t, .9);
  const v = g.createRadialGradient(540, 900, 450, 540, 900, 1250); v.addColorStop(0, 'rgba(30,8,0,0)'); v.addColorStop(1, 'rgba(30,8,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}

// ---------- iplik ----------
function yarn(x, y, r, spin = 0) {
  shape(ci(x, y, r), RED, 7);
  g.save(); g.beginPath(); g.arc(x, y, r - 4, 0, TAU); g.clip(); g.translate(x, y); g.rotate(spin);
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(i * r * .18, 0, r * .5, r * 1.1, .5, 0, TAU); g.lineWidth = 4; g.strokeStyle = i % 2 ? '#ff7a63' : '#8f120f'; g.stroke(); }
  g.restore();
}
function thread(pts, lw = 9) {
  const draw = (col, w) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts[pts.length - 1]); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  draw(INK, lw + 7); draw(RED, lw);
}
// iplik el yazısıyla yazar
function write(s, x, y, size, k, ball = true) {
  if (k <= 0) return; const w = tw(s, size, S, 'italic'), x0 = x - w / 2, xr = x0 + w * clamp(k, 0, 1);
  g.save(); g.beginPath(); g.rect(x0 - 30, y - size, xr - x0 + 34, size * 2); g.clip(); txt(s, x, y, size, RED, { font: S, it: 'italic', ow: 7, oc: '#7a0f0c' }); txt(s, x, y, size, '#ec443a', { font: S, it: 'italic' }); g.restore();
  const under = []; for (let i = 0; i <= 12; i++) { const px = x0 - 30 + (xr - x0 + 30) * i / 12; under.push([px, y + size * .62 + Math.sin(i * 1.4) * 9]); }
  thread(under, 7);
  if (ball && k < 1) yarn(xr + 34, y + size * .45, 34, k * 16);
}

// ---------- karakterler (2B, kalın kontur) ----------
function eye(x, y, t, seed, r) { if ((t + seed) % 3.4 < .12) { line([[x - r, y], [x, y + 6], [x + r, y]], INK, 7); return; } shape(ci(x, y, r), '#fff', 5); g.fillStyle = INK; g.beginPath(); g.arc(x + 3, y + 3, r * .6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 8, y - 4, r * .22, 0, TAU); g.fill(); }
function mouth(x, y, m) { if (m > .05) shape(el(x, y + 6, 22, 5 + m * 17), '#8c2a24', 6); else line([[x - 24, y], [x - 10, y + 13], [x + 10, y + 13], [x + 24, y]], INK, 7); }
function shadow(rx) { g.fillStyle = 'rgba(30,10,0,.35)'; g.beginPath(); g.ellipse(0, 6, rx, 24, 0, 0, TAU); g.fill(); }
function defne(x, y, s, t, o = {}) {
  const { m = 0, armR = .35, armL = .25, flip = 1, hold = true, happy = false } = o;
  const b = Math.sin(t * 2.6) * 5;
  g.save(); g.translate(x, y); g.scale(s * flip, s); shadow(125); g.translate(0, b * .5);
  for (const sx of [-42, 42]) { shape(rr(sx - 18, -110, 36, 96, 14), '#f4c29a'); shape(el(sx + 8, -12, 42, 22), '#5b3a8e'); }
  shape(poly([[-70, -300], [70, -300], [112, -90], [-112, -90]]), '#2e8f8a');
  shape(rr(-50, -230, 100, 56, 14), '#ffd166', 6);
  const arm = (sd, a, held) => { g.save(); g.translate(sd * 70, -274); g.rotate(-sd * a); shape(rr(-19, -6, 38, 140, 19), '#2e8f8a'); shape(ci(0, 146, 26), '#f4c29a'); if (held) { g.rotate(sd * a); g.translate(sd * Math.sin(a) * 150, Math.cos(a) * 150 - 18); yarn(sd * 10, -18, 46, t * .6); } g.restore(); };
  arm(-1, armL, false); arm(1, armR, hold);
  g.translate(0, -440);
  shape(el(0, -6, 168, 166), '#4a2418');
  shape(ci(-150, 66, 52), '#4a2418'); shape(ci(150, 66, 52), '#4a2418');
  shape(el(0, 14, 138, 128), '#f8cba4');
  shape(() => { g.moveTo(-140, 0); g.quadraticCurveTo(-120, -150, 20, -142); g.quadraticCurveTo(130, -132, 142, 6); g.quadraticCurveTo(80, -76, 30, -78); g.quadraticCurveTo(-40, -40, -140, 0); }, '#4a2418');
  shape(rr(58, -138, 84, 38, 16), RED, 6);
  eye(-50, 18, t, 0, 27); eye(50, 18, t, 0, 27);
  for (const sx of [-52, 52]) line([[sx - 22, -30], [sx, -38], [sx + 22, -30]], INK, 7);
  g.fillStyle = 'rgba(235,100,90,.5)'; for (const sx of [-92, 92]) { g.beginPath(); g.ellipse(sx, 64, 22, 13, 0, 0, TAU); g.fill(); }
  mouth(0, 74, happy && !m ? .5 : m);
  g.restore();
}
function fox(x, y, s, t, o = {}) {
  const { m = 0, flip = 1, hold = false } = o;
  const b = Math.abs(Math.sin(t * 3)) * 7;
  g.save(); g.translate(x, y); g.scale(s * flip, s); shadow(140); g.translate(0, -b);
  const tail = Math.sin(t * 2.2) * .12;
  g.save(); g.translate(-70, -80); g.rotate(-.5 + tail); shape(el(-90, -40, 135, 66, .35), '#ec7d2c'); shape(el(-182, -76, 48, 40, .35), '#fff3df', 6); g.restore();
  shape(el(0, -130, 100, 130), '#ec7d2c'); shape(el(14, -112, 60, 90), '#fff3df', 6);
  for (const sx of [-40, 52]) shape(el(sx, -14, 40, 24), '#7c3a18');
  shape(el(62, -150, 28, 46, -.7), '#ec7d2c'); if (hold) yarn(104, -172, 34, t);
  g.translate(4, -320);
  for (const sd of [-1, 1]) { shape(poly([[sd * 40, -86], [sd * 138, -184], [sd * 128, -30]]), '#ec7d2c'); shape(poly([[sd * 72, -92], [sd * 120, -146], [sd * 116, -66]]), '#5a2a14', 4); }
  shape(el(0, 0, 138, 116), '#f4903a');
  shape(() => { g.moveTo(-134, 18); g.quadraticCurveTo(-70, 12, 0, 40); g.quadraticCurveTo(70, 12, 134, 18); g.quadraticCurveTo(80, 116, 0, 116); g.quadraticCurveTo(-80, 116, -134, 18); }, '#fff3df', 6);
  eye(-50, -14, t, 1.3, 29); eye(50, -14, t, 1.3, 29);
  shape(el(0, 42, 24, 17), INK, 3); mouth(0, 72, m * .8);
  g.restore();
}

// ---------- arayüz ----------
function tag(s, y, k, col = INK, fg = GOLD, size = 56) { pop(540, y, k, () => { const w = tw(s, size) + 80; shape(rr(-w / 2, -50, w, 100, 24), col, 7, '#e9b35c'); txt(s, 0, 4, size, fg); }); }
function chip(s, x, y, k, col, fg = '#fff', size = 46) { pop(x, y, k, () => { const w = tw(s, size) + 56; shape(rr(-w / 2, -42, w, 84, 40), col, 6); txt(s, 0, 4, size, fg); }); }
// rows: [[ [metin, vurgu?], ... ], ...]
function bubble(rows, x, y, k, tx, ty, size = 56) {
  if (k <= 0) return; const ws = rows.map(r => r.reduce((a, p) => a + tw(p[0], size), 0)); const w = Math.max(...ws) + 90, lh = size * 1.3, h = rows.length * lh + 56;
  g.save(); g.globalAlpha = clamp(k * 2, 0, 1); g.translate(x, y); const s = back(Math.min(k, 1), .5); g.scale(s, s);
  const bx = clamp(tx - x, -w / 2 + 70, w / 2 - 70);
  shape(rr(-w / 2, -h / 2, w, h, 52), '#fffaf0', 8);
  shape(poly([[bx - 30, h / 2 - 2], [tx - x, ty - y], [bx + 30, h / 2 - 2]]), '#fffaf0', 8);
  g.fillStyle = '#fffaf0'; g.fillRect(bx - 30, h / 2 - 12, 60, 14);
  rows.forEach((r, i) => { let xx = -ws[i] / 2; const yy = -h / 2 + 28 + lh * (i + .5); for (const [p, col] of r) { txt(p, xx, yy, size, col || INK, { align: 'left' }); xx += tw(p, size); } });
  g.restore();
}
function parchment(t) {
  const wd = g.createLinearGradient(0, 0, W, H); wd.addColorStop(0, '#7a4524'); wd.addColorStop(1, '#4d2813'); g.fillStyle = wd; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { line([[i * 100 + 30, 0], [i * 100 + 30, H]], 'rgba(30,12,4,.5)', 5); line([[i * 100 + 62, 0], [i * 100 + 80, H / 2], [i * 100 + 56, H]], 'rgba(255,200,140,.08)', 4); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.roundRect(82, 252, 940, 1150, 30); g.fill();
  const p = g.createRadialGradient(540, 800, 200, 540, 800, 800); p.addColorStop(0, '#fbe9c0'); p.addColorStop(1, '#dcb779');
  shape(() => { g.moveTo(70, 230); for (let x = 70; x <= 1010; x += 94) g.lineTo(x, 230 + (x % 188 < 94 ? 6 : -6)); g.lineTo(1000, 800); g.lineTo(1012, 1380); for (let x = 1010; x >= 70; x -= 94) g.lineTo(x, 1380 + (x % 188 < 94 ? -8 : 6)); g.lineTo(80, 800); g.closePath(); }, p, 7);
  // kitap (köşe) ve hokka
  g.save(); g.translate(150, 1600); g.rotate(-.25); shape(rr(-150, -110, 300, 220, 18), '#8c2f27'); shape(rr(-128, -92, 262, 184, 10), '#f5e3bd', 5); line([[0, -92], [0, 92]], INK, 6); for (let i = 0; i < 5; i++) { line([[-108, -60 + i * 28], [-22, -60 + i * 28]], '#8a6a48', 4); line([[22, -60 + i * 28], [108, -60 + i * 28]], '#8a6a48', 4); } g.restore();
  shape(ci(930, 1590, 86), '#24304f'); shape(ci(930, 1590, 44), '#0d1020', 6); line([[940, 1575], [1040, 1440]], '#f5ecd8', 16); line([[940, 1575], [1040, 1440]], '#9a8a6a', 3);
  const f = .1 + Math.sin(t * 9) * .02; const gl = g.createRadialGradient(150, 200, 30, 150, 200, 900); gl.addColorStop(0, `rgba(255,170,60,${f * 2})`); gl.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
}

// ---------- sahneler ----------
function sHook(t) {
  hall(t, 0);
  const t2 = T0('s02');
  tag('Ne eksik?', 320, seg(t, .1, .5));
  bubble([[['The more you practise,']], [['you get better.']]], 540, 600, seg(t, t2 - .25, t2 + .15), 390, 765);
  chip('?', 880, 440, seg(t, T1('s02') - .2, T1('s02') + .15), RED, '#fff', 72);
  thread([[430, 1190], [530, 1330], [640, 1280], [720, 1350], [820, 1300]]);
  defne(330, GY, .92, t, { m: talk(t, ['s02']), armR: 1.05 });
  fox(820, GY, .8, t, { flip: -1 });
}
function sFix(t, s0) {
  hall(t, 1);
  const t4 = T0('s04');
  tag('Doğrusu', 320, seg(t, s0 + .1, s0 + .5), '#14472c', '#fff');
  bubble([[['The more', ORG], [' you practise,']], [['the better', RED], [' you get.']]], 540, 600, seg(t, t4 - .25, t4 + .15), 400, 765);
  const k = seg(t, s0 + .2, T0('s04'));
  thread([[420, 1190], [500, 1340], [600, 1250], [lerp(520, 690, k), 1290], [lerp(940, 735, k), 1200]]);
  defne(330, GY, .92, t, { m: talk(t, ['s04']), armR: 1.05, happy: t > T1('s04') });
  fox(lerp(1250, 830, k), GY, .82, t, { flip: -1, hold: true, m: 0 });
}
function arrowUp(x, y, h, col) { shape(poly([[x - 26, y], [x - 26, y - h], [x - 62, y - h], [x, y - h - 86], [x + 62, y - h], [x + 26, y - h], [x + 26, y]]), col, 7); }
function sRule(t, s0) {
  parchment(t);
  const t5 = T0('s05'), t6 = T0('s06'), t7 = T0('s07');
  if (t < t6 - .1) {
    txt('İkisi birlikte değişir', 540, 360, 62, INK);
    const k = seg(t, t5 + .3, t5 + 2.4);
    arrowUp(320, 960, 60 + 280 * k, ORG); arrowUp(760, 960, 60 + 280 * k, RED);
    txt('pratik', 320, 1040, 66, INK); txt('gelişim', 760, 1040, 66, INK);
    thread([[320, 1130], [430, 1200], [540, 1120], [650, 1200], [760, 1130]]); yarn(540, 1250, 52, t);
  } else {
    txt('1. yarı', 540, 330, 48, '#7a4a28');
    write('the more', 540, 440, 118, seg(t, t6, t6 + 1.0));
    const parts = [['the', ORG, .1], ['karşılaştırma sözcüğü', '#7b2d86', .9], ['özne + fiil', '#1f5f8b', 2.6]];
    parts.forEach(([s, col, d], i) => chip(s, 540, 580 + i * 100, seg(t, t6 + d, t6 + d + .35), col));
    if (t > t7 - .2) {
      txt('2. yarı: aynı düzen', 540, 920, 48, '#7a4a28');
      write('the better', 540, 1040, 118, seg(t, t7, t7 + 1.1));
      chip('the + better + you get', 540, 1190, seg(t, t7 + .8, t7 + 1.15), RED);
    } else chip('the more + you practise', 540, 920, seg(t, t6 + 3.2, t6 + 3.55), INK, GOLD);
  }
}
function sEx(t, s0) {
  hall(t, 2);
  const t8 = T0('s08');
  tag('Bir örnek', 320, seg(t, s0 + .1, s0 + .5));
  bubble([[['The harder', ORG], [' you work,']], [['the faster', RED], [' you learn.']]], 540, 600, seg(t, t8 - .25, t8 + .15), 720, 775);
  const k = seg(t, t8, T1('s08'));
  thread([[330, 1180], [430, 1340], [560, 1300], [660, 1360], [770, 1310]]);
  yarn(lerp(200, 560, k), 1420 - 60 - k * 20, 28 + 34 * k, k * 12);
  defne(250, GY, .8, t, { armR: .9, happy: true });
  fox(800, GY, .92, t, { flip: -1, m: talk(t, ['s08']) });
}
function sShort(t, s0) {
  parchment(t);
  const t9 = T0('s09'), t10 = T0('s10');
  txt('Kısa sıfat: -er', 540, 360, 66, INK);
  pop(540, 510, seg(t, t9 + .2, t9 + .6), () => { shape(rr(-350, -70, 700, 140, 30), '#f7d3c8', 7); txt('the more easy', -40, 4, 68, '#8a2a22'); txt('✗', 282, 4, 76, RED); });
  pop(540, 690, seg(t, t9 + 1.5, t9 + 1.9), () => { shape(rr(-350, -70, 700, 140, 30), '#cfeacb', 7); txt('the easier', -40, 4, 76, '#14472c'); txt('✓', 282, 4, 76, GRN); });
  if (t > t10 - .3) {
    write('The earlier we start,', 540, 920, 84, seg(t, t10, t10 + 1.3), false);
    write('the easier it is.', 540, 1070, 84, seg(t, t10 + 1.2, t10 + 2.4));
    chip('early → earlier · easy → easier', 540, 1250, seg(t, t10 + 1.8, t10 + 2.15), INK, GOLD, 40);
  } else { yarn(540, 1060, 90, t * .7); thread([[540, 1150], [420, 1230], [560, 1290], [720, 1230], [850, 1300]]); }
}
function sTip(t, s0) {
  hall(t, 1);
  const t11 = T0('s11'), done = t > t11 + 3.3;
  tag('Sınav ipucu', 320, seg(t, s0 + .1, s0 + .5), '#7a1f14', '#fff');
  pop(540, 620, seg(t, t11 + .1, t11 + .55), () => {
    shape(rr(-430, -200, 860, 400, 34), '#fbecc8', 8);
    txt('The more she reads,', 0, -125, 58, INK); txt('___ she learns.', 0, -45, 58, INK);
    [['more', -200], ['the more', 200]].forEach(([o, cx], i) => { const ok = i === 1 && done, bad = i === 0 && done; shape(rr(cx - 170, 40, 340, 112, 30), ok ? '#bfe8b4' : bad ? '#e8ccc0' : '#fff7e2', 7); txt(o, cx, 100, 58, bad ? '#a07d70' : INK); if (bad) line([[cx - 100, 102], [cx + 100, 94]], RED, 9); if (ok) txt('✓', cx + 130, 56, 62, GRN, { ow: 8, oc: '#fff' }); });
  });
  defne(270, GY, .74, t, { armR: 1.05 });
  fox(810, GY, .82, t, { flip: -1, m: talk(t, ['s11']) });
}
function sLater(t, s0) {
  hall(t, 3);
  const t13 = T0('s13');
  tag('Bir hafta sonra', 320, seg(t, s0 + .1, s0 + .5));
  bubble([[['The more', ORG], [' I read,']], [['the more', RED], [' I understand.']]], 540, 600, seg(t, t13 - .25, t13 + .15), 420, 755);
  const pts = []; for (let i = 0; i < 6; i++) pts.push([440 + i * 70, 1200 + (i % 2) * 100 + Math.sin(t * 3 + i) * 15]); thread(pts);
  defne(340, GY, .94, t, { m: talk(t, ['s13']), armR: 1.05, armL: t > T1('s13') ? 2.3 : .25, happy: t > T1('s13') });
  fox(830, GY, .8, t, { flip: -1 });
}
function sEnd(t, s0) {
  parchment(t);
  const t14 = T0('s14');
  txt('Aklında kalsın', 540, 360, 62, INK);
  write('the …,', 540, 500, 170, seg(t, t14 + .1, t14 + 1.1));
  write('the …', 540, 700, 170, seg(t, t14 + 1.0, t14 + 2.0));
  chip('iki yarı da “the” ile başlar', 540, 860, seg(t, t14 + 1.9, t14 + 2.25), INK, GOLD, 48);
  pop(540, 990, seg(t, T1('s14') - .3, T1('s14') + .1), () => { shape(rr(-360, -64, 720, 128, 40), RED, 8); txt('ingilizcecim.com', 0, 5, 70, '#fff', { ow: 8 }); });
  fox(270, 1370, .48, t, { hold: true }); defne(810, 1370, .4, t, { flip: -1, happy: true, armR: 1.05 });
}

function caption(t) {
  let cp = null; for (const l of Z.satirlar) if (t >= l.t0 - .05 && t <= l.t1 + .25) cp = l;
  if (!cp) return;
  const HL = new Set(['the', 'more', 'better', 'harder', 'faster', 'earlier', 'easier', 'er', 'birlikte', 'eksik']);
  const words = cp.metin.split(/ +/), size = 58, maxW = 840, lh = 72;
  g.save(); g.font = `700 ${size}px ${F}`;
  const lines = []; let ln = [];
  for (const w of words) { if (g.measureText([...ln, w].join(' ')).width > maxW && ln.length) { lines.push(ln); ln = [w]; } else ln.push(w); }
  if (ln.length) lines.push(ln);
  const kw = cp.kelimeler || [], y0 = 1505 - (lines.length - 1) * lh; let wi = 0;
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  lines.forEach((l, li) => {
    let x = 540 - g.measureText(l.join(' ')).width / 2; const y = y0 + li * lh;
    for (const w of l) {
      const w0 = (kw.length === words.length) ? kw[wi].t0 : cp.t0 + (cp.t1 - cp.t0) * wi / words.length;
      if (t >= w0 - .08 || t > cp.t1) {
        g.lineWidth = 14; g.strokeStyle = INK; g.strokeText(w, x + 3, y + 5); g.strokeText(w, x, y);
        g.fillStyle = HL.has(w.replace(/[.,?!;:]/g, '').toLowerCase()) ? GOLD : '#fff'; g.fillText(w, x, y);
      }
      x += g.measureText(w + ' ').width; wi++;
    }
  });
  g.restore();
}
function cover() {
  hall(.4, 0);
  shape(rr(120, 320, 840, 92, 26), INK, 7, '#e9b35c'); txt('Dilbilgisi · YDT / YDS', 540, 369, 48, GOLD);
  shape(rr(80, 450, 920, 340, 44), '#fbecc8', 9);
  txt('The more…,', 540, 550, 120, ORG, { ow: 10 }); txt('the more…', 540, 690, 120, RED, { ow: 10 });
  thread([[130, 790], [250, 860], [420, 820], [580, 900], [660, 1010], [520, 1130], [430, 1190]]);
  defne(320, 1460, .92, .4, { armR: 1.05, happy: true });
  fox(790, 1460, .95, .4, { flip: -1, hold: true });
}
let SC = [];
window.render = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = INK; g.fillRect(0, 0, W, H);
  if (!Z) return;
  if (KAPAK) { cover(); return; }
  let i = 0; for (let j = 0; j < SC.length; j++) if (t >= SC[j][1]) i = j;
  const [f, s] = SC[i];
  g.save(); const z = 1 + .025 * clamp((t - s) / 8, 0, 1); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900); f(t, s); g.restore();
  caption(t);
  // geçiş: kırmızı iplik süpürmesi
  const d = i > 0 ? t - s : 9;
  if (d < .3) { g.fillStyle = `rgba(35,12,5,${1 - d / .3})`; g.fillRect(0, 0, W, H); const x = lerp(-100, W + 100, d / .3); thread([[-60, 960], [x * .4, 900], [x * .7, 1020], [x, 960]], 14); yarn(x, 960, 70, d * 20); }
};
(async () => {
  Z = await (await fetch('ses/zaman.json')).json(); Z.satirlar.forEach(l => L[l.id] = l);
  await Promise.all([document.fonts.load(`700 64px ${F}`, 'ğşİıçüöÜÇŞĞ→…✓✗'), document.fonts.load(`italic 400 64px ${S}`, 'the more…')]);
  await document.fonts.ready;
  SC = [[sHook, 0], [sFix, T0('s03') - .2], [sRule, T0('s05') - .3], [sEx, T0('s08') - .3], [sShort, T0('s09') - .25], [sTip, T0('s11') - .3], [sLater, T0('s12') - .25], [sEnd, T0('s14') - .3]];
  window.DUR = Math.max(Z.dur, T1('s14') + 1.4);
  const e = [{ t: .2, type: 'pop' }, { t: T0('s02'), type: 'pop' }, { t: T1('s02'), type: 'thump' }, { t: T0('s04'), type: 'ding' }, { t: T0('s06') + .9, type: 'pop' }, { t: T0('s08'), type: 'pop' }, { t: T0('s09') + 1.5, type: 'ding' }, { t: T0('s11') + 3.3, type: 'ding' }, { t: T0('s13'), type: 'ding' }, { t: T1('s14') - .3, type: 'pop' }];
  for (let i = 1; i < SC.length; i++) e.push({ t: SC[i][1], type: 'whoosh' });
  window.EV = e.sort((a, b) => a.t - b.t); window.READY = true;
})();
