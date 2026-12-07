// ingilizcecim.com · Since mi, For mu? — stil: storybook (kâğıt dokulu, çerçeveli resimli çocuk kitabı kareleri)
import { clamp, lerp, seg, ss, back, TAU } from '/core/lib.js';
const W = 1080, H = 1920, GY = 1330;
const c = document.getElementById('c'), g = c.getContext('2d');
const KAPAK = /kapak=1/.test(location.search);
const F = `'Fredoka'`, D = `'Lilita One'`;
const OUT = '#6b4535', INKT = '#4a2f26', CREAM = '#fff4dc', CORAL = '#ef6f5e', MINT = '#58b98a', SKYB = '#7fb6e6', GOLD = '#ffc94a', PLUM = '#4a8564', PEACH = '#f9d3a8';
let Z = null; const L = {};
const T0 = id => L[id].t0, T1 = id => L[id].t1;
const on12 = t => Math.floor(t * 12) / 12;

function soft(path, fill, lw = 5) { g.save(); g.beginPath(); path(); if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = OUT; g.stroke(); g.restore(); }
const rr = (x, y, w, h, r) => () => g.roundRect(x, y, w, h, r);
const ci = (x, y, r) => () => g.arc(x, y, r, 0, TAU);
const el = (x, y, rx, ry, rot = 0) => () => g.ellipse(x, y, rx, ry, rot, 0, TAU);
function txt(s, x, y, size, col = INKT, { font = F, wt = '700', align = 'center', ow = 0, oc = OUT, a = 1 } = {}) {
  g.save(); g.globalAlpha = a; if (font === D && /[^\x00-\x7f]/.test(s)) { font = F; wt = '700'; } g.font = `${font === D ? '400' : wt} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle';
  if (ow) { g.lineWidth = ow; g.lineJoin = 'round'; g.strokeStyle = oc; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
function tw(s, size, font = F) { if (font === D && /[^\x00-\x7f]/.test(s)) font = F; g.save(); g.font = `${font === D ? '400' : '700'} ${size}px ${font}`; const w = g.measureText(s).width; g.restore(); return w; }
function pop(x, y, k, fn, rot = 0) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); const s = back(Math.min(k, 1), .6); g.scale(s, s); fn(); g.restore(); }
function talk(t, ids) {
  for (const id of ids) { const l = L[id]; if (!l || t < l.t0 || t > l.t1) continue;
    for (const k of (l.kelimeler || [])) if (t >= k.t0 && t <= k.t1) { const u = (t - k.t0) / Math.max(.08, k.t1 - k.t0); return .25 + .6 * Math.abs(Math.sin(on12(u) * TAU)); }
    return .3; }
  return 0;
}
function glow(x, y, r, a = .55) { const gr = g.createRadialGradient(x, y, 10, x, y, r); gr.addColorStop(0, `rgba(255,214,120,${a})`); gr.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
let PAP = null;
function paper() { if (!PAP) { PAP = document.createElement('canvas'); PAP.width = 540; PAP.height = 960; const p = PAP.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9000; i++) { p.fillStyle = `rgba(${r() > .5 ? '120,80,40' : '255,250,235'},${.03 + r() * .05})`; p.fillRect(r() * 540, r() * 960, 1 + r() * 3, 1 + r() * 3); } } return PAP; }
function frame() {
  g.save(); g.globalAlpha = .9; g.drawImage(paper(), 0, 0, W, H); g.restore();
  g.save(); g.fillStyle = '#f6e7c8'; g.beginPath(); g.rect(0, 0, W, H); g.roundRect(34, 34, W - 68, H - 68, 36); g.fill('evenodd');
  g.lineWidth = 6; g.strokeStyle = '#8a5a3c'; g.beginPath(); g.roundRect(34, 34, W - 68, H - 68, 36); g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(138,90,60,.5)'; g.beginPath(); g.roundRect(46, 46, W - 92, H - 92, 28); g.stroke(); g.restore();
}
function vign() {
  frame(); const gr = g.createRadialGradient(W / 2, H * .5, 700, W / 2, H * .5, 1300); gr.addColorStop(0, 'rgba(60,30,20,0)'); gr.addColorStop(1, 'rgba(60,30,20,.28)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

// ---- karakterler ----
function eyes(t, m, blink, brow, { r = 30, gap = 46, y = 0, owl = false } = {}) {
  const bl = ((t + blink) % 3.6) < .13;
  for (const sx of [-gap, gap]) {
    if (bl) { g.lineWidth = 6; g.strokeStyle = INKT; g.lineCap = 'round'; g.beginPath(); g.arc(sx, y + 4, r * .55, .15, Math.PI - .15); g.stroke(); }
    else if (owl) { g.fillStyle = INKT; g.beginPath(); g.arc(sx + 3, y + 3, r * .5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx + 8, y - 4, r * .17, 0, TAU); g.fill(); }
    else { g.fillStyle = INKT; g.beginPath(); g.ellipse(sx, y, r * .56, r * .74, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx + 5, y - 8, r * .22, 0, TAU); g.fill(); g.beginPath(); g.arc(sx - 4, y + 9, r * .1, 0, TAU); g.fill(); }
    g.lineWidth = 6; g.strokeStyle = OUT; g.lineCap = 'round'; g.beginPath(); g.arc(sx, y - r - 12 - brow * 16, r * .85, Math.PI * 1.25, Math.PI * 1.75); g.stroke();
  }
}
function limb(sd, sx, sy, a, len, col, hand, held) {
  g.save(); g.translate(sd * sx, sy); g.rotate(-sd * a);
  soft(el(0, len / 2, 32, len / 2 + 8), col, 5); soft(ci(0, len + 4, 27), hand, 5);
  if (held) { g.save(); g.translate(0, len + 6); held(); g.restore(); }
  g.restore();
}
function boncuk(x, y, s, t, o = {}) {
  const { m = 0, armL = .2, armR = .2, flip = 1, brow = 0, hold = null } = o;
  const b = Math.abs(Math.sin(on12(t) * 3)) * 6;
  g.save(); g.translate(x, y - b); g.scale(s * flip, s);
  g.fillStyle = 'rgba(70,35,20,.2)'; g.beginPath(); g.ellipse(0, b + 4, 130, 20, 0, 0, TAU); g.fill();
  soft(el(-52, -20, 46, 26), '#c85f2a'); soft(el(52, -20, 46, 26), '#c85f2a');
  soft(el(0, -200, 122, 170), '#e2733a'); soft(el(0, -170, 80, 120), '#fff1dc', 4);
  soft(rr(-112, -330, 224, 46, 23), CORAL, 5); soft(rr(40, -300, 44, 100, 18), '#e45c4c', 5);
  limb(-1, 112, -270, armL, 130, '#e2733a', '#e2733a'); limb(1, 112, -270, armR, 130, '#e2733a', '#e2733a', hold);
  g.save(); g.translate(0, -450);
  soft(ci(-96, -92, 44), '#e2733a'); soft(ci(96, -92, 44), '#e2733a'); soft(ci(-96, -92, 22), '#f0a58f', 3); soft(ci(96, -92, 22), '#f0a58f', 3);
  soft(el(0, 0, 128, 118), '#ee8a4a');
  soft(el(0, 42, 62, 46), '#fff1dc', 4); soft(el(0, 22, 20, 14), INKT, 3);
  eyes(t, m, 0, brow, { r: 30, gap: 52, y: -14 });
  g.fillStyle = 'rgba(240,110,100,.5)'; for (const sx of [-84, 84]) { g.beginPath(); g.ellipse(sx, 34, 17, 11, 0, 0, TAU); g.fill(); }
  if (m > .05) soft(el(0, 62, 22, 6 + m * 15), '#8a3030', 4); else { g.lineWidth = 6; g.strokeStyle = OUT; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 36); g.lineTo(0, 44); g.moveTo(-26, 52); g.quadraticCurveTo(0, 74, 26, 52); g.stroke(); }
  g.restore(); g.restore();
}
function bilge(x, y, s, t, o = {}) {
  const { m = 0, armL = .2, armR = .2, flip = 1, brow = 0 } = o;
  const b = Math.abs(Math.sin(on12(t) * 2.4 + 1)) * 4;
  g.save(); g.translate(x, y - b); g.scale(s * flip, s);
  g.fillStyle = 'rgba(70,35,20,.2)'; g.beginPath(); g.ellipse(0, b + 4, 140, 20, 0, 0, TAU); g.fill();
  soft(() => { g.moveTo(-70, -24); g.lineTo(-38, -24); g.lineTo(-50, 0); g.lineTo(-62, -6); g.closePath(); g.moveTo(70, -24); g.lineTo(38, -24); g.lineTo(50, 0); g.lineTo(62, -6); g.closePath(); }, '#f08c3c');
  soft(el(0, -200, 140, 190), '#5f9c7a'); soft(el(0, -180, 92, 138), '#efe6d2', 4);
  g.strokeStyle = 'rgba(123,107,184,.55)'; g.lineWidth = 5; g.lineCap = 'round'; for (let r = 0; r < 4; r++) for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(i * 40, -250 + r * 52, 20, .2, Math.PI - .2); g.stroke(); }
  soft(() => { g.moveTo(0, -345); g.lineTo(-34, -300); g.lineTo(0, -270); g.lineTo(34, -300); g.closePath(); }, CORAL, 5);
  limb(-1, 128, -300, armL, 130, '#4a8564', '#4a8564'); limb(1, 128, -300, armR, 130, '#4a8564', '#4a8564');
  g.save(); g.translate(0, -450);
  soft(() => { g.moveTo(-110, -80); g.lineTo(-78, -150); g.lineTo(-30, -104); g.closePath(); g.moveTo(110, -80); g.lineTo(78, -150); g.lineTo(30, -104); g.closePath(); }, '#4a8564');
  soft(el(0, 0, 134, 112), '#5f9c7a');
  for (const sx of [-52, 52]) { soft(ci(sx, -8, 52), '#fff7e6', 6); }
  eyes(t, m, 1.4, brow, { r: 36, gap: 52, y: -8, owl: true });
  g.lineWidth = 6; g.strokeStyle = '#a2661f'; for (const sx of [-52, 52]) { g.beginPath(); g.arc(sx, -8, 58, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(-6, -8); g.lineTo(6, -8); g.stroke();
  soft(() => { g.moveTo(-18, 30); g.lineTo(18, 30); g.lineTo(0, 66 + m * 14); g.closePath(); }, '#ffb340', 5);
  g.fillStyle = 'rgba(240,110,100,.45)'; for (const sx of [-96, 96]) { g.beginPath(); g.ellipse(sx, 36, 14, 9, 0, 0, TAU); g.fill(); }
  g.restore(); g.restore();
}

// ---- öğeler ----
function chipS(s, x, y, col, k, size = 46, fg = '#fff') { pop(x, y, k, () => { const w = tw(s, size, D) + 64; soft(rr(-w / 2, -44, w, 88, 44), col, 5); txt(s, 0, 4, size, fg, { font: D }); }); }
function narr(s, x, y, k, { col = GOLD, size = 50, rot = -.02 } = {}) { pop(x, y, k, () => { const w = tw(s, size, D) + 70; soft(rr(-w / 2, -46, w, 92, 30), col, 5); txt(s, 0, 4, size, INKT, { font: D }); }, rot); }
function balloon(parts, x, y, k, tx, ty, size = 52) {
  if (k <= 0) return; const full = parts.map(p => p[0]).join(''); const w = tw(full, size) + 90, h = size + 74;
  g.save(); g.globalAlpha = clamp(k * 2, 0, 1); g.translate(x, y); const s = back(Math.min(k, 1), .5); g.scale(s, s);
  const bx = clamp(tx - x, -w / 2 + 50, w / 2 - 50);
  const path = () => { g.roundRect(-w / 2, -h / 2, w, h, 40); g.moveTo(bx - 26, h / 2 - 4); g.lineTo(tx - x, ty - y); g.lineTo(bx + 26, h / 2 - 4); };
  g.beginPath(); path(); g.fillStyle = '#fffdf6'; g.fill(); g.lineWidth = 6; g.strokeStyle = OUT; g.lineJoin = 'round'; g.stroke();
  g.fillStyle = '#fffdf6'; g.fillRect(bx - 22, h / 2 - 12, 44, 12);
  let xx = -tw(full, size) / 2;
  for (const [s0, col, mark] of parts) { txt(s0, xx, 2, size, col, { align: 'left' }); const ww = tw(s0, size);
    if (mark === 'x') { g.lineWidth = 7; g.strokeStyle = CORAL; g.lineCap = 'round'; g.beginPath(); g.moveTo(xx - 4, 6); g.lineTo(xx + ww + 4, -4); g.stroke(); }
    if (mark === 'ok') { g.lineWidth = 7; g.strokeStyle = MINT; g.lineCap = 'round'; g.beginPath(); g.moveTo(xx, size / 2 + 8); g.lineTo(xx + ww, size / 2 + 8); g.stroke(); }
    xx += ww; }
  g.restore();
}
function burst(x, y, r, col, s, k, size = 60, rot = -.1) { pop(x, y, k, () => { soft(() => { for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, rad = i % 2 ? r * .78 : r; i ? g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad * .85) : g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad * .85); } g.closePath(); }, col, 6); txt(s, 0, 4, size, '#fff', { font: D, ow: 9 }); }, rot); }
function check(x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = MINT; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-4, 16); g.lineTo(22, -18); g.stroke(); g.restore(); }
function cross(x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = CORAL; g.beginPath(); g.moveTo(-16, -16); g.lineTo(16, 16); g.moveTo(16, -16); g.lineTo(-16, 16); g.stroke(); g.restore(); }
function sparkles(t, cx, cy, n = 7, R = 420, a = .8) { g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const an = i / n * TAU + t * .4, rad = R * (.55 + .45 * Math.sin(i * 2.1)), x = cx + Math.cos(an) * rad, y = cy + Math.sin(an) * rad * .6, p = .5 + .5 * Math.sin(t * 3 + i * 1.7); g.fillStyle = '#fff3b0'; g.beginPath(); for (let k = 0; k < 8; k++) { const aa = k / 8 * TAU, rr_ = k % 2 ? 6 : 16 * p + 4; k ? g.lineTo(x + Math.cos(aa) * rr_, y + Math.sin(aa) * rr_) : g.moveTo(x + Math.cos(aa) * rr_, y + Math.sin(aa) * rr_); } g.closePath(); g.fill(); } g.restore(); }

// ---- arka plan: ağaç evi kütüphanesi ----
function room(t, tone = 0) {
  const tops = ['#ffd9a8', '#cfe7f5', '#ffe3a0', '#e6d6f5'], bots = ['#f2a974', '#a9d0e8', '#f0b869', '#c9b3e8'];
  const gr = g.createLinearGradient(0, 0, 0, GY); gr.addColorStop(0, tops[tone]); gr.addColorStop(1, bots[tone]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // yuvarlak pencere + ay
  soft(ci(840, 470, 150), '#2b3a6b', 7); g.fillStyle = '#f7efc9'; g.beginPath(); g.arc(880, 430, 52, 0, TAU); g.fill(); g.fillStyle = '#2b3a6b'; g.beginPath(); g.arc(902, 418, 46, 0, TAU); g.fill();
  for (const [sx, sy] of [[780, 400], [800, 540], [900, 520], [760, 470]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(sx, sy, 5, 0, TAU); g.fill(); }
  g.lineWidth = 7; g.strokeStyle = OUT; g.beginPath(); g.moveTo(840, 320); g.lineTo(840, 620); g.moveTo(690, 470); g.lineTo(990, 470); g.stroke();
  // raflar
  for (let r = 0; r < 2; r++) { const sy = 560 + r * 230; soft(rr(60, sy + 120, 470, 26, 10), '#9a6338', 6); const cols = [CORAL, GOLD, MINT, SKYB, '#e79ac2', PLUM]; for (let i = 0; i < 9; i++) soft(rr(78 + i * 48, sy + (i % 3) * 10, 40, 120 - (i % 3) * 10, 8), cols[(i + r * 2) % cols.length], 4); }
  // lamba
  g.lineWidth = 5; g.strokeStyle = OUT; g.beginPath(); g.moveTo(560, 0); g.lineTo(560, 190); g.stroke(); soft(() => { g.moveTo(520, 250); g.quadraticCurveTo(560, 170, 600, 250); g.closePath(); }, GOLD, 5);
  glow(560, 260, 760, .5);
  // zemin
  soft(rr(-30, GY - 40, W + 60, H - GY + 80, 0), '#c68a56', 6);
  g.strokeStyle = 'rgba(107,69,53,.35)'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, GY + 40 + i * 70); g.lineTo(W, GY + 40 + i * 70); g.stroke(); }
}
function rug() { soft(el(540, GY + 30, 480, 46), '#e8a39a', 5); soft(el(540, GY + 30, 380, 30), '#f3c4bb', 4); }
function card(x, y, w, h, k, rot = 0, col = '#fffdf6') { pop(x, y, k, () => { soft(rr(-w / 2, -h / 2, w, h, 26), col, 6); }, rot); }
function slips(x, y, k, hi) {
  pop(x, y, k, () => {
    for (let i = 0; i < 3; i++) { const sel = i === 1 && hi; g.save(); g.translate(0, i * 130 - 130); soft(rr(-330, -50, 660, 100, 22), sel ? GOLD : '#fffdf6', 6); txt('a piece of advice', 0, 4, 54, sel ? INKT : '#8a6a5a', { font: F }); if (sel) txt('✦', 280, 0, 40, CORAL, { font: D }); g.restore(); }
  });
}

// ---- sahneler ----
function sHook(t, s0) {
  room(t, 0); rug();
  const t2 = T0('s02');
  narr('Tuzak nerede?', 540, 300, seg(t, .2, .6), { col: GOLD, size: 56 });
  balloon([['I live here ', INKT], ['since five years', CORAL, t > t2 + 1.6 ? 'x' : 0], ['.', INKT]], 540, 620, seg(t, t2 - .2, t2 + .2), 330, 880, 44);
  burst(880, 330, 100, CORAL, '?!', seg(t, T1('s02') - .1, T1('s02') + .2), 64);
  boncuk(330, GY, 1.0, t, { m: talk(t, ['s02']), armR: 2.2, brow: .3 });
  bilge(810, GY, .95, t, { m: talk(t, ['s01']), flip: -1, brow: t > T1('s02') ? .5 : 0 });
  vign();
}
function sFix(t, s0) {
  room(t, 1); rug();
  const t4 = T0('s04');
  narr('Olması gereken', 540, 300, seg(t, s0 + .1, s0 + .5), { col: '#9fe3b6', size: 56 });
  balloon([['I have lived here ', INKT], ['for five years', MINT, 'ok'], ['.', INKT]], 540, 520, seg(t, t4 - .2, t4 + .2), 780, 900, 44);
  chipS('süre → for', 330, 760, MINT, seg(t, t4 + 1.6, t4 + 2.0), 50);
  chipS('since ✗', 330, 880, CORAL, seg(t, t4 + 2.3, t4 + 2.7), 48);
  bilge(800, GY, .88, t, { m: talk(t, ['s03', 's04']), flip: -1, armL: .5, brow: .2 });
  boncuk(220, GY, .75, t, { armR: .3 });
  vign();
}
function sRule(t, s0) {
  room(t, 2); rug();
  const t5 = T0('s05'), t6 = T0('s06');
  narr('İki ayrı iş', 540, 280, seg(t, s0 + .1, s0 + .5), { col: GOLD, size: 54 });
  const k5 = seg(t, t5 + .1, t5 + .5), k6 = seg(t, t6 + .1, t6 + .5);
  pop(290, 560, k5, () => { soft(rr(-240, -150, 480, 300, 40), '#fffdf6', 7); txt('for', 0, -70, 110, MINT, { font: D }); txt('süre', 0, 30, 54, INKT); txt('(ne kadar?)', 0, 90, 38, '#8a6a5a'); });
  pop(790, 560, k6, () => { soft(rr(-240, -150, 480, 300, 40), '#fffdf6', 7); txt('since', 0, -70, 110, CORAL, { font: D }); txt('başlangıç anı', 0, 30, 50, INKT); txt('(ne zamandan?)', 0, 90, 38, '#8a6a5a'); });
  ['5 years', '2 days', '3 hours'].forEach((s, i) => chipS(s, 340, 790 + i * 100, MINT, seg(t, t5 + .9 + i * .5, t5 + 1.3 + i * .5), 44));
  ['Monday', 'last summer', 'the wedding'].forEach((s, i) => chipS(s, 760, 790 + i * 100, CORAL, seg(t, t6 + .9 + i * .5, t6 + 1.3 + i * .5), 44));
  boncuk(130, GY, .5, t, { m: talk(t, []), armR: .3 });
  bilge(930, GY, .55, t, { m: talk(t, ['s05', 's06']), flip: -1, armL: 1.6 });
  vign();
}
function sEx(t, s0) {
  room(t, 3); rug();
  const t7 = T0('s07'), t8 = T0('s08'), t9 = T0('s09');
  narr('İki örnek', 540, 280, seg(t, s0 + .1, s0 + .5), { col: '#c7b6f2', size: 54 });
  balloon([['She has worked here ', INKT], ['for', MINT, 'ok'], [' two years.', INKT]], 540, 520, seg(t, t7 - .2, t7 + .2), 300, 900, 40);
  balloon([['I have been here ', INKT], ['since', CORAL, 'ok'], [' Monday.', INKT]], 540, 760, seg(t, t8 - .2, t8 + .2), 780, 900, 40);
  narr('have / has + 3. hâl', 540, 1000, seg(t, t9 + .8, t9 + 1.3), { col: GOLD, size: 54 });
  boncuk(240, GY, .9, t, { m: talk(t, ['s07', 's08']), armR: 1.6 });
  bilge(850, GY, .85, t, { m: talk(t, ['s09']), flip: -1, armL: 1.4 });
  vign();
}
function sTip(t, s0) {
  room(t, 0); rug();
  const t10 = T0('s10'), t11 = T0('s11');
  narr('Sınav ipucu', 540, 290, seg(t, s0 + .1, s0 + .5), { col: '#ffb067', size: 56 });
  pop(540, 640, seg(t, t10 + .1, t10 + .6), () => { soft(rr(-440, -160, 880, 340, 30), '#fffdf6', 7); txt('I have known him ___ 2015.', 0, -90, 52, INKT);
    ['for', 'since'].forEach((o, i) => { const sel = i === 1 && t > t11 - .2, bad = i === 0 && t > t11 - .2; const cx = i ? 190 : -190; soft(rr(cx - 170, -10, 340, 100, 30), sel ? GOLD : '#f4ece0', 6); txt(o, cx, 42, 52, bad ? '#b9a79a' : INKT, { font: D });
      if (bad) { g.lineWidth = 8; g.strokeStyle = CORAL; g.beginPath(); g.moveTo(cx - 100, 48); g.lineTo(cx + 100, 38); g.stroke(); } if (sel) check(cx + 130, 14); }); });
  chipS('2015 = başlangıç yılı', 540, 930, MINT, seg(t, t10 + 2.2, t10 + 2.6), 44);
  chipS('for 2015 ✗', 540, 1040, CORAL, seg(t, t11 + .8, t11 + 1.2), 44);
  bilge(180, GY, .8, t, { m: talk(t, ['s10']), armR: 2.2 });
  boncuk(880, GY, .78, t, { flip: -1, brow: .3, m: talk(t, ['s11']) * .5 });
  vign();
}
function sEnd(t, s0) {
  const t12 = T0('s12'), t13 = T0('s13'), t14 = T0('s14');
  if (t < t14 - .3) {
    room(t, 2); rug();
    narr('Bir hafta sonra', 540, 290, seg(t, s0 + .1, s0 + .5), { col: GOLD, size: 54 });
    burst(850, 360, 95, MINT, 'BRAVO!', seg(t, t12 + .8, t12 + 1.1), 44);
    balloon([['I have lived here ', INKT], ['since', MINT, 'ok'], [' last summer.', INKT]], 540, 560, seg(t, t13 - .2, t13 + .2), 400, 860, 40);
    boncuk(350, GY, 1.0, t, { m: talk(t, ['s13']) * .6, armR: 1.4 });
    bilge(830, GY, .92, t, { flip: -1, armL: 1.2, brow: .3 });
    vign();
  } else {
    room(t, 1); rug();
    const k1 = seg(t, t14 + .6, t14 + 1.0), k2 = seg(t, t14 + 2.2, t14 + 2.6);
    chipS('for = süre', 300, 440, MINT, k1, 56); chipS('since = başlangıç', 740, 570, CORAL, k2, 52);
    boncuk(300, GY, .85, t, { m: talk(t, ['s14']), armR: 2.2 });
    bilge(800, GY, .82, t, { flip: -1, armL: .3 });
    pop(540, 740, seg(t, T1('s14') + .2, T1('s14') + .6), () => { soft(rr(-370, -66, 740, 132, 40), SKYB, 7); txt('ingilizcecim.com', 0, 5, 72, '#fff', { font: D, ow: 9, oc: '#2b3a6b' }); });
    vign();
  }
}
function caption(t) {
  let cp = null; for (const l of Z.satirlar) if (t >= l.t0 - .05 && t <= l.t1 + .4) cp = l;
  if (!cp) return;
  const HL = new Set(['for', 'since', 'süreyi', 'başlangıç', 'sins']);
  const words = cp.metin.split(/ +/), size = 48, maxW = 860, lh = 62;
  g.save(); g.font = `700 ${size}px ${F}`;
  const lines = []; let ln = [];
  for (const w of words) { const test = [...ln, w].join(' '); if (g.measureText(test).width > maxW && ln.length) { lines.push(ln); ln = [w]; } else ln.push(w); }
  if (ln.length) lines.push(ln);
  const kw = cp.kelimeler || [], y0 = 1520 - (lines.length - 1) * lh;
  const bw = Math.max(...lines.map(l => g.measureText(l.join(' ')).width)) + 76, bh = lines.length * lh + 36;
  g.fillStyle = CREAM; g.strokeStyle = OUT; g.lineWidth = 6; g.beginPath(); g.roundRect(W / 2 - bw / 2, y0 - lh / 2 - 14, bw, bh, 32); g.fill(); g.stroke();
  let wi = 0;
  lines.forEach((l, li) => {
    const full = l.join(' '), lw_ = g.measureText(full).width; let x = W / 2 - lw_ / 2; const y = y0 + li * lh;
    for (const w of l) {
      const tw0 = (kw.length === words.length && kw[wi]) ? kw[wi].t0 : cp.t0 + (cp.t1 - cp.t0) * wi / words.length, shown = t >= tw0 - .08 || t > cp.t1;
      const clean = w.replace(/[.,?!;:✗]/g, '').toLowerCase();
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.globalAlpha = shown ? 1 : 0; g.fillStyle = HL.has(clean) ? '#e2503f' : INKT;
      g.fillText(w, x, y); x += g.measureText(w + ' ').width; wi++;
    }
  });
  g.restore();
}
let SC = [];
function buildScenes() { SC = [[sHook, 0], [sFix, T0('s03') - .25], [sRule, T0('s05') - .3], [sEx, T0('s07') - .3], [sTip, T0('s10') - .3], [sEnd, T0('s12') - .3]]; }
function sceneAt(t) { let i = 0; for (let j = 0; j < SC.length; j++) if (t >= SC[j][1]) i = j; return i; }
function wipe(k) { const x = lerp(-300, W + 300, k); g.save(); g.fillStyle = CREAM; g.beginPath(); g.ellipse(x, H / 2, 380, 1500, 0, 0, TAU); g.fill(); g.lineWidth = 8; g.strokeStyle = OUT; g.stroke(); g.restore(); }
function cover(t) {
  room(t, 0); rug();
  bilge(830, GY, .8, 0.3, { flip: -1, brow: .5, armL: 1.6 });
  boncuk(290, GY, .85, 0.2, { armR: 2.3, brow: .4 });
  burst(560, 1010, 80, CORAL, '?!', 1, 50);
  soft(rr(90, 330, 900, 90, 30), '#4a2f26', 6); txt('Dilbilgisi · YDT / YDS', 540, 378, 46, GOLD, { font: F });
  soft(rr(90, 440, 900, 300, 40), '#fffdf6', 8);
  txt('since mi,', 540, 540, 112, CORAL, { font: D });
  txt('for mu?', 540, 660, 112, MINT, { font: D });
  vign();
}
window.render = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  if (!Z) return;
  if (KAPAK) { cover(t); return; }
  const i = sceneAt(t), [f, s] = SC[i];
  if (i > 0 && t < s + .5) { const k = seg(t, s, s + .5); if (k < .5) SC[i - 1][0](Math.min(t, s), SC[i - 1][1]); else f(t, s); wipe(k); } else f(t, s);
  caption(t);
};
(async () => {
  Z = await (await fetch('ses/zaman.json')).json(); Z.satirlar.forEach(l => L[l.id] = l);
  await Promise.all([document.fonts.load(`700 64px ${F}`, 'ğşİıçüöÜÇŞĞ→✗'), document.fonts.load(`400 64px ${D}`, 'ABC✗')]);
  await document.fonts.ready; buildScenes();
  const endT = T1('s14') + .6; window.DUR = Math.max(Z.dur, endT + 1.2);
  const e = [{ t: .3, type: 'pop' }, { t: T0('s02'), type: 'pop' }, { t: T1('s02'), type: 'thump' }, { t: T0('s04'), type: 'ding' }, { t: T0('s05') + .8, type: 'pop' }, { t: T0('s06') + .8, type: 'pop' }, { t: T0('s07'), type: 'ding' }, { t: T0('s08'), type: 'ding' }, { t: T0('s11'), type: 'ding' }, { t: T0('s12') + .8, type: 'ding' }, { t: T0('s13'), type: 'pop' }, { t: endT - .4, type: 'pop' }];
  for (let i = 1; i < SC.length; i++) e.push({ t: SC[i][1], type: 'whoosh' });
  window.EV = e.filter(x => x.t > 0).sort((a, b) => a.t - b.t); window.READY = true;
})();
