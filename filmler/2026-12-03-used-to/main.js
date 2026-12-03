// ingilizcecim.com · Used to mı, Be Used To mu? — stil: yeni-kece (keçe/kumaş aplike: dikiş izli yumuşak şekiller, kumaş dokusu, sıcak ışık)
import { clamp, lerp, seg, ss, back, TAU } from '/core/lib.js';
const W = 1080, H = 1920, GY = 1330;
const c = document.getElementById('c'), g = c.getContext('2d');
const KAPAK = /kapak=1/.test(location.search);
const F = `'Fredoka'`;
const INK = '#3a2a2a', CREAM = '#fff3dc', THREAD = 'rgba(255,248,230,.85)', RED = '#d9534a', GOLD = '#ffb83d', GREEN = '#4fa86a', TEAL = '#2f7f86', PLUM = '#7a4a78', BROWN = '#8a5a3c', NAVY = '#2b3a67', PINK = '#f2a8a0', SKIN = '#f3c9a6';
let Z = null; const L = {};
const T0 = id => L[id].t0, T1 = id => L[id].t1;
const on12 = t => Math.floor(t * 12) / 12;

let TEX = null;
function makeTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)'; x.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); }
  x.lineWidth = 1; for (let i = 0; i < 260; i++) { x.strokeStyle = r() < .5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)'; const a = r() * TAU, px = r() * 256, py = r() * 256, l = 4 + r() * 10; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 1) * l * .5, py + Math.sin(a + 1) * l * .5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  TEX = g.createPattern(cv, 'repeat');
}
function felt(path, fill, { stitch = true, sh = 10 } = {}) {
  g.save(); g.shadowColor = 'rgba(40,20,10,.28)'; g.shadowBlur = sh; g.shadowOffsetY = sh * .45;
  g.beginPath(); path(); g.fillStyle = fill; g.fill(); g.restore();
  g.save(); g.beginPath(); path(); g.clip(); g.fillStyle = TEX; g.fillRect(0, 0, W, H); g.restore();
  if (stitch) { g.save(); g.beginPath(); path(); g.clip(); g.setLineDash([12, 9]); g.strokeStyle = THREAD; g.lineCap = 'round'; g.beginPath(); path(); g.lineWidth = 3; g.stroke(); g.restore(); }
}
const rr = (x, y, w, h, r) => () => g.roundRect(x, y, w, h, r);
const ci = (x, y, r) => () => g.arc(x, y, r, 0, TAU);
const el = (x, y, rx, ry, rot = 0) => () => g.ellipse(x, y, rx, ry, rot, 0, TAU);
function txt(s, x, y, size, col = INK, { wt = '700', align = 'center', ow = 0, oc = CREAM, a = 1 } = {}) {
  g.save(); g.globalAlpha = a; g.font = `${wt} ${size}px ${F}`; g.textAlign = align; g.textBaseline = 'middle';
  if (ow) { g.lineWidth = ow; g.lineJoin = 'round'; g.strokeStyle = oc; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
function tw(s, size, wt = '700') { g.save(); g.font = `${wt} ${size}px ${F}`; const w = g.measureText(s).width; g.restore(); return w; }
function pop(x, y, k, fn) { if (k <= 0) return; g.save(); g.translate(x, y); const s = back(Math.min(k, 1), .5); g.scale(s, s); fn(); g.restore(); }
function talk(t, ids) {
  for (const id of ids) { const l = L[id]; if (!l || t < l.t0 || t > l.t1) continue;
    for (const k of (l.kelimeler || [])) if (t >= k.t0 && t <= k.t1) { const u = (t - k.t0) / Math.max(.08, k.t1 - k.t0); return .25 + .6 * Math.abs(Math.sin(on12(u) * TAU)); }
    return .3; }
  return 0;
}

function face(t, m, { blinkOff = 0, smile = 1, sleepy = 0 } = {}) {
  const bl = ((t + blinkOff) % 3.6) < .12 || sleepy > .5;
  g.fillStyle = INK;
  for (const sx of [-34, 34]) { if (bl) { g.lineWidth = 6; g.strokeStyle = INK; g.lineCap = 'round'; g.beginPath(); g.arc(sx, -6, 11, .2, Math.PI - .2); g.stroke(); } else { g.beginPath(); g.arc(sx, -6, 10, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx + 3, -9, 3.5, 0, TAU); g.fill(); g.fillStyle = INK; } }
  g.fillStyle = 'rgba(232,120,110,.55)'; for (const sx of [-56, 56]) { g.beginPath(); g.ellipse(sx, 22, 16, 10, 0, 0, TAU); g.fill(); }
  if (m > .05) { g.fillStyle = '#8a3b3b'; g.beginPath(); g.ellipse(0, 34, 15, 6 + m * 14, 0, 0, TAU); g.fill(); }
  else { g.lineWidth = 6; g.strokeStyle = INK; g.lineCap = 'round'; g.beginPath(); g.arc(0, 22, 18 * smile, .25, Math.PI - .25); g.stroke(); }
}
function selin(x, y, s, t, o = {}) {
  const { m = 0, armL = .3, armR = .3, flip = 1, bob = 0 } = o;
  const b = Math.sin(on12(t) * 2.6) * 4 + bob;
  g.save(); g.translate(x, y - b); g.scale(s * flip, s);
  felt(rr(-34, -70, 26, 70, 12), '#5b4a6e', { stitch: false, sh: 4 }); felt(rr(8, -70, 26, 70, 12), '#5b4a6e', { stitch: false, sh: 4 });
  felt(() => { g.moveTo(-95, -60); g.quadraticCurveTo(0, -75, 95, -60); g.lineTo(60, -250); g.quadraticCurveTo(0, -270, -60, -250); g.closePath(); }, '#f08a3c');
  for (const [sd, a] of [[-1, armL], [1, armR]]) { g.save(); g.translate(sd * 62, -235); g.rotate(-sd * a); felt(rr(-16, 0, 32, 120, 16), '#f08a3c', { stitch: false, sh: 4 }); felt(ci(0, 124, 19), SKIN, { stitch: false, sh: 3 }); g.restore(); }
  g.save(); g.translate(0, -360);
  felt(el(-112, 50, 26, 70, .3), '#6b3f2a', { sh: 4 }); felt(el(112, 50, 26, 70, -.3), '#6b3f2a', { sh: 4 });
  felt(ci(0, 0, 120), SKIN, { sh: 8 });
  felt(() => { g.moveTo(-124, 10); g.bezierCurveTo(-130, -150, 130, -150, 124, 10); g.quadraticCurveTo(60, -60, 0, -50); g.quadraticCurveTo(-60, -60, -124, 10); g.closePath(); }, '#6b3f2a');
  felt(ci(80, -90, 20), GOLD, { stitch: false, sh: 3 });
  face(t, m, {}); g.restore(); g.restore();
}
function dede(x, y, s, t, o = {}) {
  const { m = 0, armL = .3, armR = .3, flip = 1, wear = 'ev', sleepy = 0, stretch = 0 } = o;
  const b = Math.sin(on12(t) * 2.2 + 1) * 3;
  const body = wear === 'firin' ? '#f7f1e6' : wear === 'pijama' ? '#7fa3c8' : BROWN;
  g.save(); g.translate(x, y - b); g.scale(s * flip, s);
  felt(rr(-44, -80, 34, 80, 12), wear === 'pijama' ? '#7fa3c8' : '#4b4f5e', { stitch: false, sh: 4 }); felt(rr(10, -80, 34, 80, 12), wear === 'pijama' ? '#7fa3c8' : '#4b4f5e', { stitch: false, sh: 4 });
  felt(rr(-100, -300, 200, 235, 60), body);
  if (wear === 'ev') felt(rr(-34, -290, 68, 220, 20), '#e9d3a8', { sh: 2 });
  if (wear === 'firin') felt(rr(-70, -230, 140, 160, 30), '#ffffff', { sh: 2 });
  if (wear === 'pijama') for (let i = 0; i < 3; i++) felt(ci(0, -250 + i * 55, 8), CREAM, { stitch: false, sh: 1 });
  for (const [sd, a] of [[-1, armL + stretch * 2.4], [1, armR + stretch * 2.4]]) { g.save(); g.translate(sd * 86, -270); g.rotate(-sd * a); felt(rr(-18, 0, 36, 130, 18), body, { stitch: false, sh: 4 }); felt(ci(0, 134, 21), SKIN, { stitch: false, sh: 3 }); g.restore(); }
  g.save(); g.translate(0, -410);
  felt(ci(0, 0, 118), SKIN, { sh: 8 });
  felt(el(-104, -10, 22, 40), '#e8e4dc', { sh: 3 }); felt(el(104, -10, 22, 40), '#e8e4dc', { sh: 3 });
  if (wear === 'firin') { felt(rr(-95, -150, 190, 70, 20), '#ffffff'); felt(ci(-50, -160, 45), '#ffffff', { stitch: false }); felt(ci(10, -175, 50), '#ffffff', { stitch: false }); felt(ci(60, -158, 42), '#ffffff', { stitch: false }); }
  else if (wear === 'ev') felt(() => { g.moveTo(-110, -50); g.quadraticCurveTo(0, -170, 110, -50); g.quadraticCurveTo(0, -80, -110, -50); g.closePath(); }, '#596b8c');
  else felt(() => { g.moveTo(-110, -50); g.quadraticCurveTo(0, -150, 110, -50); g.quadraticCurveTo(0, -75, -110, -50); g.closePath(); }, '#e8e4dc', { stitch: false });
  face(t, m, { blinkOff: 1.3, sleepy });
  g.lineWidth = 5; g.strokeStyle = '#6a5a4a'; for (const sx of [-34, 34]) { g.beginPath(); g.arc(sx, -6, 24, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(-10, -6); g.lineTo(10, -6); g.stroke();
  felt(() => { g.moveTo(-58, 18); g.quadraticCurveTo(-30, 0, 0, 12); g.quadraticCurveTo(30, 0, 58, 18); g.quadraticCurveTo(30, 34, 0, 22); g.quadraticCurveTo(-30, 34, -58, 18); g.closePath(); }, '#f4f1ea', { stitch: false, sh: 2 });
  g.restore(); g.restore();
}

function sky(top, bot) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = TEX; g.fillRect(0, 0, W, H); }
function floor(col) { felt(() => g.rect(-20, GY - 30, W + 40, H), col, { stitch: false, sh: 0 }); g.save(); g.setLineDash([14, 10]); g.lineWidth = 3; g.strokeStyle = THREAD; g.beginPath(); g.moveTo(0, GY - 10); g.lineTo(W, GY - 10); g.stroke(); g.restore(); }
function windowF(x, y, w, h, inner) { felt(rr(x - 16, y - 16, w + 32, h + 32, 26), '#c98a5a'); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 16); g.clip(); inner(); g.restore(); felt(rr(x + w / 2 - 6, y, 12, h, 4), '#c98a5a', { stitch: false, sh: 2 }); felt(rr(x, y + h / 2 - 6, w, 12, 4), '#c98a5a', { stitch: false, sh: 2 }); }
function room(t, k = 0) {
  sky(k > .5 ? '#f6e2c4' : '#2f3157', k > .5 ? '#e7c9a2' : '#53466e');
  windowF(640, 330, 300, 300, () => { const gr = g.createLinearGradient(0, 330, 0, 630); gr.addColorStop(0, k > .5 ? '#ffd27a' : '#1d2147'); gr.addColorStop(1, k > .5 ? '#ff9e6e' : '#3b3d75'); g.fillStyle = gr; g.fillRect(640, 330, 300, 300); if (k > .5) { felt(ci(790, 560, 70), '#ffcf4a', { stitch: true }); } else { felt(ci(860, 410, 40), '#f6eecf'); for (const [sx, sy] of [[700, 380], [760, 470], [900, 520]]) felt(ci(sx, sy, 6), '#f6eecf', { stitch: false, sh: 2 }); } });
  floor(k > .5 ? '#b77b52' : '#5c4466');
}
function bakery(t) {
  sky('#f3d3a6', '#d9a877');
  felt(rr(60, 300, 960, 90, 30), '#a8553e'); txt('FIRIN', 540, 348, 60, CREAM);
  felt(rr(620, 520, 380, 420, 60), '#b5654b'); felt(() => g.arc(810, 760, 120, Math.PI, 0), '#3a2a2a', { stitch: false }); felt(rr(690, 760, 240, 40, 8), '#3a2a2a', { stitch: false, sh: 2 });
  const fl = .5 + .5 * Math.sin(on12(t) * 7); felt(el(810, 720, 60, 26 + fl * 10), '#ff9a3c', { stitch: false, sh: 0 }); felt(el(810, 730, 34, 14 + fl * 6), '#ffd36b', { stitch: false, sh: 0 });
  felt(rr(70, 560, 420, 30, 10), '#8a5a3c'); for (let i = 0; i < 4; i++) felt(el(130 + i * 100, 530, 44, 26, -.1), '#d99a52');
  felt(rr(70, 760, 420, 30, 10), '#8a5a3c'); for (let i = 0; i < 3; i++) felt(ci(150 + i * 130, 720, 38), '#c98a42');
  floor('#9b6a48');
}
function exam(t) { sky('#d9ecef', '#b9d7da'); felt(rr(80, 300, 920, 70, 30), TEAL); txt('SINAV İPUCU', 540, 336, 50, CREAM); floor('#8d7b6a'); }

function sentCard(parts, y, k, size = 56) {
  if (k <= 0) return; const full = parts.map(p => p[0]).join(''); const w = tw(full, size) + 80;
  g.save(); g.globalAlpha = clamp(k * 2, 0, 1); g.translate(540, y); const s = back(Math.min(k, 1), .4); g.scale(s, s);
  felt(rr(-w / 2, -58, w, 116, 30), CREAM, { sh: 12 });
  let x = -tw(full, size) / 2;
  for (const [s0, col, mark] of parts) { txt(s0, x, 2, size, col, { align: 'left' }); const ww = tw(s0, size); if (mark === 'x') { g.save(); g.setLineDash([10, 7]); g.lineWidth = 6; g.strokeStyle = RED; g.beginPath(); g.moveTo(x, 34); g.lineTo(x + ww, 34); g.stroke(); g.restore(); } if (mark === 'ok') { g.save(); g.lineWidth = 6; g.strokeStyle = GREEN; g.beginPath(); g.moveTo(x, 34); g.lineTo(x + ww, 34); g.stroke(); g.restore(); } x += ww; }
  g.restore();
}
function chip(s, x, y, col, k, size = 50, fg = CREAM) { pop(x, y, k, () => { const w = tw(s, size) + 60; felt(rr(-w / 2, -44, w, 88, 44), col); txt(s, 0, 3, size, fg); }); }
function badge(s, x, y, col, k, size = 64) { pop(x, y, k, () => { felt(ci(0, 0, 58), col); txt(s, 0, 4, size, CREAM); }); }
function clock(x, y, r, t, h, m) { felt(ci(x, y, r), CREAM); g.save(); g.translate(x, y); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 10; const ha = (h % 12 + m / 60) / 12 * TAU, ma = m / 60 * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ha) * r * .5, -Math.cos(ha) * r * .5); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ma) * r * .75, -Math.cos(ma) * r * .75); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.fillStyle = INK; g.beginPath(); g.arc(Math.sin(a) * r * .82, -Math.cos(a) * r * .82, 4, 0, TAU); g.fill(); } g.restore(); }

function sHook(t, s0) {
  room(t, 1);
  felt(rr(120, 1030, 360, 40, 12), '#8a5a3c'); felt(rr(150, 1070, 24, 230, 8), '#8a5a3c', { stitch: false }); felt(rr(426, 1070, 24, 230, 8), '#8a5a3c', { stitch: false });
  felt(rr(190, 980, 220, 54, 10), '#fffaf0', { sh: 4 });
  const k2 = seg(t, T0('s02') - .2, T0('s02') + .2);
  chip('Hata nerede?', 540, 330, PLUM, seg(t, .3, .7), 54);
  sentCard([['I am used to ', INK], ['wake', RED, k2 > 0 && t > T0('s02') + 1.2 ? 'x' : 0], [' up early.', INK]], 560, k2);
  badge('?', 880, 760, RED, seg(t, T1('s02') - .2, T1('s02') + .2));
  selin(720, GY, 1.0, t, { m: talk(t, ['s01', 's02']), armL: .4, armR: 2.2, flip: -1 });
}
function sFix(t, s0) {
  room(t, 1);
  const t4 = T0('s04'), t5 = T0('s05');
  chip('Doğrusu', 540, 330, GREEN, seg(t, s0 + .1, s0 + .5), 54);
  sentCard([['I am used to ', INK], ['waking', GREEN, 'ok'], [' up early.', INK]], 500, seg(t, t4 - .2, t4 + .2));
  chip('be used to', 330, 680, TEAL, seg(t, t5 + .2, t5 + .6), 52);
  txt('+', 560, 683, 70, INK, { a: seg(t, t5 + .6, t5 + .9) });
  chip('isim / V-ing', 790, 680, GOLD, seg(t, t5 + 3.0, t5 + 3.4), 52, INK);
  pop(540, 790, seg(t, t5 + 1.4, t5 + 1.8), () => { felt(rr(-250, -46, 500, 92, 30), '#fffaf0'); txt('= alışkın olmak', 0, 3, 54, TEAL); });
  selin(260, GY, .95, t, { m: talk(t, ['s03', 's04', 's05']), armL: .3, armR: 2.0 });
}
function sBakery(t, s0) {
  bakery(t);
  const t7 = T0('s07'), t8 = T0('s08');
  pop(540, 470, seg(t, s0 + .1, s0 + .5), () => { felt(rr(-160, -42, 320, 84, 30), PLUM); txt('ESKİDEN', 0, 3, 52, CREAM); });
  sentCard([['Grandpa ', INK], ['used to', TEAL, 'ok'], [' work in a bakery.', INK]], 610, seg(t, t7 - .2, t7 + .2), 50);
  if (t > t8 - .3) { chip('used to + V1', 330, 735, TEAL, seg(t, t8 + 1.0, t8 + 1.4), 48); chip('artık yok', 780, 735, RED, seg(t, t8 + 2.0, t8 + 2.4), 48); }
  const k = clamp(Math.sin(on12(t) * 3) * .3 + .3, 0, 1);
  dede(330, GY, .8, t, { wear: 'firin', armL: .3, armR: .9 + k * .3 });
}
function sDawn(t, s0) {
  const t9 = T0('s09'), t10 = T0('s10');
  const wake = seg(t, t9 + 1.6, t9 + 2.2);
  room(t, wake);
  clock(260, 520, 110, t, 5, 0); felt(ci(260, 520, 12), RED, { stitch: false, sh: 1 });
  pop(260, 690, seg(t, t9 + .2, t9 + .6), () => { felt(rr(-90, -38, 180, 76, 28), PLUM); txt('05:00', 0, 3, 46, CREAM); });
  chip('EMEKLİ', 790, 720, BROWN, seg(t, t9 + .3, t9 + .7), 46);
  felt(rr(80, 1150, 920, 150, 40), '#6f8fb8'); felt(rr(80, 1080, 220, 120, 40), CREAM);
  const st = ss(seg(t, t9 + 2.0, t9 + 3.0));
  dede(lerp(560, 540, st), GY, .9, t, { m: talk(t, ['s09', 's10']) * .4, wear: 'pijama', sleepy: wake < .5 ? 1 : 0, stretch: st * (1 - seg(t, t10 + .8, t10 + 1.6)) * .9, armL: .3, armR: .3 });
  sentCard([['He ', INK], ['is used to', TEAL, 'ok'], [' ', INK], ['waking', GREEN, 'ok'], [' up at five.', INK]], 330, seg(t, t10 - .2, t10 + .2), 50);
}
function sTip(t, s0) {
  exam(t);
  const t11 = T0('s11');
  pop(540, 560, seg(t, t11 + .1, t11 + .6), () => { felt(rr(-430, -130, 860, 300, 30), '#fffaf0', { sh: 14 }); txt('My aunt is used to', 0, -60, 56, INK); txt('___ alone.', 0, 10, 56, INK);
    const op = ['live', 'living'], ox = -150; op.forEach((o, i) => { const sel = i === 1 && t > T1('s11') - 1.4; felt(rr(ox + i * 300 - 120, 64, 240, 76, 26), sel ? GOLD : CREAM, { sh: 4 }); txt(o, ox + i * 300, 103, 46, INK); if (sel) txt('✓', ox + i * 300 + 104, 74, 40, GREEN); }); });
  chip('be: am · is · are · was', 540, 870, TEAL, seg(t, t11 + 2.0, t11 + 2.4), 46);
  txt('→ fiil + ing', 540, 975, 56, GREEN, { a: seg(t, t11 + 3.4, t11 + 3.8) });
  selin(180, GY, .85, t, { m: talk(t, ['s11']), armL: .3, armR: 2.3 });
  dede(880, GY, .78, t, { wear: 'ev', flip: -1, armL: .3, armR: .3 });
}
function sEnd(t, s0) {
  sky('#f6e2c4', '#e7c9a2'); floor('#b77b52');
  const t12 = T0('s12');
  felt(rr(60, 300, 470, 300, 36), '#fffaf0'); felt(rr(550, 300, 470, 300, 36), '#fffaf0');
  txt('used to + V1', 295, 380, 52, TEAL, { a: seg(t, s0, s0 + .4) }); txt('eskiden', 295, 490, 60, PLUM, { a: seg(t, t12 + 1.0, t12 + 1.4) });
  txt('be used to + V-ing', 785, 380, 44, TEAL, { a: seg(t, s0 + .2, s0 + .6) }); txt('alışkınım', 785, 490, 60, GREEN, { a: seg(t, t12 + 2.6, t12 + 3.0) });
  selin(320, GY, .9, t, { m: talk(t, ['s12']), armL: .3, armR: 2.4 });
  dede(780, GY, .85, t, { wear: 'ev', flip: -1, armL: .3, armR: 2.0 * seg(t, t12 + 2.8, t12 + 3.4) + .3 });
  const e = seg(t, T1('s12') + .3, T1('s12') + .7);
  pop(540, 760, e, () => { felt(rr(-390, -66, 780, 132, 40), NAVY); txt('ingilizcecim.com', 0, 5, 76, GOLD); });
}
function caption(t) {
  let cp = null; for (const l of Z.satirlar) if (t >= l.t0 - .05 && t <= l.t1 + .4) cp = l;
  if (!cp) return;
  const HL = new Set(['used', 'to', "to'dan", 'be', 'waking', "ing'li", 'ing', 'wake', 'eskiden', 'alışkınım', 'alışkın']);
  const words = cp.metin.split(/ +/), size = 50, maxW = 860, lh = 64;
  g.save(); g.font = `700 ${size}px ${F}`;
  const lines = []; let ln = [];
  for (const w of words) { const test = [...ln, w].join(' '); if (g.measureText(test).width > maxW && ln.length) { lines.push(ln); ln = [w]; } else ln.push(w); }
  if (ln.length) lines.push(ln);
  const kw = cp.kelimeler || [], y0 = 1470 - (lines.length - 1) * lh;
  const bw = Math.max(...lines.map(l => g.measureText(l.join(' ')).width)) + 70, bh = lines.length * lh + 36;
  g.fillStyle = 'rgba(58,42,42,.92)'; g.beginPath(); g.roundRect(W / 2 - bw / 2, y0 - lh / 2 - 12, bw, bh, 28); g.fill();
  g.save(); g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeStyle = THREAD; g.beginPath(); g.roundRect(W / 2 - bw / 2 + 10, y0 - lh / 2 - 2, bw - 20, bh - 20, 22); g.stroke(); g.restore();
  let wi = 0;
  lines.forEach((l, li) => {
    const full = l.join(' '), lw_ = g.measureText(full).width; let x = W / 2 - lw_ / 2; const y = y0 + li * lh;
    for (const w of l) {
      const tw0 = (kw.length === words.length && kw[wi]) ? kw[wi].t0 : cp.t0 + (cp.t1 - cp.t0) * wi / words.length, shown = t >= tw0 - .08 || t > cp.t1;
      const clean = w.replace(/[.,?!;:]/g, '').toLowerCase();
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.globalAlpha = shown ? 1 : 0; g.fillStyle = HL.has(clean) ? GOLD : '#fff';
      g.fillText(w, x, y); x += g.measureText(w + ' ').width; wi++;
    }
  });
  g.restore();
}
let SC = [];
function buildScenes() { SC = [[sHook, 0], [sFix, T0('s03') - .25], [sBakery, T0('s06') - .3], [sDawn, T0('s09') - .3], [sTip, T0('s11') - .3], [sEnd, T0('s12') - .3]]; }
function sceneAt(t) { let i = 0; for (let j = 0; j < SC.length; j++) if (t >= SC[j][1]) i = j; return i; }
function wipe(k) {
  const x = lerp(-W * 1.2, W * 1.2, k); felt(() => { g.moveTo(x - W * .6, 0); for (let y = 0; y <= H; y += 120) g.lineTo(x + W * .4 + Math.sin(y / 120) * 30, y); g.lineTo(x - W * .6, H); g.closePath(); }, PLUM, { sh: 18 });
}
function cover(t) {
  room(t, 1);
  clock(240, 1000, 90, t, 5, 0);
  felt(rr(80, 1150, 920, 150, 40), '#6f8fb8');
  g.save(); g.translate(540, GY); g.scale(1.15, 1.15); g.translate(-540, -GY);
  dede(560, GY, .9, 0.5, { wear: 'pijama', stretch: .9 }); g.restore();
  selin(880, GY + 40, .7, 0.2, { flip: -1, armL: .3, armR: 2.2 });
  felt(rr(60, 330, 960, 90, 30), NAVY); txt('DİLBİLGİSİ · YDT / YDS', 540, 378, 48, GOLD);
  felt(rr(60, 450, 960, 300, 40), '#fffaf0', { sh: 14 }); txt('USED TO', 540, 545, 104, TEAL); txt('mı, be used to mu?', 540, 665, 68, PLUM);
}
window.render = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  if (!Z || !TEX) return;
  if (KAPAK) { cover(t); return; }
  const i = sceneAt(t), [f, s] = SC[i];
  if (i > 0 && t < s + .6) { const k = seg(t, s, s + .6); if (k < .5) SC[i - 1][0](Math.min(t, s), SC[i - 1][1]); else f(t, s); wipe(k); } else f(t, s);
  caption(t);
};
(async () => {
  makeTex();
  Z = await (await fetch('ses/zaman.json')).json(); Z.satirlar.forEach(l => L[l.id] = l);
  await Promise.all([document.fonts.load(`700 64px ${F}`, 'ğşİıçüöÜÇŞĞ'), document.fonts.load(`600 46px ${F}`, 'ğşİıçüöÜÇŞĞ')]);
  await document.fonts.ready; buildScenes();
  const endT = T1('s12') + .6; window.DUR = Math.max(Z.dur, endT + 1.2);
  const e = [{ t: .4, type: 'pop' }, { t: T0('s02'), type: 'pop' }, { t: T1('s02'), type: 'thump' }, { t: T0('s04'), type: 'ding' }, { t: T0('s05') + .3, type: 'pop' }, { t: T0('s05') + 3.0, type: 'pop' }, { t: T0('s07'), type: 'pop' }, { t: T0('s08') + 2.0, type: 'click' }, { t: T0('s09') + 1.6, type: 'ding' }, { t: T0('s10'), type: 'pop' }, { t: T1('s11') - 1.4, type: 'ding' }, { t: endT - .4, type: 'pop' }];
  for (let i = 1; i < SC.length; i++) e.push({ t: SC[i][1], type: 'whoosh' });
  window.EV = e.filter(x => x.t > 0).sort((a, b) => a.t - b.t); window.READY = true;
})();
