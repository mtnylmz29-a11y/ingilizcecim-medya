// ingilizcecim.com · game-show motoru — lemo-opuscar "game-show" demosundan (frame_head.html, main_v1.js, main_b.js; MIT) uyarlandı.
// Korunanlar: el/txt/tf/op, easing E, chars/charsPop, measure, K paleti, 8 px mürekkep çizgisi (SO), sert ofset gölge, gtext telop,
// stripes/dots/raysEl setleri, burst, judge, banner, human() karakter yapısı, scene(t0,t1,build) sözleşmesi, card(), punch + flash.
// Değişenler: 1080×1920 dikey sahne, iki kollu insanlar (saç, kulaklık, atkı), Türkçe metin için Fredoka (Ğ/Ş/İ yaması tr.css).
const NS = 'http://www.w3.org/2000/svg';
const W = 1080, H = 1920, CX = 540, CY = 960;
function el(tag, attrs = {}, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function txt(parent, str, attrs) { const e = el('text', { 'xml:space': 'preserve', ...attrs }, parent); e.style.whiteSpace = 'pre'; e.textContent = str; return e; }
function tf(e, x = 0, y = 0, s = 1, r = 0, sy) { e.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(4)} ${(sy ?? s).toFixed(4)})`); }
function op(e, o) { e.setAttribute('opacity', Math.max(0, Math.min(1, o)).toFixed(3)); }
function show(e, v) { e.style.display = v ? '' : 'none'; }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const E = {
  out: p => 1 - Math.pow(1 - p, 3), in: p => p * p * p,
  io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  back: p => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
};
const popS = (t, t0, d = 0.3) => t < t0 ? 0 : E.back(seg(t, t0, t0 + d));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mctx = document.createElement('canvas').getContext('2d');
function measure(str, size, family = FR, weight = 700) { mctx.font = `${weight} ${size}px ${family}`; return mctx.measureText(str).width; }
const FR = "'Fredoka'";

const K = {
  ol: '#1B1B1B', white: '#FFFFFF', cream: '#FFF6E5', yellow: '#FFD23F', orange: '#FF8C42', red: '#FF5A5F',
  pink: '#FF8FB1', purple: '#6B4FBB', purpleD: '#46318F', teal: '#3FB8AF', tealD: '#2B8F88', blue: '#4D7CFE',
  navy: '#26264A', sky: '#8ED1FC', green: '#5BD68A', wood: '#C98A52', woodD: '#8E5530', gray: '#C3CAD9',
  skin: '#FFD1A8', lime: '#C6F16D',
};
const OW = 8;
const SO = { stroke: K.ol, 'stroke-width': OW, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };

// tempo ızgarası (zıplamalar, ezilmeler): 120 BPM
const B = 0.5;
const frac = t => ((t / B) % 1 + 1) % 1;
const hopY = (t, h = 20, ph = 0) => { const f = ((t / B + ph) % 1 + 1) % 1; return -h * 4 * f * (1 - f); };
const hitSq = (t, t0, amt = 0.15) => (t >= t0 && t < t0 + 0.35) ? 1 - amt * Math.exp(-(t - t0) * 14) * Math.cos((t - t0) * 30) : 1;

const EV = [], PUNCH = [], CUTS = [];
function ev(t, type) { if (t >= 0) EV.push({ t: +t.toFixed(3), type }); }
function punch(t, a = 0.02) { PUNCH.push([t, a]); }

function gtext(parent, s, x, y, size, o = {}) {
  return txt(parent, s, { x, y, 'font-size': size, 'font-family': o.family || FR, 'font-weight': o.weight || 700, fill: o.fill || K.white,
    stroke: o.stroke || K.ol, 'stroke-width': o.sw ?? size * 0.14, 'paint-order': 'stroke', 'stroke-linejoin': 'round', 'text-anchor': o.anchor || 'middle' });
}
function bg(p, col) { return el('rect', { x: -60, y: -60, width: W + 120, height: H + 120, fill: col }, p); }
function stripes(parent, col, w = 60, angle = -30) {
  const g = el('g', {}, parent); const inner = el('g', {}, g); let d = '';
  for (let x = -2200; x < 3400; x += w * 2) d += `M${x} -2200 h${w} v6000 h${-w} Z`;
  el('path', { d, fill: col }, inner); g.setAttribute('transform', `rotate(${angle} ${CX} ${CY})`);
  return { g, inner, w, angle };
}
function stripesAnim(s, t, v = 60) { s.inner.setAttribute('transform', `translate(${((t * v) % (s.w * 2)).toFixed(1)} 0)`); }
function dots(parent, col, step = 80, r = 11) {
  let d = '';
  for (let y = 0; y < H + 80; y += step) for (let x = ((y / step) % 2) * step / 2; x < W + 80; x += step) d += `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  return el('path', { d, fill: col }, parent);
}
function raysEl(parent, n, col) {
  const g = el('g', {}, parent);
  for (let i = 0; i < n; i += 2) { const a = i / n * Math.PI * 2, da = Math.PI / n; el('path', { d: `M0 0 L${Math.cos(a - da) * 2400} ${Math.sin(a - da) * 2400} L${Math.cos(a + da) * 2400} ${Math.sin(a + da) * 2400} Z`, fill: col }, g); }
  return g;
}
function starPath(n, r1, r2) { let d = ''; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? r2 : r1; d += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; } return d + 'Z'; }
function floor(p, col, y = 1330) { el('rect', { x: -60, y, width: W + 120, height: H - y + 60, fill: col }, p); el('line', { x1: -60, y1: y, x2: W + 60, y2: y, stroke: K.ol, 'stroke-width': 8 }, p); }
function burst(parent, x, y, t0, col = K.yellow, size = 1) {
  const g = el('g', {}, parent);
  const ring = el('circle', { cx: 0, cy: 0, r: 50, fill: 'none', stroke: K.white, 'stroke-width': 10 }, g);
  el('path', { d: starPath(8, 70, 28), fill: col, ...SO, 'stroke-width': 6 }, g);
  const lines = el('g', { stroke: K.ol, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; el('line', { x1: Math.cos(a) * 90, y1: Math.sin(a) * 90, x2: Math.cos(a) * 130, y2: Math.sin(a) * 130 }, lines); }
  op(g, 0);
  return t => { const p = (t - t0) / 0.3; if (p < 0 || p > 1) { op(g, 0); return; } op(g, 1 - p * p); tf(g, x, y, size * (0.55 + 0.7 * E.out(p)), p * 30); ring.setAttribute('r', 50 + 60 * p); ring.setAttribute('stroke-width', 10 * (1 - p)); };
}
function judge(parent, word, x, y, t0, col = K.pink, dur = 1.2, size = 120) {
  const g = el('g', {}, parent); gtext(g, word, 0, 0, size, { fill: col, sw: 18 }); op(g, 0);
  return t => { if (t < t0 || t > t0 + dur) { op(g, 0); return; } op(g, 1 - seg(t, t0 + dur - 0.2, t0 + dur)); tf(g, x, y - 20 * E.out(seg(t, t0, t0 + dur)), E.back(seg(t, t0, t0 + 0.25)), -6); };
}
// sol üst köşe çıkartması
function banner(parent, tag, name, col) {
  const g = el('g', {}, parent);
  const tw = measure(tag, 40), nw = measure(name, 52);
  const Wd = Math.max(tw, nw) + 64, Hh = 136;
  el('rect', { x: 10, y: 10, width: Wd, height: Hh, rx: 24, fill: K.ol }, g);
  el('rect', { x: 0, y: 0, width: Wd, height: Hh, rx: 24, fill: col, ...SO, 'stroke-width': 7 }, g);
  txt(g, tag, { x: 32, y: 52, 'font-size': 40, 'font-family': FR, 'font-weight': 700, fill: K.ol });
  gtext(g, name, 32, 112, 52, { anchor: 'start', sw: 11 });
  return { g };
}
function bannerAnim(b, t, t0, t1, x = 48, y = 262) {
  if (t < t0 || t >= t1) { op(b.g, 0); return; } op(b.g, 1);
  const pin = E.back(seg(t, t0, t0 + 0.35)), pout = E.in(seg(t, t1 - 0.2, t1));
  tf(b.g, lerp(-700, x, pin), y - 420 * pout, 1, lerp(-6, -1.5, pin));
}
// metni satırlara böl
function wrap(str, size, maxW) {
  const ws = str.split(' '), lines = []; let cur = '';
  for (const w of ws) { const c = cur ? cur + ' ' + w : w; if (measure(c, size) > maxW && cur) { lines.push(cur); cur = w; } else cur = c; }
  if (cur) lines.push(cur); return lines;
}
// renkli parçalı metin: [[metin, renk], …] tek satır
function richLine(p, parts, x, y, size, anchor = 'middle', base = K.ol) {
  const total = parts.reduce((a, [s]) => a + measure(s, size), 0);
  let cx = anchor === 'middle' ? x - total / 2 : x;
  const items = [];
  for (const [s, col, o = {}] of parts) {
    const w = measure(s, size);
    const e = o.outline ? gtext(p, s, cx, y, size, { anchor: 'start', fill: col, sw: size * 0.16 }) :
      txt(p, s, { x: cx, y, 'font-size': size, 'font-family': FR, 'font-weight': 700, fill: col || base });
    items.push({ e, x: cx, w, s }); cx += w;
  }
  return { items, total };
}
// krem kart (sert ofset gölge)
function cardBox(p, x, y, w, h, fill = K.cream, r = 36, sh = 14, sw = 8) {
  const g = el('g', {}, p);
  el('rect', { x: x + sh, y: y + sh, width: w, height: h, rx: r, fill: K.ol }, g);
  const m = el('rect', { x, y, width: w, height: h, rx: r, fill, ...SO, 'stroke-width': sw }, g);
  return { g, m };
}
// konuşma balonu
function bubble(p, lines, size, w, tailX, tailDir = 1, fill = K.white) {
  const g = el('g', {}, p); const lh = size * 1.22, h = lines.length * lh + 56;
  el('rect', { x: 12, y: 12, width: w, height: h, rx: 40, fill: K.ol }, g);
  el('path', { d: `M ${tailX - 34} ${h - 4} L ${tailX + tailDir * 10} ${h + 66} L ${tailX + 40} ${h - 4} Z`, fill, ...SO }, g);
  el('rect', { x: 0, y: 0, width: w, height: h, rx: 40, fill, ...SO }, g);
  el('rect', { x: tailX - 28, y: h - 14, width: 62, height: 12, fill }, g);
  return { g, h, lh };
}

// ———————— karakterler: lemo human() yapısı (gövde + yuvarlak kafa), iki kol, saç, aksesuar ————————
function person(parent, o) {
  const { shirt, hair = K.ol, long = false, acc = null, skin = K.skin, name = null, tagCol = K.ol } = o;
  const g = el('g', {}, parent), body = el('g', {}, g);
  const arms = [];
  const mkArm = () => { const a = el('g', {}, body); const aO = el('line', { stroke: K.ol, 'stroke-width': 42, 'stroke-linecap': 'round' }, a); const aI = el('line', { stroke: shirt, 'stroke-width': 28, 'stroke-linecap': 'round' }, a); const hand = el('circle', { r: 21, fill: skin, ...SO, 'stroke-width': 6 }, a); return { aO, aI, hand }; };
  const armBack = mkArm();
  for (const x of [-38, 38]) el('ellipse', { cx: x, cy: -6, rx: 34, ry: 15, fill: '#3A3F55', ...SO }, body);
  el('path', { d: 'M -86 -10 C -96 -100 -64 -160 0 -160 C 64 -160 96 -100 86 -10 C 70 6 -70 6 -86 -10 Z', fill: shirt, ...SO }, body);
  el('path', { d: 'M -30 -158 L 0 -118 L 30 -158', fill: K.white, ...SO, 'stroke-width': 6 }, body);
  if (acc === 'scarf') {
    el('path', { d: 'M -62 -166 Q 0 -128 62 -166 L 58 -136 Q 0 -100 -58 -136 Z', fill: K.red, ...SO, 'stroke-width': 6 }, body);
    el('path', { d: 'M 22 -128 L 44 -60 L 12 -56 L 2 -120 Z', fill: K.red, ...SO, 'stroke-width': 6 }, body);
    for (const y of [-80, -66]) el('line', { x1: 14, y1: y, x2: 40, y2: y - 2, stroke: K.ol, 'stroke-width': 4 }, body);
  }
  const head = el('g', {}, body);
  if (long) el('path', { d: 'M -82 -250 C -100 -170 -96 -130 -70 -120 L 70 -120 C 96 -130 100 -170 82 -250 Z', fill: hair, ...SO, 'stroke-width': 7 }, head);
  el('circle', { cx: 0, cy: -232, r: 76, fill: skin, ...SO }, head);
  el('path', { d: long ? 'M -80 -230 C -88 -330 88 -330 80 -230 C 60 -262 10 -272 -10 -258 C -40 -270 -66 -258 -80 -230 Z' : 'M -78 -236 C -84 -320 84 -320 78 -236 C 50 -270 -40 -276 -78 -236 Z', fill: hair }, head);
  if (acc === 'headphones') {
    el('path', { d: 'M -80 -236 C -86 -340 86 -340 80 -236', fill: 'none', stroke: K.ol, 'stroke-width': 14, 'stroke-linecap': 'round' }, head);
    el('path', { d: 'M -80 -236 C -86 -340 86 -340 80 -236', fill: 'none', stroke: K.yellow, 'stroke-width': 6, 'stroke-linecap': 'round' }, head);
    for (const sx of [-1, 1]) el('rect', { x: sx * 82 - 18, y: -262, width: 36, height: 58, rx: 14, fill: K.yellow, ...SO, 'stroke-width': 6 }, head);
  }
  const eyes = el('g', {}, head);
  for (const x of [-28, 28]) { el('ellipse', { cx: x, cy: -236, rx: 9, ry: 12, fill: K.ol }, eyes); el('circle', { cx: x + 3, cy: -240, r: 3, fill: K.white }, eyes); }
  const blinkE = el('path', { d: 'M -38 -236 Q -28 -228 -18 -236 M 18 -236 Q 28 -228 38 -236', fill: 'none', stroke: K.ol, 'stroke-width': 6, 'stroke-linecap': 'round' }, head);
  const brows = el('path', { d: 'M -40 -262 Q -28 -268 -16 -262 M 16 -262 Q 28 -268 40 -262', fill: 'none', stroke: K.ol, 'stroke-width': 6, 'stroke-linecap': 'round' }, head);
  for (const x of [-50, 50]) el('ellipse', { cx: x, cy: -206, rx: 13, ry: 7, fill: K.pink, opacity: .7 }, head);
  const mC = el('path', { d: 'M -16 -196 Q 0 -184 16 -196', fill: 'none', stroke: K.ol, 'stroke-width': 6, 'stroke-linecap': 'round' }, head);
  const mO = el('g', {}, head); el('ellipse', { cx: 0, cy: -192, rx: 14, ry: 15, fill: K.ol }, mO); el('ellipse', { cx: 0, cy: -184, rx: 8, ry: 5, fill: K.red }, mO);
  const mF = el('path', { d: 'M -14 -192 L 14 -192', fill: 'none', stroke: K.ol, 'stroke-width': 6, 'stroke-linecap': 'round' }, head); // düşünceli
  const armFront = mkArm();
  const prop = el('g', {}, g);
  let tag = null;
  if (name) { tag = el('g', {}, g); const w = measure(name, 34) + 40; el('rect', { x: -w / 2, y: 20, width: w, height: 52, rx: 26, fill: tagCol, stroke: K.white, 'stroke-width': 4 }, tag); txt(tag, name, { x: 0, y: 58, 'font-size': 34, 'font-family': FR, 'font-weight': 700, fill: K.white, 'text-anchor': 'middle' }); }
  const c = { g, body, head, eyes, blinkE, brows, mC, mO, mF, armBack, armFront, prop, tag };
  setArm(c.armBack, -70, -130, -96, -40); setArm(c.armFront, 70, -130, 96, -40); face(c, {});
  return c;
}
function setArm(a, x1, y1, x2, y2) { for (const l of [a.aO, a.aI]) { l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2); } a.hand.setAttribute('cx', x2); a.hand.setAttribute('cy', y2); }
function face(c, { talk = false, blink = false, think = false, brow = 0, sq = 1, lean = 0, tilt = 0 }) {
  show(c.mO, talk); show(c.mC, !talk && !think); show(c.mF, !talk && think);
  show(c.eyes, !blink); show(c.blinkE, blink);
  c.brows.setAttribute('transform', `translate(0 ${-brow * 8})`);
  c.head.setAttribute('transform', `rotate(${tilt} 0 -160)`);
  c.body.setAttribute('transform', `rotate(${lean}) scale(${(1 / Math.sqrt(sq)).toFixed(3)} ${sq.toFixed(3)})`);
}
// konuşma: kelime zamanlarından ağız aç/kapa (saf t fonksiyonu)
function talking(line, t) { if (!line || t < line.t0 || t > line.t1) return false; const k = line.kelimeler || []; for (const w of k) if (t >= w.t0 && t < w.t1) return ((t - w.t0) * 9) % 1 < 0.6; return false; }
const blinkAt = (t, seed = 0) => ((t + seed * 1.7) % 3.4) < 0.12;

// ———————— sahne sözleşmesi ————————
let world, cam, flash, fade;
const scenes = [];
function scene(t0, t1, build) { const g = el('g', {}, world); const s = { g, t0, t1, fx: [] }; s.update = build(g, s) || (() => {}); scenes.push(s); return s; }
// tur kartı (1 ölçü)
function roundCard(t0, t1, num, name, col, col2, icon) {
  CUTS.push(t0); ev(t0, 'whoosh'); ev(t0 + 0.25, 'pop'); punch(t0 + 0.25, 0.03);
  scene(t0, t1, g => {
    bg(g, col); const st = stripes(g, col2, 70, -25);
    const panel = el('g', {}, g);
    el('rect', { x: -440 + 14, y: -260 + 14, width: 880, height: 520, rx: 50, fill: K.ol }, panel);
    el('rect', { x: -440, y: -260, width: 880, height: 520, rx: 50, fill: K.cream, ...SO, 'stroke-width': 10 }, panel);
    const tagw = measure(num, 56) + 70;
    el('rect', { x: -tagw / 2, y: -305, width: tagw, height: 90, rx: 45, fill: col, ...SO }, panel);
    gtext(panel, num, 0, -242, 56, { sw: 11 });
    const nsz = Math.min(170, 170 * 720 / measure(name, 170));
    gtext(panel, name, 0, 60, nsz, { fill: col, sw: nsz * 0.12 });
    const ic = el('g', {}, panel); if (icon) icon(ic);
    return t => {
      const pin = E.back(seg(t, t0, t0 + 0.25)), pout = E.in(seg(t, t1 - 0.18, t1));
      tf(panel, lerp(1700, CX, pin) - 1700 * pout, 900, 1 + 0.03 * Math.exp(-frac(t) * 7), lerp(8, -2, pin));
      ic.setAttribute('transform', `translate(0 ${170 + hopY(t, 22)})`);
      stripesAnim(st, t, 300);
    };
  });
}
