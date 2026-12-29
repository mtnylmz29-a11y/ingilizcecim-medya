// Hardly had I … when — ingilizcecim.com, 2026-12-29 (midcentury-toon motoru: engine/toon.js, chars.js, icons.js;
// sahneler, kartlar ve dikey düzen bu filme ait). 1080×1920. Zamanlama ses/zaman.json'dan (satır t0/t1 + kelimeler).
// Akış: açılış (iki çeviri) → sınav salonu (alarm) → çalışma masası (sesli mesaj / ödev) → soru → ADIM 1 parçalar + kalıp
//       → ADIM 2 sıra değişimi + özne → hata (bölünmüş kare) → ADIM 3 scarcely / no sooner → ADIM 4 iki soru → özet → iris.
import { PAL, setClock, shape, ink, plane, ellipse, rect, rrect, spline, move, xform, star, sparkle, rays, kidney, boomerang,
  arrow, dashed, text, measure, fit, paperFinish, textures, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, hash, starPts, REG } from './engine/toon.js';
import { drawOwner, drawHand } from './engine/chars.js';
import { icon } from './engine/icons.js';

const W = 1080, H = 1920;
const tint = (c, k) => mix(c, '#FFFFFF', k), shade = (c, k) => mix(c, '#2B2420', k);
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function mix(a, b, k) { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }

// renk kodu (video boyunca sabit)
const G = { adv: '#E0782C', had: '#3F78C4', subj: '#2F3C6E', v3: '#4E9A48', obj: '#8E8A82', conj: '#E46A5A', ev2: '#7E8538', deg: '#F2C81E', x: '#D9483B' };
// zeminler
const Z = { turq: '#3FA7A0', mustard: '#E8B43A', cream: '#F4EAD5', powder: '#9DB8D3', plum: '#7A5476', tomato: '#D9573B', sand: '#E3C99A' };
const ink0 = PAL.ink, paper = PAL.paper;

let ZM = null, L = {}, DURV = 86, SECS = [];
export const DUR = () => DURV;

// ───────── zaman
const T0 = id => L[id].t0, T1 = id => L[id].t1;
function wordAt(id, word, nth = 0) {          // metindeki kelimenin söylendiği an (kelimeler'den orantılı)
  const l = L[id], ws = l.metin.split(/\s+/); let n = -1, idx = -1;
  for (let i = 0; i < ws.length; i++) if (ws[i].toLowerCase().replace(/[^a-zçğıöşü']/g, '').startsWith(word.toLowerCase())) { n++; if (n === nth) { idx = i; break; } }
  if (idx < 0) return l.t0;
  return wordTimes(id)[idx][0];
}
const WT = {};
function wordTimes(id) {                     // her metin kelimesi için [t0,t1]
  if (WT[id]) return WT[id];
  const l = L[id], ws = l.metin.split(/\s+/), k = l.kelimeler || [];
  let out;
  if (k.length) {
    const nk = k.length, nm = ws.length;
    out = ws.map((w, i) => { const a = Math.min(nk - 1, Math.floor(i * nk / nm)), b = Math.min(nk - 1, Math.max(a, Math.floor((i + 1) * nk / nm) - 1)); return [k[a].t0, Math.min(k[b].t1, l.t1)]; });
  } else {
    const tot = ws.reduce((s, w) => s + w.length + 1, 0); let acc = 0;
    out = ws.map(w => { const a = l.t0 + (l.t1 - l.t0) * acc / tot; acc += w.length + 1; return [a, l.t0 + (l.t1 - l.t0) * acc / tot]; });
  }
  return (WT[id] = out);
}

export async function init() {
  textures();
  await Promise.all(['700 80px Oleo', '80px Slab', '400 40px Jost', '500 40px Jost', '600 40px Jost', '700 40px Jost'].map(f => document.fonts.load(f, 'ĞğŞşİıÇçÖöÜü')));
  ZM = await (await fetch('ses/zaman.json')).json();
  for (const s of ZM.satirlar) L[s.id] = s;
  DURV = ZM.dur;
  const a = (id, d) => T0(id) + d;
  SECS = [
    ['open', 0], ['exam', a('s02', -0.25)], ['desk', a('s03', -0.1)], ['q', a('s05', -0.3)],
    ['st1', a('s07', -0.4)], ['st2', a('s11', -0.4)], ['err', a('s13', -0.3)], ['st3', a('s14', -0.4)],
    ['st4', a('s16', -0.4)], ['build', a('s19', -0.35)], ['sum', a('s23', -0.35)],
  ].map(([k, t0], i, A) => ({ k, t0, t1: i < A.length - 1 ? A[i + 1][1] : DURV, i }));
}
const secOf = t => SECS.find(s => t >= s.t0 && t < s.t1) || SECS[SECS.length - 1];
const pop = (t, t0, d = 0.28) => back(seg(t, t0, t0 + d), 1.9);

// ───────── ortak çizim parçaları
function bg(ctx, col) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }
function room(ctx, col, FY, seed = 0) {        // tek renk düzlem + zemin şeridi + boşluklu ufuk çizgisi
  plane(ctx, rect(-20, -20, W + 40, FY + 20), tint(col, 0.45), { grain: 0.3 });
  plane(ctx, rect(-20, FY, W + 40, H - FY + 20), shade(col, 0.16), { grain: 0.35 });
  ink(ctx, [[-10, FY], [W * 0.42, FY + 1]], 4.5, { breaks: 0.2, seed: 801 + seed });
  ink(ctx, [[W * 0.47, FY + 1], [W + 10, FY]], 4.5, { breaks: 0.2, seed: 802 + seed });
}
function floorStars(ctx, t, FY, col, n = 9) {   // zemin şeridinde küçük süs yıldızları
  for (let i = 0; i < n; i++) sparkle(ctx, 60 + i * (W - 120) / (n - 1), FY + 70 + (i % 2) * 34, 13, { fill: tint(col, 0.55), rot: 0.2 * i, alpha: 0.75 });
}
function card(ctx, x, y, w, h, o = {}) {
  shape(ctx, rrect(x, y, w, h, o.r ?? 22), { fill: o.fill || paper, line: o.line ?? 4, seed: o.seed || 710, grain: 0.15, breaks: 0.08, off: o.off || [7, 6] });
}
function kicker(ctx, str, x, y, col, px = 30) { text(ctx, str, x, y, { font: `600 ${px}px Jost`, fill: col || ink0, track: 6, align: 'center' }); }

// zengin satır: [{w, c}] kelimeleri sararak yazar; c verilirse renkli harf + mürekkep levha
function richLayout(ctx, words, maxW, px) {
  const font = `600 ${px}px Jost`, sp = measure(ctx, ' ', font), lines = [[]]; let cw = 0;
  for (const wd of words) {
    const w = measure(ctx, wd.w, font);
    if (cw && cw + sp + w > maxW) { lines.push([]); cw = 0; }
    lines[lines.length - 1].push({ ...wd, wpx: w }); cw += (cw ? sp : 0) + w;
  }
  return { lines, font, sp, lh: px * 1.28 };
}
function rich(ctx, words, cx, y, maxW, px, o = {}) {
  const R = richLayout(ctx, words, maxW, px);
  R.lines.forEach((ln, li) => {
    const tw = ln.reduce((s, w) => s + w.wpx, 0) + R.sp * (ln.length - 1);
    let x = o.align === 'left' ? cx : cx - tw / 2; const yy = y + li * R.lh;
    for (const wd of ln) {
      const a = wd.a ?? 1;
      if (wd.c) text(ctx, wd.w, x, yy, { font: R.font.replace('600', '700'), fill: wd.c, plate: ink0, off: [3, 3], alpha: a });
      else text(ctx, wd.w, x, yy, { font: R.font, fill: wd.ink || ink0, alpha: a });
      if (wd.glow) { ctx.save(); ctx.globalAlpha = wd.glow * 0.9; ink(ctx, [[x - 4, yy + 10], [x + wd.wpx + 4, yy + 10]], 9, { color: G.deg, taper: false, seed: 40 }); ctx.restore(); }
      x += wd.wpx + R.sp;
    }
  });
  return R.lines.length * R.lh;
}
const S1 = (s, map = {}) => s.split(' ').map(w => ({ w, c: map[w.toLowerCase().replace(/[.,?]/g, '')] }));

// renkli parça çipi (kalıp kartları)
function chip(ctx, str, x, y, col, o = {}) {
  const px = o.px || 50, font = `700 ${px}px Jost`, w = measure(ctx, str, font) + 44, h = px * 1.5, k = o.k ?? 1;
  if (k <= 0) return { w, h };
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k * (o.sy ?? 1)); ctx.translate(-(x + w / 2), -(y + h / 2));
  if (o.glow) { ctx.save(); ctx.globalAlpha = o.glow; shape(ctx, rrect(x - 12, y - 12, w + 24, h + 24, 20), { fill: G.deg, line: 0, seed: 50, grain: 0.1, off: [0, 0] }); ctx.restore(); }
  shape(ctx, rrect(x, y, w, h, 16), { fill: col, line: 4, seed: o.seed || 60, grain: 0.25, breaks: 0.1 });
  text(ctx, str, x + w / 2, y + h * 0.68, { font, fill: o.tc || PAL.white, align: 'center', plate: ink0, off: [3, 3] });
  if (o.label) text(ctx, o.label, x + w / 2, y + h + 42, { font: '600 32px Jost', fill: ink0, align: 'center', alpha: o.la ?? 1 });
  ctx.restore();
  return { w, h };
}
function chipW(ctx, str, px = 50) { return measure(ctx, str, `700 ${px}px Jost`) + 44; }

// ADIM başlığı: mürekkep disk + "ADIM n / 4" + başlık (ikilerde kayar)
function stepHeader(ctx, t, s, n, title) {
  const k = eo(seg(twos(t), s.t0 + 0.1, s.t0 + 0.45)); if (k <= 0) return;
  ctx.save(); ctx.translate(-(1 - k) * 700, 0);
  star(ctx, 132, 330, 78, { n: 16, inner: 0.82, fill: PAL.white, off: [0, 0], rot: n * 0.3 });
  shape(ctx, ellipse(132, 330, 62, 62, 48), { fill: ink0, line: 0, seed: 700, grain: 0.1, off: [0, 0] });
  text(ctx, String(n), 132, 356, { font: '72px Slab', fill: paper, align: 'center' });
  text(ctx, `ADIM ${n} / 4`, 222, 300, { font: '600 26px Jost', fill: ink0, track: 6 });
  const f = fit(ctx, title, '{px}px Slab', 54, 700, 1, 36);
  text(ctx, f.lines[0], 220, 362, { font: f.font, fill: ink0, plate: PAL.white, off: [4, 4] });
  ctx.restore();
}
// numaralı madalyon (iris kapısı)
function medallion(ctx, n, x, y, r, k, col) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - k) * 0.4);
  star(ctx, 0, 0, r * 1.2, { n: 16, inner: 0.84, fill: PAL.white, off: [0, 0], rot: n * 0.2 });
  shape(ctx, ellipse(0, 0, r, r, 64), { fill: col, line: 5, seed: 730 + n, grain: 0.3 });
  text(ctx, String(n), 0, r * 0.38, { font: `${Math.round(r * 1.1)}px Slab`, fill: ink0, plate: PAL.white, off: [5, 5], align: 'center' });
  ctx.restore();
}
// yuvarlak büyüteç çağrısı
function callout(ctx, t, t0, cx, cy, r, inner, bgc, leader) {
  const k = back(seg(t, t0, t0 + 0.32), 1.5); if (k <= 0) return;
  const R = r * k;
  if (leader) { const a = Math.atan2(leader[1] - cy, leader[0] - cx); dashed(ctx, [[cx + Math.cos(a) * (R + 14), cy + Math.sin(a) * (R + 14)], leader], 4, 14, 10, -t * 40, ink0, clamp(k)); shape(ctx, ellipse(leader[0], leader[1], 9, 9, 12), { fill: ink0, line: 0, off: [0, 0], grain: 0 }); }
  shape(ctx, ellipse(cx, cy, R + 16, R + 16, 72), { fill: paper, line: 4.5, seed: 720, grain: 0.15, breaks: 0.05 });
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  ctx.fillStyle = bgc; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.translate(cx, cy); ctx.scale(k, k); inner(ctx); ctx.restore();
  ink(ctx, ellipse(cx, cy, R, R, 72), 4, { closed: true, seed: 721, breaks: 0.1 });
}
// geri sayım: üç yıldız sırayla söner
function countdown(ctx, t, t0, x, y, col = G.deg) {
  const u = t - t0; if (u < 0 || u > 3.4) return;
  for (let i = 0; i < 3; i++) {
    const on = u < (3 - i) * 1.0;
    star(ctx, x + (i - 1) * 96, y, 36, { n: 5, inner: 0.45, fill: on ? col : PAL.paperDD, line: 3.5, seed: 90 + i, rot: 0 });
  }
}
// ✓ / ✗ işaretleri (yazı tipinde yok: şekil olarak)
function tick(ctx, x, y, s, k = 1) { if (k <= 0) return; shape(ctx, ellipse(x, y, 40 * s * k, 40 * s * k, 30), { fill: Z.turq, line: 4, seed: 66 }); ink(ctx, [[x - 18 * s * k, y + 2 * s], [x - 4 * s * k, y + 16 * s * k], [x + 20 * s * k, y - 14 * s * k]], 9 * s, { taper: false, color: PAL.white, seed: 67 }); }
function cross(ctx, x, y, s, k = 1) { if (k <= 0) return; shape(ctx, ellipse(x, y, 40 * s * k, 40 * s * k, 30), { fill: G.x, line: 4, seed: 68 }); const d = 15 * s * k; ink(ctx, [[x - d, y - d], [x + d, y + d]], 9 * s, { taper: false, color: PAL.white, seed: 69 }); ink(ctx, [[x + d, y - d], [x - d, y + d]], 9 * s, { taper: false, color: PAL.white, seed: 70 }); }

// ───────── karakterler
function withPal(over, fn) { const old = {}; for (const k in over) { old[k] = PAL[k]; PAL[k] = over[k]; } try { fn(); } finally { Object.assign(PAL, old); } }
const ELIF = { coral: '#E8B43A', coralD: '#B9861C', coralL: '#F3D37F', mustard: '#3FA7A0', hair: '#2A1B17', skin: '#EDBE95' };
function elif(ctx, pose, t) { withPal(ELIF, () => drawOwner(ctx, pose, t)); }
const SIL = { coral: '#4C3A57', coralD: '#3A2C44', coralL: '#4C3A57', mustard: '#3A2C44', hair: '#3A2C44', skin: '#4C3A57', pink: '#4C3A57', white: '#4C3A57', ink: '#2B2420' };
function invigilator(ctx, pose, t) { withPal(SIL, () => drawOwner(ctx, pose, t)); }
const blinks = (t, list) => list.some(b => t > b && t < b + 0.13) ? 1 : 0;

// sınav sırası / masa
function desk(ctx, x, y, w, col, seed = 0, full = 0) {
  shape(ctx, rect(x + 30, y + 30, 18, 240), { fill: shade(col, 0.35), line: 3.5, seed: 200 + seed });
  shape(ctx, rect(x + w - 48, y + 30, 18, 240), { fill: shade(col, 0.35), line: 3.5, seed: 201 + seed });
  shape(ctx, rrect(x, y, w, 34, 8), { fill: col, line: 4, seed: 202 + seed, shade: [{ pts: rect(x, y + 22, w, 14), color: shade(col, 0.2) }] });
  shape(ctx, rect(x + 40, y + 34, w - 80, full || 110), { fill: shade(col, 0.12), line: 3.5, seed: 203 + seed, shade: full ? [{ pts: rect(x + 40, y + 34, w - 80, 26), color: shade(col, 0.3), alpha: 0.5 }] : null });
  if (full) for (let i = 0; i < 3; i++) ink(ctx, [[x + 70, y + 90 + i * 60], [x + w - 70, y + 92 + i * 60]], 2.5, { color: shade(col, 0.35), seed: 205 + i + seed, breaks: 0.3 });
}
function booklet(ctx, x, y, open, t) {         // kitapçık sıranın üstünde yatar; kapak sol menteşeden kalkıp sola yatar (open 0..1)
  shape(ctx, rect(x, y - 16, 220, 16), { fill: PAL.white, line: 3, seed: 210 });
  for (let i = 0; i < 3; i++) ink(ctx, [[x + 6, y - 5 - i * 4], [x + 214, y - 5 - i * 4]], 1.6, { color: PAL.paperDD, taper: false, seed: 211 + i });
  if (open > 0.6) { // açık sayfa: hafif kalkık yaprak ve satırlar
    shape(ctx, spline([[x + 10, y - 16], [x + 110, y - 34], [x + 214, y - 18]], false, 6).concat([[x + 214, y - 16], [x + 10, y - 16]]), { fill: PAL.white, line: 3, seed: 214 });
  }
  const a = -open * Math.PI;
  ctx.save(); ctx.translate(x, y - 16); ctx.rotate(a);
  shape(ctx, rect(0, -12, 220, 12), { fill: G.had, line: 3.5, seed: 213 });
  if (open < 0.15) text(ctx, 'DENEME SINAVI', 110, -1, { font: '700 11px Jost', fill: PAL.white, align: 'center' });
  ctx.restore();
}
function clockFace(ctx, x, y, r, hh, mm, col = PAL.white) {
  shape(ctx, ellipse(x, y, r, r, 48), { fill: col, line: 5, seed: 220, grain: 0.15 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ink(ctx, [[x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78], [x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88]], 3, { taper: false, seed: 221 + i }); }
  const ah = (hh % 12 + mm / 60) / 12 * TAU - Math.PI / 2, am = mm / 60 * TAU - Math.PI / 2;
  ink(ctx, [[x, y], [x + Math.cos(ah) * r * 0.48, y + Math.sin(ah) * r * 0.48]], 7, { taper: false, seed: 235 });
  ink(ctx, [[x, y], [x + Math.cos(am) * r * 0.72, y + Math.sin(am) * r * 0.72]], 5, { taper: false, seed: 236 });
  shape(ctx, ellipse(x, y, 7, 7, 12), { fill: ink0, line: 0, off: [0, 0], grain: 0 });
}
function bell(ctx, x, y, r, ring, t) {         // duvardaki kırmızı alarm zili
  const sh = ring ? Math.sin(t * 70) * 6 : 0;
  shape(ctx, rrect(x - r * 0.25, y - r * 1.25, r * 0.5, r * 0.3, 4), { fill: PAL.chromeD, line: 3, seed: 240 });
  shape(ctx, ellipse(x + sh, y, r, r, 40), { fill: G.x, line: 5, seed: 241, shade: [{ pts: ellipse(x + sh + r * 0.35, y + r * 0.2, r * 0.7, r * 0.8, 24), color: shade(G.x, 0.25), alpha: 0.6 }] });
  shape(ctx, ellipse(x + sh, y, r * 0.22, r * 0.22, 14), { fill: PAL.chrome, line: 3, seed: 242 });
  if (ring) for (let i = 0; i < 3; i++) { const rr = r * (1.3 + i * 0.32 + (twos(t) * 2 % 0.32)); ink(ctx, ellipse(x, y, rr, rr, 40, -0.9, 0.9), 5, { seed: 243 + i, taper: true }); ink(ctx, ellipse(x, y, rr, rr, 40, Math.PI - 0.9, Math.PI + 0.9), 5, { seed: 246 + i, taper: true }); }
}
function laptop(ctx, x, y, w, screenFn) {
  const h = w * 0.62;
  shape(ctx, rrect(x, y - h, w, h, 12), { fill: PAL.inkSoft, line: 4, seed: 250 });
  shape(ctx, rrect(x + 14, y - h + 14, w - 28, h - 28, 6), { fill: PAL.white, line: 0, seed: 251, off: [0, 0] });
  ctx.save(); ctx.translate(x + 14, y - h + 14); screenFn && screenFn(ctx, w - 28, h - 28); ctx.restore();
  shape(ctx, spline([[x - 30, y], [x + w + 30, y], [x + w + 10, y + 22], [x - 10, y + 22]], true, 2), { fill: PAL.chrome, line: 4, seed: 252 });
}
function lamp(ctx, x, y, col) {
  ink(ctx, spline([[x, y], [x + 10, y - 120], [x + 70, y - 200]], false, 8), 7, { seed: 260, taper: false });
  shape(ctx, xform(spline([[-60, 0], [0, -50], [60, 0], [40, 18], [-40, 18]], true, 6), x + 90, y - 210, 0.5), { fill: col, line: 4, seed: 261 });
  shape(ctx, ellipse(x, y + 4, 50, 12, 24), { fill: shade(col, 0.2), line: 3.5, seed: 262 });
}
function waveBubble(ctx, x, y, t, k) {        // sesli mesaj balonu
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, spline([[-170, -60], [170, -60], [170, 50], [-110, 50], [-150, 90], [-140, 50], [-170, 50]], true, 3), { fill: PAL.white, line: 4, seed: 270 });
  shape(ctx, ellipse(-120, -5, 28, 28, 20), { fill: G.v3, line: 3, seed: 271 });
  shape(ctx, [[-130, -20], [-130, 10], [-104, -5]], { fill: PAL.white, line: 0, off: [0, 0], grain: 0 });
  for (let i = 0; i < 16; i++) { const hgt = 8 + Math.abs(Math.sin(i * 1.7 + twos(t) * 9)) * 30; ink(ctx, [[-70 + i * 14, -5 - hgt / 2], [-70 + i * 14, -5 + hgt / 2]], 6, { taper: false, seed: 272 + i, color: G.had }); }
  ctx.restore();
}

// ───────── sahneler
// 0. Açılış: Türkçe cümle + iki çeviri
function sOpen(ctx, t, s) {
  bg(ctx, Z.cream);
  rays(ctx, 540, 640, 30, 1300, tint(Z.mustard, 0.55), { rot: t * 0.03, alpha: 0.55 });
  [[110, 300, 0.3], [960, 1160, -0.4]].forEach(([x, y, r], i) => shape(ctx, boomerang(x, y, 70, r), { fill: i ? tint(Z.turq, 0.3) : tint(G.conj, 0.3), line: 3, seed: 300 + i }));
  const kt = pop(t, 0.05, 0.35);
  ctx.save(); ctx.translate(540, 470); ctx.scale(kt, kt);
  const f = fit(ctx, 'Kitapçığı daha yeni açmıştım ki alarm çaldı.', '{px}px Slab', 72, 900, 3, 50);
  f.lines.forEach((l, i) => text(ctx, l, 0, -((f.lines.length - 1) * f.px * 1.18) / 2 + i * f.px * 1.18, { font: f.font, fill: ink0, plate: PAL.white, off: [5, 5], align: 'center' }));
  ctx.restore();
  bell(ctx, 900, 290, 44, t > 0.2 && t < 1.2, t);
  const t1 = wordAt('s01', 'İki'), t2 = t1 + 0.55, cards = [
    { y: 720, words: S1("I had hardly opened the booklet when the alarm went off.", { hardly: G.adv, had: G.had }), t: t1 },
    { y: 1010, words: S1("Hardly had I opened the booklet when the alarm went off.", { hardly: G.adv, had: G.had }), t: t2 }];
  cards.forEach((c, i) => {
    const k = pop(t, c.t); if (k <= 0) return;
    ctx.save(); ctx.translate(540, c.y + 110); ctx.scale(k, k); ctx.translate(-540, -(c.y + 110));
    card(ctx, 50, c.y, 920, 250, { seed: 310 + i });
    tick(ctx, 100, c.y + 40, 0.9, seg(t, c.t + 0.3, c.t + 0.5));
    rich(ctx, c.words, 520, c.y + 104, 860, 50);
    ctx.restore();
  });
  const kq = pop(t, wordAt('s01', 'Peki'));
  if (kq > 0) { ctx.save(); ctx.translate(820, 1300); ctx.scale(kq, kq); star(ctx, 0, 0, 92, { n: 14, inner: 0.7, fill: G.adv, line: 4, seed: 320 }); text(ctx, '?', 0, 36, { font: '110px Slab', fill: PAL.white, align: 'center', plate: ink0, off: [5, 5] }); ctx.restore();
    text(ctx, 'Fark ne?', 540, 1330, { font: '64px Slab', fill: ink0, plate: PAL.white, off: [4, 4], align: 'center', alpha: clamp(kq) }); }
  return { focus: [820, 1300] };
}

// 1a. Sınav salonu: kitapçık açılır → sessizlik → alarm
const FY_EX = 1240;
function sExam(ctx, t, s) {
  const col = Z.turq, u = t - s.t0;
  const z = lerp(1.0, 1.06, ss(seg(t, s.t0, s.t1))); ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
  room(ctx, col, FY_EX, 0);
  floorStars(ctx, t, FY_EX, col);
  // duvar: saat ve alarm zili, pencere bloğu
  shape(ctx, rrect(620, 330, 300, 230, 10), { fill: tint(Z.powder, 0.35), line: 4, seed: 330 });
  ink(ctx, [[770, 330], [770, 560]], 4, { seed: 331 }); ink(ctx, [[620, 445], [920, 445]], 4, { seed: 332 });
  const tOpen = wordAt('s02', 'açıyor'), tRing = T1('s02') + 0.3;
  clockFace(ctx, 400, 400, 70, 10, 0);
  const ring = t > tRing && t < tRing + 1.4;
  bell(ctx, 180, 420, 50, ring, t);
  // ikinci sıra (arka plan)
  desk(ctx, 640, 1010, 320, tint('#B07A4A', 0.2), 10);
  shape(ctx, rect(700, 990, 120, 20), { fill: PAL.white, line: 3, seed: 333 });
  // Elif: oturuyor (gövde sıranın arkasında), kitapçığa uzanır
  const open = eio(seg(t, tOpen - 0.2, tOpen + 0.35));
  const reachA = t < tOpen - 0.5 ? { a1: 1.25, a2: 0.95 } : { a1: lerp(1.25, 1.0, eo(seg(t, tOpen - 0.5, tOpen - 0.2))), a2: lerp(0.95, open > 0.5 ? -0.6 : 0.5, eo(seg(t, tOpen - 0.4, tOpen + 0.3))) };
  const face = ring ? 'wow' : t > tOpen ? 'focus' : 'neutral';
  elif(ctx, { x: 320, y: 1250, s: 1.22, dir: 1, view: 'q', face, armF: reachA, handF: open > 0.3 ? 'grip' : 'open', armB: { a1: 1.5, a2: 0.4 }, handB: 'flat', blink: blinks(u, [1.1, 3.4]), look: ring ? [-6, -6] : [4, 6], shadow: false }, u);
  desk(ctx, 160, 940, 560, '#C9955D', 0, FY_EX - 974);
  booklet(ctx, 380, 940, open, t);
  shape(ctx, rect(200, 905, 150, 36), { fill: PAL.white, line: 3, seed: 334 });       // optik form
  for (let i = 0; i < 5; i++) shape(ctx, ellipse(220 + i * 26, 923, 7, 7, 10), { fill: i === 2 ? ink0 : PAL.paperD, line: 1.5, seed: 335 + i, off: [0, 0], grain: 0 });
  ink(ctx, [[620, 925], [700, 905]], 8, { color: Z.mustard, taper: false, seed: 340 });   // kalem
  // görevli: sol kenarda silüet, tek el hareketi
  const g = eo(seg(t, s.t0 + 0.2, s.t0 + 0.7));
  invigilator(ctx, { x: -40, y: FY_EX + 6, s: 1.1, dir: 1, view: 'side', face: 'neutral', armF: { a1: lerp(1.4, 0.25, g), a2: lerp(1.5, -0.15, g) }, handF: 'open', shadow: false }, u);
  if (t > s.t0 + 0.4 && t < tOpen) tag(ctx, t, s.t0 + 0.4, '“Başlayabilirsiniz.”', 40, 455);
  ctx.restore();
  // saat çağrısı ve alarm çağrısı (yerel ölçekte)
  if (t > tOpen + 0.2 && t < T1('s02') + 0.5) callout(ctx, t, tOpen + 0.2, 600, 640, 110, c => { shape(c, rect(-95, -65, 90, 130), { fill: PAL.white, line: 3.5, seed: 290 }); shape(c, rect(5, -65, 90, 130), { fill: PAL.white, line: 3.5, seed: 291 }); for (let i = 0; i < 5; i++) { ink(c, [[-85, -45 + i * 22], [-15, -45 + i * 22]], 3, { taper: false, color: PAL.inkSoft, seed: 292 + i }); ink(c, [[15, -45 + i * 22], [85 - (i % 2) * 25, -45 + i * 22]], 3, { taper: false, color: PAL.inkSoft, seed: 297 + i }); } text(c, '1.', -82, -52, { font: '700 20px Jost', fill: G.adv }); }, tint(Z.turq, 0.5), [480, 925]);
  if (t > tOpen - 0.1) callout(ctx, t, tOpen - 0.1, 840, 760, 120, c => { clockFace(c, 0, 0, 90, 10, 0); text(c, '10.00', 0, 140, { font: '40px Slab', fill: ink0, align: 'center' }); }, tint(Z.mustard, 0.5), [400, 470]);
  if (ring) { rays(ctx, 180, 420, 24, 175, tint(G.x, 0.5), { rot: t, alpha: 0.5, r0: 70 }); bell(ctx, 180, 420, 50, true, t); }
  return { focus: [180, 420] };
}
// detay etiketi
function tag(ctx, t, t0, str, x, y, o = {}) {
  const k = pop(t, t0); if (k <= 0) return null;
  const f = fit(ctx, str, '600 {px}px Jost', o.px || 40, o.maxW || 640, 2, 26);
  const w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 96, h = 30 + f.lines.length * f.px * 1.2;
  const X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: o.fill || paper, line: 3.6, seed: 710, grain: 0.15, off: [6, 5] });
  star(ctx, X + 38, y + h / 2, 17, { n: 8, inner: 0.42, fill: o.star || G.conj, off: [0, 0], rot: t * 0.6 });
  f.lines.forEach((l, i) => text(ctx, l, X + 66, y + 15 + f.px * 0.92 + i * f.px * 1.2, { font: f.font, fill: ink0 }));
  ctx.restore();
  return { x: X, y, w, h };
}

// 1b. Akşam, çalışma masası: sesli mesaj (normal sıra) → ödev (devrik)
const FY_DK = 1200;
function sDesk(ctx, t, s) {
  const col = Z.mustard, u = t - s.t0;
  room(ctx, col, FY_DK, 1);
  floorStars(ctx, t, FY_DK, col);
  // pencere: akşam, ay
  shape(ctx, rrect(600, 300, 330, 260, 10), { fill: '#3B4766', line: 4, seed: 350 });
  shape(ctx, ellipse(840, 370, 34, 34, 24), { fill: PAL.white, line: 0, seed: 351 }); shape(ctx, ellipse(856, 362, 30, 30, 24), { fill: '#3B4766', line: 0, seed: 352, off: [0, 0] });
  sparkle(ctx, 680, 360, 16, { fill: PAL.white }); sparkle(ctx, 740, 480, 11, { fill: PAL.white });
  ink(ctx, [[765, 300], [765, 560]], 4, { seed: 353 });
  text(ctx, 'akşam', 765, 600, { font: '600 28px Jost', fill: ink0, align: 'center', track: 4 });
  const phase2 = t >= T0('s04') - 0.2;
  const tw = eo(seg(t, T0('s04') - 0.2, T0('s04') + 0.3));
  // Elif masada
  const armF = phase2 ? { a1: 0.9, a2: 0.35 } : { a1: lerp(1.3, 2.4, eo(seg(t, s.t0, s.t0 + 0.4))), a2: -1.6 };
  elif(ctx, { x: 300, y: 1230, s: 1.2, dir: 1, view: 'q', face: phase2 ? 'focus' : 'happy', armF, handF: phase2 ? 'point' : 'grip', armB: { a1: 1.4, a2: 0.5 }, handB: 'flat',
    prop: !phase2 ? { kind: 'phone', hand: 'F', dx: 14, dy: -34, rot: -0.3, screen: tint(G.v3, 0.6) } : null, blink: blinks(u, [1.6, 4.2]), look: phase2 ? [8, 6] : [0, 0], shadow: false }, u);
  desk(ctx, 120, 930, 700, '#A8704A', 1, FY_DK - 964);
  lamp(ctx, 170, 930, Z.turq);
  laptop(ctx, 420, 930, 320, (c, w, h) => {
    text(c, 'Bugün ne oldu?', 18, 40, { font: '700 26px Jost', fill: ink0 });
    const n = phase2 ? Math.floor(clamp((t - T0('s04')) / Math.max(0.5, T1('s04') - T0('s04'))) * 6) : 1;
    for (let i = 0; i < 5; i++) if (i < n) ink(c, [[18, 70 + i * 22], [18 + (w - 50) * (i === 4 ? 0.5 : 0.92), 70 + i * 22]], 4, { color: i === 0 ? G.adv : PAL.inkSoft, taper: false, seed: 360 + i });
  });
  if (!phase2) waveBubble(ctx, 560, 470, t, pop(t, T0('s03') - 0.1));
  // replik kartları (altta)
  const k1 = pop(t, T0('s03')), k2 = pop(t, T0('s04'));
  if (k1 > 0) { const yy = lerp(990, 1215, tw), px = lerp(50, 38, tw), hh = lerp(210, 170, tw); ctx.save(); ctx.globalAlpha = phase2 ? 0.7 : 1;
    ctx.translate(520, yy + hh / 2); ctx.scale(k1, k1); ctx.translate(-520, -(yy + hh / 2));
    card(ctx, 50, yy, 940, hh, { seed: 370 }); text(ctx, 'SESLİ MESAJ · günlük dil', 90, yy + 44, { font: '600 30px Jost', fill: G.v3, track: 3 });
    rich(ctx, S1("I'd hardly opened the booklet when the alarm went off.", { hardly: G.adv, "i'd": G.had }), 520, yy + 44 + px * 1.3, 860, px); ctx.restore(); }
  if (k2 > 0) { ctx.save(); ctx.translate(520, 1090); ctx.scale(k2, k2); ctx.translate(-520, -1090);
    card(ctx, 50, 975, 940, 225, { seed: 371, fill: PAL.white }); text(ctx, 'ÖDEV · resmî yazı', 90, 1020, { font: '600 30px Jost', fill: G.had, track: 3 });
    rich(ctx, S1('Hardly had I opened the booklet when the alarm went off.', { hardly: G.adv, had: G.had }), 520, 1085, 880, 52); ctx.restore(); }
  return { focus: [540, 900] };
}

// 2. Soru: ne kadar zaman geçmiş?
const FY_Q = 1220;
function sQ(ctx, t, s) {
  const col = Z.powder; room(ctx, col, FY_Q, 2);
  const tA = T0('s06'), freezeEnd = tA;
  card(ctx, 60, 290, 900, 200, { seed: 380 });
  const f = fit(ctx, 'Kitapçığı açmakla alarm arasında ne kadar zaman var?', '{px}px Slab', 52, 800, 2, 38);
  f.lines.forEach((l, i) => text(ctx, l, 510, 370 + i * f.px * 1.2, { font: f.font, fill: ink0, align: 'center' }));
  const both = t > tA;
  const ka = pop(t, s.t0 + 0.3), kb = pop(t, s.t0 + 0.55);
  ctx.save(); ctx.translate(290, 650); ctx.scale(ka, ka); clockFace(ctx, 0, 0, 125, 10, 0); ctx.restore();
  ctx.save(); ctx.translate(750, 650); ctx.scale(kb, kb); clockFace(ctx, 0, 0, 125, 10, 0); ctx.restore();
  if (ka > 0.5) { text(ctx, 'kitapçık açıldı', 290, 832, { font: '600 42px Jost', fill: ink0, align: 'center' }); }
  if (kb > 0.5) { bell(ctx, 750, 545, 26, false, t); text(ctx, 'alarm çaldı', 750, 832, { font: '600 42px Jost', fill: ink0, align: 'center' }); }
  if (!both) { // soru işaretleri saatlerin üstünde, donma
    if (t > T1('s05')) countdown(ctx, t, T1('s05') + 0.05, 520, FY_Q + 90);
    if (ka > 0.9) text(ctx, '?', 520, 690, { font: '120px Slab', fill: G.adv, align: 'center', plate: ink0, off: [5, 5] });
  } else {
    text(ctx, '10.00', 290, 900, { font: '52px Slab', fill: G.had, align: 'center', plate: ink0, off: [3, 3], alpha: clamp(pop(t, tA)) });
    text(ctx, '10.00', 750, 900, { font: '52px Slab', fill: G.had, align: 'center', plate: ink0, off: [3, 3], alpha: clamp(pop(t, tA + 0.1)) });
    arrow(ctx, [400, 540], [650, 540], { u: eo(seg(t, tA + 0.2, tA + 0.7)), bend: -0.35, fill: G.conj, w: 8 });
    tag(ctx, t, tA + 0.6, 'hemen ardından', 520, 950, { align: 'center', px: 44 });
    const kh = pop(t, T1('s06') - 0.3);
    if (kh > 0) { ctx.save(); ctx.translate(470, 1110); ctx.scale(kh, kh); const w = chipW(ctx, 'hardly', 56); chip(ctx, 'hardly', -w / 2 - 130, -42, G.adv, { px: 56 }); text(ctx, '= neredeyse hiç', 120, 12, { font: '600 40px Jost', fill: ink0 }); ctx.restore(); }
  }
  // Elif sunucu: sağ altta küçük, düşünceli → mutlu
  elif(ctx, { x: 965, y: FY_Q + 8, s: 0.5, dir: -1, view: 'q', face: both ? 'happy' : 'focus', armF: both ? { a1: -0.9, a2: -1.5 } : { a1: 1.9, a2: -1.7 }, handF: both ? 'point' : 'grip', blink: blinks(t - s.t0, [2.2]) }, t);
  return { focus: [520, 700] };
}

// ADIM 1: parçalar + kalıp
const PARTS = [['Hardly', G.adv, 'olumsuz zarf'], ['had', G.had, 'yardımcı fiil'], ['I', G.subj, 'özne'], ['opened', G.v3, 'fiilin 3. hâli'], ['the booklet', G.obj, 'nesne'], ['when', G.conj, 'bağlaç'], ['the alarm went off', G.ev2, 'ikinci olay']];
function layoutChips(ctx, items, x0, y0, maxW, px, gapY = 150) {
  let x = x0, y = y0; const out = [];
  for (const it of items) { const w = chipW(ctx, it[0], px); if (x + w > x0 + maxW) { x = x0; y += gapY; } out.push({ x, y, w }); x += w + 22; }
  return out;
}
function sSt1(ctx, t, s) {
  const col = Z.cream; bg(ctx, col); room(ctx, Z.sand, 1290, 3);
  stepHeader(ctx, t, s, 1, 'Parçalara ayır');
  const P = layoutChips(ctx, PARTS, 60, 480, 900, 60, 175);
  PARTS.forEach((p, i) => { const k = pop(t, s.t0 + 0.5 + i * 0.22); chip(ctx, p[0], P[i].x, P[i].y, p[1], { px: 60, k, seed: 60 + i, label: p[2], la: clamp((t - s.t0 - 0.9 - i * 0.22) * 3) }); });
  // önce / sonra oku
  const tA = wordAt('s07', 'had', 1), tB = wordAt('s08', 'went');
  const pa = P[3], pb = P[6];
  if (t > tA - 0.2) { tag(ctx, t, tA - 0.2, '1 önce', pa.x + pa.w - 90, pa.y - 84, { px: 34, star: G.v3 }); }
  if (t > tB - 0.2) { arrow(ctx, [pa.x + pa.w * 0.8, pa.y + 140], [pb.x + pb.w + 30, pb.y + 40], { u: eo(seg(t, tB - 0.3, tB + 0.3)), bend: -0.3, fill: G.ev2, w: 7, dashedShaft: true }); tag(ctx, t, tB, '2 sonra', pb.x + pb.w + 60, pb.y + 10, { px: 34, star: G.ev2 }); }
  // when vurgusu
  const tW = T1('s08') + 0.1;
  if (t > tW && t < tW + 0.8) { const pw = P[5]; ink(ctx, ellipse(pw.x + pw.w / 2, pw.y + 45, pw.w * 0.75, 72, 40), 5, { closed: true, color: G.conj, seed: 77 }); }
  // kural: hardly başa → had öznenin önüne
  const tR = T0('s09');
  if (t > tR) {
    const k = pop(t, tR + 0.2);
    ctx.save(); ctx.translate(520, 1130); ctx.scale(k, k); ctx.translate(-520, -1130);
    card(ctx, 40, 1000, 960, 280, { seed: 390 });
    text(ctx, 'KALIP', 80, 1045, { font: '600 30px Jost', fill: ink0, track: 6 });
    const segs = [['Hardly', G.adv], ['+', null], ['had', G.had], ['+', null], ['özne', G.subj], ['+', null], ['fiilin 3. hâli', G.v3]];
    let x = 70; const y = 1062;
    for (const [w, c] of segs) { if (c) { const ww = chipW(ctx, w, 38); chip(ctx, w, x, y, c, { px: 38 }); x += ww + 10; } else { text(ctx, '+', x + 6, y + 42, { font: '700 40px Jost', fill: ink0 }); x += 40; } }
    x = 70; const y2 = 1170;
    for (const [w, c] of [['… when', G.conj], ['+', null], ['özne + geçmiş zaman', G.ev2]]) { if (c) { const ww = chipW(ctx, w, 38); chip(ctx, w, x, y2, c, { px: 38 }); x += ww + 10; } else { text(ctx, '+', x + 6, y2 + 42, { font: '700 40px Jost', fill: ink0 }); x += 40; } }
    ctx.restore();
    // had'in özneden önce geldiğini gösteren el
    const th = wordAt('s09', 'had');
    if (t > th - 0.3) { const p1 = P[1], u = eo(seg(t, th - 0.3, th)); drawHand(ctx, lerp(1100, p1.x + p1.w * 0.5, u), p1.y - 60 - Math.sin(u * Math.PI) * 30, 2.1, 'point', 1, 1.6); }
  }
  return { focus: [540, 560] };
}

// ADIM 2: sıra değişimi + özne değişimi
function sSt2(ctx, t, s) {
  bg(ctx, Z.cream); room(ctx, tint(Z.turq, 0.25), 1290, 4);
  stepHeader(ctx, t, s, 2, 'Sıra değişir');
  const tSw = s.t0 + 0.8, k = eio(seg(t, tSw - 0.1, tSw + 0.7));
  // dört parça: I · had · hardly · opened the booklet  →  Hardly · had · I · opened the booklet
  const px = 66, y = 500;
  const wI = chipW(ctx, 'I', px), wHad = chipW(ctx, 'had', px), wHar = chipW(ctx, 'hardly', px), wHarC = chipW(ctx, 'Hardly', px), wOp = chipW(ctx, 'opened', px), g = 18;
  const x0 = 80;
  const A = { I: x0, had: x0 + wI + g, hardly: x0 + wI + wHad + 2 * g, op: x0 + wI + wHad + wHar + 3 * g };
  const Bp = { hardly: x0, had: x0 + wHarC + g, I: x0 + wHarC + wHad + 2 * g, op: x0 + wHarC + wHad + wI + 3 * g };
  const arc = (a, b, up) => [lerp(a, b, k), y - Math.sin(k * Math.PI) * up];
  // özne değişimi (s11 'Özne' ile)
  const tSub = wordAt('s11', 'Özne'), subs = ['I', 'she', 'they'];
  const si = t < tSub ? 0 : t < tSub + 0.9 ? 1 : 2;
  const subj = k < 1 ? 'I' : subs[si], subjGlow = t > tSub ? clamp(1 - ((t - tSub) % 0.9) / 0.9) : 0;
  const glowSw = Math.sin(k * Math.PI);
  const [xI, yI] = arc(A.I, Bp.I, -80), [xH, yH] = arc(A.hardly, Bp.hardly, 120), [xHd, yHd] = arc(A.had, Bp.had, 60);
  chip(ctx, k > 0.5 ? 'Hardly' : 'hardly', xH, yH, G.adv, { px, glow: glowSw, label: k > 0.98 ? 'başta' : '' });
  chip(ctx, 'had', xHd, yHd, G.had, { px, glow: glowSw * 0.8, label: 'hiç değişmez', la: clamp((t - tSub) * 3) });
  chip(ctx, subj, xI, yI, G.subj, { px, glow: Math.max(subjGlow, 0) });
  const opX = k < 1 ? lerp(A.op, Bp.op, k) : Bp.I + chipW(ctx, subj, px) + g;
  chip(ctx, 'opened', opX, y, G.v3, { px });
  chip(ctx, 'the booklet', x0, y + 170, G.obj, { px: 52 });
  text(ctx, '… when the alarm went off.', x0 + chipW(ctx, 'the booklet', 52) + 16, y + 228, { font: '600 46px Jost', fill: G.ev2 });
  // etiketler
  tag(ctx, t, s.t0 + 0.5, k < 0.5 ? 'normal sıra · konuşmada daha sık' : 'devrik · yazıda, resmî dilde daha sık', 520, 840, { align: 'center', px: 42, star: k < 0.5 ? G.v3 : G.had, maxW: 820 });
  // vurgulu + resmî rozetler
  const tv = wordAt('s11', 'vurgulu');
  if (t > tv) { tag(ctx, t, tv, 'vurgulu', 120, 960, { px: 42, star: G.adv }); tag(ctx, t, wordAt('s11', 'resmî'), 'resmî', 560, 960, { px: 42, star: G.had }); }
  // s12 tam cümle
  const tC = wordAt('s11', 'değişmez') + 0.3;
  if (t > tC) { const kk = pop(t, tC); ctx.save(); ctx.translate(520, 1160); ctx.scale(kk, kk); ctx.translate(-520, -1160);
    card(ctx, 40, 1080, 960, 200, { seed: 400, fill: PAL.white });
    rich(ctx, S1('Hardly had she opened the booklet when the alarm went off.', { hardly: G.adv, had: G.had, she: G.subj }), 520, 1160, 880, 50); ctx.restore(); }
  else { // iki an: telefon (sesli mesaj) ve dizüstü (ödev); etkin olan büyür
    const kk = pop(t, s.t0 + 0.6); if (kk > 0) { const aL = k < 0.5 ? 1 : 0.45, aR = k < 0.5 ? 0.45 : 1;
      ctx.save(); ctx.globalAlpha = aL; icon(ctx, 'phone', 260, 1150, 270 * kk * (0.85 + 0.15 * aL), { main: G.v3, light: tint(G.v3, 0.6) }); text(ctx, 'sesli mesaj', 260, 1285, { font: '600 34px Jost', fill: ink0, align: 'center' }); ctx.restore();
      ctx.save(); ctx.globalAlpha = aR; ctx.translate(740, 1220); ctx.scale(kk * 0.7, kk * 0.7); laptop(ctx, -160, 0, 320, (c, w, h) => { for (let i = 0; i < 4; i++) ink(c, [[16, 30 + i * 30], [w - 30 - (i % 2) * 60, 30 + i * 30]], 6, { color: i ? PAL.inkSoft : G.adv, taper: false, seed: 410 + i }); }); ctx.restore();
      ctx.save(); ctx.globalAlpha = aR; text(ctx, 'ödev', 740, 1285, { font: '600 34px Jost', fill: ink0, align: 'center' }); ctx.restore(); } }
  // Elif'in eli sıra değişimini iter
  if (t > tSw - 0.5 && t < tSw + 1.0) { const u = eo(seg(t, tSw - 0.5, tSw)); drawHand(ctx, lerp(1120, A.op + wOp + 70, u), y + 50, Math.PI, 'flat', -1, 1.7); }
  return { focus: [540, 560] };
}

// Hata: bölünmüş kare (üst domates ✗ / alt turkuaz ✓)
function sErr(ctx, t, s) {
  plane(ctx, rect(0, 0, W, 930), tint(Z.tomato, 0.2), { grain: 0.3 });
  plane(ctx, rect(0, 930, W, 990), tint(Z.turq, 0.3), { grain: 0.3 });
  ink(ctx, [[-10, 930], [W + 10, 934]], 7, { seed: 410 });
  text(ctx, 'YAYGIN HATA', 520, 360, { font: '62px Slab', fill: ink0, plate: PAL.white, off: [4, 4], align: 'center' });
  cross(ctx, 520, 450, 1.0, clamp(pop(t, s.t0 + 0.2)));
  const kw = pop(t, s.t0 + 0.3), kr = pop(t, wordAt('s13', 'had') + 0.1);
  const row = (y, words, k, ok) => { if (k <= 0) return; ctx.save(); ctx.translate(520, y + 60); ctx.scale(k, k); ctx.translate(-520, -(y + 60));
    card(ctx, 60, y - 40, 920, 200, { seed: ok ? 411 : 412, fill: PAL.white });
    let x = 190; for (const [w, c] of words) { chip(ctx, w, x, y, c, { px: 58, sy: 1 }); x += chipW(ctx, w, 58) + 14; }
    text(ctx, '…', x, y + 62, { font: '700 58px Jost', fill: ink0 });
    (ok ? tick : cross)(ctx, 115, y + 44, 1.25, clamp(k)); ctx.restore(); };
  row(560, [['Hardly', G.adv], ['I', G.subj], ['had', G.had], ['opened', G.v3]], kw, false);
  if (kw > 0.5) { const sw = Math.sin(t * 16) * 4 * (1 - seg(t, s.t0 + 0.4, s.t0 + 1.2)); ink(ctx, [[180 + sw, 604], [930, 604]], 7, { color: G.x, seed: 413, taper: false, alpha: 0.85 }); }
  row(1170, [['Hardly', G.adv], ['had', G.had], ['I', G.subj], ['opened', G.v3]], kr, true);
  if (kr > 0) tag(ctx, t, wordAt('s13', 'bırakmak'), 'had öznenin önünde', 520, 1290, { align: 'center', px: 44, star: G.had });
  return { focus: [520, 930] };
}

// ADIM 3: scarcely / no sooner … than
function sSt3(ctx, t, s) {
  bg(ctx, Z.cream); room(ctx, tint(Z.plum, 0.35), 1290, 5);
  stepHeader(ctx, t, s, 3, 'Aynı kalıp, iki kardeş');
  const tSc = wordAt('s14', 'Scarcely'), tNo = wordAt('s14', 'No'), tTh = wordAt('s14', 'than');
  const word = t < tSc ? 'Hardly' : t < tNo ? 'Scarcely' : 'No sooner';
  const flip = Math.max(Math.abs(Math.cos(clamp((t - tSc + 0.15) / 0.3) * Math.PI)) * (t > tSc - 0.15 && t < tSc + 0.15 ? 1 : 1), 0);
  const fl = (tt) => (t > tt - 0.15 && t < tt + 0.15) ? Math.abs(Math.cos(seg(t, tt - 0.15, tt + 0.15) * Math.PI)) : 1;
  const y = 500, px = 62;
  let x = 70; const w1 = chipW(ctx, word, px);
  chip(ctx, word, x, y, G.adv, { px, sy: Math.max(0.05, fl(t < tNo - 0.2 ? tSc : tNo)), label: 'olumsuz zarf', glow: t > tSc - 0.2 && t < tSc + 0.6 || (t > tNo - 0.2 && t < tNo + 0.6) ? 0.7 : 0 });
  x += w1 + 16; chip(ctx, 'had', x, y, G.had, { px }); x += chipW(ctx, 'had', px) + 16; chip(ctx, 'I', x, y, G.subj, { px }); x += chipW(ctx, 'I', px) + 16;
  chip(ctx, 'opened', x, y, G.v3, { px });
  const cj = t < tTh - 0.15 ? 'when' : 'than';
  const yy = y + 190; let x2 = 70;
  chip(ctx, 'the booklet', x2, yy, G.obj, { px: 52 }); x2 += chipW(ctx, 'the booklet', 52) + 16;
  chip(ctx, cj, x2, yy, G.conj, { px, sy: Math.max(0.05, fl(tTh)), glow: t > tNo + 0.1 && t < tTh + 0.8 ? clamp(Math.sin((t - tNo) * 8) * 0.5 + 0.5) : 0, label: 'bağlaç' });
  text(ctx, 'the alarm went off.', 70, yy + 190, { font: '600 48px Jost', fill: G.ev2 });
  // eşleşme tablosu
  const kt = pop(t, tNo - 0.2);
  if (kt > 0) { ctx.save(); ctx.translate(520, 1000); ctx.scale(kt, kt); ctx.translate(-520, -1000);
    card(ctx, 40, 900, 960, 230, { seed: 420 });
    const rows = [['hardly / scarcely', '→ when'], ['no sooner', '→ than']];
    rows.forEach(([a, b], i) => { text(ctx, a, 90, 990 + i * 92, { font: '700 54px Jost', fill: G.adv, plate: ink0, off: [3, 3] }); text(ctx, b, 660, 990 + i * 92, { font: '700 54px Jost', fill: G.conj, plate: ink0, off: [3, 3] }); });
    ctx.restore(); }
  if (t > T0('s15') - 0.1) { const kk = pop(t, T0('s15') - 0.1); ctx.save(); ctx.translate(520, 1250); ctx.scale(kk, kk); ctx.translate(-520, -1250);
    card(ctx, 40, 1150, 960, 200, { seed: 421, fill: PAL.white });
    rich(ctx, S1('No sooner had I opened the booklet than the alarm went off.', { no: G.adv, sooner: G.adv, had: G.had, than: G.conj }), 520, 1228, 880, 48); ctx.restore(); }
  return { focus: [540, 560] };
}

// ADIM 4: iki kontrol sorusu (a) seç
function sSt4(ctx, t, s) {
  bg(ctx, Z.cream); room(ctx, tint(G.conj, 0.3), 1290, 6);
  stepHeader(ctx, t, s, 4, 'Sıra sende');
  const k = pop(t, s.t0 + 0.4);
  ctx.save(); ctx.translate(520, 620); ctx.scale(k, k); ctx.translate(-520, -620);
  card(ctx, 40, 450, 960, 330, { seed: 430, fill: PAL.white });
  text(ctx, 'SEÇ', 90, 505, { font: '600 32px Jost', fill: ink0, track: 6 });
  const tAns = T0('s18'), ans = t > tAns;
  rich(ctx, [{ w: 'No', c: G.adv }, { w: 'sooner', c: G.adv }, { w: 'had', c: G.had }, { w: 'the' }, { w: 'bell' }, { w: 'rung' }, { w: ans ? 'than' : '_____', c: ans ? G.conj : null }, { w: 'the' }, { w: 'students' }, { w: 'left.' }], 520, 600, 880, 60);
  ctx.restore();
  // seçenekler
  const ko = pop(t, s.t0 + 0.9);
  if (ko > 0) {
    [['a)  when', 160], ['b)  than', 580]].forEach(([str, x], i) => {
      const good = i === 1, dim = ans && !good;
      ctx.save(); ctx.globalAlpha = dim ? 0.45 : 1; ctx.translate(x + 150, 900); ctx.scale(ko, ko); ctx.translate(-(x + 150), -900);
      if (ans && good) { rays(ctx, x + 150, 900, 20, 230, tint(Z.mustard, 0.3), { rot: t * 0.5, alpha: 0.8 }); star(ctx, x + 150, 900, 190, { n: 16, inner: 0.78, fill: Z.mustard, line: 4, seed: 431 }); }
      shape(ctx, rrect(x, 850, 300, 100, 50), { fill: good && ans ? G.conj : paper, line: 4, seed: 432 + i });
      text(ctx, str, x + 150, 918, { font: '700 52px Jost', fill: good && ans ? PAL.white : ink0, align: 'center' });
      ctx.restore();
      if (ans) (good ? tick : cross)(ctx, x + 300, 850, 0.9, clamp(pop(t, tAns + 0.1)));
    });
  }
  if (!ans && t > T1('s17')) countdown(ctx, t, T1('s17') + 0.05, 520, 1180);
  if (ans) tag(ctx, t, wordAt('s18', 'Çünkü'), 'no sooner … than', 520, 1060, { align: 'center', px: 52, star: G.conj });
  return { focus: [540, 620] };
}

// ADIM 4 (b): kendin kur
function sBuild(ctx, t, s) {
  bg(ctx, Z.cream); room(ctx, tint(Z.mustard, 0.3), 1290, 7);
  text(ctx, 'ADIM 4 / 4 · KENDİN KUR', 540, 320, { font: '600 28px Jost', fill: ink0, track: 6, align: 'center' });
  const k = pop(t, s.t0 + 0.3);
  ctx.save(); ctx.translate(520, 500); ctx.scale(k, k); ctx.translate(-520, -500);
  card(ctx, 40, 370, 960, 270, { seed: 440 });
  const f = fit(ctx, 'Eve daha yeni girmiştim ki elektrikler kesildi.', '{px}px Slab', 58, 860, 2, 40);
  f.lines.forEach((l, i) => text(ctx, l, 520, 470 + i * f.px * 1.2, { font: f.font, fill: ink0, align: 'center' }));
  tag(ctx, t, s.t0 + 0.8, 'Hardly ile başla.', 520, 560, { align: 'center', px: 42, star: G.adv });
  ctx.restore();
  // ev + ampul simgesi
  // ev ve sönen ampul (sahne)
  const off = t > s.t0 + 1.2;
  shape(ctx, [[150, 1270], [150, 1110], [260, 1030], [370, 1110], [370, 1270]], { fill: tint(Z.plum, 0.4), line: 4.5, seed: 445 });
  shape(ctx, rect(225, 1170, 70, 100), { fill: '#8A5A35', line: 4, seed: 446 });
  shape(ctx, rect(180, 1130, 50, 40), { fill: off ? '#3B4766' : Z.mustard, line: 3.5, seed: 447 }); shape(ctx, rect(300, 1130, 50, 40), { fill: off ? '#3B4766' : Z.mustard, line: 3.5, seed: 448 });
  icon(ctx, 'bulb', 800, 1150, 210, { main: off ? PAL.paperDD : Z.mustard });
  if (!off) rays(ctx, 800, 1130, 16, 150, tint(Z.mustard, 0.4), { alpha: 0.6, r0: 90 });
  const tA = T0('s20');
  if (t < tA && t > T1('s19')) countdown(ctx, t, T1('s19') + 0.05, 520, 1180);
  if (t >= tA) {
    const items = [['Hardly', G.adv], ['had', G.had], ['I', G.subj], ['got', G.v3], ['home', G.obj], ['when', G.conj], ['the power went out', G.ev2]];
    const P = layoutChips(ctx, items, 60, 700, 900, 58, 165);
    const tH = L.s21 ? T0('s21') : T1('s20') + 0.1;
    items.forEach((it, i) => chip(ctx, it[0], P[i].x, P[i].y, it[1], { px: 58, k: pop(t, tA + i * 0.18), seed: 80 + i,
      glow: t > tH && ((i === 1 && t < tH + 1.2) || (i === 6 && t > tH + 0.6)) ? 0.75 : 0,
      label: t > tH ? (i === 1 ? 'özneden önce' : i === 6 ? 'düz geçmiş zaman' : '') : '' }));
    if (t > tH) tick(ctx, 920, 960, 1.2, clamp(pop(t, tH)));
  }
  return { focus: [540, 600] };
}

// Özet (tek kart, ≥3 sn sabit) → iris alarm zilinde kapanır
function sSum(ctx, t, s) {
  bg(ctx, Z.cream);
  rays(ctx, 540, 900, 30, 1400, tint(Z.mustard, 0.6), { alpha: 0.4 });
  const k = clamp(eo(seg(t, s.t0, s.t0 + 0.4)));
  text(ctx, 'Özet', 540, 340, { font: '84px Slab', fill: ink0, plate: Z.mustard, off: [5, 5], align: 'center', alpha: k });
  card(ctx, 30, 385, 980, 720, { seed: 450 });
  const rows = [
    ['Ne zaman?', [{ w: 'Bir' }, { w: 'olay' }, { w: 'olur' }, { w: 'olmaz' }, { w: 'diğeri' }, { w: 'olduysa;' }, { w: 'vurgulu,' }, { w: 'resmî' }, { w: 'anlatımda.' }]],
    ['Nasıl?', [{ w: 'Hardly', c: G.adv }, { w: '/' }, { w: 'Scarcely', c: G.adv }, { w: '+' }, { w: 'had', c: G.had }, { w: '+' }, { w: 'özne', c: G.subj }, { w: '+' }, { w: '3.', c: G.v3 }, { w: 'hâl', c: G.v3 }, { w: '…' }, { w: 'when', c: G.conj }]],
    ['', [{ w: 'No', c: G.adv }, { w: 'sooner', c: G.adv }, { w: '+' }, { w: 'had', c: G.had }, { w: '…' }, { w: 'than', c: G.conj }]],
    ['Örnek:', [{ w: 'Hardly', c: G.adv }, { w: 'had', c: G.had }, { w: 'I', c: G.subj }, { w: 'opened', c: G.v3 }, { w: 'the' }, { w: 'booklet' }, { w: 'when', c: G.conj }, { w: 'the' }, { w: 'alarm' }, { w: 'went' }, { w: 'off.' }]],
  ];
  let y = 450;
  rows.forEach(([h, ws], i) => {
    const a = clamp((t - s.t0 - 0.2 - i * 0.25) * 4); if (a <= 0) { y += 120; return; }
    ctx.save(); ctx.globalAlpha = a;
    if (h) { star(ctx, 80, y - 14, 18, { n: 8, fill: G.conj }); text(ctx, h, 110, y, { font: '700 42px Jost', fill: ink0 }); y += 56; }
    const hh = rich(ctx, ws, 70, y, 900, 40, { align: 'left' });
    ctx.restore(); y += hh + 26;
  });
  // iki çeviri dönüşü
  const t2 = s.t0 + 1.2;
  [[1125, "I had hardly opened… when…", 'günlük dil', G.v3], [1260, 'Hardly had I opened… when…', 'resmî yazı', G.had]].forEach(([yy, en, lb, c], i) => {
    const kk = pop(t, t2 + i * 0.3); if (kk <= 0) return;
    ctx.save(); ctx.translate(520, yy + 50); ctx.scale(kk, kk); ctx.translate(-520, -(yy + 50));
    card(ctx, 30, yy, 980, 120, { seed: 460 + i, fill: PAL.white });
    rich(ctx, S1(en, { hardly: G.adv, had: G.had }), 60, yy + 76, 700, 42, { align: 'left' });
    text(ctx, lb, 985, yy + 76, { font: '700 34px Jost', fill: c, align: 'right' });
    ctx.restore();
  });
  // köşede alarm zili (son halkanın hedefi)
  bell(ctx, 930, 300, 34, false, t);
  return { focus: [930, 300] };
}
function endCard(ctx, t, t0) {                 // iris-out: alarm zilinin üstünde kapanır, ingilizcecim.com
  const k = eio(seg(t, t0, t0 + 0.9));
  const r = lerp(1400, 190, k);
  ctx.save(); ctx.fillStyle = ink0; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(lerp(930, 540, k), lerp(300, 820, k), r, 0, TAU, true); ctx.fill(); ctx.restore();
  if (k > 0.7) {
    const a = clamp((k - 0.7) / 0.3);
    ctx.save(); ctx.beginPath(); ctx.arc(540, 820, r, 0, TAU); ctx.clip(); ctx.fillStyle = Z.cream; ctx.fillRect(0, 0, W, H); bell(ctx, 540, 800, 70, false, t); ctx.restore();
    text(ctx, 'ingilizcecim.com', 540, 1110, { font: '64px Slab', fill: PAL.white, align: 'center', plate: G.adv, off: [5, 5], alpha: a });
    text(ctx, 'YDT · YDS · Devrik cümle', 540, 1180, { font: '600 30px Jost', fill: PAL.paperD, align: 'center', track: 4, alpha: a });
  }
}

const DRAW = { open: sOpen, exam: sExam, desk: sDesk, q: sQ, st1: sSt1, st2: sSt2, err: sErr, st3: sSt3, st4: sSt4, build: sBuild, sum: sSum };
const MED = { st1: [1, Z.turq], st2: [2, Z.mustard], st3: [3, G.conj], st4: [4, Z.powder] };
function drawSec(ctx, t, s) { ctx.save(); const r = DRAW[s.k](ctx, t, s) || {}; ctx.restore(); return r; }

// altyazı: kâğıt kart, aktif kelime vurgulu (alt güvenli alanın üstünde)
function subtitle(ctx, t) {
  const l = ZM.satirlar.find(x => t >= x.t0 - 0.05 && t < x.t1 + 0.35); if (!l) return;
  const ws = l.metin.split(/\s+/), tm = wordTimes(l.id);
  // 6 kelimelik öbekler
  const groups = []; let cur = [];
  ws.forEach((w, i) => { cur.push(i); if (cur.length >= 5 || /[.?!:]$/.test(w) && cur.length >= 3) { groups.push(cur); cur = []; } });
  if (cur.length) { if (groups.length && cur.length < 2) groups[groups.length - 1].push(...cur); else groups.push(cur); }
  let gi = groups.findIndex(g => t < tm[g[g.length - 1]][1]); if (gi < 0) gi = groups.length - 1;
  const g = groups[gi], en = l.dil === 'en';
  const words = g.map(i => ({ w: ws[i], cur: t >= tm[i][0] - 0.02 && t < tm[i][1] + 0.05 }));
  const px = 54, font = `600 ${px}px Jost`, str = words.map(w => w.w).join(' ');
  const f = fit(ctx, str, '600 {px}px Jost', px, 800, 1, 38);
  const tw = measure(ctx, str, f.font), w = Math.min(920, tw + 130), h = 112, x = 500 - w / 2, y = 1408;
  const a = Math.min(ss(seg(t, l.t0 - 0.05, l.t0 + 0.12)), 1 - ss(seg(t, l.t1 + 0.2, l.t1 + 0.35)));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 10);
  shape(ctx, rrect(x, y, w, h, 16), { fill: en ? PAL.white : paper, line: 3.4, seed: 901, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(ctx, x + 32, y + h / 2, 14, { n: 8, inner: 0.4, fill: en ? G.had : G.conj, off: [0, 0], rot: t * 0.8 });
  star(ctx, x + w - 32, y + h / 2, 14, { n: 8, inner: 0.4, fill: en ? G.had : G.conj, off: [0, 0], rot: -t * 0.8 });
  let xx = 500 - tw / 2; const sp = measure(ctx, ' ', f.font);
  for (const wd of words) {
    const ww = measure(ctx, wd.w, f.font);
    if (wd.cur) shape(ctx, rrect(xx - 6, y + 20, ww + 12, h - 40, 8), { fill: tint(Z.mustard, 0.25), line: 0, off: [0, 0], grain: 0 });
    text(ctx, wd.w, xx, y + h / 2 + f.px * 0.34, { font: f.font, fill: ink0 });
    xx += ww + sp;
  }
  ctx.restore();
}

export function frame(ctx, t, kapak) {
  if (kapak) t = T1('s02') + 0.28;   // kapak: alarmın çaldığı an (en dolu kare), film.json'daki kapak_t'den bağımsız
  setClock(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const s = secOf(t), i = SECS.indexOf(s), pv = SECS[i - 1];
  const dIn = 0.55;
  if (pv && t < s.t0 + dIn && MED[s.k]) {
    // madalyon iris: önceki sahnenin odağında damga → daire büyüyüp yeni adımı açar
    const f = drawSec(ctx, s.t0 - 1e-3, pv).focus || [540, 900];
    const [n, col] = MED[s.k];
    const km = pop(t, s.t0 - 0.0, 0.2);
    const k = eio(seg(t, s.t0 + 0.12, s.t0 + dIn));
    const cx = lerp(f[0], 540, k), cy = lerp(f[1], 900, k), r = lerp(110, 1300, k * k);
    if (k > 0) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); drawSec(ctx, t, s); ctx.restore(); ink(ctx, ellipse(cx, cy, r, r, 90), 7, { closed: true, seed: 960 }); }
    if (k < 0.6) { ctx.save(); ctx.globalAlpha = 1 - k / 0.6; medallion(ctx, n, cx, cy, 110 * (1 + k * 2), km, col); ctx.restore(); }
  } else if (pv && t < s.t0 + 0.32) {
    // renk bloğu silme (yandan ya da alttan)
    const k = eio(seg(t, s.t0, s.t0 + 0.32)), side = ['desk', 'err', 'q'].includes(s.k);
    drawSec(ctx, s.t0 - 1e-3, pv);
    ctx.save(); ctx.beginPath(); if (side) ctx.rect(W * (1 - k), 0, W, H); else ctx.rect(0, H * (1 - k), W, H); ctx.clip(); drawSec(ctx, t, s); ctx.restore();
    if (side) ink(ctx, [[W * (1 - k), -10], [W * (1 - k), H + 10]], 6, { seed: 962 }); else ink(ctx, [[-10, H * (1 - k)], [W + 10, H * (1 - k)]], 6, { seed: 963 });
  } else drawSec(ctx, t, s);
  const tEnd = DURV - 1.6;
  if (s.k === 'sum' && t > tEnd) endCard(ctx, t, tEnd);
  paperFinish(ctx, W, H, 1);
  if (!kapak && t < tEnd + 0.2) subtitle(ctx, t);
  if (kapak) cover(ctx);
}
function cover(ctx) {                          // kapak başlığı: ortadaki 1080×1350 alanda
  ctx.save();
  plane(ctx, rect(0, 1190, W, 430), 'rgba(244,234,213,0.94)', { grain: 0.2 });
  ink(ctx, [[-10, 1190], [W + 10, 1192]], 6, { seed: 980 }); ink(ctx, [[-10, 1620], [W + 10, 1618]], 6, { seed: 981 });
  text(ctx, 'DEVRİK CÜMLE · YDT', 540, 1268, { font: '600 40px Jost', fill: ink0, track: 8, align: 'center' });
  const f = fit(ctx, 'Hardly had I…', '{px}px Slab', 150, 980, 1, 110);
  text(ctx, 'Hardly', 540 - measure(ctx, 'Hardly had I…', f.font) / 2, 1432, { font: f.font, fill: G.adv, plate: ink0, off: [6, 6] });
  const wH = measure(ctx, 'Hardly ', f.font);
  text(ctx, 'had', 540 - measure(ctx, 'Hardly had I…', f.font) / 2 + wH, 1432, { font: f.font, fill: G.had, plate: ink0, off: [6, 6] });
  text(ctx, 'I…', 540 - measure(ctx, 'Hardly had I…', f.font) / 2 + wH + measure(ctx, 'had ', f.font), 1432, { font: f.font, fill: ink0, plate: PAL.white, off: [6, 6] });
  text(ctx, '… when', 540, 1575, { font: `${f.px}px Slab`, fill: G.conj, plate: ink0, off: [6, 6], align: 'center' });
  ctx.restore();
}

export function EV() {
  const ev = [];
  const add = (t, type) => ev.push({ t: +t.toFixed(3), type });
  for (const s of SECS.slice(1)) add(s.t0 + 0.05, MED[s.k] ? 'thump' : 'whoosh');
  add(wordAt('s02', 'açıyor') + 0.2, 'click');
  const tr = T1('s02') + 0.3; for (let i = 0; i < 6; i++) add(tr + i * 0.16, 'ding');
  for (const [a, b] of [[T1('s05'), T0('s06')], [T1('s17'), T0('s18')], [T1('s19'), T0('s20')]]) for (let i = 0; i < 3; i++) add(a + 0.1 + i * 1.0, 'click');
  add(T0('s06') + 0.1, 'pop'); add(T0('s18') + 0.1, 'ding'); add(T0('s20') + 0.05, 'pop'); add(T0('s15'), 'pop');
  add(wordAt('s14', 'Scarcely'), 'pop'); add(wordAt('s14', 'than'), 'pop');
  add(DURV - 1.6, 'whoosh'); add(DURV - 0.8, 'ding');
  return ev.filter(e => e.t > 0 && e.t < DURV).sort((a, b) => a.t - b.t);
}
