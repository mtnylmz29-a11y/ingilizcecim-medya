// Comic History Cartoon engine pieces for a 1080×1920 film: paper texture, numbers in lining figures, paper props
// (scissors, slips, patches, tape, stamps), slap marks. Adapted from lemo-opuscar styles/comic-history/demo (MIT).
const W = 1080, H = 1920;
const C = {
  paper: '#F1E8D2', ink: '#2B2219', slip: '#F3EAD6', caption: '#F5E9C4', table: '#7B6A57', page: '#EFE6D0',
  sea: '#A6CCD3', seaDeep: '#86B5C2', red: '#C8463A', brass: '#D9B158',
  europe: '#A9BF8A', africa: '#E2C27C', asia: '#DC9C7F',
  oldR: '#69727F', newR: '#3F86C9',
  // role colour code (the whole film): subject navy, verb grey, intensifier orange, comparative blue, compared green, change = yellow glow
  subj: '#2F4C80', verb: '#7C8189', intf: '#E0782A', comp: '#3C84C6', than: '#4C9659', glow: '#F6D24A',
};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
const EASE = {
  lin: u => u,
  io: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
  o: u => 1 - Math.pow(1 - u, 3),
  i: u => u * u * u,
  back: u => { const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); },
  el: u => u >= 1 ? 1 : 1 - Math.exp(-5.5 * u) * Math.cos(u * Math.PI * 3.1),
};
function K(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1], u = EASE[e || 'io'](clamp((t - t0) / Math.max(t1 - t0, 1e-6), 0, 1));
      return Array.isArray(v0) ? v0.map((a, j) => lerp(a, v1[j], u)) : lerp(v0, v1, u);
    }
  }
  return keys[keys.length - 1][1];
}
const wob = (t, t0, amp, f = 5, d = 7) => t < t0 ? 0 : amp * Math.exp(-(t - t0) * d) * Math.sin(2 * Math.PI * f * (t - t0));
const prog = (t, t0, d) => clamp((t - t0) / d, 0, 1);
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const D2R = Math.PI / 180;
const twos = t => Math.floor(t * 12 + 1e-6) / 12;          // paper props move on twos (12 drawings a second)
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);

function makePaper(w, h, seed) {
  const c = canvas(w, h), g = c.getContext('2d'), r = rng(seed), A = w * h / (1920 * 1080);
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900 * A; i++) {
    const x = r() * w, y = r() * h, rad = 20 + r() * 150, v = r() < .5 ? 0 : 255;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${v},${v},${v},${0.03 + r() * 0.03})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 6000 * A; i++) {
    const x = r() * w, y = r() * h, a = r() * Math.PI * 2, l = 4 + r() * 20, v = r() < .55 ? 40 : 230;
    g.strokeStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.07})`; g.lineWidth = 0.6 + r() * 0.9;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * l * .5, y + Math.sin(a + 1) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const n = (r() - .5) * 22; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
  g.putImageData(d, 0, 0);
  return c;
}
let TEX;   // one shared paper texture, overlaid at ~55 %
function paperOver(g, x, y, w, h, a = .55) { g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = a; g.drawImage(TEX, (x * 7) % 600, (y * 3) % 600, w, h, x, y, w, h); g.restore(); }

// numbers: lining figures (Old Standard) inside any other face
const NUM_RE = /\d+(?:[.–]\d+)*/g;
function numFont(base) {
  const m = base.match(/(\d+(?:\.\d+)?)px\s+(.+)$/); if (!m) return base;
  const size = +m[1], bold = /\b(600|700|bold)\b/.test(base) || /Lilita/.test(m[2]);
  return `${Math.round(size * 0.92)}px ${bold ? 'OldStdB' : 'OldStd'}`;
}
function textRuns(text) { const out = []; let i = 0; for (const m of text.matchAll(NUM_RE)) { if (m.index > i) out.push([text.slice(i, m.index), 0]); out.push([m[0], 1]); i = m.index + m[0].length; } if (i < text.length) out.push([text.slice(i), 0]); return out; }
function measureMixed(g, text, base) { const nf = numFont(base); let w = 0; for (const [t, n] of textRuns(text)) { g.font = n ? nf : base; w += g.measureText(t).width; } g.font = base; return w; }
function fillMixed(g, text, x, y, base, align = 'left') {
  const nf = numFont(base), w = measureMixed(g, text, base), a0 = g.textAlign;
  let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  g.textAlign = 'left';
  for (const [t, n] of textRuns(text)) { g.font = n ? nf : base; g.fillText(t, cx, y); cx += g.measureText(t).width; }
  g.font = base; g.textAlign = a0; return w;
}
function spaced(g, text, x, y, sp) {
  const ch = [...text], w = ch.map(c => g.measureText(c).width), tot = w.reduce((a, b) => a + b, 0) + sp * (ch.length - 1);
  let cx = x - tot / 2; ch.forEach((c, i) => { g.fillText(c, cx, y); cx += w[i] + sp; });
  return tot;
}
// rich text: [[text, colour], …] on one baseline; returns width
function richW(g, runs, font) { g.font = font; return runs.reduce((a, [t]) => a + measureMixed(g, t, font), 0); }
function richFill(g, runs, x, y, font, align = 'left') {
  const w = richW(g, runs, font); let cx = align === 'center' ? x - w / 2 : x;
  for (const [t, col] of runs) { g.fillStyle = col || C.ink; cx += fillMixed(g, t, cx, y, font); }
  return w;
}

// ---------------------------------------------------------------- paper props
function cardStroke(g, path, fill, w = 7) { g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = C.paper; g.stroke(path); g.fillStyle = fill; g.fill(path); }
function brass(g, x, y, r) {
  const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
  gr.addColorStop(0, '#FFF1BF'); gr.addColorStop(.35, C.brass); gr.addColorStop(1, '#7A5A1E');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(60,40,10,.55)'; g.lineWidth = 1; g.stroke();
}
function shadowOn(g, h = 0, z = 1) {   // height is shadow: glued = thin edge shadow, held up = big soft offset shadow
  g.shadowColor = `rgba(30,20,10,${0.42 - 0.12 * h})`; g.shadowBlur = (3 + 26 * h) * z; g.shadowOffsetX = (3 + 30 * h) * z; g.shadowOffsetY = (4 + 40 * h) * z;
}
function shadowOff(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; }
function scissors(g, x, y, ang, open, h = 0.6) {
  g.save(); g.translate(x, y); g.rotate(ang);
  for (const sgn of [-1, 1]) {
    g.save(); g.rotate(sgn * open / 2);
    shadowOn(g, h);
    const blade = new Path2D(); blade.moveTo(-8, -9 * sgn); blade.quadraticCurveTo(70, -10 * sgn, 132, 0); blade.quadraticCurveTo(70, 4 * sgn, -8, 7 * sgn); blade.closePath();
    cardStroke(g, blade, '#B8C0C7');
    shadowOff(g);
    g.strokeStyle = 'rgba(70,80,90,.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(4, 0); g.quadraticCurveTo(70, -3 * sgn, 126, 0); g.stroke();
    const ring = new Path2D(); ring.ellipse(-46, 22 * sgn, 30, 20, -0.35 * sgn, 0, Math.PI * 2); ring.moveTo(-28, 22 * sgn); ring.ellipse(-46, 22 * sgn, 17, 10, -0.35 * sgn, 0, Math.PI * 2, true);
    const arm = new Path2D(); arm.moveTo(-8, -8 * sgn); arm.lineTo(-30, 10 * sgn); arm.lineTo(-22, 18 * sgn); arm.lineTo(2, 4 * sgn); arm.closePath();
    shadowOn(g, h);
    cardStroke(g, arm, C.red); cardStroke(g, ring, C.red);
    g.restore();
  }
  brass(g, 0, 0, 8);
  g.restore();
}
function tape(g, x, y, rot, w = 70) {
  g.save(); g.translate(x, y); g.rotate(rot * D2R); g.fillStyle = 'rgba(226,210,170,.93)';
  g.beginPath(); g.moveTo(-w / 2, -14); for (let i = 0; i <= 6; i++) g.lineTo(-w / 2 + i * w / 6, -14 + (i % 2) * 2);
  g.lineTo(w / 2, 14); for (let i = 6; i >= 0; i--) g.lineTo(-w / 2 + i * w / 6, 14 - (i % 2) * 2); g.closePath(); g.fill();
  g.restore();
}
// a printed slip of card (rect), dropped in with a slap: k = 0..1 landing progress; h = lift (0 glued)
function slipRect(g, x, y, w, hgt, o = {}) {
  g.save(); g.translate(x + w / 2, y + hgt / 2); g.rotate((o.rot || 0) * D2R); if (o.s) g.scale(o.s, o.s);
  shadowOn(g, o.h || 0);
  g.fillStyle = C.paper; g.fillRect(-w / 2 - 6, -hgt / 2 - 6, w + 12, hgt + 12);   // cream card edge
  shadowOff(g);
  g.fillStyle = o.fill || C.slip; g.fillRect(-w / 2, -hgt / 2, w, hgt);
  if (o.frame !== false) { g.strokeStyle = o.frameCol || C.ink; g.lineWidth = 2; g.strokeRect(-w / 2 + 8, -hgt / 2 + 8, w - 16, hgt - 16); if (o.double) { g.lineWidth = 1; g.strokeRect(-w / 2 + 13, -hgt / 2 + 13, w - 26, hgt - 26); } }
  if (o.dash) { g.setLineDash([9, 7]); g.strokeStyle = 'rgba(255,250,235,.7)'; g.lineWidth = 2.5; g.strokeRect(-w / 2 + 7, -hgt / 2 + 7, w - 14, hgt - 14); g.setLineDash([]); }
  paperOver(g, -w / 2, -hgt / 2, w, hgt, .35);
  if (o.draw) o.draw(g, w, hgt);
  g.restore();
}
// slap landing: returns {y offset, rot, h} for an item that drops at t0 (falls 0.22 s from above, big shadow → glued)
function slapAt(t, t0, dy = -160, r0 = -7, r1 = -1) {
  const u = clamp((twos(t) - t0) / 0.22, 0, 1);
  return { on: t >= t0, dy: lerp(dy, 0, EASE.i(u)), rot: lerp(r0, r1, EASE.o(u)) + wob(t, t0 + 0.22, 1.2, 6, 9), h: 1 - u, k: u };
}
function shake(t, t0, amp, f = 15, d = 11) {
  if (t < t0) return [0, 0, 0];
  const u = t - t0, e = Math.exp(-u * d);
  return [-amp * .45 * e * Math.sin(2 * Math.PI * (f - 4) * u + 1), amp * e * Math.sin(2 * Math.PI * f * u), amp * .022 * e * Math.sin(2 * Math.PI * 9 * u)];
}
function ticks(g, t, t0, c, sc = 1) {   // ink strokes around a slap, three drawings on twos
  const u = (twos(t) - t0) / 0.25; if (u < 0 || u > 1) return;
  const r = rng(5);
  g.save(); g.strokeStyle = C.ink; g.lineCap = 'round'; g.lineWidth = 6 * Math.max(.6, sc);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.95 + i / 8 * Math.PI * 1.9 + (r() - .5) * .2, l = 34 * sc * (1 - u * .5), ex = 150 * sc * (1 + u * .35), ey = 120 * sc * (1 + u * .35);
    g.beginPath(); g.moveTo(c[0] + Math.cos(a) * ex, c[1] + Math.sin(a) * ey); g.lineTo(c[0] + Math.cos(a) * (ex + l), c[1] + Math.sin(a) * (ey + l)); g.stroke();
  }
  g.restore();
}
function flecks(g, t, t0, c, cols, n = 14, sc = 1) {
  const tt = t - t0; if (tt < 0 || tt > 0.75) return;
  const r = rng(19 + Math.round(t0 * 10));
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, v = (260 + r() * 320) * sc, spin = (r() - .5) * 18, sz = (7 + r() * 9) * sc, col = cols[Math.floor(r() * cols.length)];
    const x = c[0] + Math.cos(a) * (95 * sc + v * tt), y = c[1] + Math.sin(a) * (90 * sc + v * tt) + 700 * tt * tt;
    const k = 1 - clamp((tt - 0.5) / 0.25, 0, 1);
    g.save(); g.translate(x, y); g.rotate(spin * tt); g.scale(k, k);
    g.fillStyle = col; g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 3; g.shadowOffsetX = 2; g.shadowOffsetY = 3;
    g.beginPath(); g.moveTo(-sz, -sz * .4); g.lineTo(sz * .8, -sz * .6); g.lineTo(sz * .2, sz * .7); g.closePath(); g.fill(); g.restore();
  }
}
// a red rubber-stamp ✗ (the only red besides the scissors handles)
function stampX(g, x, y, s, t, t0) {
  if (t < t0) return; const u = clamp((t - t0) / 0.12, 0, 1), k = lerp(1.6, 1, EASE.o(u));
  g.save(); g.translate(x, y); g.rotate(-12 * D2R); g.scale(s * k, s * k); g.globalAlpha = .9 * u;
  g.strokeStyle = C.red; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.lineWidth = 5; g.stroke();
  g.lineWidth = 10; g.beginPath(); g.moveTo(-20, -20); g.lineTo(20, 20); g.moveTo(20, -20); g.lineTo(-20, 20); g.stroke();
  g.restore();
}
function checkMark(g, x, y, s, col, t, t0) {
  if (t < t0) return; const u = clamp((t - t0) / 0.25, 0, 1);
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.lineWidth = 11; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-22, 0); const p1 = [-6, 18], p2 = [26, -22];
  if (u < .4) { const v = u / .4; g.lineTo(lerp(-22, p1[0], v), lerp(0, p1[1], v)); } else { g.lineTo(...p1); const v = (u - .4) / .6; g.lineTo(lerp(p1[0], p2[0], v), lerp(p1[1], p2[1], v)); }
  g.stroke(); g.restore();
}
function glowRect(g, x, y, w, h, a) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.shadowColor = C.glow; g.shadowBlur = 34; g.strokeStyle = C.glow; g.lineWidth = 9;
  g.strokeRect(x - 8, y - 8, w + 16, h + 16); g.strokeRect(x - 8, y - 8, w + 16, h + 16); g.restore();
}
// countdown: a brass-pinned paper disc, 3-2-1 in lining figures
function countdown(g, x, y, t, t0, t1) {
  if (t < t0 - 0.05 || t > t1 + 0.15) return;
  const n = Math.max(1, Math.ceil(t1 - t - 1e-6)), u = (t1 - t) - (n - 1), a = 1 - clamp((t - t1) / 0.15, 0, 1);
  g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(-4 * D2R);
  shadowOn(g, 0.2); g.fillStyle = C.paper; g.beginPath(); g.arc(0, 0, 92, 0, Math.PI * 2); g.fill(); shadowOff(g);
  g.fillStyle = C.slip; g.beginPath(); g.arc(0, 0, 84, 0, Math.PI * 2); g.fill();
  g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 74, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = C.intf; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(u, 0, 1)); g.stroke();
  g.fillStyle = C.ink; g.font = '104px OldStdB'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const pop = 1 + 0.12 * Math.max(0, 1 - (1 - u) / 0.12); g.scale(pop, pop); g.fillText(String(Math.min(3, n)), 0, 6);
  g.restore();
}
