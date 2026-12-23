// ingilizcecim.com · 23 Aralık 2026 · "Will mi, Going To mu?" — stil: scifi-toon (lemo-opuscar demosunun motoru: toon.js, chars.js, portal → kadro.js swirl; MIT)
// Anlatım: sistem/ANLATIM_SABLONU.md (açılış → sahne → soru → parçalar+kalıp → değişim → iki kontrol sorusu → özet). Zamanlama: ses/zaman.json
import { clamp, lerp, seg, ss, eo, ei, back, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, screenRect, S, reset, noodle } from './toon.js';
import { person, phone, swirl, roomEvening, desk, chair, roomMorning, corridor, livingRoom, kitchen, skyPanel, cloud, K } from './kadro.js';

init(document.getElementById('c'));
const KAPAK = /kapak=1/.test(location.search);
const Z = await (await fetch('ses/zaman.json')).json();
const L = Object.fromEntries(Z.satirlar.map(l => [l.id, l]));
const DUR = Z.dur;
const q = t => Math.floor(t * 12 + 1e-6) / 12;
const TF = "'Lilita One'", SF = 'Fredoka';
const norm = s => s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşüâ'0-9]/g, '');
// bir satırda bir kelimenin başladığı an (whisper); bulunamazsa oranla tahmin
function wt(id, w, n = 0, frac = null) {
  const l = L[id], k = l.kelimeler || [], target = norm(w); let c = 0;
  for (const x of k) if (norm(x.w).startsWith(target)) { if (c === n) return x.t0; c++; }
  const f = frac ?? (Math.max(0, l.metin.toLocaleLowerCase('tr').indexOf(w.toLocaleLowerCase('tr'))) / l.metin.length);
  return l.t0 + (l.t1 - l.t0) * f;
}
const T0 = id => L[id].t0, T1 = id => L[id].t1;

// —— renk kodu (video boyunca sabit) ——
const C = { oz: '#4da3ff', yf: '#ffd23f', gt: '#ff9a3c', yal: '#45d16e', nes: '#ffffff', neg: '#ff4d5e', card: '#241a3d', cardS: '#1b1430', ok: '#45d16e' };

// —— konuşan: dudak senkronu (kelime zamanlarından, 12 fps) ——
const WHO = { s05: 'KEREM', s08: 'KEREM', s06: 'DENİZ', s09: 'DENİZ', s12: 'DENİZ', s14: 'DENİZ', s22: 'DENİZ', s24: 'DENİZ' };
const who = id => WHO[id] || 'ANLATICI';
function talk(name, t) {
  const tq = q(t);
  for (const l of Z.satirlar) {
    if (who(l.id) !== name || tq < l.t0 || tq > l.t1) continue;
    const inW = (l.kelimeler || []).some(k => tq >= k.t0 && tq <= k.t1 + .04);
    if (!inW) return { o: .05, talking: true };
    const o = .25 + .55 * Math.abs(Math.sin(tq * 17 + hash(Math.floor(tq * 12)) * 2));
    return { o, w: .85 + .3 * hash(Math.floor(tq * 12) + 9), talking: true };
  }
  return { o: 0, w: 1, talking: false };
}
const blinkK = (t, seed) => { const k = Math.floor(t * 12); return k % 34 === Math.floor(hash(seed) * 30) || k % 34 === Math.floor(hash(seed) * 30) + 1; };
function Dz(t, o = {}) { const m = talk('DENİZ', t), tq = q(t); return { who: 'deniz', t, x: 600, y: 1190, s: 1, face: -1, lid: .1, look: [0, 0], blink: blinkK(t, 3), mouth: { o: m.o, w: m.w ?? 1, sm: .3 }, sq: 1 + .008 * Math.sin(tq * 2.4), headTilt: m.talking ? (m.o - .3) * .06 : Math.sin(tq * 1.3) * .02, ...o }; }
function Kr(t, o = {}) { const m = talk('KEREM', t), tq = q(t); return { who: 'kerem', t, x: 200, y: 1190, s: 1, face: 1, lid: .15, look: [0, 0], blink: blinkK(t, 7), mouth: { o: m.o, w: m.w ?? 1, sm: .2 }, sq: 1 + .008 * Math.sin(tq * 2.1 + 1), headTilt: m.talking ? (m.o - .3) * .07 : Math.sin(tq * 1.1) * .02, ...o }; }

// —— kamera ——
function cam(cx, cy, z, shake = 0, t = 0) {
  reset(); translate(W / 2, H / 2);
  if (shake) { const f = Math.floor(t * 24); translate((hash(f) - .5) * shake * 2, (hash(f + 77) - .5) * shake * 2); }
  scale(z); translate(-cx, -cy);
}
function camP(px, py, pw, ph, cx, cy, z) { reset(); translate(px + pw / 2, py + ph / 2); scale(z); translate(-cx, -cy); }
function clipRect(x, y, w, h) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x, y, w, h); g.clip(); }
const unclip = () => g.restore();

// —— ekran yazısı yardımcıları ——
function tw(str, font) { g.setTransform(1, 0, 0, 1, 0, 0); g.font = font; return g.measureText(str).width; }
function T(str, x, y, font, fill = '#fff', o = {}) { reset(); text(str, x, y, { font, fill, outlineW: o.ow ?? 10, outlineCol: INK, align: o.align || 'center', base: o.base || 'middle' }); }
function card(x, y, w, h, { fill = C.card, a = 1, s = 1, lw = 8 } = {}) {
  reset(); push(); translate(x + w / 2, y + h / 2); scale(s); translate(-w / 2, -h / 2);
  shape(rr(0, 0, w, h, 26), { fill, lw, alpha: a, shade: () => fillOnly(rect(0, h - 18, w, 18), C.cardS, { boil: .3 }) });
  pop();
}
// renkli parça (chip): yazı mürekkep, zemin renk kodu
function chip(str, x, y, col, { size = 46, glow = 0, a = 1, s = 1, label = '', lsize = 24, strike = 0 } = {}) {
  const f = `700 ${size}px ${SF}`, w = tw(str, f) + size * .7, h = size * 1.35;
  reset(); g.globalAlpha = a;
  push(); translate(x, y); scale(s);
  if (glow > 0) fillOnly(rr(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 24), `rgba(255,255,255,${.35 * glow})`, { boil: .5 });
  shape(rr(-w / 2, -h / 2, w, h, 16), { fill: col, lw: 6 });
  text(str, 0, 2, { font: f, fill: INK });
  pop();
  if (label) text(label, x, y + h / 2 + lsize * .9, { font: `700 ${lsize}px ${SF}`, fill: '#fff', outlineW: 6 });
  g.globalAlpha = 1;
  return w;
}
const chipW = (str, size = 46) => tw(str, `700 ${size}px ${SF}`) + size * .7;
// parça dizisi: parts=[{id,txt,col,label}], ortalanmış; from (önceki sıra) verilirse kayarak yer değiştirir
function chips(parts, cx, y, { size = 46, gap = 14, u = 1, from = null, glowId = null, glowA = 1, labels = true, alpha = {}, lsize = 24 } = {}) {
  const lay = ps => { const ws = ps.map(p => chipW(p.txt, size)); const tot = ws.reduce((a, b) => a + b, 0) + gap * (ps.length - 1); let x = cx - tot / 2; const pos = {}; ps.forEach((p, i) => { pos[p.id] = x + ws[i] / 2; x += ws[i] + gap; }); return pos; };
  const now = lay(parts), old = from ? lay(from) : now;
  for (const p of parts) {
    const x = old[p.id] != null ? lerp(old[p.id], now[p.id], ss(u)) : now[p.id];
    const lift = old[p.id] != null && Math.abs(old[p.id] - now[p.id]) > 5 ? -Math.sin(ss(u) * Math.PI) * 50 : 0;
    chip(p.txt, x, y + lift, p.col, { size, glow: p.id === glowId ? glowA : 0, label: labels ? p.label : '', a: alpha[p.id] ?? 1, lsize });
  }
}
function tick(x, y, s = 1, a = 1) { reset(); g.globalAlpha = a; push(); translate(x, y); scale(s); shape(ell(0, 0, 30, 30, 24), { fill: C.ok, lw: 6 }); stroke([[-14, 0], [-4, 11], [15, -12]], 8, { line: '#fff', boil: .3 }); pop(); g.globalAlpha = 1; }
// sayaç (donma anları)
function countdown(t, a, b, x, y) {
  if (t < a || t >= b) return;
  const u = (t - a) / (b - a), n = Math.max(1, Math.ceil(3 * (1 - u)));
  reset(); push(); translate(x, y); scale(back(seg(t, a, a + .2), 2));
  shape(ell(0, 0, 70, 70, 36), { fill: '#fff', lw: 8 });
  const P = arc(0, 0, 54, 54, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - u), 40); stroke(P, 14, { line: C.yf, boil: .3 });
  text(String(n), 0, 4, { font: `400 74px ${TF}`, fill: INK });
  pop();
}
// köşe etiketi (retro ekran yazısı gibi, harf harf)
function tag(t, a, b, str, bg = '#ffd23f', fg = INK) {
  if (KAPAK || t < a || t >= b) return;
  const n = Math.floor((t - a) * 30), s = str.slice(0, n);
  reset(); push(); translate(60, 290); scale(back(seg(t, a, a + .18), 2.2));
  const w = Math.max(180, tw('▶ ' + str, `700 44px ${SF}`) + 50);
  shape(rr(0, -38, w, 76, 14), { fill: bg, lw: 7 });
  text('▶ ' + s, 22, 2, { font: `700 44px ${SF}`, fill: fg, align: 'left' });
  pop();
}

// —— altyazı: kalın beyaz, kalın mürekkep kontur, konuşan rozeti; uzun satır parçalara bölünür ——
const WHO_COL = { 'ANLATICI': '#7a5cff', 'DENİZ': '#f2b33d', 'KEREM': '#3e9a6a' };
const SUBS = [];
for (const l of Z.satirlar) {
  const txt = l.metin, words = txt.split(' ');
  // ~44 karakterlik parçalar, cümle sonunda/virgülde bölmeyi tercih et
  const parts = []; let cur = [];
  for (const w of words) { cur.push(w); const s = cur.join(' '); if (s.length > 34 && (/[.,:;?!]$/.test(w) || s.length > 44)) { parts.push(s); cur = []; } }
  if (cur.length) parts.push(cur.join(' '));
  const total = txt.length; let acc = 0;
  parts.forEach((p, i) => {
    const a = l.t0 + (l.t1 - l.t0) * (acc / total); acc += p.length + 1;
    const b = i === parts.length - 1 ? l.t1 + .35 : l.t0 + (l.t1 - l.t0) * (acc / total);
    SUBS.push({ id: l.id, t0: a, t1: b, who: who(l.id), text: p });
  });
}
function wrap(str, font, max) {
  if (tw(str, font) <= max) return [str];
  const mid = str.length / 2; let best = -1;
  for (let i = 0; i < str.length; i++) if (str[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return [str.slice(0, best), str.slice(best + 1)];
}
function subs(t) {
  if (KAPAK) return;
  const s = SUBS.filter(s => t >= s.t0 && t < s.t1).slice(-1)[0]; if (!s) return;
  const f = `700 50px ${SF}`, lines = wrap(s.text, f, 860);
  const y1 = 1500, y0 = y1 - (lines.length - 1) * 64;
  const pw = tw(s.who, `700 26px ${SF}`) + 34, pop_ = back(seg(t, s.t0, s.t0 + .12), 2);
  reset(); push(); translate(480, y0 - 62); scale(pop_); translate(-pw / 2, 0);
  shape(rr(0, -22, pw, 44, 14), { fill: WHO_COL[s.who], lw: 5 });
  text(s.who, pw / 2, 2, { font: `700 26px ${SF}`, fill: '#fff' });
  pop();
  reset();
  lines.forEach((l, k) => text(l, 480, y0 + k * 64, { font: f, fill: '#fff', outlineW: 12 }));
}

// ———————————————— zaman çizelgesi ————————————————
const tOS = wt('s07', 'Öğleden', 0, .86);             // "Öğleden sonra" → koridor
const tRem = wt('s07', 'hatırlatıcı', 0, .3);          // hatırlatıcı yakın plan
const tSame = wt('s11', 'Aynı', 0, .72);               // tahmin paneli
const tAns1 = T0('s11'), tAns2 = wt('s11', 'İkincide', 0, .3);
const tNeg = T0('s18'), tSoru = wt('s18', 'soruda', 0, .5);
const tAm = wt('s19', 'am', 0, .5), tShe = wt('s19', 'is', 0, .68), tThey = wt('s19', 'are', 0, .82);
const tSlide = wt('s23', 'Bardak', 0, .25);
const SC = [
  ['open', 0, T0('s05') - .05],
  ['an1', T0('s05') - .05, T0('s07')],
  ['sabah', T0('s07'), tOS],
  ['koridor', tOS, T0('s10')],
  ['soru', T0('s10'), tSame],
  ['tahmin', tSame, T0('s16') - .1],
  ['tablo', T0('s16') - .1, T0('s18')],
  ['degisim', T0('s18'), T0('s21') - .1],
  ['quizA', T0('s21') - .1, T0('s23') - .05],
  ['quizB', T0('s23') - .05, T0('s26') - .1],
  ['ozet', T0('s26') - .1, T0('s27')],
  ['donus', T0('s27'), T1('s27') + .5],
  ['son', T1('s27') + .5, DUR + 1],
];
const sceneAt = t => SC.find(s => t >= s[1] && t < s[2]) || SC[SC.length - 1];
const WIPES = [T0('s07'), T0('s10'), T0('s21') - .1, T0('s26') - .1, T1('s27') + .5];

// ———————————————— sahneler ————————————————
const SH = {};
// 0) Açılış: tek Türkçe cümle, iki çeviri
function openCard(t, back_ = false) {
  const a = back_ ? 1 : back(seg(t, .15, .45), 1.8);
  card(70, 290, 880, back_ ? 590 : 560, { s: a });
  const y1 = back_ ? 520 : 540, y2 = back_ ? 700 : 660;
  T('Annemi arayacağım.', 510, 400, `400 84px ${TF}`, '#fff', { ow: 12 });
  const r1 = back_ ? 0 : T0('s02') - .1, r2 = back_ ? 0 : T0('s03') - .1;
  if (t >= r1) { const s = back(seg(t, r1, r1 + .2), 2); reset(); push(); translate(510, y1); scale(s); translate(-510, -y1); T("I'll call my mum.", 510, y1, `700 58px ${SF}`, C.yf, { ow: 10 }); pop(); }
  if (t >= r2) { const s = back(seg(t, r2, r2 + .2), 2); reset(); push(); translate(510, y2); scale(s); translate(-510, -y2); T("I'm going to call my mum.", 510, y2, `700 58px ${SF}`, C.gt, { ow: 10 }); pop(); }
  if (!back_) {
    const tk = T0('s04');
    if (t >= tk) { tick(120, y1, back(seg(t, tk, tk + .2), 2)); tick(120, y2, back(seg(t, tk + .15, tk + .35), 2)); }
    const tf = wt('s04', 'Fark', 0, .6);
    if (t >= tf) { const s = back(seg(t, tf, tf + .25), 2.2); reset(); push(); translate(510, 770); scale(s); rotate(-.04); shape(rr(-170, -48, 340, 96, 20), { fill: C.neg, lw: 7 }); text('Fark ne?', 0, 4, { font: `400 64px ${TF}`, fill: '#fff', outlineW: 10 }); pop(); }
  }
}
SH.open = (t, tq) => {
  cam(560, 560, 1.0);
  roomEvening(t, { door: 0 }); desk(600, 1190, t);
  chair(560, 1190);
  person(Dz(t, { x: 520, sit: 1, face: 1, look: [.4, -.6], holdR: 'phone', armR: { h: [80, 40], bend: 30, pa: -.3 }, lid: .05, brow: .4, mouth: { o: 0, sm: -.1 } }));
  screenRect('#1b1422', .25);
  openCard(t);
};
// 1) 1. an: akşam, yurt odası. Arkadaşı telefonu gösterir → "Oh, I'll call her now."
function an1Scene(t, tq, { frozen = false } = {}) {
  roomEvening(t); desk(700, 1190, t); chair(690, 1190);
  const raise = frozen ? 1 : ss(seg(tq, T0('s05') - .2, T0('s05') + .25));
  person(Kr(t, { x: 120, look: [.5, 0], holdR: 'phone', armR: { h: [lerp(30, 120, raise), lerp(180, 30, raise)], bend: 20, pa: -.2 }, mouth: frozen ? { o: 0, sm: .2 } : Kr(t).mouth }));
  const turn = frozen ? 1 : ss(seg(tq, T0('s05') + .3, T0('s05') + .6));
  person(Dz(t, { x: 640, sit: 1, face: turn > .5 ? -1 : 1, look: turn > .5 ? [.3, -.1] : [.5, .4], brow: turn > .5 ? .5 : 0, armR: { h: [40, 150], bend: 20 }, mouth: frozen ? { o: 0, sm: .45 } : Dz(t).mouth }));
}
SH.an1 = (t, tq) => {
  if (t < T0('s06') - .05) { cam(lerp(500, 480, seg(t, T0('s05'), T0('s06'))), 880, 1.08); an1Scene(t, tq); }
  else { cam(640, 650, 2.0); an1Scene(t, tq); }
  tag(t, T0('s05') - .05, T0('s07'), '1. AN · akşam');
};
// 2) Başka bir gün, sabah: hatırlatıcı kuruyor
function remScreen(t, u) {
  reset(); screenRect('#ffd07a'); 
  push(); translate(510, 860); rotate(-.04);
  shape(rr(-260, -440, 520, 880, 44), { fill: K.phone, lw: 9, shade: () => fillOnly(rr(-228, -400, 456, 800, 22), '#f4f9ff', { boil: .2 }) });
  text('Hatırlatıcı', -190, -330, { font: `700 44px ${SF}`, fill: '#5a6080', align: 'left' });
  text('18.00', 0, -170, { font: `400 150px ${TF}`, fill: INK });
  const n = Math.floor(clamp(u, 0, 1) * 12), s = 'Annemi ara'.slice(0, n);
  shape(rr(-190, -40, 380, 100, 20), { fill: '#e6f1ff', lw: 5 });
  text(s + (n < 10 && Math.floor(t * 6) % 2 ? '|' : ''), 0, 12, { font: `700 56px ${SF}`, fill: INK });
  shape(rr(40, 150, 140, 70, 35), { fill: u > .9 ? C.ok : '#c9cfe0', lw: 5 }); dot(u > .9 ? 145 : 75, 185, 24, '#fff');
  text('Kaydet', -100, 186, { font: `700 40px ${SF}`, fill: '#5a6080' });
  pop();
  // başparmak
  reset(); push(); translate(760, 1320 - ss(u) * 40); rotate(-.6); shape(noodle([0, 0], [-120, -200], 10, 110, 90), { fill: K.dSkin, lw: 8 }); pop();
}
SH.sabah = (t, tq) => {
  const insA = tRem - .1, insB = tRem + Math.min(2.6, (tOS - tRem) * .7);
  if (t >= insA && t < insB) { remScreen(t, seg(t, insA + .2, insB - .5)); tag(t, insA, insB, 'sabah 08.15'); return; }
  cam(560, 900, 1.06);
  roomMorning(t);
  person(Dz(t, { x: 640, y: 1190, sit: 1, face: -1, look: [.2, .7], holdR: 'phone', armR: { h: [70, 70], bend: 40, pa: .2 }, armL: { h: [60, 110], bend: -20 }, headTilt: .12, lid: .2, mouth: { o: 0, sm: .2 } }));
  tag(t, T0('s07') + .2, insA, 'başka bir gün · sabah');
};
// 3) 2. an: okul koridoru, öğleden sonra
function korScene(t, tq, { frozen = false } = {}) {
  corridor(t);
  person(Kr(t, { x: 300, face: 1, look: [.5, 0], armR: { h: [60, 130], bend: 30 }, mouth: frozen ? { o: 0, sm: .2 } : Kr(t).mouth }));
  person(Dz(t, { x: 720, face: -1, look: [.4, 0], armR: { h: [10, 190], bend: 10 }, mouth: frozen ? { o: 0, sm: .3 } : Dz(t).mouth }));
}
SH.koridor = (t, tq) => {
  if (t < T0('s09') - .05) { cam(520, 880, 1.06); korScene(t, tq); }
  else { cam(700, 640, 1.9); korScene(t, tq); }
  tag(t, tOS, T0('s10'), '2. AN · öğleden sonra');
};
// 4) Anlamı buldur: iki an yan yana donar, soru, sayaç
function panel(px, py, pw, ph, draw, cx, cy, z, label, col) {
  clipRect(px, py, pw, ph); camP(px, py, pw, ph, cx, cy, z); draw(); unclip();
  reset(); shape(rr(px, py, pw, ph, 18), { lw: 8, boil: .6 });
  if (label) { reset(); push(); translate(px + 26, py + 34); shape(rr(0, -26, tw(label, `700 34px ${SF}`) + 40, 52, 12), { fill: col, lw: 5 }); text(label, 20, 2, { font: `700 34px ${SF}`, fill: INK, align: 'left' }); pop(); }
}
SH.soru = (t, tq) => {
  reset(); screenRect('#2a2140');
  for (let i = 0; i < 40; i++) dot(hash(i) * W, 250 + hash(i + 5) * 1200, 2 + hash(i + 2) * 3, 'rgba(255,255,255,.35)');
  panel(70, 440, 880, 430, () => an1Scene(T0('s06') + .5, T0('s06') + .5, { frozen: true }), 520, 700, .62, '1. an', C.yf);
  panel(70, 900, 880, 430, () => korScene(T1('s09') - .3, T1('s09') - .3, { frozen: true }), 520, 700, .62, '2. an', C.gt);
  const sa = back(seg(t, T0('s10'), T0('s10') + .25), 2);
  card(70, 270, 880, 150, { s: sa, fill: '#ffd23f' });
  reset(); push(); translate(510, 345); scale(sa); text('Arama kararını NE ZAMAN verdi?', 0, 0, { font: `700 50px ${SF}`, fill: INK }); pop();
  countdown(t, T1('s10') + .05, T0('s11') - .05, 860, 870);
  if (t >= tAns1) { const s = back(seg(t, tAns1, tAns1 + .2), 2); reset(); push(); translate(510, 820); scale(s); shape(rr(-250, -38, 500, 76, 16), { fill: '#fff', lw: 6 }); text('o an, konuşurken', 0, 3, { font: `700 44px ${SF}`, fill: INK }); pop(); }
  if (t >= tAns2) { const s = back(seg(t, tAns2, tAns2 + .2), 2); reset(); push(); translate(510, 1280); scale(s); shape(rr(-250, -38, 500, 76, 16), { fill: '#fff', lw: 6 }); text('sabahtan, önceden', 0, 3, { font: `700 44px ${SF}`, fill: INK }); pop(); }
};
// 5) Tahmin: fikir / gördüğün belirti
function bubble(x, y, w, h, str, thought) {
  reset();
  if (thought) { dot(x - w * .3, y + h / 2 + 30, 14, '#fff'); dot(x - w * .38, y + h / 2 + 62, 9, '#fff'); }
  shape(rr(x - w / 2, y - h / 2, w, h, 40), { fill: '#fff', lw: 7 });
  if (!thought) shape([[x - w * .2, y + h / 2 - 4], [x - w * .32, y + h / 2 + 50], [x - w * .06, y + h / 2 - 4]], { fill: '#fff', lw: 7 });
  const f = `700 44px ${SF}`, ls = wrap(str, f, w - 60);
  ls.forEach((l, k) => text(l, x, y + (k - (ls.length - 1) / 2) * 54, { font: f, fill: INK }));
}
SH.tahmin = (t, tq) => {
  reset(); screenRect('#2a2140');
  const b0 = T0('s14') - .3;
  panel(70, 290, 880, 520, () => { skyPanel(t, false); person(Dz(t, { x: 300, y: 1500, face: 1, look: [.6, -.6], lid: .25, mouth: t < T1('s12') ? Dz(t).mouth : { o: 0, sm: .3 }, armR: { h: [30, 120], bend: 40 } })); }, 520, 950, .78, 'fikir', C.yf);
  if (t >= T0('s12') - .2) bubble(650, 450, 520, 170, "I think it'll rain tomorrow.", true);
  if (t >= b0) {
    panel(70, 840, 880, 520, () => { skyPanel(t, true); person(Dz(t, { x: 300, y: 1500, face: 1, look: [.5, -.8], brow: .6, worry: .5, armR: { h: [130, -150], bend: 20 }, mouth: Dz(t).mouth })); }, 520, 950, .78, 'gördüğün belirti', C.gt);
    if (t >= T0('s14') - .1) bubble(650, 1010, 520, 200, "Look at those clouds! It's going to rain.", false);
  }
};
// 6) Parçalar + kalıp (tablo) ve 7) değişim
const P_WILL = [{ id: 'I', txt: 'I', col: C.oz, label: 'özne' }, { id: 'will', txt: "'ll", col: C.yf, label: 'yardımcı' }, { id: 'call', txt: 'call', col: C.yal, label: 'yalın fiil' }, { id: 'her', txt: 'her', col: C.nes, label: 'nesne' }];
const P_GO = [{ id: 'I', txt: "I", col: C.oz, label: 'özne' }, { id: 'am', txt: "'m", col: C.yf, label: 'yardımcı' }, { id: 'go', txt: 'going to', col: C.gt, label: '' }, { id: 'call', txt: 'call', col: C.yal, label: 'yalın fiil' }, { id: 'her', txt: 'my mum', col: C.nes, label: 'nesne' }];
function blockHead(y, title, col, sub) {
  reset(); push(); translate(100, y);
  shape(rr(0, -36, tw(title, `400 52px ${TF}`) + 44, 72, 16), { fill: col, lw: 6 });
  text(title, 22, 2, { font: `400 52px ${TF}`, fill: INK, align: 'left' });
  pop();
  if (sub) T(sub, 540 + 60, y, `700 40px ${SF}`, '#fff', { ow: 8, align: 'center' });
}
function formula(y, items, a = 1) {
  // items: [[txt, col]] → "Özne + will + fiilin yalın hâli"
  const f = `700 34px ${SF}`; let tot = 0; const ws = items.map(([s]) => tw(s, f)); tot = ws.reduce((x, y) => x + y, 0) + (items.length - 1) * 40;
  let x = 510 - tot / 2; reset(); g.globalAlpha = a;
  items.forEach(([s, c], i) => { text(s, x + ws[i] / 2, y, { font: f, fill: c, outlineW: 8 }); x += ws[i]; if (i < items.length - 1) { text('+', x + 20, y, { font: f, fill: '#fff', outlineW: 8 }); x += 40; } });
  g.globalAlpha = 1;
}
function boardBg(t) { cam(560, 900, 1.06); roomEvening(t, { door: 0 }); desk(600, 1190, t); screenRect('#1b1422', .62); }
SH.tablo = (t, tq) => {
  boardBg(t);
  card(50, 270, 905, 520, { s: back(seg(t, T0('s16') - .1, T0('s16') + .2), 2) });
  card(50, 820, 905, 540, { s: back(seg(t, T0('s17') - .3, T0('s17')), 2) });
  // WILL
  blockHead(340, 'WILL', C.yf, "\u201CI'll call her.\u201D");
  const r = (id, w, n, f) => t >= wt(id, w, n, f) - .05;
  const aW = { I: r('s16', 'I', 0, .3) || r('s16', 'Ay', 0, .3) ? 1 : .15, will: r('s16', 'Will', 0, .5) || r('s16', 'Vil', 0, .5) ? 1 : .15, call: r('s16', 'Call', 0, .72) || r('s16', 'Kol', 0, .72) ? 1 : .15, her: t >= T1('s16') - .2 ? 1 : .15 };
  chips(P_WILL, 510, 510, { size: 56, alpha: aW });
  formula(680, [['Özne', C.oz], ['will', C.yf], ['fiilin yalın hâli', C.yal]], t >= T1('s16') - .3 ? 1 : 0);
  // GOING TO
  if (t >= T0('s17') - .3) {
    blockHead(890, 'BE GOING TO', C.gt, '');
    T("\u201CI'm going to call my mum.\u201D", 510, 980, `700 40px ${SF}`, '#fff', { ow: 8 });
    const aG = { I: t >= wt('s17', 'Ay', 0, .2) - .05 ? 1 : .15, am: t >= wt('s17', 'Em', 0, .38) - .05 ? 1 : .15, go: t >= wt('s17', 'going', 0, .62) - .05 ? 1 : .15, call: t >= wt('s17', 'kol', 0, .9) - .05 ? 1 : .15, her: t >= T1('s17') - .1 ? 1 : .15 };
    chips(P_GO, 510, 1100, { size: 50, alpha: aG });
    formula(1270, [['Özne', C.oz], ['am/is/are', C.yf], ['going to', C.gt], ['yalın fiil', C.yal]], t >= T1('s17') - .2 ? 1 : 0);
  }
};
SH.degisim = (t, tq) => {
  boardBg(t);
  card(50, 270, 905, 470, {}); card(50, 770, 905, 590, {});
  blockHead(340, 'WILL', C.yf, ''); blockHead(840, 'BE GOING TO', C.gt, '');
  const neg = t >= tNeg && t < tSoru, soru = t >= tSoru && t < T0('s19'), ozne = t >= T0('s19');
  const pul = 0.6 + 0.4 * Math.sin(t * 8);
  // WILL bloğu
  if (t < T0('s19') + 99) {
    const wa = ozne ? .45 : 1;
    if (t < tSoru) {
      const n = [{ id: 'I', txt: 'I', col: C.oz, label: 'özne' }, { id: 'wont', txt: "won't", col: C.neg, label: 'will + not' }, { id: 'call', txt: 'call', col: C.yal, label: 'yalın fiil' }, { id: 'her', txt: 'her', col: C.nes, label: 'nesne' }];
      chips(n, 510, 470, { size: 54, glowId: 'wont', glowA: pul, alpha: { I: wa, wont: wa, call: wa, her: wa } });
      T('olumsuz', 510, 640, `700 36px ${SF}`, C.neg, { ow: 8 });
    } else {
      const from = [{ id: 'you' }, { id: 'will' }, { id: 'call' }, { id: 'her' }].map((p, i) => ({ ...p, txt: ['you', 'Will', 'call', 'her?'][i] }));
      const n = [{ id: 'will', txt: 'Will', col: C.yf, label: 'yardımcı' }, { id: 'you', txt: 'you', col: C.oz, label: 'özne' }, { id: 'call', txt: 'call', col: C.yal, label: 'yalın fiil' }, { id: 'her', txt: 'her?', col: C.nes, label: 'nesne' }];
      chips(n, 510, 470, { size: 54, from: [from[0], from[1], from[2], from[3]], u: seg(t, tSoru + .1, tSoru + .7), glowId: 'will', glowA: ozne ? 0 : pul, alpha: { will: wa, you: wa, call: wa, her: wa } });
      T('soru: Will başa geçer', 510, 640, `700 36px ${SF}`, C.yf, { ow: 8, });
    }
  }
  // GOING TO bloğu
  if (!ozne) {
    if (t < tSoru) {
      const n = [{ id: 'I', txt: "I'm", col: C.oz, label: 'özne + am' }, { id: 'not', txt: 'not', col: C.neg, label: '' }, { id: 'go', txt: 'going to', col: C.gt, label: '' }, { id: 'call', txt: 'call', col: C.yal, label: '' }, { id: 'her', txt: 'her', col: C.nes, label: '' }];
      chips(n, 510, 990, { size: 48, glowId: 'not', glowA: pul, alpha: { I: neg ? 1 : .3, not: neg ? 1 : .3, go: neg ? 1 : .3, call: neg ? 1 : .3, her: neg ? 1 : .3 } });
      T("I'm not going to call her.", 510, 1160, `700 40px ${SF}`, '#fff', { ow: 8 });
    } else {
      const from = [{ id: 'you', txt: 'you' }, { id: 'are', txt: 'Are' }, { id: 'go', txt: 'going to' }, { id: 'call', txt: 'call' }, { id: 'her', txt: 'her?' }];
      const n = [{ id: 'are', txt: 'Are', col: C.yf, label: 'yardımcı' }, { id: 'you', txt: 'you', col: C.oz, label: 'özne' }, { id: 'go', txt: 'going to', col: C.gt, label: '' }, { id: 'call', txt: 'call', col: C.yal, label: '' }, { id: 'her', txt: 'her?', col: C.nes, label: '' }];
      chips(n, 510, 990, { size: 48, from, u: seg(t, tSoru + .4, tSoru + 1.0), glowId: 'are', glowA: pul });
      T('soru: Are başa geçer', 510, 1160, `700 36px ${SF}`, C.yf, { ow: 8 });
    }
  } else {
    // özne değişimi: am → is → are; "going to call" sabit
    const k = t < tShe ? 0 : t < tThey ? 1 : 2;
    const rows = [['I', 'am'], ['She', 'is'], ['They', 'are']];
    rows.forEach(([o, v], i) => {
      const y = 960 + i * 112, on = i <= k, cur = i === k;
      const n = [{ id: 'o', txt: o, col: C.oz }, { id: 'v', txt: v, col: C.yf }, { id: 'go', txt: 'going to', col: C.gt }, { id: 'call', txt: 'call', col: C.yal }];
      chips(n, 510, y, { size: 46, labels: false, glowId: cur ? 'v' : null, glowA: pul, alpha: { o: on ? 1 : .18, v: on ? 1 : .18, go: on ? 1 : .18, call: on ? 1 : .18 } });
    });
    T('yalnızca am / is / are değişir', 510, 1300, `700 34px ${SF}`, C.yf, { ow: 8 });
  }
  // söz / teklif notu
  if (t >= T0('s20') - .1) {
    const s = back(seg(t, T0('s20') - .1, T0('s20') + .15), 2);
    reset(); push(); translate(510, 640); scale(s); rotate(-.02);
    shape(rr(-430, -78, 860, 156, 22), { fill: '#fff3c4', lw: 7 });
    text('Söz / teklif → will', 0, -26, { font: `700 42px ${SF}`, fill: INK });
    text("I'll help you, I promise.", 0, 30, { font: `700 44px ${SF}`, fill: '#1f5fbf' });
    pop();
  }
};
// 8) Kontrol sorusu (a): kapı zili
SH.quizA = (t, tq) => {
  const ring = t < T1('s21') + .2;
  const up = ss(seg(tq, T0('s22') - .1, T0('s22') + .4));
  const shake = ring && t > wt('s21', 'Kapı', 0, .3) ? 0 : 0;
  cam(560, 880, 1.04, shake, t);
  livingRoom(t, { ring: ring && t > wt('s21', 'Kapı', 0, .3) ? 1 : 0 });
  if (up < .5) person(Dz(t, { x: 640, y: 1150, sit: 1, face: -1, look: [.6, -.2], brow: .3, holdR: 'phone', armR: { h: [70, 80], bend: 30 } }));
  else person(Dz(t, { x: lerp(640, 520, ss(seg(tq, T0('s22') + .3, T1('s22') + .8))), y: 1190, face: -1, look: [.5, 0], armR: { h: [110, -40], bend: 30 }, mouth: Dz(t).mouth }));
  // soru kartı
  card(70, 245, 880, 235, { s: back(seg(t, T0('s21') + .3, T0('s21') + .55), 2) });
  const done = t >= T0('s22') - .05;
  if (!done) { T('I ___ get it!', 510, 305, `400 76px ${TF}`, '#fff', { ow: 12 }); }
  else { const s = back(seg(t, T0('s22') - .05, T0('s22') + .2), 2); reset(); push(); translate(510, 305); scale(s); text("I'll get it!", 0, 0, { font: `400 76px ${TF}`, fill: C.ok, outlineW: 12 }); pop(); }
  const oa = done ? C.ok : '#fff';
  chip("A) 'll", 330, 405, done ? C.ok : C.yf, { size: 48, glow: done ? .8 : 0 });
  chip("B) 'm going to", 640, 405, done ? '#8a84a0' : C.gt, { size: 48, a: done ? .6 : 1 });
  countdown(t, T1('s21') + .05, T0('s22') - .05, 860, 640);
  if (done) { const s = back(seg(t, T0('s22') + .4, T0('s22') + .65), 2); reset(); push(); translate(510, 1390); scale(s); shape(rr(-200, -40, 400, 80, 18), { fill: '#fff', lw: 6 }); text('Karar o an.', 0, 3, { font: `700 46px ${SF}`, fill: INK }); pop(); }
};
// 9) Kontrol sorusu (b): bardak kenara kayıyor
SH.quizB = (t, tq) => {
  const sl = ss(seg(t, tSlide, T1('s23') + .2)), wob = t > T1('s23') ? seg(t, T1('s23'), T0('s24') + .4) : 0;
  const z = lerp(1.0, 1.25, ss(seg(t, tSlide, T0('s24'))));
  cam(lerp(640, 800, sl), 820, z);
  const look = t < T0('s24') ? [-.6, .5] : [-.5, .6];
  const gx = kitchen(t, { slide: sl * .92, wob: wob > 0 && wob < 1 ? 1 : 0, back: () => { const gr = ss(seg(t, T0('s24') + .1, T0('s24') + .6)), gxx = lerp(600, 905, sl * .92); person(Dz(t, { x: 1180, y: 1430, face: -1, look, brow: t > tSlide ? .6 : 0, worry: t > tSlide ? .6 : 0, mouth: Dz(t).mouth, armR: { h: [lerp(40, 1122 - gxx - 40, gr), lerp(150, -150, gr)], bend: lerp(20, -30, gr) } })); } });
  // Deniz'in eli bardağı yakalar (cevaptan sonra)
  // soru kartı (ekran sabit)
  card(70, 270, 880, 330, { s: back(seg(t, T0('s23') + .3, T0('s23') + .55), 2) });
  const done = t >= T0('s24') - .05;
  if (!done) { T('It ___ fall!', 510, 360, `400 76px ${TF}`, '#fff', { ow: 12 }); T('Boşluğu sen doldur', 510, 480, `700 42px ${SF}`, C.yf, { ow: 8 }); }
  else { const s = back(seg(t, T0('s24') - .05, T0('s24') + .2), 2); reset(); push(); translate(510, 360); scale(s); text("It's going to fall!", 0, 0, { font: `400 70px ${TF}`, fill: C.ok, outlineW: 12 }); pop(); }
  countdown(t, T1('s23') + .05, T0('s24') - .05, 860, 640);
  if (t >= T0('s25') - .1) { const s = back(seg(t, T0('s25') - .1, T0('s25') + .15), 2); reset(); push(); translate(510, 490); scale(s); shape(rr(-300, -40, 600, 80, 18), { fill: '#fff', lw: 6 }); text('Belirti gözünün önünde.', 0, 3, { font: `700 44px ${SF}`, fill: INK }); pop(); }
};
// 10) Özet
SH.ozet = (t, tq) => {
  boardBg(t);
  const a = T0('s26'), d = T1('s26') - a;
  card(50, 270, 905, 1090, { s: back(seg(t, a - .1, a + .2), 2) });
  T('NE ZAMAN?', 510, 330, `400 54px ${TF}`, '#fff', { ow: 10 });
  const r = f => t >= a + d * f;
  reset();
  chip('will', 170, 420, C.yf, { size: 46 });
  if (r(.0)) ['o an verilen karar', 'fikir / tahmin', 'söz – teklif'].forEach((s, i) => text('• ' + s, 260, 410 + i * 50, { font: `700 38px ${SF}`, fill: '#fff', align: 'left', outlineW: 7 }));
  chip('going to', 210, 600, C.gt, { size: 46 });
  if (r(.0)) ['önceden verilmiş karar', 'gördüğün belirti'].forEach((s, i) => text('• ' + s, 340, 590 + i * 50, { font: `700 38px ${SF}`, fill: '#fff', align: 'left', outlineW: 7 }));
  T('NASIL KURARIM?', 510, 740, `400 54px ${TF}`, '#fff', { ow: 10 });
  formula(820, [['Özne', C.oz], ['will', C.yf], ['yalın fiil', C.yal]]);
  formula(890, [['Özne', C.oz], ['am/is/are', C.yf], ['going to', C.gt], ['yalın fiil', C.yal]]);
  T('ÖRNEK', 510, 990, `400 54px ${TF}`, '#fff', { ow: 10 });
  T("I'll call her now.", 510, 1060, `700 42px ${SF}`, C.yf, { ow: 8 });
  T("I'm going to call my mum.", 510, 1120, `700 42px ${SF}`, C.gt, { ow: 8 });
  const kn = 0;
  reset(); push(); translate(510, 1250); rotate(-.015); shape(rr(-400, -46, 800, 92, 20), { fill: '#fff3c4', lw: 6 }); text('Kesin kural değil; çoğu zaman ikisi de olur.', 0, 3, { font: `700 34px ${SF}`, fill: INK }); pop();
};
// 11) Açılışa dönüş
SH.donus = (t, tq) => {
  cam(560, 560, 1.0);
  roomEvening(t, { door: 0 }); desk(600, 1190, t); chair(560, 1190);
  const tA = wt('s27', 'aldıysan', 0, .35), tB = wt('s27', 'planladıysan', 0, .7);
  person(Dz(t, { x: 520, sit: 1, face: 1, look: [.4, -.6], holdR: 'phone', armR: { h: [120, -60], bend: 30, pa: -.3 }, lid: .05, mouth: { o: 0, sm: .7 } }));
  screenRect('#1b1422', .25);
  openCard(t, true);
  if (t >= tA - .2) { const s = back(seg(t, tA - .2, tA + .05), 2); reset(); push(); translate(510, 590); scale(s); shape(rr(-230, -28, 460, 56, 14), { fill: '#fff', lw: 5 }); text('haberi o an aldım', 0, 2, { font: `700 34px ${SF}`, fill: INK }); pop(); }
  if (t >= tB - .2) { const s = back(seg(t, tB - .2, tB + .05), 2); reset(); push(); translate(510, 770); scale(s); shape(rr(-230, -28, 460, 56, 14), { fill: '#fff', lw: 5 }); text('zaten planlamıştım', 0, 2, { font: `700 34px ${SF}`, fill: INK }); pop(); }
};
// 12) Kapanış kartı
SH.son = (t, tq) => {
  const a = SC[SC.length - 1][1];
  reset(); screenRect('#241339');
  swirl(510, 900, 360, t * .6, { open: back(seg(t, a, a + .4), 1.6) });
  screenRect('#241339', .45);
  const s = back(seg(q(t), a + .1, a + .4), 2.2);
  reset(); push(); translate(510, 780); scale(s); rotate(-.04);
  text('Will mi,', 0, -80, { font: `400 110px ${TF}`, fill: C.yf, outlineW: 18 });
  text('Going To mu?', 0, 50, { font: `400 110px ${TF}`, fill: C.gt, outlineW: 18 });
  pop();
  const b = ss(seg(t, a + .5, a + .9));
  reset(); g.globalAlpha = b;
  shape(rr(250, 1020, 520, 100, 26), { fill: '#fff', lw: 7 });
  text('ingilizcecim.com', 510, 1072, { font: `700 54px ${SF}`, fill: INK });
  g.globalAlpha = 1;
};

// —— geçiş: zaman girdabı (stilin tek parlayan cihazı) ——
function wipe(t) {
  for (const tc of WIPES) {
    const d = Math.abs(t - tc), hw = .22; if (d > hw) continue;
    const u = 1 - d / hw, R = 1300 * Math.pow(u, .6);
    reset(); swirl(540, 960, R, t, { open: 1, sx: 1, spin: 2.2 });
    if (d < .03) screenRect('#e6fbff', .7);
  }
}
// —— kapak başlığı ——
function kapakTitle() {
  reset();
  push(); translate(510, 1330); rotate(-.03);
  shape(rr(-300, -270, 600, 70, 16), { fill: '#7a5cff', lw: 6 });
  text('DİLBİLGİSİ · YDT', 0, -234, { font: `700 40px ${SF}`, fill: '#fff' });
  text('Will mi,', 0, -60, { font: `400 150px ${TF}`, fill: C.yf, outlineW: 22 });
  text('Going To mu?', 0, 100, { font: `400 140px ${TF}`, fill: C.gt, outlineW: 22 });
  pop();
}

function render(t) {
  frame(t);
  screenRect('#000');
  const [name] = sceneAt(t), tq = q(t);
  SH[name](t, tq);
  wipe(t);
  subs(t);
  if (KAPAK) kapakTitle();
}
function events() {
  const ev = [], add = (type, t) => ev.push({ type, t: +t.toFixed(3) });
  WIPES.forEach(x => add('whoosh', x - .15));
  add('pop', T0('s02') - .1); add('pop', T0('s03') - .1); add('ding', T0('s04'));
  add('click', tRem + .4); add('click', tRem + 1.6);
  add('pop', T0('s10')); add('ding', tAns1); add('ding', tAns2);
  add('pop', T0('s12') - .2); add('pop', T0('s14') - .1);
  add('pop', T0('s16')); add('pop', T0('s17'));
  add('pop', tNeg); add('whoosh', tSoru + .1); add('pop', tShe); add('pop', tThey); add('pop', T0('s20'));
  add('ding', wt('s21', 'Kapı', 0, .3)); add('ding', wt('s21', 'Kapı', 0, .3) + .35); add('ding', T0('s22'));
  add('whoosh', tSlide); add('ding', T0('s24')); add('thump', T0('s24') + .55);
  add('pop', T0('s26')); add('ding', SC[SC.length - 1][1] + .3);
  return ev.filter(e => e.t >= 0 && e.t < DUR).sort((a, b) => a.t - b.t);
}
window.render = render; window.DUR = DUR; window.EV = events();
window.TEXTS = SUBS.map(s => s.text);
for (const f of [`700 50px ${SF}`, `400 60px ${TF}`]) { await document.fonts.load(f, 'ĞğŞşİıÇçÖöÜü'); }
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '8'));
window.READY = true;
