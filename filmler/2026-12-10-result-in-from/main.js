// ingilizcecim.com · result in / result from — stil: yuvarlak-kafa (beyaz yuvarlak kafalı, iki nokta gözlü karakterler; düz boyalı sahneler)
import { clamp, lerp, seg, back, TAU } from '/core/lib.js';
const W = 1080, H = 1920;
const c = document.getElementById('c'), g = c.getContext('2d');
const KAPAK = /kapak=1/.test(location.search);
const F = `'Fredoka'`;
const INK = '#14213d', CORAL = '#ff5a4e', TEAL = '#1b9aaa', GOLD = '#ffc247', CREAM = '#fff3d6', NAVY = '#1d2b53', GRN = '#2f9a5b', SKY = '#bfe6f2';
let Z = null; const L = {};
const T0 = id => L[id].t0, T1 = id => L[id].t1;

function shape(path, fill, lw = 7, stroke = INK) { g.beginPath(); path(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = stroke; g.stroke(); } }
const ci = (x, y, r) => () => g.arc(x, y, r, 0, TAU);
const rr = (x, y, w, h, r) => () => g.roundRect(x, y, w, h, r);
const poly = pts => () => { pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
const line = (pts, col, lw) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = lw; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
function txt(s, x, y, size, col = INK, { wt = '700', align = 'center', ow = 0, oc = INK } = {}) {
  g.save(); g.font = `${wt} ${size}px ${F}`; g.textAlign = align; g.textBaseline = 'middle';
  if (ow) { g.lineWidth = ow; g.lineJoin = 'round'; g.strokeStyle = oc; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
function pop(x, y, k, fn, rot = 0) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); const s = back(Math.min(k, 1), .6); g.scale(s, s); fn(); g.restore(); }
function talk(t, ids) { for (const id of ids) { const l = L[id]; if (!l || t < l.t0 || t > l.t1) continue; for (const k of (l.kelimeler || [])) if (t >= k.t0 && t <= k.t1) return .3 + .7 * Math.abs(Math.sin(t * 17)); return .15; } return 0; }
function chip(s, x, y, k, bg, fg, size = 54) {
  pop(x, y, k, () => { g.font = `700 ${size}px ${F}`; const w = g.measureText(s).width + 70; shape(rr(-w / 2, -size * .8, w, size * 1.6, size * .8), bg, 7); txt(s, 0, 3, size, fg); });
}

// ---------- karakter: beyaz yuvarlak kafa, iki nokta göz ----------
function person(x, y, s, t, { col = CORAL, hair = INK, flip = 1, tk = 0, mood = 'ok', arm = 0, pack = false, seed = 0, sit = false } = {}) {
  g.save(); g.translate(x, y); g.scale(flip * s, s);
  const bob = sit ? 0 : Math.sin(t * 3 + seed) * 3;
  g.translate(0, bob);
  const legH = sit ? 90 : 150;
  if (!sit) { line([[-24, -150], [-26, -8]], '#26324f', 24); line([[24, -150], [26, -8]], '#26324f', 24); shape(() => g.ellipse(-30, 0, 30, 14, 0, 0, TAU), INK, 0); shape(() => g.ellipse(30, 0, 30, 14, 0, 0, TAU), INK, 0); }
  else { line([[-24, -110], [-24, -60]], '#26324f', 24); line([[24, -110], [24, -60]], '#26324f', 24); }
  if (pack) shape(rr(-70, -300, 40, 130, 16), '#f2a93b', 6);
  shape(rr(-50, -310, 100, 170, 38), col, 7);
  const sw = Math.sin(t * 3 + seed) * 6;
  line([[-48, -285], [-78, -215 + sw], [-70, -170]], col, 22); shape(ci(-70, -166, 15), '#fff', 5);
  const ay = -215 - arm * 130;
  line([[48, -285], [86, ay + 20], [78, ay - arm * 40 + 40]], col, 22); shape(ci(78, ay - arm * 40 + 44, 15), '#fff', 5);
  g.save(); g.translate(0, -385);
  shape(ci(0, 0, 74), '#fff', 7);
  g.beginPath(); g.arc(0, -4, 78, Math.PI * 1.08, Math.PI * 1.92); g.closePath(); g.fillStyle = hair; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  const bl = (Math.sin(t * 1.7 + seed * 2) > .985) ? .1 : 1;
  g.fillStyle = INK; g.beginPath(); g.ellipse(-26, 6, 8, 10 * bl, 0, 0, TAU); g.ellipse(26, 6, 8, 10 * bl, 0, 0, TAU); g.fill();
  if (mood === 'worried') { line([[-42, -14], [-14, -22]], INK, 6); line([[42, -14], [14, -22]], INK, 6); }
  if (mood === 'happy') { line([[-40, -18], [-14, -22]], INK, 6); line([[40, -18], [14, -22]], INK, 6); }
  if (tk > 0) { g.beginPath(); g.ellipse(0, 40, 17, 8 + 14 * tk, 0, 0, TAU); g.fillStyle = INK; g.fill(); }
  else if (mood === 'worried') { g.beginPath(); g.arc(0, 52, 16, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  else { g.beginPath(); g.arc(0, 32, 20, .15 * Math.PI, .85 * Math.PI); g.lineWidth = 6; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke(); }
  g.restore(); g.restore();
}

// ---------- ikonlar (0,0 merkez, ~200 px) ----------
function iSignal(t) { shape(rr(-50, -110, 100, 220, 28), '#2b2f3a', 7); const on = Math.sin(t * 8) > 0; shape(ci(0, -55, 30), on ? CORAL : '#7a2b27', 5); shape(ci(0, 5, 30), '#5b5b2a', 5); shape(ci(0, 65, 30), '#1f4d2e', 5); line([[0, 110], [0, 150]], INK, 14); }
function iClock(t, a = 1) { shape(ci(0, 0, 95), '#fff', 9); for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; line([[Math.sin(an) * 78, -Math.cos(an) * 78], [Math.sin(an) * 88, -Math.cos(an) * 88]], INK, 5); } const m = t * .9 * a; line([[0, 0], [Math.sin(m) * 70, -Math.cos(m) * 70]], INK, 9); line([[0, 0], [Math.sin(m / 12) * 45, -Math.cos(m / 12) * 45]], CORAL, 11); shape(ci(0, 0, 9), INK, 0); }
function iMoon(t) { shape(() => { g.arc(0, 0, 90, .5, TAU - .5); g.arc(40, -10, 78, TAU - .75, .75, true); }, GOLD, 8); txt('z', 70, -80 + Math.sin(t * 3) * 6, 70, '#fff', { ow: 8 }); txt('z', 110, -130 + Math.sin(t * 3 + 1) * 6, 52, '#fff', { ow: 7 }); }
function iFail() { shape(rr(-80, -105, 160, 210, 14), '#fff', 8); line([[-50, -60], [50, -60]], '#c9c9c9', 8); line([[-50, -30], [50, -30]], '#c9c9c9', 8); txt('F', 0, 40, 110, CORAL, { ow: 0 }); }
function iBridge() { shape(poly([[-130, 40], [130, 40], [130, 70], [-130, 70]]), '#8b6f47', 7); g.beginPath(); g.moveTo(-120, 40); g.quadraticCurveTo(0, -120, 120, 40); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); for (let x = -90; x <= 90; x += 30) { const yy = 40 - (1 - (x / 120) ** 2) * 80; line([[x, yy + 4], [x, 40]], INK, 5); } }
function iShort(t) { shape(ci(0, 10, 80), '#fff', 9); line([[-24, -80], [24, -80]], INK, 12); line([[0, 10], [Math.sin(t * 2) * 50, 10 - Math.cos(t * 2) * 50]], CORAL, 10); shape(ci(0, 10, 8), INK, 0); txt('−', 0, -125, 70, GRN, { ow: 0 }); }

// ---------- neden → sonuç diyagramı ----------
function card(x, y, k, icon, label, tag, tagCol, t) {
  pop(x, y, k, () => {
    shape(rr(-190, -190, 380, 420, 44), CREAM, 9);
    shape(rr(-110, -250, 220, 64, 32), tagCol, 7); txt(tag, 0, -216, 38, '#fff');
    g.save(); g.translate(0, -20); g.scale(.95, .95); icon(t); g.restore();
    txt(label, 0, 185, 40, INK);
  });
}
function arrow(x0, x1, y, k, word, col) {
  if (k <= 0) return; const xe = lerp(x0, x1, clamp(k * 1.4, 0, 1)); const d = Math.sign(x1 - x0);
  line([[x0, y], [xe, y]], INK, 26); line([[x0, y], [xe, y]], col, 14);
  if (k > .7) { shape(poly([[x1, y], [x1 - d * 46, y - 40], [x1 - d * 46, y + 40]]), col, 8); }
  if (k > .5) chip(word, (x0 + x1) / 2, y - 105, clamp((k - .5) * 3, 0, 1), INK, GOLD, 54);
}
function dia(t, t0, m, y = 640) {
  const kL = seg(t, t0, t0 + .5), kR = seg(t, t0 + .5, t0 + 1.0), kA = seg(t, t0 + 1.0, t0 + 1.9);
  if (m.dir === 'r') { card(250, y, kL, m.a.icon, m.a.label, 'NEDEN', TEAL, t); card(830, y, kR, m.b.icon, m.b.label, 'SONUÇ', CORAL, t); arrow(430, 650, y + 20, kA, m.word, TEAL); }
  else { card(250, y, kL, m.b.icon, m.b.label, 'SONUÇ', CORAL, t); card(830, y, kR, m.a.icon, m.a.label, 'NEDEN', TEAL, t); arrow(650, 430, y + 20, kA, m.word, CORAL); }
}
const SIG = { icon: iSignal, label: 'signal failure' }, DEL = { icon: iClock, label: 'long delay' };

// ---------- arka planlar ----------
function metroBG(t) {
  g.fillStyle = '#1e4d5c'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 120) for (let y = 120; y < 1250; y += 120) { g.fillStyle = ((x / 120 + y / 120) % 2) ? '#235766' : '#1c4755'; g.fillRect(x, y, 120, 120); }
  g.fillStyle = '#16343f'; g.fillRect(0, 1250, W, 300); g.fillStyle = GOLD; g.fillRect(0, 1262, W, 12);
  shape(rr(0, 270, W, 80, 0), '#0e1a22', 0);
  const bl = Math.sin(t * 5) > 0; txt('GECİKME  +20 dk', 540, 310, 54, bl ? CORAL : '#7a2b27');
  // tren
  shape(rr(-40, 920, 700, 300, 36), '#dfe6ee', 8); for (let i = 0; i < 4; i++) shape(rr(10 + i * 155, 960, 120, 120, 20), '#7fc3d6', 6);
  shape(rr(-40, 1120, 700, 30, 0), CORAL, 0);
}
function examBG() { g.fillStyle = '#f3e2b8'; g.fillRect(0, 0, W, H); g.fillStyle = '#e0c88f'; g.fillRect(0, 1300, W, 620); for (let x = 0; x < W; x += 90) { g.fillStyle = 'rgba(0,0,0,.04)'; g.fillRect(x, 0, 45, 1300); } shape(rr(120, 330, 840, 14, 0), '#9b7b4a', 0); }
function boardBG() { g.fillStyle = '#1f3a2e'; g.fillRect(0, 0, W, H); shape(rr(50, 260, 980, 1000, 30), '#2a5240', 12, '#8b6f47'); g.fillStyle = '#6b4a2a'; g.fillRect(0, 1380, W, 540); }
function bridgeBG(t) {
  const gr = g.createLinearGradient(0, 0, 0, 1300); gr.addColorStop(0, '#8fd3ee'); gr.addColorStop(1, '#fff1cf'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  shape(ci(850, 330, 90), GOLD, 0); g.fillStyle = '#fff'; for (const [cx, cy] of [[250, 300], [620, 420]]) { const dx = (t * 10) % 40; g.beginPath(); g.ellipse(cx + dx, cy, 110, 44, 0, 0, TAU); g.ellipse(cx + 70 + dx, cy - 20, 70, 40, 0, 0, TAU); g.fill(); }
  g.fillStyle = '#3aa6c6'; g.fillRect(0, 1300, W, 620);
  g.beginPath(); g.moveTo(-20, 1320); g.quadraticCurveTo(540, 880, 1100, 1320); g.lineWidth = 34; g.strokeStyle = '#6b4a2a'; g.stroke(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  shape(rr(-20, 1300, 1120, 70, 0), '#8b6f47', 8);
}

// ---------- sahneler ----------
function sHook(t, s) {
  metroBG(t);
  const ece = (t < T0('s02') ? 0 : 1);
  person(780, 1400, .95, t, { col: CORAL, tk: talk(t, ['s01']), mood: t < T0('s01') + 3 ? 'ok' : 'worried', pack: true, arm: seg(t, 3, 3.5) * .7, flip: -1 });
  chip('Sınav sabahı', 540, 480, seg(t, .1, .6), INK, GOLD, 56);
}
function sIn(t, s) {
  metroBG(t);
  dia(t, T0('s02') + .2, { dir: 'r', a: SIG, b: DEL, word: 'result in' }, 640);
  person(800, 1400, .85, t, { col: CORAL, tk: talk(t, ['s02', 's03']), mood: 'worried', pack: true, flip: -1 });
  if (t > T0('s03')) chip('neden → sonuç', 300, 1180, seg(t, T0('s03') + .2, T0('s03') + .6), INK, '#fff', 46);
}
function sFrom(t, s) {
  metroBG(t);
  dia(t, T0('s04') + .2, { dir: 'l', a: SIG, b: DEL, word: 'result from' }, 640);
  person(800, 1400, .85, t, { col: CORAL, tk: talk(t, ['s04', 's05']), mood: 'ok', pack: true, flip: -1, arm: seg(t, T0('s05') + 3.3, T0('s05') + 3.8) * .8 });
  chip('sonuç ← neden', 300, 1180, seg(t, T0('s05') + .2, T0('s05') + .6), INK, '#fff', 46);
  if (t > T0('s05')) { chip('result IN = sonuç', 540, 1000, seg(t, T0('s05') + 3.3, T0('s05') + 3.7), TEAL, '#fff', 50); chip('result FROM = neden', 540, 1090, seg(t, T0('s05') + 3.9, T0('s05') + 4.3), CORAL, '#fff', 50); }
}
function sExam(t, s) {
  examBG();
  const k = seg(t, T0('s07') + .6, T0('s07') + 1.2);
  pop(540, 650, k, () => { shape(rr(-440, -260, 880, 560, 30), '#fff', 9); txt('Soru 17', -300, -200, 40, '#999', { align: 'left' }); txt('Her failure resulted ______', 0, -80, 62, INK); txt('lack of sleep.', 0, 0, 62, INK); });
  const a = T0('s08');
  if (t > a) { const f = seg(t, a + .2, a + .7); g.save(); g.globalAlpha = f; g.font = `700 62px ${F}`; const w1 = g.measureText('Her failure resulted ').width, wb = g.measureText('______').width, wt = g.measureText('Her failure resulted ______').width; txt('from', 540 - wt / 2 + w1 + wb / 2, 566, 62, GRN); g.restore(); }
  chip('A) in', 330, 1010, seg(t, T0('s07') + 1.5, T0('s07') + 1.9), t > a + .6 ? '#e5e5e5' : '#fff', t > a + .6 ? '#aaa' : INK, 54);
  chip('B) from', 750, 1010, seg(t, T0('s07') + 1.7, T0('s07') + 2.1), t > a + .6 ? GRN : '#fff', t > a + .6 ? '#fff' : INK, 54);
  if (t > T0('s09')) { chip('failure = SONUÇ', 540, 1110, seg(t, T0('s09') + .2, T0('s09') + .6), CORAL, '#fff', 44); chip('lack of sleep = NEDEN', 540, 1195, seg(t, T0('s09') + 1.6, T0('s09') + 2.0), TEAL, '#fff', 44); }
  person(170, 1520, .62, t, { col: CORAL, tk: talk(t, ['s07', 's08', 's09']), mood: t > a + .8 ? 'happy' : 'worried', sit: false, pack: true, arm: t > a + .8 ? .9 : 0 });
}
function sTip(t, s) {
  boardBG();
  chip('YDT tuzağı', 540, 340, seg(t, T0('s11'), T0('s11') + .4), GOLD, INK, 56);
  const w = (s, x, y, size, k, col = '#fff') => { g.save(); g.globalAlpha = clamp(k, 0, 1); txt(s, x, y, size, col); g.restore(); };
  w('Hangisi SONUÇ?', 540, 520, 76, seg(t, T0('s11') + .1, T0('s11') + .6), GOLD);
  w('Hangisi NEDEN?', 540, 640, 76, seg(t, T0('s11') + .7, T0('s11') + 1.2), GOLD);
  const b = T0('s11') + .6;
  w('neden  →  result IN  →  sonuç', 540, 840, 62, seg(t, b + .1, b + .8));
  w('sonuç  ←  result FROM  ←  neden', 540, 980, 62, seg(t, b + 1.8, b + 2.5));
  person(540, 1480, .8, t, { col: CORAL, tk: talk(t, ['s11']), mood: 'happy', arm: .8 });
}
function sLater(t, s) {
  bridgeBG(t);
  chip('Bir hafta sonra', 540, 340, seg(t, T0('s12'), T0('s12') + .4), INK, GOLD, 56);
  person(300, 1330, .8, t, { col: CORAL, tk: talk(t, ['s12']), mood: 'happy', pack: true });
  person(560, 1330, .8, t, { col: TEAL, hair: '#6b3b1d', flip: -1, seed: 2, tk: talk(t, ['s13']) });
  dia(t, T0('s13') + .2, { dir: 'r', a: { icon: iBridge, label: 'new bridge' }, b: { icon: iShort, label: 'shorter journeys' }, word: 'result in' }, 640);
}
function sEnd(t, s) {
  g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
  const k = (a, b) => seg(t, T0('s14') + a, T0('s14') + b);
  chip('Özetle', 540, 340, k(-.2, .2), GOLD, INK, 56);
  pop(540, 620, k(.2, .7), () => { shape(rr(-440, -110, 880, 220, 40), TEAL, 8); txt('neden  result IN  sonuç', 0, -22, 60, '#fff'); txt('yol açmak', 0, 52, 46, CREAM); });
  pop(540, 900, k(1.2, 1.7), () => { shape(rr(-440, -110, 880, 220, 40), CORAL, 8); txt('sonuç  result FROM  neden', 0, -22, 60, '#fff'); txt('kaynaklanmak', 0, 52, 46, CREAM); });
  pop(540, 1150, seg(t, T1('s14') - .4, T1('s14') + .1), () => { shape(rr(-360, -64, 720, 128, 40), GOLD, 8); txt('ingilizcecim.com', 0, 5, 70, INK); });
  person(300, 1470, .75, t, { col: CORAL, mood: 'happy', arm: .9, tk: talk(t, ['s14']) }); person(790, 1470, .75, t, { col: TEAL, hair: '#6b3b1d', flip: -1, seed: 2, mood: 'happy' });
}

function caption(t) {
  let cp = null; for (const l of Z.satirlar) if (t >= l.t0 - .05 && t <= l.t1 + .25) cp = l;
  if (!cp) return;
  const HL = new Set(['in', 'from', 'result', 'resulted', 'sonuç', 'neden']);
  const words = cp.metin.split(/ +/), size = 58, maxW = 840, lh = 72;
  g.save(); g.font = `700 ${size}px ${F}`;
  const lines = []; let ln = [];
  for (const w of words) { if (g.measureText([...ln, w].join(' ')).width > maxW && ln.length) { lines.push(ln); ln = [w]; } else ln.push(w); }
  if (ln.length) lines.push(ln);
  const kw = cp.kelimeler || [], y0 = 1625 - (lines.length - 1) * lh; let wi = 0;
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
function cover(t) {
  g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, 300 + i * 150, W, 70); }
  shape(rr(150, 330, 780, 92, 46), GOLD, 7); txt('Dilbilgisi · YDT / YDS', 540, 378, 48, INK);
  shape(rr(80, 470, 920, 560, 50), CREAM, 9);
  txt('result', 540, 570, 110, INK); txt('IN', 250, 740, 170, TEAL, { ow: 0 }); txt('/', 440, 740, 170, INK); txt('FROM', 710, 740, 150, CORAL, { ow: 0 });
  line([[250, 880], [830, 880]], INK, 14); shape(poly([[860, 880], [810, 845], [810, 915]]), TEAL, 6); txt('neden → sonuç   ·   sonuç ← neden', 540, 960, 40, INK);
  person(300, 1500, .95, t, { col: CORAL, mood: 'worried', pack: true, arm: .8 }); person(800, 1500, .95, t, { col: TEAL, hair: '#6b3b1d', flip: -1, seed: 2, mood: 'happy' });
}
let SC = [];
window.render = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = INK; g.fillRect(0, 0, W, H);
  if (!Z) return;
  if (KAPAK) { cover(12); return; }
  let i = 0; for (let j = 0; j < SC.length; j++) if (t >= SC[j][1]) i = j;
  const [f, s] = SC[i];
  g.save(); const z = 1 + .02 * clamp((t - s) / 8, 0, 1); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900); f(t, s); g.restore();
  caption(t);
  const d = i > 0 ? t - s : 9;
  if (d < .3) { g.fillStyle = `rgba(20,33,61,${1 - d / .3})`; g.fillRect(0, 0, W, H); }
};
(async () => {
  Z = await (await fetch('ses/zaman.json')).json(); Z.satirlar.forEach(l => L[l.id] = l);
  await Promise.all([document.fonts.load(`700 64px ${F}`, 'ğşİıçüöÜÇŞĞ→←…')]); await document.fonts.ready;
  SC = [[sHook, 0], [sIn, T0('s02') - .2], [sFrom, T0('s04') - .2], [sExam, T0('s07') - .25], [sTip, T0('s11') - .3], [sLater, T0('s12') - .25], [sEnd, T0('s14') - .3]];
  window.DUR = Math.max(Z.dur, T1('s14') + 1.4);
  const e = [{ t: .2, type: 'pop' }, { t: T0('s02') + .2, type: 'pop' }, { t: T0('s02') + .7, type: 'pop' }, { t: T0('s02') + 1.2, type: 'whoosh' }, { t: T0('s04') + .2, type: 'pop' }, { t: T0('s04') + 1.2, type: 'whoosh' }, { t: T0('s08') + .5, type: 'ding' }, { t: T0('s13') + .2, type: 'pop' }, { t: T0('s13') + 1.2, type: 'whoosh' }, { t: T1('s14') - .3, type: 'pop' }];
  for (let i = 1; i < SC.length; i++) e.push({ t: SC[i][1], type: 'whoosh' });
  window.EV = e.sort((a, b) => a.t - b.t); window.READY = true;
})();
