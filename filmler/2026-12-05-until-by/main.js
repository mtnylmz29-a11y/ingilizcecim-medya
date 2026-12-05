// ingilizcecim.com · Until mı, By mı? — stil: comic-art (çizgi roman: mürekkep çizgisi, paneller, konuşma balonları, ses yazıları, nokta tram)
import { clamp, lerp, seg, ss, back, TAU } from '/core/lib.js';
const W = 1080, H = 1920, GY = 1330;
const c = document.getElementById('c'), g = c.getContext('2d');
const KAPAK = /kapak=1/.test(location.search);
const F = `'Fredoka'`, D = `'Lilita One'`;
const INK = '#161616', PAPER = '#fffaf0', YEL = '#ffd93b', RED = '#e8483f', GREEN = '#2fa35a', BLUE = '#2f6fd6', SKY = '#8fd0ff', PURP = '#6a4bb5', ORA = '#ff8a2b', SKIN = '#f6c9a0', HAIR = '#3b2418';
let Z = null; const L = {};
const T0 = id => L[id].t0, T1 = id => L[id].t1;
const on12 = t => Math.floor(t * 12) / 12;

let DOTS = null;
function makeDots() { const cv = document.createElement('canvas'); cv.width = cv.height = 22; const x = cv.getContext('2d'); x.fillStyle = 'rgba(0,0,0,.13)'; x.beginPath(); x.arc(5.5, 5.5, 3.2, 0, TAU); x.arc(16.5, 16.5, 3.2, 0, TAU); x.fill(); DOTS = g.createPattern(cv, 'repeat'); }
function ink(path, fill, lw = 7) { g.save(); g.beginPath(); path(); if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); g.restore(); }
function dotsIn(path, a = 1) { g.save(); g.globalAlpha = a; g.beginPath(); path(); g.clip(); g.fillStyle = DOTS; g.fillRect(0, 0, W, H); g.restore(); }
const rr = (x, y, w, h, r) => () => g.roundRect(x, y, w, h, r);
const rc = (x, y, w, h) => () => g.rect(x, y, w, h);
const ci = (x, y, r) => () => g.arc(x, y, r, 0, TAU);
const el = (x, y, rx, ry, rot = 0) => () => g.ellipse(x, y, rx, ry, rot, 0, TAU);
function txt(s, x, y, size, col = INK, { font = F, wt = '700', align = 'center', ow = 0, oc = INK, a = 1 } = {}) {
  g.save(); g.globalAlpha = a; g.font = `${font === D ? '400' : wt} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle';
  if (ow) { g.lineWidth = ow; g.lineJoin = 'round'; g.strokeStyle = oc; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
function tw(s, size, font = F) { g.save(); g.font = `${font === D ? '400' : '700'} ${size}px ${font}`; const w = g.measureText(s).width; g.restore(); return w; }
function pop(x, y, k, fn, rot = 0) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); const s = back(Math.min(k, 1), .6); g.scale(s, s); fn(); g.restore(); }
function talk(t, ids) {
  for (const id of ids) { const l = L[id]; if (!l || t < l.t0 || t > l.t1) continue;
    for (const k of (l.kelimeler || [])) if (t >= k.t0 && t <= k.t1) { const u = (t - k.t0) / Math.max(.08, k.t1 - k.t0); return .25 + .6 * Math.abs(Math.sin(on12(u) * TAU)); }
    return .3; }
  return 0;
}

// ---- karakterler ----
function face(t, m, { blink = 0, brow = 0, glasses = false, stache = false } = {}) {
  const bl = ((t + blink) % 3.4) < .12;
  for (const sx of [-36, 36]) {
    if (bl) { g.lineWidth = 6; g.strokeStyle = INK; g.lineCap = 'round'; g.beginPath(); g.arc(sx, -4, 12, .2, Math.PI - .2); g.stroke(); }
    else { ink(el(sx, -6, 13, 17), '#fff', 4); g.fillStyle = INK; g.beginPath(); g.arc(sx + 2, -3, 8, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx + 5, -7, 3, 0, TAU); g.fill(); }
    g.lineWidth = 6; g.strokeStyle = INK; g.lineCap = 'round'; g.beginPath(); g.arc(sx, -14 - brow * 14, 22, Math.PI * 1.25, Math.PI * 1.75); g.stroke();
  }
  if (glasses) { g.lineWidth = 5; g.strokeStyle = INK; for (const sx of [-36, 36]) { g.beginPath(); g.roundRect(sx - 27, -30, 54, 46, 14); g.stroke(); } g.beginPath(); g.moveTo(-9, -10); g.lineTo(9, -10); g.stroke(); }
  g.fillStyle = 'rgba(240,110,100,.45)'; for (const sx of [-60, 60]) { g.beginPath(); g.ellipse(sx, 26, 15, 9, 0, 0, TAU); g.fill(); }
  if (stache) ink(() => { g.moveTo(-40, 32); g.quadraticCurveTo(-20, 14, 0, 26); g.quadraticCurveTo(20, 14, 40, 32); g.quadraticCurveTo(20, 40, 0, 32); g.quadraticCurveTo(-20, 40, -40, 32); g.closePath(); }, '#8a8a8a', 4);
  const my = stache ? 50 : 38;
  if (m > .05) ink(el(0, my, 16, 5 + m * 13), '#8a2c2c', 4);
  else { g.lineWidth = 6; g.strokeStyle = INK; g.lineCap = 'round'; g.beginPath(); g.arc(0, my - 16, 20, .3, Math.PI - .3); g.stroke(); }
}
function arm(sd, a, col, len = 120) { g.save(); g.translate(sd * 70, -250); g.rotate(-sd * a); ink(rr(-17, 0, 34, len, 17), col, 6); ink(ci(0, len + 4, 20), SKIN, 6); g.restore(); }
function deniz(x, y, s, t, o = {}) {
  const { m = 0, armL = .25, armR = .25, flip = 1, brow = 0, hold = null } = o;
  const b = Math.abs(Math.sin(on12(t) * 3)) * 6;
  g.save(); g.translate(x, y - b); g.scale(s * flip, s);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, b + 4, 110, 18, 0, 0, TAU); g.fill();
  ink(rr(-40, -95, 32, 95, 10), '#2d4f8f'); ink(rr(8, -95, 32, 95, 10), '#2d4f8f');
  ink(el(-26, -4, 30, 14), '#fff', 6); ink(el(26, -4, 30, 14), '#fff', 6);
  ink(() => { g.moveTo(-85, -85); g.quadraticCurveTo(0, -100, 85, -85); g.lineTo(70, -275); g.quadraticCurveTo(0, -295, -70, -275); g.closePath(); }, '#3fae6a');
  dotsIn(() => { g.moveTo(-85, -85); g.quadraticCurveTo(0, -100, 85, -85); g.lineTo(70, -275); g.quadraticCurveTo(0, -295, -70, -275); g.closePath(); }, .6);
  ink(rr(-38, -200, 76, 40, 14), '#349457', 5);
  arm(-1, armL, '#3fae6a'); arm(1, armR, '#3fae6a');
  if (hold) { g.save(); g.translate(70, -250); g.rotate(-armR); g.translate(0, 124); g.rotate(armR); hold(); g.restore(); }
  g.save(); g.translate(0, -400);
  ink(() => { g.moveTo(80, -60); g.quadraticCurveTo(190, -40, 150, 90); g.quadraticCurveTo(120, 20, 70, -10); g.closePath(); }, HAIR, 6);
  ink(ci(0, 0, 108), SKIN);
  ink(() => { g.moveTo(-112, 10); g.bezierCurveTo(-125, -150, 125, -150, 112, 10); g.quadraticCurveTo(70, -55, 10, -62); g.quadraticCurveTo(-60, -55, -112, 10); g.closePath(); }, HAIR, 6);
  ink(ci(88, -62, 16), YEL, 5);
  face(t, m, { brow }); g.restore(); g.restore();
}
function hoca(x, y, s, t, o = {}) {
  const { m = 0, armL = .25, armR = .25, flip = 1, brow = 0 } = o;
  const b = Math.abs(Math.sin(on12(t) * 2.4 + 1)) * 4;
  g.save(); g.translate(x, y - b); g.scale(s * flip, s);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, b + 4, 120, 18, 0, 0, TAU); g.fill();
  ink(rr(-46, -110, 36, 110, 10), '#4a4a58'); ink(rr(10, -110, 36, 110, 10), '#4a4a58');
  ink(el(-30, -4, 32, 13), '#5a3a28', 6); ink(el(30, -4, 32, 13), '#5a3a28', 6);
  ink(rr(-95, -330, 190, 235, 50), '#f2f2f2');
  ink(() => { g.moveTo(-80, -300); g.lineTo(80, -300); g.lineTo(78, -110); g.lineTo(-78, -110); g.closePath(); }, '#d9a531');
  dotsIn(() => { g.moveTo(-80, -300); g.lineTo(80, -300); g.lineTo(78, -110); g.lineTo(-78, -110); g.closePath(); }, .7);
  ink(() => { g.moveTo(-14, -320); g.lineTo(14, -320); g.lineTo(22, -200); g.lineTo(0, -180); g.lineTo(-22, -200); g.closePath(); }, RED, 5);
  g.save(); g.translate(0, -80); arm(-1, armL, '#f2f2f2', 135); arm(1, armR, '#f2f2f2', 135); g.restore();
  g.save(); g.translate(0, -440);
  ink(ci(0, 0, 104), SKIN);
  ink(el(-102, -4, 18, 28), SKIN, 6); ink(el(102, -4, 18, 28), SKIN, 6);
  ink(() => { g.moveTo(-108, -10); g.bezierCurveTo(-120, -140, 120, -140, 108, -10); g.quadraticCurveTo(90, -70, 40, -78); g.quadraticCurveTo(-20, -60, -108, -10); g.closePath(); }, '#9a9a9a', 6);
  face(t, m, { blink: 1.4, brow, glasses: true, stache: true }); g.restore(); g.restore();
}

// ---- çizgi roman öğeleri ----
function panelFrame() { g.save(); g.lineWidth = 34; g.strokeStyle = PAPER; g.strokeRect(0, 0, W, H); g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(30, 30, W - 60, H - 60); g.restore(); }
function narr(s, x, y, k, { col = YEL, size = 50, rot = -.02, font = D } = {}) { pop(x, y, k, () => { const w = tw(s, size, font) + 70; ink(rc(-w / 2, -48, w, 96), col, 7); txt(s, 0, 4, size, INK, { font, wt: '700' }); }, rot); }
function balloon(parts, x, y, k, tx, ty, size = 52) {
  if (k <= 0) return; const full = parts.map(p => p[0]).join(''); const w = tw(full, size) + 90, h = size + 70;
  g.save(); g.globalAlpha = clamp(k * 2, 0, 1); g.translate(x, y); const s = back(Math.min(k, 1), .5); g.scale(s, s);
  const bx = clamp(tx - x, -w / 2 + 50, w / 2 - 50);
  const path = () => { g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.moveTo(bx - 26, h / 2 - 4); g.lineTo(tx - x, ty - y); g.lineTo(bx + 26, h / 2 - 4); };
  g.beginPath(); path(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.fillStyle = '#fff'; g.fillRect(bx - 22, h / 2 - 12, 44, 12);
  let xx = -tw(full, size) / 2;
  for (const [s0, col, mark] of parts) { txt(s0, xx, 2, size, col, { align: 'left' }); const ww = tw(s0, size);
    if (mark === 'x') { g.lineWidth = 7; g.strokeStyle = RED; g.beginPath(); g.moveTo(xx - 4, 4); g.lineTo(xx + ww + 4, -2); g.stroke(); }
    if (mark === 'ok') { g.lineWidth = 6; g.strokeStyle = GREEN; g.beginPath(); g.moveTo(xx, size / 2 + 6); g.lineTo(xx + ww, size / 2 + 6); g.stroke(); }
    xx += ww; }
  g.restore();
}
function burst(x, y, r, col, s, k, size = 60, rot = -.12) { pop(x, y, k, () => { ink(() => { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rad = i % 2 ? r * .7 : r; i ? g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad * .8) : g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad * .8); } g.closePath(); }, col, 7); txt(s, 0, 4, size, '#fff', { font: D, ow: 10 }); }, rot); }
function chip(s, x, y, col, k, size = 48, fg = '#fff') { pop(x, y, k, () => { const w = tw(s, size, D) + 60; ink(rr(-w / 2, -42, w, 84, 42), col, 6); txt(s, 0, 4, size, fg, { font: D, ow: fg === '#fff' ? 8 : 0 }); }); }
function check(x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = GREEN; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-4, 16); g.lineTo(22, -18); g.stroke(); g.restore(); }
function speed(cx, cy, a = .5) { g.save(); g.globalAlpha = a; g.strokeStyle = INK; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const an = i / 40 * TAU; g.beginPath(); g.moveTo(cx + Math.cos(an) * 520, cy + Math.sin(an) * 520); g.lineTo(cx + Math.cos(an) * 1400, cy + Math.sin(an) * 1400); g.stroke(); } g.restore(); }
function clock(x, y, r, h, mi) { ink(ci(x, y, r), '#fff', 8); g.save(); g.translate(x, y); g.lineCap = 'round'; g.strokeStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.lineWidth = 5; g.beginPath(); g.moveTo(Math.sin(a) * r * .78, -Math.cos(a) * r * .78); g.lineTo(Math.sin(a) * r * .9, -Math.cos(a) * r * .9); g.stroke(); } const ha = (h % 12 + mi / 60) / 12 * TAU, ma = mi / 60 * TAU; g.lineWidth = 11; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ha) * r * .5, -Math.cos(ha) * r * .5); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ma) * r * .75, -Math.cos(ma) * r * .75); g.stroke(); g.restore(); ink(ci(x, y, 10), RED, 4); }

// ---- arka planlar ----
function wall(col, dots = .8) { g.fillStyle = col; g.fillRect(0, 0, W, H); dotsIn(rc(0, 0, W, H), dots); }
function floorF(col) { ink(rc(-20, GY - 40, W + 40, H), col, 7); dotsIn(rc(0, GY - 40, W, H), .5); }
function classroom(t, title = 'PROJE: CUMA') {
  wall('#bfe3ff');
  ink(rr(150, 430, 780, 330, 10), '#8a5a35', 8); ink(rc(175, 455, 730, 280), '#2e6b4f', 6);
  txt(title, 540, 690, 60, '#f4f4e8', { font: D });
  ink(rc(860, 300, 120, 110), '#fff', 6); txt('PZT SAL ÇAR', 920, 330, 16, INK); txt('CUMA', 920, 370, 30, RED, { font: D });
  floorF('#e0a96d');
}
function calendar(x, y, k, circ = 0) {
  pop(x, y, k, () => { ink(rr(-300, -150, 600, 300, 18), '#fff', 7); ink(rc(-300, -150, 600, 70), RED, 7); txt('ARALIK', 0, -114, 40, '#fff', { font: D });
    const d = ['PZT', 'SAL', 'ÇAR', 'PER', 'CUMA']; d.forEach((s, i) => { txt(s, -240 + i * 120, -40, 30, INK, { font: D }); txt(String(7 + i), -240 + i * 120, 40, 52, INK, { font: D }); });
    if (circ > 0) { g.save(); g.lineWidth = 9; g.strokeStyle = RED; g.beginPath(); g.ellipse(240, 10, 70, 80, -.1, -Math.PI / 2, -Math.PI / 2 + TAU * circ); g.stroke(); g.restore(); } });
}
function library(t) {
  wall('#4b3a8c', .5);
  ink(rr(600, 320, 360, 300, 14), '#1c2350', 8); g.fillStyle = '#f7f0c8'; g.beginPath(); g.arc(880, 400, 34, 0, TAU); g.fill(); for (const [sx, sy] of [[660, 380], [720, 520], [800, 460], [930, 560]]) { g.fillStyle = '#fff'; g.fillRect(sx, sy, 6, 6); }
  ink(rc(778, 320, 4, 300), '#8a5a35', 6); ink(rc(600, 468, 360, 4), '#8a5a35', 6);
  const cols = [RED, YEL, GREEN, BLUE, ORA, '#e07ab8', SKY];
  for (let r = 0; r < 4; r++) { const sy = 700 + r * 150; ink(rc(80, sy + 110, 440, 22), '#8a5a35', 6); for (let i = 0; i < 9; i++) ink(rc(96 + i * 46, sy + (i % 3) * 8, 38, 110 - (i % 3) * 8), cols[(i + r * 2) % cols.length], 5); }
  floorF('#7a4e33');
}
function libSign(x, y, k) { pop(x, y, k, () => { ink(rr(-210, -90, 420, 180, 18), '#fff7d6', 8); txt('KÜTÜPHANE', 0, -45, 38, PURP, { font: D }); txt('OPEN until 8:00', 0, 30, 46, INK, { font: D }); }, .03); }
function desk() { ink(rr(100, 1060, 880, 50, 10), '#a56a3c', 7); ink(rc(140, 1110, 34, 230), '#8a5a35', 6); ink(rc(906, 1110, 34, 230), '#8a5a35', 6); }
function timeline(x0, x1, y, k, mode, label) {
  if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 2, 0, 1);
  ink(rr(x0 - 30, y - 110, x1 - x0 + 60, 220, 24), '#fff', 7);
  g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(x0, y + 20); g.lineTo(x1, y + 20); g.stroke();
  const hrs = ['17', '18', '19', '20']; hrs.forEach((h, i) => { const xx = lerp(x0 + 20, x1 - 20, i / 3); g.beginPath(); g.moveTo(xx, y + 8); g.lineTo(xx, y + 32); g.stroke(); txt(h + ':00', xx, y + 66, 30, INK); });
  const xe = lerp(x0 + 20, x1 - 20, 1);
  if (mode === 'until') { const xf = lerp(x0 + 20, xe, ss(clamp(k, 0, 1))); ink(rr(x0 + 20, y - 28, Math.max(10, xf - x0 - 20), 40, 20), GREEN, 5); }
  else { ink(rc(xe - 4, y - 60, 8, 80), RED, 4); const xp = lerp(x0 + 20, xe - 140, ss(clamp(k, 0, 1))); ink(ci(xp, y - 8, 20), BLUE, 5); }
  txt(label, (x0 + x1) / 2, y - 76, 38, mode === 'until' ? GREEN : RED, { font: D });
  g.restore();
}

// ---- sahneler ----
function sHook(t, s0) {
  classroom(t);
  const k2 = seg(t, T0('s02') - .2, T0('s02') + .2);
  narr('HATA NEREDE?', 540, 320, seg(t, .2, .6), { col: YEL, size: 58 });
  balloon([['I will finish my project ', INK], ['until', RED, t > T0('s02') + 1.6 ? 'x' : 0], [' Friday.', INK]], 540, 560, k2, 330, 790, 40);
  burst(860, 330, 110, RED, '?!', seg(t, T1('s02') - .1, T1('s02') + .2), 70);
  deniz(330, GY, 1.0, t, { m: talk(t, ['s02']), armR: 2.3, brow: .3 });
  hoca(800, GY, .95, t, { m: talk(t, ['s01']), flip: -1, brow: t > T1('s02') ? .5 : 0 });
}
function sFix(t, s0) {
  classroom(t);
  const t4 = T0('s04'), t5 = T0('s05');
  narr('DOĞRUSU', 540, 320, seg(t, s0 + .1, s0 + .5), { col: '#7be08f', size: 58, font: F });
  balloon([['I will finish my project ', INK], ['by', GREEN, 'ok'], [' Friday.', INK]], 540, 520, seg(t, t4 - .2, t4 + .2), 790, 780, 40);
  const kc = seg(t, t5 - .1, t5 + .3);
  if (kc > 0) { calendar(505, 830, kc, seg(t, t5 + .8, t5 + 2.0)); chip('by = EN GEÇ', 505, 640, RED, seg(t, t5 + .4, t5 + .8), 52); }
  burst(540, 1110, 90, GREEN, 'BİTER!', seg(t, t5 + 3.0, t5 + 3.3), 40);
  if (kc <= 0) { deniz(300, GY, .95, t, { armR: .3 }); hoca(800, GY, .95, t, { m: talk(t, ['s03', 's04']), flip: -1, armL: 2.2 }); }
  else { deniz(170, GY, .8, t, { armR: .3 }); hoca(905, GY, .76, t, { m: talk(t, ['s05']), flip: -1, armL: 2.2 }); }
}
function sLib(t, s0) {
  library(t);
  const t7 = T0('s07'), t8 = T0('s08');
  narr('O AKŞAM...', 300, 320, seg(t, s0 + .1, s0 + .5), { col: YEL, size: 52 });
  libSign(740, 700, seg(t, t7 - .2, t7 + .2));
  balloon([['The library is open ', INK], ['until', GREEN, 'ok'], [' eight.', INK]], 560, 480, seg(t, t7, t7 + .4), 380, 790, 42);
  timeline(570, 935, 1000, seg(t, t8 + .2, t8 + 2.2), 'until', 'SÜRER');
  deniz(300, GY, 1.0, t, { m: talk(t, ['s07']), armR: 1.6 });
}
function sStudy(t, s0) {
  wall('#f3b562', .6);
  const t10 = T0('s10'), t9 = T0('s09');
  const k = ss(seg(t, t9, T1('s10')));
  const hh = 17 + k * 3;
  clock(220, 500, 120, Math.floor(hh), (hh % 1) * 60);
  narr('TIK TAK', 220, 310, seg(t, t9 + .3, t9 + .6), { col: '#fff', size: 46, rot: .06 });
  ink(rr(560, 330, 400, 300, 14), '#1c2350', 8); txt('Saat ' + String(Math.floor(hh)).padStart(2, '0') + ':' + String(Math.floor((hh % 1) * 60)).padStart(2, '0'), 760, 480, 64, YEL, { font: D });
  floorF('#b07040');
  deniz(480, GY - 60, .9, t, { m: talk(t, ['s10']) * .5, armL: .9, armR: 1.0 });
  desk();
  for (let i = 0; i < 4; i++) ink(rc(700, 1000 - i * 30, 200, 30), [RED, BLUE, GREEN, YEL][i], 5);
  ink(() => { g.moveTo(240, 1060); g.lineTo(260, 880); g.lineTo(330, 860); }, null, 9); ink(el(350, 865, 60, 30, .3), ORA, 6);
  balloon([['She studied ', INK], ['until', GREEN, 'ok'], [' eight.', INK]], 600, 710, seg(t, t10 - .2, t10 + .2), 500, 900, 46);
}
function sTip(t, s0) {
  wall('#fff07a', .7); speed(540, 700, .25);
  const t11 = T0('s11');
  narr('SINAV İPUCU', 540, 320, seg(t, s0 + .1, s0 + .5), { col: ORA, size: 58 });
  pop(540, 600, seg(t, t11 + .1, t11 + .6), () => { ink(rr(-430, -150, 860, 330, 20), '#fff', 8); txt('Please return the book', 0, -80, 50, INK); txt('___ Monday.', 0, -10, 50, INK);
    const op = ['until', 'by'], ox = -150; op.forEach((o, i) => { const sel = i === 1 && t > T1('s11') - 1.2; ink(rr(ox + i * 300 - 110, 50, 220, 80, 24), sel ? YEL : '#f1f1f1', 6); txt(o, ox + i * 300, 92, 48, INK, { font: D }); if (sel) check(ox + i * 300 + 92, 64); }); });
  chip('SÜRÜYORSA: until', 540, 870, GREEN, seg(t, t11 + 1.6, t11 + 2.0), 46);
  chip('BİTİYORSA: by', 540, 975, RED, seg(t, t11 + 3.0, t11 + 3.4), 46);
  hoca(170, GY, .78, t, { m: talk(t, ['s11']), armR: 2.3 });
  deniz(860, GY, .74, t, { flip: -1, brow: .3 });
}
function sEnd(t, s0) {
  const t12 = T0('s12'), t13 = T0('s13'), t14 = T0('s14');
  if (t < t14 - .3) {
    classroom(t, 'BUGÜN: CUMA');
    narr('CUMA SABAHI', 540, 320, seg(t, s0 + .1, s0 + .5), { col: YEL, size: 54 });
    burst(850, 340, 95, GREEN, 'BİTTİ!', seg(t, t12 + .8, t12 + 1.1), 50);
    balloon([['She finished it ', INK], ['by', GREEN, 'ok'], [' Friday.', INK]], 540, 520, seg(t, t13 - .2, t13 + .2), 420, 800, 46);
    const proj = () => { ink(rr(-60, -90, 120, 150, 8), '#fff', 6); txt('PROJE', 0, -20, 26, BLUE, { font: D }); check(0, 30, 1.2); };
    deniz(360, GY, 1.0, t, { m: talk(t, ['s13']) * .4, armR: 1.4, hold: proj });
    hoca(820, GY, .95, t, { flip: -1, armL: 1.3, m: 0 });
  } else {
    wall('#bfe3ff', .7);
    ink(rr(70, 330, 455, 360, 20), '#fff', 8); ink(rr(555, 330, 455, 360, 20), '#fff', 8);
    txt('UNTIL', 297, 410, 80, GREEN, { font: D }); txt('o ana kadar', 297, 520, 48, INK); txt('SÜRER', 297, 620, 64, GREEN, { font: D, a: seg(t, t14 + 1.0, t14 + 1.4) });
    txt('BY', 782, 410, 80, RED, { font: D }); txt('en geç o anda', 782, 520, 48, INK); txt('BİTER', 782, 620, 64, RED, { font: D, a: seg(t, t14 + 2.6, t14 + 3.0) });
    floorF('#e0a96d');
    deniz(300, GY, .82, t, { m: talk(t, ['s14']), armR: 2.3 });
    hoca(800, GY, .8, t, { flip: -1, armL: .3 });
    pop(540, 775, seg(t, T1('s14') + .2, T1('s14') + .6), () => { ink(rr(-370, -64, 740, 128, 30), BLUE, 8); txt('ingilizcecim.com', 0, 5, 72, YEL, { font: D, ow: 10 }); });
  }
}
function caption(t) {
  let cp = null; for (const l of Z.satirlar) if (t >= l.t0 - .05 && t <= l.t1 + .4) cp = l;
  if (!cp) return;
  const HL = new Set(['until', 'by', 'geç', 'biter', 'sürer', 'sürüyorsa', 'bitiyorsa', 'sürdüğünü']);
  const words = cp.metin.split(/ +/), size = 48, maxW = 860, lh = 62;
  g.save(); g.font = `700 ${size}px ${F}`;
  const lines = []; let ln = [];
  for (const w of words) { const test = [...ln, w].join(' '); if (g.measureText(test).width > maxW && ln.length) { lines.push(ln); ln = [w]; } else ln.push(w); }
  if (ln.length) lines.push(ln);
  const kw = cp.kelimeler || [], y0 = 1480 - (lines.length - 1) * lh;
  const bw = Math.max(...lines.map(l => g.measureText(l.join(' ')).width)) + 70, bh = lines.length * lh + 34;
  g.fillStyle = YEL; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.rect(W / 2 - bw / 2, y0 - lh / 2 - 12, bw, bh); g.fill(); g.stroke();
  let wi = 0;
  lines.forEach((l, li) => {
    const full = l.join(' '), lw_ = g.measureText(full).width; let x = W / 2 - lw_ / 2; const y = y0 + li * lh;
    for (const w of l) {
      const tw0 = (kw.length === words.length && kw[wi]) ? kw[wi].t0 : cp.t0 + (cp.t1 - cp.t0) * wi / words.length, shown = t >= tw0 - .08 || t > cp.t1;
      const clean = w.replace(/[.,?!;:]/g, '').toLowerCase();
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.globalAlpha = shown ? 1 : 0; g.fillStyle = HL.has(clean) ? RED : INK;
      g.fillText(w, x, y); x += g.measureText(w + ' ').width; wi++;
    }
  });
  g.restore();
}
let SC = [];
function buildScenes() { SC = [[sHook, 0], [sFix, T0('s03') - .25], [sLib, T0('s06') - .3], [sStudy, T0('s09') - .3], [sTip, T0('s11') - .3], [sEnd, T0('s12') - .3]]; }
function sceneAt(t) { let i = 0; for (let j = 0; j < SC.length; j++) if (t >= SC[j][1]) i = j; return i; }
function wipe(k) { const x = lerp(-W * .2, W * 1.4, k); g.save(); g.fillStyle = PAPER; g.beginPath(); g.moveTo(x - 260, 0); g.lineTo(x, 0); g.lineTo(x - 300, H); g.lineTo(x - 560, H); g.closePath(); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.restore(); }
function cover(t) {
  classroom(t);
  hoca(830, GY, .95, 0.3, { flip: -1, brow: .5, armL: 1.6 });
  deniz(300, GY, 1.0, 0.2, { armR: 2.3, brow: .4 });
  burst(560, 880, 80, RED, '?!', 1, 50);
  ink(rc(70, 330, 940, 90), INK, 7); txt('DİLBİLGİSİ · YDT / YDS', 540, 378, 46, YEL, { font: D });
  ink(rc(70, 440, 940, 330), '#fff', 9); dotsIn(rc(70, 440, 940, 330), .25);
  txt('UNTIL', 300, 560, 140, GREEN, { font: D, ow: 0 }); txt('mı?', 300, 690, 64, INK, { font: D });
  txt('BY', 790, 560, 150, RED, { font: D }); txt('mı?', 790, 690, 64, INK, { font: D });
  txt('/', 545, 590, 130, INK, { font: D });
  panelFrame();
}
window.render = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  if (!Z || !DOTS) return;
  if (KAPAK) { cover(t); return; }
  const i = sceneAt(t), [f, s] = SC[i];
  if (i > 0 && t < s + .5) { const k = seg(t, s, s + .5); if (k < .5) SC[i - 1][0](Math.min(t, s), SC[i - 1][1]); else f(t, s); wipe(k); } else f(t, s);
  panelFrame();
  caption(t);
};
(async () => {
  makeDots();
  Z = await (await fetch('ses/zaman.json')).json(); Z.satirlar.forEach(l => L[l.id] = l);
  await Promise.all([document.fonts.load(`700 64px ${F}`, 'ğşİıçüöÜÇŞĞ'), document.fonts.load(`400 64px ${D}`, 'ĞİŞÇÖÜğışçöü'), document.fonts.load(`400 64px ${D}`, 'ABC')]);
  await document.fonts.ready; buildScenes();
  const endT = T1('s14') + .6; window.DUR = Math.max(Z.dur, endT + 1.2);
  const e = [{ t: .3, type: 'pop' }, { t: T0('s02'), type: 'pop' }, { t: T1('s02'), type: 'thump' }, { t: T0('s04'), type: 'ding' }, { t: T0('s05') + .4, type: 'pop' }, { t: T0('s05') + 3.0, type: 'ding' }, { t: T0('s07'), type: 'pop' }, { t: T0('s08') + .2, type: 'whoosh' }, { t: T0('s09') + .3, type: 'click' }, { t: T0('s10'), type: 'pop' }, { t: T1('s11') - 1.2, type: 'ding' }, { t: T0('s12') + .8, type: 'ding' }, { t: T0('s13'), type: 'pop' }, { t: endT - .4, type: 'pop' }];
  for (let i = 1; i < SC.length; i++) e.push({ t: SC[i][1], type: 'whoosh' });
  window.EV = e.filter(x => x.t > 0).sort((a, b) => a.t - b.t); window.READY = true;
})();
