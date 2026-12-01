// ingilizcecim.com · Had I known… — stil: stickman (kalın çizgili çöp adamlar, sıcak kâğıt zemin, barışçıl yüzler)
import { clamp, lerp, seg, ss, back, TAU } from '/core/lib.js';
const W = 1080, H = 1920, GY = 1330;
const c = document.getElementById('c'), g = c.getContext('2d');
const KAPAK = /kapak=1/.test(location.search);
const F = `'Fredoka'`;
const INK = '#1f2233', PAPER = '#fff4df', NAVY = '#13235B', CORAL = '#FF5A4E', GOLD = '#ffb43a', GREEN = '#2fb36b', SKY = '#cfe8ff', MINT = '#d6f5e3', ROSE = '#ffd9d3', SAND = '#f1dfb9';
let Z = null; const L = {};
const T0 = id => L[id].t0, T1 = id => L[id].t1;
const on12 = t => Math.floor(t * 12) / 12;

// ---------- primitives ----------
function line(pts, lw = 8, col = INK) { g.save(); g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); g.stroke(); g.restore(); }
function curve(a, ctl, b, lw = 8, col = INK) { g.save(); g.lineWidth = lw; g.lineCap = 'round'; g.strokeStyle = col; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...ctl, ...b); g.stroke(); g.restore(); }
function box(x, y, w, h, fill, r = 26, lw = 7, col = INK) { g.save(); g.fillStyle = fill; g.lineWidth = lw; g.strokeStyle = col; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); if (lw) g.stroke(); g.restore(); }
function circ(x, y, r, fill, lw = 7, col = INK) { g.save(); g.fillStyle = fill; g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (lw) g.stroke(); g.restore(); }
function txt(s, x, y, size, col = INK, { wt = '700', align = 'center', ow = 0, oc = PAPER, a = 1 } = {}) {
  g.save(); g.globalAlpha = a; g.font = `${wt} ${size}px ${F}`; g.textAlign = align; g.textBaseline = 'middle';
  if (ow) { g.lineWidth = ow; g.lineJoin = 'round'; g.strokeStyle = oc; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
function tw(s, size, wt = '700') { g.save(); g.font = `${wt} ${size}px ${F}`; const w = g.measureText(s).width; g.restore(); return w; }
function pop(x, y, k, fn) { if (k <= 0) return; g.save(); g.translate(x, y); const s = back(Math.min(k, 1), .5); g.scale(s, s); fn(); g.restore(); }

// ---------- stick figure ----------
// y = ayak hizası. arm açıları: 0 aşağı, PI yukarı; dışa doğru.
function stick(x, y, s, t, o = {}) {
  const { head = NAVY, aL = .25, aR = .25, mouth = 0, face = 1, jump = 0, walk = 0, look = 0, smile = .8, brow = 0, body = INK, tilt = 0, blink = true } = o;
  const tt = on12(t), br = Math.sin(tt * 2.4) * 3 * s;
  g.save(); g.translate(x, y - jump); g.scale(face * s, s); g.rotate(tilt);
  const lw = 11, hip = [0, -170], sh = [0, -260 + br / s];
  const ph = walk ? Math.sin(t * 9) : 0;
  line([hip, [-34 - ph * 30, -88], [-40 - ph * 54, -2]], lw, body);
  line([hip, [34 + ph * 30, -88], [40 + ph * 54, -2]], lw, body);
  line([[hip[0], hip[1]], [sh[0], sh[1]]], lw, body);
  for (const side of [-1, 1]) {
    const a = side < 0 ? aL : aR, L1 = 150;
    const hx = sh[0] + side * Math.sin(a) * L1, hy = sh[1] + Math.cos(a) * L1;
    curve(sh, [sh[0] + side * Math.sin(a) * L1 * .5 + side * 14, sh[1] + Math.cos(a) * L1 * .5 + 8], [hx, hy], lw, body);
    circ(hx, hy, 9, body, 0);
  }
  // kafa
  const hc = [0, -330 + br / s];
  circ(hc[0], hc[1], 66, head, 8, INK);
  // yüz (açık renk)
  const fc = head === NAVY ? PAPER : PAPER;
  const eyeY = hc[1] - 6, ex = 24;
  const bl = blink && (t % 3.3) > 3.2;
  for (const sx of [-1, 1]) {
    if (bl) line([[sx * ex - 9 + look * 6, eyeY], [sx * ex + 9 + look * 6, eyeY]], 5, fc);
    else circ(sx * ex + look * 6, eyeY, 7, fc, 0);
    if (brow) line([[sx * ex - 11, eyeY - 20 - brow * 4 * sx], [sx * ex + 11, eyeY - 20 + brow * 4 * sx]], 5, fc);
  }
  const my = hc[1] + 26;
  if (mouth > .08) { g.save(); g.fillStyle = fc; g.beginPath(); g.ellipse(look * 5, my, 15, 6 + mouth * 14, 0, 0, TAU); g.fill(); g.restore(); }
  else curve([-16 + look * 5, my - 4], [look * 5, my - 4 + smile * 22], [16 + look * 5, my - 4], 5, fc);
  g.restore();
}
function talk(t, ids) {
  for (const id of ids) { const l = L[id]; if (!l || t < l.t0 || t > l.t1) continue;
    for (const k of (l.kelimeler || [])) if (t >= k.t0 && t <= k.t1) { const u = (t - k.t0) / Math.max(.08, k.t1 - k.t0); return .25 + .6 * Math.abs(Math.sin(on12(u) * TAU)); }
    return .3; }
  return 0;
}

// ---------- props & world ----------
function world(kind = 'room') {
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  g.fillStyle = SAND; g.fillRect(0, GY, W, H - GY);
  line([[0, GY], [W, GY]], 8);
  if (kind === 'room') { box(430, 930, 220, 230, SKY, 14); line([[540, 930], [540, 1160]], 6); line([[430, 1045], [650, 1045]], 6); }
  if (kind === 'street') { for (const [bx, bh] of [[40, 520], [260, 420], [800, 500]]) { box(bx, GY - bh, 190, bh, [SKY, ROSE, MINT][(bx / 40 | 0) % 3], 10); for (let i = 0; i < 4; i++) box(bx + 36, GY - bh + 50 + i * 100, 50, 56, PAPER, 8, 5); } }
  if (kind === 'class') { box(430, 930, 220, 230, MINT, 14); line([[430, 1000], [650, 1000]], 6); }
}
function phone(x, y, s = 1, ring = 0) { g.save(); g.translate(x, y); g.rotate(ring ? Math.sin(ring * 30) * .12 : 0); g.scale(s, s); box(-36, -64, 72, 128, '#fff', 14, 7); circ(0, 40, 6, INK, 0); g.restore(); }
function bus(x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); box(-190, -190, 380, 190, GOLD, 24, 8); for (let i = 0; i < 4; i++) box(-160 + i * 80, -160, 60, 62, SKY, 8, 5); circ(-110, 0, 34, INK, 0); circ(110, 0, 34, INK, 0); circ(-110, 0, 12, PAPER, 0); circ(110, 0, 12, PAPER, 0); g.restore(); }
function sheet(x, y, w, h, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); box(-w / 2, -h / 2, w, h, '#fff', 8, 6); for (let i = 0; i < 4; i++) line([[-w / 2 + 22, -h / 2 + 30 + i * 26], [w / 2 - 22 - (i % 2) * 40, -h / 2 + 30 + i * 26]], 5, '#b9b2a2'); g.restore(); }

// ---------- chips (kelime kutuları) ----------
function chip(s, x, y, col, size = 70, k = 1, tcol = INK, strike = 0, a = 1) {
  const w = tw(s, size) + 56;
  if (k <= 0) return w;
  g.save(); g.globalAlpha = a; g.translate(x + w / 2, y); const sc = back(Math.min(k, 1), .5); g.scale(sc, sc);
  box(-w / 2, -size * .8, w, size * 1.6, col, 24, 7);
  txt(s, 0, 3, size, tcol);
  if (strike > 0) line([[-w / 2 + 14, 0], [-w / 2 + 14 + (w - 28) * strike, 0]], 10, CORAL);
  g.restore(); return w;
}
function row(items, y, size, t0, t, gap = 22) { // items: {s,col,tcol}
  const ws = items.map(i => tw(i.s, size) + 56), tot = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let x = (W - tot) / 2; items.forEach((it, i) => { chip(it.s, x, y, it.col, size, seg(t, t0 + i * .22, t0 + i * .22 + .3), it.tcol || INK); x += ws[i] + gap; });
}
function sentBar(parts, y, size, k) { // parts [[s,col]]
  if (k <= 0) return; const w = parts.reduce((a, p) => a + tw(p[0], size), 0), bw = w + 80, bh = size * 1.9;
  g.save(); g.translate(W / 2, y + bh / 2); const sc = back(Math.min(k, 1), .5); g.scale(sc, sc);
  box(-bw / 2, -bh / 2, bw, bh, NAVY, 28, 7); g.restore();
  if (k < .6) return; let x = W / 2 - w / 2; for (const [s, col] of parts) { txt(s, x, y + bh / 2 + 3, size, col, { align: 'left' }); x += tw(s, size); }
}

// ---------- caption ----------
function caption(t) {
  let cp = null; for (const l of Z.satirlar) if (t >= l.t0 - .05 && t <= l.t1 + .4) cp = l;
  if (!cp) return;
  const words = cp.metin.split(/ +/), size = 50, maxW = 860, lh = 64;
  g.save(); g.font = `700 ${size}px ${F}`;
  const lines = []; let ln = [];
  for (const w of words) { const test = [...ln, w].join(' '); if (g.measureText(test).width > maxW && ln.length) { lines.push(ln); ln = [w]; } else ln.push(w); }
  if (ln.length) lines.push(ln);
  const kw = cp.kelimeler || [], y0 = 1450 - (lines.length - 1) * lh;
  const bw = Math.max(...lines.map(l => g.measureText(l.join(' ')).width)) + 70, bh = lines.length * lh + 36;
  g.fillStyle = 'rgba(31,34,51,.92)'; g.beginPath(); g.roundRect(W / 2 - bw / 2, y0 - lh / 2 - 12, bw, bh, 28); g.fill();
  let wi = 0;
  lines.forEach((l, li) => {
    const full = l.join(' '), lw_ = g.measureText(full).width; let x = W / 2 - lw_ / 2; const y = y0 + li * lh;
    for (const w of l) {
      const tw0 = (kw.length === words.length && kw[wi]) ? kw[wi].t0 : cp.t0 + (cp.t1 - cp.t0) * wi / words.length, shown = t >= tw0 - .08 || t > cp.t1;
      const clean = w.replace(/[.,?!;:']/g, '').toLowerCase();
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.globalAlpha = shown ? 1 : 0; g.fillStyle = (clean === 'had' || clean === "had'i") ? GOLD : '#fff';
      g.fillText(w, x, y); x += g.measureText(w + ' ').width; wi++;
    }
  });
  g.restore();
}

// ---------- scenes ----------
const ALI = { head: NAVY }, ECE = { head: CORAL };
function sHook(t) {
  world('room');
  const ring = t < 1.6 ? t : 0;
  txt('IF YOK…', 540, 360, 110, NAVY, { a: seg(t, .1, .4) });
  const k = seg(t, .5, .9); if (k > 0) { chip('IF', 360, 500, ROSE, 84, k); line([[372, 500], [372 + (tw('IF', 84) + 28) * ss(seg(t, 1.0, 1.4)), 500]], 12, CORAL); }
  pop(780, 500, seg(t, 1.6, 2.0), () => txt('ama koşul var!', 0, 0, 62, CORAL));
  stick(300, GY, .95, t, { ...ALI, aL: 2.5, aR: .3, mouth: talk(t, ['s01']), look: .5, brow: 0 });
  stick(790, GY, .95, t, { ...ECE, aL: .3, aR: .2, face: -1, look: .5 });
  phone(540, 1240, 1.1, ring);
  const k2 = seg(t, T0('s02') - .1, T0('s02') + .3);
  sentBar([['Had', GOLD], [' I known,', '#fff']], 620, 60, k2);
  if (k2 > 0) sentBar([['I would have called you.', '#fff']], 750, 54, seg(t, T0('s02') + .5, T0('s02') + .9));
}
function sNormal(t, s0) {
  world('room');
  const t3 = T0('s03'), t4 = T0('s04'), t5 = T0('s05'), sw = seg(t, t5 + .3, t5 + 1.6);
  txt('NORMAL HÂLİ', 540, 330, 54, NAVY, { a: seg(t, s0, s0 + .3) });
  const size = 78, gap = 24, base = [{ s: 'If', c: ROSE }, { s: 'I', c: SKY }, { s: 'had', c: GOLD }, { s: 'known,', c: MINT }];
  const ws = base.map(b => tw(b.s, size) + 56), tot = ws.reduce((a, b) => a + b, 0) + gap * 3;
  let x0 = (W - tot) / 2; const pos = []; let x = x0; for (const w of ws) { pos.push(x); x += w + gap; }
  // sonuç: [had][I][known,]  → x konumları yeniden hesapla (If çıkar)
  const ws2 = [tw('Had', size) + 56, ws[1], ws[3]], tot2 = ws2.reduce((a, b) => a + b, 0) + gap * 2; let xx = (W - tot2) / 2; const pos2 = [];
  for (const w of ws2) { pos2.push(xx); xx += w + gap; }
  const kIn = seg(t, t4 - .1, t4 + .5);
  if (kIn > 0) {
    // If: solmaya
    const ifA = 1 - ss(seg(t, t5 + .2, t5 + .9));
    if (ifA > .01) chip('If', pos[0], 640, base[0].c, size, kIn, INK, ss(seg(t, t5 + .1, t5 + .6)), ifA);
    // had: öne
    const hx = lerp(pos[2], pos2[0], ss(sw)), hLabel = sw > .5 ? 'Had' : 'had';
    chip(hLabel, hx, 640, GOLD, size, kIn);
    chip('I', lerp(pos[1], pos2[1], ss(sw)), 640, SKY, size, kIn);
    chip('known,', lerp(pos[3], pos2[2], ss(sw)), 640, MINT, size, kIn);
  }
  pop(540, 900, seg(t, t5 + 1.4, t5 + 1.8), () => txt('if yok → had öne', 0, 0, 60, CORAL));
  stick(270, GY, .9, t, { ...ALI, aL: .3, aR: 2.4, mouth: talk(t, ['s03', 's05']), look: .4 });
  stick(810, GY, .9, t, { ...ECE, face: -1, aL: .3, aR: .25, smile: 1, look: .4 });
  if (kIn > 0) sentBar([['I would have called you.', '#fff']], 730, 52, seg(t, t4 + .6, t4 + 1.0));
}
function sFormula(t, s0) {
  world('plain');
  const t6 = T0('s06'), t7 = T0('s07');
  txt('FORMÜL', 540, 330, 56, NAVY, { a: seg(t, s0, s0 + .3) });
  row([{ s: 'Had', col: GOLD }, { s: 'özne', col: SKY }, { s: 'V3', col: MINT }], 430, 76, t6 + .2, t);
  pop(540, 560, seg(t, t6 + 2.2, t6 + 2.6), () => { txt('→  would have + V3', 0, 0, 62, CORAL); });
  // geçmiş okları
  const k = seg(t, t6 + 3.0, t6 + 3.5); if (k > 0) { line([[760, 640], [760 - 420 * k, 640]], 9, NAVY); line([[760 - 420 * k + 24, 640 - 20], [760 - 420 * k, 640], [760 - 420 * k + 24, 640 + 20]], 9, NAVY); txt('geçmiş', 560, 690, 44, NAVY, { a: k }); }
  stick(240, GY, .9, t, { ...ALI, aL: .3, aR: 2.6, mouth: talk(t, ['s06']), look: .4 });
  stick(840, GY, .9, t, { ...ECE, face: -1, aL: 2.2, aR: .3, mouth: talk(t, ['s07']) * .5, smile: 1, look: .4, jump: t > T0('s07') + 3 ? Math.abs(Math.sin(t * 7)) * 10 : 0 });
  sheet(930, 1010, 100, 130, -.12);
  const ks = seg(t, t7 - .1, t7 + .3);
  sentBar([['Had', GOLD], [' she studied harder,', '#fff']], 750, 50, ks);
  sentBar([['she would have passed.', '#fff']], 860, 50, seg(t, t7 + .6, t7 + 1.0));
}
function sNeg(t, s0) {
  world('street');
  const t8 = T0('s08'), t9 = T0('s09');
  txt('OLUMSUZ', 540, 330, 56, NAVY, { a: seg(t, s0, s0 + .3) });
  row([{ s: 'Had', col: GOLD }, { s: 'I', col: SKY }, { s: 'not', col: ROSE }, { s: 'known', col: MINT }], 440, 70, t8 + .3, t, 16);
  pop(540, 560, seg(t, t8 + 2.6, t8 + 3.0), () => txt('not özneden SONRA', 0, 0, 56, CORAL));
  const run = seg(t, t9, t9 + 3.2), bx = lerp(1250, 800, ss(seg(t, t9 + 1.2, t9 + 3.4)));
  bus(bx, GY, 1.0);
  const px = lerp(180, 640, ss(run));
  stick(px, GY, .95, t, { ...ALI, aL: 1.6, aR: .6, mouth: .2, walk: run > 0 && run < 1 ? 1 : 0, look: .5, smile: .9 });
  const ks = seg(t, t9 - .1, t9 + .3);
  sentBar([['Had', GOLD], [' he not hurried,', '#fff']], 640, 52, ks);
  sentBar([['he would have missed the bus.', '#fff']], 760, 50, seg(t, t9 + .8, t9 + 1.2));
}
function sFormal(t, s0) {
  world('plain');
  const t10 = T0('s10'), t11 = T0('s11');
  const k1 = seg(t, t10, t10 + .4);
  pop(540, 360, k1, () => { box(-330, -60, 660, 120, MINT, 28); txt('resmî · yazılı dil', 0, 4, 62, INK); });
  const k2 = seg(t, t11 + .2, t11 + .7);
  if (k2 > 0) { g.save(); g.translate(540, 700); const sc = back(Math.min(k2, 1), .5); g.scale(sc, sc); box(-420, -150, 840, 300, '#fff', 24, 8); txt('___ I known the answer,', 0, -62, 54, INK); txt('I would have told you.', 0, -4, 54, INK);
    const op = ['If', 'Had', 'Did'], ox = -270; op.forEach((o, i) => { const sel = i === 1 && t > T1('s11') - 1.2; box(ox + i * 270 - 110, 50, 220, 70, sel ? GOLD : PAPER, 18, 6); txt(o, ox + i * 270, 88, 44, INK); if (sel) txt('✓', ox + i * 270 + 90, 56, 40, GREEN); }); g.restore(); }
  stick(240, GY, .9, t, { ...ALI, aL: .3, aR: .3, mouth: talk(t, ['s10', 's11']), look: .4 });
  stick(840, GY, .9, t, { ...ECE, face: -1, aL: .25, aR: 2.4, smile: 1, look: .4 });
}
function sEnd(t, s0) {
  world('room');
  const t12 = T0('s12');
  txt('Had I known', 540, 400, 100, NAVY, { a: seg(t, s0, s0 + .4) });
  txt('= If I had known', 540, 530, 64, CORAL, { a: seg(t, t12 + 1.2, t12 + 1.7) });
  stick(300, GY, .9, t, { ...ALI, aL: 2.6, aR: .3, mouth: talk(t, ['s12']), look: .4 });
  stick(780, GY, .9, t, { ...ECE, face: -1, aL: .3, aR: 2.6, smile: 1, look: .4, jump: Math.abs(Math.sin(t * 6)) * 12 * seg(t, t12 + 2, t12 + 2.4) });
  const e = seg(t, T1('s12') + .3, T1('s12') + .7);
  pop(540, 760, e, () => { box(-400, -70, 800, 140, NAVY, 30); txt('ingilizcecim.com', 0, 5, 82, GOLD); });
}
let SC = [];
function buildScenes() { SC = [[sHook, 0], [sNormal, T0('s03') - .25], [sFormula, T0('s06') - .3], [sNeg, T0('s08') - .3], [sFormal, T0('s10') - .3], [sEnd, T0('s12') - .3]]; }
function sceneAt(t) { let i = 0; for (let j = 0; j < SC.length; j++) if (t >= SC[j][1]) i = j; return i; }
function wipe(k) { g.fillStyle = NAVY; const x = lerp(-W, W * 1.1, k); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + W * .8, 0); g.lineTo(x + W * .5, H); g.lineTo(x - W * .3, H); g.closePath(); g.fill(); }
function cover(t) {
  world('room');
  g.save(); g.translate(540, GY); g.scale(1.3, 1.3); g.translate(-540, -GY);
  stick(300, GY, 1.0, t, { ...ALI, aL: 2.5, aR: .3, mouth: .4, look: .5 });
  stick(790, GY, 1.0, t, { ...ECE, face: -1, aL: .3, aR: .2, look: .5 });
  phone(540, 1240, 1.2, 0); g.restore();
  box(60, 330, 960, 90, NAVY, 28); txt('DİLBİLGİSİ · YDT / YDS', 540, 378, 48, GOLD);
  box(60, 450, 960, 330, '#fff', 36, 8); txt('HAD I KNOWN…', 540, 560, 110, NAVY); txt('If yok, koşul var!', 540, 690, 70, CORAL);
}
window.render = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  if (!Z) return;
  if (KAPAK) { cover(t); return; }
  const i = sceneAt(t), [f, s] = SC[i];
  if (i > 0 && t < s + .6) { const k = seg(t, s, s + .6); if (k < .5) SC[i - 1][0](Math.min(t, s), SC[i - 1][1]); else f(t, s); wipe(k); } else f(t, s);
  caption(t);
};
(async () => {
  Z = await (await fetch('ses/zaman.json')).json(); Z.satirlar.forEach(l => L[l.id] = l);
  await Promise.all([document.fonts.load(`700 64px ${F}`, 'ğşİıçüöÜÇŞĞ'), document.fonts.load(`600 46px ${F}`, 'ğşİıçüöÜÇŞĞ')]);
  await document.fonts.ready; buildScenes();
  const endT = T1('s12') + .8; window.DUR = Math.max(Z.dur, endT + 2.2);
  const e = [{ t: .6, type: 'pop' }, { t: 1.0, type: 'click' }, { t: 1.6, type: 'pop' }, { t: T0('s05') + .3, type: 'click' }, { t: T0('s05') + 1.4, type: 'ding' }, { t: T0('s06') + .2, type: 'pop' }, { t: T0('s06') + 2.2, type: 'pop' }, { t: T0('s08') + .3, type: 'pop' }, { t: T0('s08') + 2.6, type: 'ding' }, { t: T0('s11') + .2, type: 'pop' }, { t: T1('s11') - 1.2, type: 'ding' }, { t: endT - .4, type: 'pop' }];
  for (let i = 1; i < SC.length; i++) e.push({ t: SC[i][1], type: 'whoosh' });
  window.EV = e.filter(x => x.t > 0).sort((a, b) => a.t - b.t); window.READY = true;
})();
