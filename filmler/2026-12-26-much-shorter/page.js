// 2026-12-26 · "Very shorter mı, much shorter mı?" (comic-history, 1080×1920). One comic page on a table, six panels,
// a page camera between them. Timing: ses/zaman.json (every cue hangs on a spoken line's t0/t1 or a word's time).
const QS = new URLSearchParams(location.search), KAPAK = QS.get('kapak') === '1';
const FROM = +(QS.get('from') || 0);
let TO, FULL;
const cv = document.getElementById('c'), MAIN = cv.getContext('2d');
let Z, LN = {};
const T0 = id => LN[id].t0, T1 = id => LN[id].t1;
function WT(id, word, which = 't0') {   // time of the first word in line id that contains `word`
  const l = LN[id]; const k = l.kelimeler.find(k => k.w.toLowerCase().replace(/[^a-zçğıöşü']/g, '').startsWith(word));
  return k ? k[which] : (which === 't0' ? l.t0 : l.t1);
}
const EVQ = [];   // sound events
const ev = (t, type, d = 0) => EVQ.push({ t, type, d });

// ---------------------------------------------------------------- the printed map (world coords = lon/lat projected)
let GEO;
const LON0 = 25, LAT0 = 7, KS = 9.4, KX = KS * Math.cos(LAT0 * D2R), MCX = 540, MCY = 770;
const P = (lon, lat) => [MCX + (lon - LON0) * KX, MCY - (lat - LAT0) * KS];
function ringPath(g, rings) { g.beginPath(); for (const r of rings) { r.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } }
const MB = { x0: -400, y0: -700, x1: 1480, y1: 2300 };   // the map sheet in world px
let MAPF, MAPZ; const MS = 2, ZS = 10;                    // full sheet baked ×2; the Suez close-up ×6
const ZB = { x0: P(21, 44)[0], y0: P(21, 44)[1], x1: P(44, 17)[0], y1: P(44, 17)[1] };
function drawMap(g, labels) {
  g.fillStyle = C.sea; g.fillRect(MB.x0, MB.y0, MB.x1 - MB.x0, MB.y1 - MB.y0);
  g.save(); g.lineJoin = 'round';
  for (let i = 5; i >= 1; i--) { ringPath(g, GEO.land); g.lineWidth = i * 5.5; g.strokeStyle = i % 2 ? '#97BEC6' : '#AACED4'; g.stroke(); }
  g.restore();
  g.save(); g.strokeStyle = 'rgba(40,70,90,.22)'; g.lineWidth = 1; g.setLineDash([2, 5]);
  for (let lon = -30; lon <= 90; lon += 15) { const [x0, y0] = P(lon, 70), [x1, y1] = P(lon, -60); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  for (let lat = -60; lat <= 70; lat += 15) { const [x0, y0] = P(-40, lat), [x1, y1] = P(100, lat); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  g.restore();
  // one printed sheet of land; each continent is a flat print colour (no modern borders: the map is 1869)
  ringPath(g, GEO.land); g.fillStyle = C.asia; g.fill('evenodd');
  for (const [k, col] of [['africa', C.africa], ['europe', C.europe]]) { g.save(); ringPath(g, GEO[k]); g.clip(); ringPath(g, GEO.land); g.fillStyle = col; g.fill('evenodd'); g.restore(); }
  g.save(); ringPath(g, GEO.land); g.clip('evenodd'); ringPath(g, GEO.land); g.lineWidth = 8; g.strokeStyle = 'rgba(255,248,230,.24)'; g.stroke(); g.restore();
  g.save(); g.lineJoin = 'round'; ringPath(g, GEO.land); g.lineWidth = 1.5; g.strokeStyle = 'rgba(40,55,70,.75)'; g.stroke(); g.restore();
  if (!labels) return;
  g.fillStyle = 'rgba(43,34,25,.88)'; g.textBaseline = 'middle'; g.textAlign = 'left';
  const L = (t, lon, lat, size, sp, rot = 0, font = 'FellSC') => { const [x, y] = P(lon, lat); g.save(); g.translate(x, y); g.rotate(rot * D2R); g.font = `${size}px ${font}`; spaced(g, t, 0, 0, sp); g.restore(); };
  L('europe', 22, 47.5, 30, 9, -4); L('africa', 20, 9, 44, 14, -3); L('asia', 66, 41, 34, 12, -2);
  L('arabia', 46, 24, 22, 5, -8); L('india', 78.5, 23, 22, 6, 0); L('egypt', 29, 25, 17, 3, 0);
  g.font = 'italic 21px "IM Fell English"'; g.fillStyle = 'rgba(30,60,75,.62)';
  const S = (t, lon, lat, rot = 0, sz = 21) => { const [x, y] = P(lon, lat); g.save(); g.translate(x, y); g.rotate(rot * D2R); g.font = `italic ${sz}px "IM Fell English"`; spaced(g, t, 0, 0, 2); g.restore(); };
  S('Atlantic Ocean', -12, 6, -80, 24); S('Indian Ocean', 68, -8, 0, 26); S('Mediterranean Sea', 18, 34.6, -3, 16); S('Red Sea', 37.6, 21.5, -58, 15);
  S('Cape of Good Hope', 13, -39.5, 0, 19);
  // compass rose and a scale bar (lining figures)
  { const [cx, cy] = P(0, -30); g.save(); g.translate(cx, cy); g.strokeStyle = C.ink; g.fillStyle = C.ink; g.lineWidth = 1.4;
    g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.lineWidth = .8; g.stroke(); g.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -38); g.lineTo(6, 0); g.lineTo(-6, 0); g.closePath(); i === 3 ? g.fill() : g.stroke(); }
    g.font = '18px FellSC'; g.textAlign = 'center'; g.fillText('n', 0, -50); g.restore(); }
  { const km = KS / 111.2, [x0, y0] = P(52, -37), L1 = 1000 * km; g.save(); g.fillStyle = C.ink; g.strokeStyle = C.ink; g.lineWidth = 1;
    for (let i = 0; i < 4; i++) { const xa = x0 + i * L1 / 2; i % 2 ? g.strokeRect(xa, y0, L1 / 2, 6) : g.fillRect(xa, y0, L1 / 2, 6); }
    g.font = '15px OldStd'; g.textAlign = 'center'; g.textBaseline = 'bottom';
    ['0', '1000', '2000'].forEach((k, i) => g.fillText(k, x0 + i * L1, y0 - 4)); g.font = 'italic 16px "IM Fell English"'; g.textAlign = 'left'; g.fillText('km', x0 + 2 * L1 + 10, y0 - 4); g.restore(); }
  // ports: London and Bombay (1869 names), ink dots
  for (const [n, lo, la, dx, dy] of [['london', -0.1, 51.5, 12, -16], ['bombay', 72.8, 18.95, -96, 20], ['port said', 32.3, 31.26, -118, -10]]) {
    const [x, y] = P(lo, la); g.fillStyle = C.ink; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
    g.font = '17px FellSC'; g.textAlign = 'left'; spaced(g, n, x + dx + n.length * 5, y + dy, 2);
  }
}
function bakeMaps() {
  MAPF = canvas((MB.x1 - MB.x0) * MS, (MB.y1 - MB.y0) * MS);
  let g = MAPF.getContext('2d'); g.setTransform(MS, 0, 0, MS, -MB.x0 * MS, -MB.y0 * MS); drawMap(g, true);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .5;
  for (let y = 0; y < MAPF.height; y += TEX.height) for (let x = 0; x < MAPF.width; x += TEX.width) g.drawImage(TEX, x, y);
  MAPZ = canvas((ZB.x1 - ZB.x0) * ZS, (ZB.y1 - ZB.y0) * ZS);
  g = MAPZ.getContext('2d'); g.setTransform(ZS, 0, 0, ZS, -ZB.x0 * ZS, -ZB.y0 * ZS); drawMap(g, false);
  g.setTransform(ZS, 0, 0, ZS, -ZB.x0 * ZS, -ZB.y0 * ZS);
  g.fillStyle = 'rgba(43,34,25,.85)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [n, lo, la, r] of [['port said', 31.55, 31.55, 0], ['suez', 31.9, 29.75, 0], ['sinai', 33.9, 29.4, 0], ['mediterranean', 31.0, 32.6, 0]]) {
    const [x, y] = P(lo, la); g.save(); g.translate(x, y); g.rotate(r); g.font = (n === 'mediterranean' ? 'italic 2.6px "IM Fell English"' : '2.7px FellSC'); spaced(g, n, 0, 0, .35); g.restore();
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .45;
  for (let y = 0; y < MAPZ.height; y += TEX.height) for (let x = 0; x < MAPZ.width; x += TEX.width) g.drawImage(TEX, x, y);
}
function blitMap(g, z) {
  g.drawImage(MAPF, MB.x0, MB.y0, MB.x1 - MB.x0, MB.y1 - MB.y0);
  if (z > 1.7) { g.save(); g.globalAlpha = clamp((z - 1.7) / 0.6, 0, 1); g.drawImage(MAPZ, ZB.x0, ZB.y0, ZB.x1 - ZB.x0, ZB.y1 - ZB.y0); g.restore(); }
}

// routes (lon, lat)
const OLD = [[-0.1, 51.5], [-5, 49], [-10, 44], [-11.5, 37], [-18, 28], [-21, 18], [-19, 8], [-8, -3], [4, -14], [10, -28], [18, -37.2], [28, -37], [40, -32], [51, -25], [58, -12], [63, 2], [68, 12], [72.8, 18.95]];
const NEW = [[-0.1, 51.5], [-5, 49], [-10, 44], [-10.2, 37.2], [-5.6, 35.95], [3, 37.6], [11, 37.6], [15.5, 35.4], [25, 33.9], [32.3, 31.26], [32.33, 30.62], [32.42, 30.3], [32.55, 29.93], [34.4, 27.2], [38, 21], [41.7, 15.3], [43.4, 12.65], [48, 12.6], [55, 15.2], [64, 18], [72.8, 18.95]];
const CANAL = [[32.3, 31.26], [32.31, 30.92], [32.33, 30.62], [32.37, 30.42], [32.42, 30.3], [32.5, 30.12], [32.55, 29.93]];
function poly(pts) { const p = pts.map(([a, b]) => P(a, b)), cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + len(p[i - 1], p[i])); return { p, cum, L: cum[cum.length - 1] }; }
let RO, RN, RC;
function at(R, s) {
  const d = clamp(s, 0, 1) * R.L; let i = 1; while (i < R.p.length - 1 && R.cum[i] < d) i++;
  const u = clamp((d - R.cum[i - 1]) / Math.max(1e-6, R.cum[i] - R.cum[i - 1]), 0, 1);
  return { p: [lerp(R.p[i - 1][0], R.p[i][0], u), lerp(R.p[i - 1][1], R.p[i][1], u)], a: angOf(R.p[i - 1], R.p[i]) };
}
function routeLine(g, R, u, col, w, dash, alpha = 1) {
  if (u <= 0) return; const d = u * R.L;
  g.save(); g.globalAlpha = alpha; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash(dash); g.beginPath(); g.moveTo(...R.p[0]);
  for (let i = 1; i < R.p.length; i++) { if (R.cum[i] <= d) g.lineTo(...R.p[i]); else { const q = at(R, u).p; g.lineTo(...q); break; } }
  g.strokeStyle = 'rgba(250,244,228,.9)'; g.lineWidth = w + 5; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.restore();
}
// the paper steamship of the 1860s: hull, two masts with sails, a funnel; brass pin on the hull
function ship(g, x, y, ang, s, h = 0.15, faceLeft = false) {
  g.save(); g.translate(x, y); g.rotate(clamp(Math.sin(ang) * 0.12, -.12, .12)); g.scale(faceLeft ? -s : s, s);
  shadowOn(g, h, s);
  const hull = new Path2D(); hull.moveTo(-58, -4); hull.lineTo(60, -4); hull.lineTo(44, 18); hull.lineTo(-46, 18); hull.closePath();
  cardStroke(g, hull, '#3A3330', 6);
  const sail1 = new Path2D(); sail1.moveTo(-30, -10); sail1.lineTo(-30, -62); sail1.quadraticCurveTo(-8, -40, -6, -12); sail1.closePath();
  const sail2 = new Path2D(); sail2.moveTo(26, -10); sail2.lineTo(26, -56); sail2.quadraticCurveTo(46, -36, 48, -12); sail2.closePath();
  const funnel = new Path2D(); funnel.rect(-6, -40, 16, 34);
  cardStroke(g, sail1, '#F7F1E2', 5); cardStroke(g, sail2, '#F7F1E2', 5); cardStroke(g, funnel, '#B6573E', 5);
  shadowOff(g);
  g.fillStyle = '#2B2219'; g.fillRect(-6, -44, 16, 6);
  g.strokeStyle = 'rgba(43,34,25,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, -62); g.lineTo(-30, -4); g.moveTo(26, -56); g.lineTo(26, -4); g.stroke();
  g.fillStyle = 'rgba(240,230,205,.9)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-34 + i * 17, 6, 2.6, 0, Math.PI * 2); g.fill(); }
  brass(g, 0, 8, 4.5);
  g.restore();
}
function smoke(g, x, y, t, s) {
  for (let i = 0; i < 3; i++) { const ph = (twos(t) * 0.9 + i / 3) % 1; g.save(); g.globalAlpha = .75 * (1 - ph); g.fillStyle = '#E9E2D2';
    shadowOn(g, 0, .5); g.beginPath(); g.arc(x - 10 * s - ph * 40 * s, y - 50 * s - ph * 36 * s, (6 + ph * 10) * s, 0, Math.PI * 2); g.fill(); g.restore(); }
}

// ---------------------------------------------------------------- caption box (narration; the style's comic caption)
const KEYC = { much: C.intf, far: C.intf, lot: C.intf, slightly: C.intf, bit: C.intf, shorter: C.comp, 'shorter.': C.comp, faster: C.comp, longer: C.comp, cheaper: C.comp, expensive: C.comp, 'expensive.': C.comp, more: C.comp, very: C.red };
function chunks(line) {   // groups of words for the caption: ≤ 26 characters per row, ≤ 2 rows
  const ws = line.kelimeler, txt = line.metin.split(/\s+/);
  let words;
  if (ws.length === txt.length) words = ws.map((k, i) => ({ ...k, w: txt[i] }));
  else {   // the voice read an okunuş spelling: spread the written words over the heard span by length
    const s0 = ws.length ? ws[0].t0 : line.t0, s1 = ws.length ? ws[ws.length - 1].t1 : line.t1, tot = txt.reduce((a, w) => a + w.length + 1, 0);
    let acc = 0; words = txt.map(w => { const a = s0 + (s1 - s0) * acc / tot; acc += w.length + 1; return { w, t0: a, t1: s0 + (s1 - s0) * acc / tot }; });
  }
  const out = []; let cur = [], n = 0;
  for (const k of words) { if (cur.length && n + k.w.length > 34) { out.push(cur); cur = []; n = 0; } cur.push(k); n += k.w.length + 1; }
  if (cur.length) out.push(cur);
  const pages = []; for (let i = 0; i < out.length; i += 2) pages.push(out.slice(i, i + 2));
  return pages;
}
let CAPS = [];
function buildCaps() { CAPS = Z.satirlar.map(l => ({ l, pages: chunks(l) })); }
function caption(g, t) {
  const c = CAPS.find(c => t >= c.l.t0 - 0.05 && t <= c.l.t1 + 0.35); if (!c) return;
  const page = c.pages.find((p, i) => { const nx = c.pages[i + 1]; return !nx || t < nx[0][0].t0 - 0.02; }) || c.pages[0];
  const en = c.l.dil === 'en', font = en ? 'italic 600 50px Fredoka' : '600 48px Fredoka';
  g.save(); g.font = font;
  const rows = page.map(r => r.map(k => k.w)), rw = rows.map(r => g.measureText(r.join(' ')).width);
  const w = Math.min(1000, Math.max(...rw) + 70), hh = 30 + rows.length * 62, x = 540 - w / 2, y = 1400;
  shadowOn(g, 0); g.fillStyle = C.paper; g.fillRect(x - 6, y - 6, w + 12, hh + 12); shadowOff(g);
  g.fillStyle = C.caption; g.fillRect(x, y, w, hh); g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, w - 12, hh - 12);
  if (en) { g.fillStyle = C.ink; g.fillRect(x + 16, y - 30, 64, 32); g.fillStyle = C.caption; g.font = '600 24px Fredoka'; g.fillText('EN', x + 30, y - 6); g.font = font; }
  page.forEach((r, ri) => {
    let cx = 540 - rw[ri] / 2; const yy = y + 58 + ri * 62;
    r.forEach(k => {
      const ww = g.measureText(k.w).width, key = k.w.toLowerCase().replace(/[^a-z.]/g, '');
      if (t >= k.t0 && t < k.t1 + 0.08) { g.fillStyle = 'rgba(246,210,74,.85)'; g.fillRect(cx - 4, yy - 40, ww + 8, 52); }
      g.fillStyle = (en || /^[a-z.]+$/.test(key) && KEYC[key]) ? (KEYC[key] || C.ink) : C.ink;
      if (!en && !(c.l.metin.match(/[A-Za-z]/) && KEYC[key])) g.fillStyle = C.ink;
      g.fillText(k.w, cx, yy); cx += ww + g.measureText(' ').width;
    });
  });
  g.restore();
}

// ---------------------------------------------------------------- word pieces (the cut-up sentence)
function piece(g, x, y, text, col, o = {}) {   // a coloured card piece, text cream; returns width
  const font = o.font || '64px "Lilita One"'; g.font = font; const w = (o.w || g.measureText(text).width + 44), h = o.h || 104;
  g.save(); g.translate(x + w / 2, y + h / 2 + (o.dy || 0)); g.rotate((o.rot || 0) * D2R); if (o.s) g.scale(o.s, o.s);
  shadowOn(g, o.lift || 0);
  g.fillStyle = C.paper; g.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12); shadowOff(g);
  g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h);
  g.setLineDash([8, 6]); g.strokeStyle = 'rgba(255,250,235,.55)'; g.lineWidth = 2.5; g.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14); g.setLineDash([]);
  paperOver(g, -w / 2, -h / 2, w, h, .3);
  g.fillStyle = o.tc || '#FFF8E8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font; g.fillText(text, 0, 4);
  g.restore();
  if (o.glow) glowRect(g, x, y + (o.dy || 0), w, h, o.glow);
  return w;
}
function label(g, x, y, text, a = 1) {   // a small printed slip under a piece (its job, in Turkish)
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 30px Fredoka'; const w = g.measureText(text).width + 26;
  g.fillStyle = C.slip; shadowOn(g, 0); g.fillRect(x - w / 2, y, w, 42); shadowOff(g);
  g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 22); g.restore();
}

// ================================================================ PANEL 0 · opening: one Turkish sentence, two translations
function panelOpen(g, t) {
  g.fillStyle = C.page; g.fillRect(0, 0, W, H); paperOver(g, 0, 0, W, H, .5);
  // collage underlay: a torn corner of the printed map, and the scissors resting on the page
  g.save(); g.translate(150, 1180); g.rotate(-8 * D2R); shadowOn(g, 0); g.fillStyle = C.paper; g.fillRect(-14, -14, 560, 370); shadowOff(g);
  g.beginPath(); g.rect(0, 0, 532, 342); g.clip(); g.drawImage(MAPF, (P(18, 38)[0] - MB.x0) * MS, (P(18, 38)[1] - MB.y0) * MS, 532 * MS / 0.9, 342 * MS / 0.9, 0, 0, 532, 342); g.restore();
  tape(g, 160, 1170, -40, 80); tape(g, 660, 1150, 35, 80);
  ship(g, 740, 1335, 0, 1.5, 0.25, true);
  const tS = Math.min(t, T1('s02') + 0.4);
  // the Turkish sentence card, slapped down at 0.15 s
  const a = slapAt(t, 0.15, -240, -9, -1.5);
  if (a.on) {
    slipRect(g, 90, 300 + a.dy, 900, 330, { rot: a.rot, h: a.h, double: true, draw: (q, w, h) => {
      q.textAlign = 'left'; q.textBaseline = 'alphabetic';
      q.fillStyle = C.ink; q.font = '600 30px Fredoka'; q.fillText('TÜRKÇE', -w / 2 + 40, -h / 2 + 62);
      richFill(q, [['Yeni yol ', C.ink]], -w / 2 + 40, -h / 2 + 160, '96px "Lilita One"');
      richFill(q, [['çok ', C.intf], ['daha kısaydı.', C.comp]], -w / 2 + 40, -h / 2 + 270, '96px "Lilita One"');
    } });
    ticks(g, t, 0.37, [540, 465], 2.6);
  }
  // two paper strips taped on: which translation is right?
  const strips = [['A', 'The new route was ', 'very', ' shorter.', T1('s01') - 0.25], ['B', 'The new route was ', 'much', ' shorter.', T1('s01') + 0.25]];
  strips.forEach(([L, p1, m, p2, t0], i) => {
    const s = slapAt(t, t0, -120, i ? 5 : -5, i ? 1.2 : -1.2); if (!s.on) return;
    const y = 700 + i * 170 + s.dy;
    slipRect(g, 60, y, 960, 130, { rot: s.rot, h: s.h, frame: false, draw: (q, w, h) => {
      q.fillStyle = C.ink; q.beginPath(); q.arc(-w / 2 + 62, 0, 34, 0, Math.PI * 2); q.fill();
      q.fillStyle = C.slip; q.font = '44px "Lilita One"'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(L, -w / 2 + 62, 3);
      q.textAlign = 'left'; richFill(q, [[p1, C.ink], [m, C.ink], [p2, C.ink]], -w / 2 + 118, 16, '50px "Lilita One"');
    } });
    if (s.k >= 1) { tape(g, 70, y + 18, -30); tape(g, 1010, y + 112, -30); }
  });
  // the question mark, cut from card, slapped at the question
  const q = slapAt(t, WT('s02', 'hangisi'), -180, 14, 6);
  if (q.on) {
    g.save(); g.translate(945, 1120 + q.dy); g.rotate(q.rot * D2R); g.font = '230px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    shadowOn(g, q.h); g.lineWidth = 14; g.strokeStyle = C.paper; g.strokeText('?', 0, 0); shadowOff(g); g.fillStyle = C.intf; g.fillText('?', 0, 0); g.restore();
  }
  void tS;
}
function evOpen() { ev(0.37, 'slap'); ev(T1('s01') - 0.03, 'slap'); ev(T1('s01') + 0.47, 'slap'); ev(WT('s02', 'hangisi') + 0.22, 'slap'); }

// ================================================================ PANEL 1 · 1869: the Suez Canal (map)
let TM;   // map panel timings
function mapTimes() {
  const a = T0('s03'), b = T0('s04');
  TM = { tag: a - 0.35, slip: a + 0.5, old0: a - 0.2, old1: a + 2.2, push0: a + 1.9, push1: a + 2.7, print0: a + 2.75, print1: a + 3.1,
    cut0: a + 3.15, cut1: a + 3.95, slap: a + 4.25, pull0: a + 4.8, pull1: a + 5.5, new0: a + 5.2, new1: a + 7.2,
    tagOld: a + 5.8, tagNew: a + 7.25, strip: T1('s04') + 0.15, peel: a + 7.0, km: a + 7.6,
    q: T0('s07'), cd0: T1('s07') + 0.1, cd1: T0('s08') - 0.05, ans: T0('s08'), ansSlip: WT('s08', 'karşılaştırıyoruz') - 0.2 };
}
function mapCam(t) {
  const sz = P(32.42, 30.6);
  const z = K(t, [[TM.push0, 1], [TM.push1, 8.5], [TM.pull0, 8.5], [TM.pull1, 1]]);
  const fx = K(t, [[TM.push0, 540], [TM.push1, sz[0]], [TM.pull0, sz[0]], [TM.pull1, 540]]);
  const fy = K(t, [[TM.push0, 760], [TM.push1, sz[1]], [TM.pull0, sz[1]], [TM.pull1, 760]]);
  const sh = shake(t, TM.slap, 16);
  return { z, f: [fx, fy], sx: sh[0], sy: sh[1], sr: sh[2] };
}
function landHatch(g) {   // the cut strip of land greys and hatches (the isthmus) before the sea patch goes on
  g.save(); g.beginPath(); CANAL.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x - 1.6, y) : g.moveTo(x - 1.6, y); });
  for (let i = CANAL.length - 1; i >= 0; i--) { const [x, y] = P(...CANAL[i]); g.lineTo(x + 1.6, y); } g.closePath(); return g;
}
function seaPatch(g, h, k = 1) {   // blue paper strip along the canal, one step deeper than the printed sea
  g.save(); shadowOn(g, h, 0.28);
  const path = new Path2D(); const pts = CANAL.map(([a, b]) => P(a, b));
  pts.forEach(([x, y], i) => i ? path.lineTo(x - 1.7 * k, y) : path.moveTo(x - 1.7 * k, y - 1));
  for (let i = pts.length - 1; i >= 0; i--) path.lineTo(pts[i][0] + 1.7 * k, pts[i][1] + (i === pts.length - 1 ? 1 : 0)); path.closePath();
  g.lineJoin = 'round'; g.lineWidth = 0.9; g.strokeStyle = C.paper; g.stroke(path); g.fillStyle = C.seaDeep; g.fill(path); shadowOff(g);
  g.setLineDash([0.9, 0.7]); g.lineWidth = 0.22; g.strokeStyle = 'rgba(255,250,235,.8)';
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x - .7 * k, y) : g.moveTo(x - .7 * k, y)); g.stroke();
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + .7 * k, y) : g.moveTo(x + .7 * k, y)); g.stroke();
  g.restore();
}
function routeTag(g, x, y, text, col, rot, t0, t, peel = 0) {
  const s = slapAt(t, t0, -60, rot - 6, rot); if (!s.on) return;
  g.save(); g.translate(x, y + s.dy); g.rotate(s.rot * D2R); g.font = 'italic 30px "IM Fell English"'; const w = g.measureText(text).width + 70;
  shadowOn(g, s.h); g.fillStyle = C.paper; g.fillRect(-w / 2 - 5, -27, w + 10, 54); shadowOff(g);
  g.fillStyle = C.slip; g.fillRect(-w / 2, -22, w, 44); g.fillStyle = col; g.fillRect(-w / 2 + 12, -6, 28, 12);
  g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, -w / 2 + 50, 2);
  if (peel > 0) {   // it won't lie flat: a corner lifts
    const c = 30 * peel; g.fillStyle = 'rgba(30,20,10,.25)'; g.beginPath(); g.moveTo(w / 2 - c, 22); g.lineTo(w / 2, 22 - c); g.lineTo(w / 2 + 6, 28); g.fill();
    g.fillStyle = '#E3D8BE'; g.beginPath(); g.moveTo(w / 2 - c, 22); g.lineTo(w / 2, 22 - c); g.lineTo(w / 2 - c * .9, 22 - c * .9); g.closePath(); g.fill();
  }
  g.restore();
}
function textbookStrip(g, x, y, s, glowShorter, t0, t) {   // the sentence on a printed slip (stays from s04 to s08)
  const a = slapAt(t, t0, -100, -3, -0.8); if (!a.on) return;
  slipRect(g, x, y + a.dy, 960, 150, { rot: a.rot, h: a.h, s, draw: (q, w, h) => {
    q.textAlign = 'left'; q.textBaseline = 'alphabetic'; const f = '600 46px Fredoka';
    richFill(q, [['The new route to India was', C.ink]], -w / 2 + 34, -h / 2 + 64, f);
    const w1 = richW(q, [['much ', C.intf]], f), w0 = 0;
    const x0 = -w / 2 + 34, yb = -h / 2 + 124;
    if (glowShorter > 0) { q.font = f; const ws = q.measureText('shorter').width; q.save(); q.globalAlpha = glowShorter; q.fillStyle = 'rgba(246,210,74,.9)'; q.fillRect(x0 + w1 - 6, yb - 42, ws + 12, 54); q.restore(); }
    richFill(q, [['much ', C.intf], ['shorter', C.comp], [' than the old one.', C.ink]], x0 + w0, yb, f);
  } });
}
function panelMap(g, t, frozen) {
  const tt = frozen ? Math.min(t, TM.q) : t;
  const cam = mapCam(tt);
  g.save(); g.translate(540 + cam.sx, 760 + cam.sy); g.rotate(cam.sr * D2R); g.scale(cam.z, cam.z); g.translate(-cam.f[0], -cam.f[1]);
  blitMap(g, cam.z);
  // canal: dashed cut line prints, scissors snip along it, the strip hatches grey, the blue patch slaps down
  const pr = prog(tt, TM.print0, TM.print1 - TM.print0), cu = prog(tt, TM.cut0, TM.cut1 - TM.cut0);
  if (pr > 0 && tt < TM.slap) {
    if (cu > 0) { landHatch(g); g.fillStyle = '#C6CAD0'; g.fill(); g.clip(); g.strokeStyle = 'rgba(70,80,95,.5)'; g.lineWidth = .25; for (let k = -40; k < 40; k += .9) { const [x, y] = P(32.4, 30.6); g.beginPath(); g.moveTo(x + k - 6, y - 6); g.lineTo(x + k + 6, y + 6); g.stroke(); } g.restore(); }
    g.save(); g.lineCap = 'round'; g.setLineDash([1.1, 0.8]); g.strokeStyle = C.ink; g.lineWidth = 0.38; g.beginPath();
    const n = Math.max(1, Math.round(pr * (RC.p.length - 1)));
    RC.p.slice(0, n + 1).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (n === 0) g.lineTo(...at(RC, pr).p); g.stroke(); g.restore();
  }
  if (tt >= TM.slap - 0.22) {
    const s = slapAt(tt, TM.slap - 0.22, 0, 0, 0); g.save(); const k = lerp(1.25, 1, EASE.i(s.k)); const c = P(32.42, 30.6);
    g.translate(c[0], c[1]); g.scale(k, k); g.translate(-c[0], -c[1] - lerp(-4, 0, EASE.i(s.k))); seaPatch(g, s.h); g.restore();
  }
  // routes
  const uo = prog(tt, TM.old0, TM.old1 - TM.old0), un = prog(tt, TM.new0, TM.new1 - TM.new0);
  const oldA = tt > TM.peel ? lerp(1, .55, prog(tt, TM.peel, 0.6)) : 1;
  routeLine(g, RO, uo, C.oldR, 4.2, [10, 7], oldA);
  routeLine(g, RN, un, C.newR, 5.2, [], 1);
  // ships: the grey one rounds Africa; the blue-route one goes through the canal
  if (uo > 0 && tt < TM.new0 + 0.1) { const q = at(RO, Math.min(uo, 1)); ship(g, q.p[0], q.p[1] - 8, q.a, 0.62, 0.15, Math.cos(q.a) < 0); smoke(g, q.p[0], q.p[1], tt, .62); }
  if (tt >= TM.new0) { const q = at(RN, un); ship(g, q.p[0], q.p[1] - 8, q.a, 0.62, 0.15, Math.cos(q.a) < -0.2); smoke(g, q.p[0], q.p[1], tt, .62); }
  if (tt > TM.new1) { const q = at(RO, 1); g.save(); g.globalAlpha = .45; ship(g, P(18, -37.5)[0], P(18, -37.5)[1] - 6, 0, 0.5, 0); g.restore(); void q; }
  g.restore();   // back to panel coords
  // scissors: enter above Suez, snip down the canal, then hover in the air (the freeze shows them there)
  const sc = mapScissors(tt); if (sc) { scissors(g, sc.x, sc.y, sc.a, sc.open, sc.h); }
  if (tt >= TM.slap) { const c = P(32.42, 30.6); const sx = (c[0] - cam.f[0]) * cam.z + 540, sy = (c[1] - cam.f[1]) * cam.z + 760; ticks(g, tt, TM.slap, [sx, sy], 1.2); flecks(g, tt, TM.slap, [sx, sy], [C.seaDeep, C.paper, '#C6CAD0'], 14, 1); }
  // slips
  const ytag = slapAt(tt, TM.tag, -200, -8, -1.4);
  if (ytag.on) slipRect(g, 60, 270 + ytag.dy, 380, 128, { rot: ytag.rot, h: ytag.h, double: true, draw: (q, w, h) => {
    q.fillStyle = C.ink; q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.font = '66px OldStdB'; q.fillText('1869', -w / 2 + 26, -h / 2 + 74);
    q.strokeStyle = 'rgba(43,34,25,.55)'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(-w / 2 + 28, -h / 2 + 84); q.lineTo(-w / 2 + 190, -h / 2 + 84); q.stroke();
    q.font = 'italic 26px "IM Fell English"'; q.fillStyle = '#5A4A3A'; q.fillText('the Suez Canal opens', -w / 2 + 28, -h / 2 + 112);
  } });
  const ys = slapAt(tt, TM.slip, -100, 4, 1);
  if (ys.on && cam.z < 1.5) slipRect(g, 600, 290 + ys.dy, 380, 66, { rot: ys.rot, h: ys.h, frame: false, draw: (q, w, h) => {
    q.fillStyle = C.ink; q.textAlign = 'center'; q.textBaseline = 'middle'; fillMixed(q, 'Port Said – Suez · 17 Nov 1869', 0, 3, 'italic 26px "IM Fell English"', 'center'); } });
  if (cam.z < 1.3) {
    const [ox, oy] = P(-2, -24), [nx, ny] = P(44, 33);
    routeTag(g, ox, oy, 'old route', C.oldR, -3, TM.tagOld, tt, prog(tt, TM.peel, 0.4));
    routeTag(g, nx + 40, ny - 30, 'new route', C.newR, 3, TM.tagNew, tt);
    const km = slapAt(tt, TM.km, -120, -6, -2);
    if (km.on && t < TM.q) slipRect(g, 250, 600 + km.dy, 400, 120, { rot: km.rot, h: km.h, fill: C.caption, double: true, draw: (q, w, h) => {
      q.fillStyle = C.ink; q.textAlign = 'center'; q.textBaseline = 'middle';
      fillMixed(q, '≈ 6.000 km', 0, -14, '56px "Lilita One"', 'center'); q.font = '600 28px Fredoka'; q.fillText('daha kısa', 0, 34); } });
  }
  if (tt >= TM.km && t < TM.q) ticks(g, tt, TM.km + 0.22, [450, 660], 1.6);
  textbookStrip(g, 60, 1236, 1, clamp((t - TM.ans) / 0.3, 0, 1), TM.strip, t);
  // the freeze: desaturate the map a little, question card, countdown, then the answer slip
  if (t >= TM.q) {
    const fa = clamp((t - TM.q) / 0.25, 0, 1);
    g.save(); g.globalAlpha = .18 * fa; g.fillStyle = '#5A5048'; g.fillRect(0, 250, W, 900); g.restore();
    const qc = slapAt(t, TM.q + 0.05, -200, -5, -1);
    slipRect(g, 50, 420 + qc.dy, 980, 250, { rot: qc.rot, h: qc.h, double: true, fill: C.slip, draw: (q, w, h) => {
      q.textAlign = 'left'; q.textBaseline = 'alphabetic';
      richFill(q, [['Buradaki ', C.ink], ['“çok”', C.intf], [' neyi güçlendiriyor:', C.ink]], -w / 2 + 40, -h / 2 + 92, '600 50px Fredoka');
      richFill(q, [['kısa', C.ink], ['’yı mı, ', C.ink], ['daha kısa', C.comp], ['’yı mı?', C.ink]], -w / 2 + 40, -h / 2 + 176, '600 54px Fredoka');
    } });
    countdown(g, 860, 820, t, TM.cd0, TM.cd1);
    const an = slapAt(t, TM.ansSlip, -120, 4, 1.5);
    if (an.on) slipRect(g, 120, 760 + an.dy, 840, 120, { rot: an.rot, h: an.h, fill: C.caption, draw: (q, w, h) => {
      q.textAlign = 'center'; q.textBaseline = 'middle'; richFill(q, [['daha kısa', C.comp], [' → iki yol karşılaştırılıyor', C.ink]], 0, 4, '600 44px Fredoka', 'center'); } });
  }
}
function mapScissors(t) {
  if (t < TM.push1 - 0.3 || t > TM.pull1 + 0.2) return null;
  const cam = mapCam(t), toS = p => [(p[0] - cam.f[0]) * cam.z + 540 + cam.sx, (p[1] - cam.f[1]) * cam.z + 760 + cam.sy];
  const tw = twos(t);
  if (tw < TM.cut0) { const p = toS(P(32.3, 31.4)); const u = prog(tw, TM.push1 - 0.3, 0.5); return { x: p[0] + lerp(500, 0, EASE.o(u)), y: p[1] + lerp(-500, -10, EASE.o(u)), a: Math.PI / 2 + 0.1, open: 0.5, h: 0.9 }; }
  if (tw < TM.cut1) { const u = prog(tw, TM.cut0, TM.cut1 - TM.cut0), q = at(RC, u), p = toS(q.p); const snip = Math.abs(Math.sin(u * Math.PI * 4)); return { x: p[0] - Math.cos(q.a) * 80, y: p[1] - Math.sin(q.a) * 80, a: q.a, open: 0.05 + 0.5 * snip, h: 0.25 }; }
  const p = toS(P(32.55, 29.9)); const u = prog(tw, TM.cut1, 0.45); return { x: p[0] + lerp(0, 230, EASE.o(u)), y: p[1] + lerp(-120, -330, EASE.o(u)) + Math.sin(tw * 3) * 6, a: Math.PI / 2 + 0.4, open: 0.35, h: 1 };
}
function evMap() {
  ev(TM.tag + 0.22, 'slap'); ev(TM.slip + 0.22, 'pop'); ev(TM.push0, 'whoosh');
  for (let i = 0; i < 4; i++) ev(TM.cut0 + (i + 0.5) * (TM.cut1 - TM.cut0) / 4, 'snip');
  ev(TM.slap, 'slapBig'); ev(TM.pull0, 'whoosh'); ev(TM.tagOld + 0.22, 'pop'); ev(TM.tagNew + 0.22, 'pop'); ev(TM.km + 0.22, 'slap'); ev(TM.strip + 0.22, 'slap');
  ev(TM.q + 0.27, 'slap'); for (let k = 0; k < 3; k++) ev(TM.cd0 + k * (TM.cd1 - TM.cd0) / 3, 'tick'); ev(TM.ansSlip + 0.22, 'slap'); ev(TM.ans, 'ding');
}

// ================================================================ PANEL 2 · the sentence cut into pieces, then one piece changes
let TG;
function gramTimes() {
  TG = { in: T0('s09') - 0.1, cut0: T0('s09') + 0.5, cut1: T0('s09') + 1.9, spread: T0('s09') + 2.0, col: WT('s09', 'karşılaştırma') - 0.1,
    pat: T0('s11') + 0.2, very: T0('s12') + 0.3, veryX: T1('s12') + 0.1, tear: T1('s14') - 0.25,
    far: WT('s15', 'far'), alot: T1('s15') + 0.1, small: T1('s15') + 0.75, back: T0('s18'), mini: WT('s18', 'more') - 0.2, more: T0('s19'), expX: T1('s19') + 0.1,
    clear: T0('s20') - 0.1, bus: T0('s20') + 0.3, busG: T0('s21'), notmuch: T1('s21') - 0.4 };
}
const ROWS = [   // the five pieces and where they settle
  { t: 'The new route', c: C.subj, lab: 'özne', x: 60, y: 300 }, { t: 'was', c: C.verb, lab: 'fiil', x: 640, y: 300 },
  { t: 'much', c: C.intf, lab: 'güçlendirici', x: 60, y: 470 }, { t: 'shorter', c: C.comp, lab: 'karşılaştırma sıfatı', x: 430, y: 470 },
  { t: 'than the old one', c: C.than, lab: 'karşılaştırılan', x: 60, y: 640 }];
function panelGram(g, t) {
  g.fillStyle = C.page; g.fillRect(0, 0, W, H);
  // a faint printed atlas page underneath (the canal close-up), like the back of the map sheet
  g.save(); g.globalAlpha = .22; g.drawImage(MAPZ, 0, 0, MAPZ.width, MAPZ.height, -200, 220, 1480, 1480 * MAPZ.height / MAPZ.width); g.restore();
  paperOver(g, 0, 0, W, H, .5);
  // header slip
  slipRect(g, 60, 186, 470, 70, { rot: -1.5, frame: false, draw: (q, w, h) => { q.fillStyle = C.ink; q.font = '600 34px Fredoka'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('Cümleyi parçalayalım', 0, 3); } });
  const u = prog(t, TG.spread, 0.7), colU = prog(t, TG.col, 0.5);
  if (t < TG.spread) {
    // the whole sentence on one slip; dotted cut lines print and the scissors cut down between the groups
    const a = slapAt(t, TG.in, -140, -3, -0.6);
    slipRect(g, 30, 470 + a.dy, 1020, 130, { rot: a.rot, h: a.h, frame: false, draw: (q, w, h) => {
      q.textAlign = 'left'; q.textBaseline = 'middle'; richFill(q, [['The new route was much shorter than the old one.', C.ink]], -w / 2 + 30, 4, '600 44px Fredoka');
      const cuts = CUTX(q); cuts.forEach((cx, i) => { const pu = prog(t, TG.cut0 + i * 0.32 - 0.25, 0.25); if (pu <= 0) return;
        q.setLineDash([8, 6]); q.strokeStyle = C.ink; q.lineWidth = 3; q.beginPath(); q.moveTo(-w / 2 + 30 + cx, -h / 2); q.lineTo(-w / 2 + 30 + cx, -h / 2 + h * pu); q.stroke(); q.setLineDash([]); });
    } });
    const ci = Math.floor(prog(t, TG.cut0, TG.cut1 - TG.cut0) * 4 - 1e-6);
    if (t > TG.cut0 - 0.2 && t < TG.cut1 + 0.1) { g.font = '600 44px Fredoka'; const cx = 60 + CUTX(g)[clamp(ci, 0, 3)]; const tw = twos(t); scissors(g, cx, 430 + ((tw - TG.cut0) * 4 % 1) * 170, Math.PI / 2, 0.08 + 0.45 * Math.abs(Math.sin(tw * Math.PI * 4)), 0.3); }
  } else {
    // the pieces fly to their rows and turn into coloured card
    g.font = '600 44px Fredoka'; const cx = CUTX(g), starts = [0, cx[0], cx[1], cx[2], cx[3]];
    ROWS.forEach((r, i) => {
      let txt = r.t, col = r.c, glow = 0;
      if (i === 2) { // the intensifier: much → far → a lot → much (each a new layer slapped on)
        if (t >= TG.far && t < TG.alot) { txt = 'far'; glow = 1 - prog(t, TG.far + 0.6, 0.8); }
        else if (t >= TG.alot && t < TG.back) { txt = 'a lot'; glow = 1 - prog(t, TG.alot + 0.6, 0.8); }
      }
      const x = lerp(30 + 30 + starts[i], r.x, EASE.io(u)), y = lerp(470, r.y, EASE.io(u));
      const c2 = colU < 1 ? mix(C.slip, col, colU) : col;
      const relay = i === 2 && t >= TG.far ? slapAt(t, [TG.far, TG.alot, TG.back].filter(v => v <= t).pop(), -70, -6, 0) : null;
      piece(g, x, y, txt, c2, { tc: colU < .5 ? C.ink : '#FFF8E8', glow, dy: relay ? relay.dy : 0, rot: relay ? relay.rot : (i % 2 ? 1 : -1) * 0.8, lift: relay ? relay.h : 0 });
      g.font = '64px "Lilita One"'; const pw = g.measureText(txt).width + 44;
      label(g, x + pw / 2, y + 116, r.lab, prog(t, TG.col + 0.3 + i * 0.12, 0.2));
    });
  }
  // the general pattern card and the "very" slip (torn away when the change starts)
  const tornK = prog(t, TG.tear, 0.5);
  if (t >= TG.pat && tornK < 1) {
    const s = slapAt(t, TG.pat, -160, -4, -1); g.save(); g.translate(lerp(0, -1300, EASE.i(tornK)), lerp(0, -200, EASE.i(tornK))); g.rotate(-0.25 * tornK);
    slipRect(g, 50, 820 + s.dy, 980, 170, { rot: s.rot, h: Math.max(s.h, tornK), double: true, draw: (q, w, h) => {
      q.textAlign = 'center'; q.textBaseline = 'alphabetic';
      richFill(q, [['much / far / a lot', C.intf], [' + ', C.ink], ['karşılaştırma sıfatı', C.comp]], 0, -h / 2 + 76, '600 44px Fredoka', 'center');
      richFill(q, [['(+ ', C.ink], ['than …', C.than], [')', C.ink]], 0, -h / 2 + 136, '600 40px Fredoka', 'center');
    } }); g.restore();
  }
  if (t >= TG.very && tornK < 1) {
    const s = slapAt(t, TG.very, -120, 3, 1); g.save(); g.translate(lerp(0, 1300, EASE.i(tornK)), lerp(0, -150, EASE.i(tornK))); g.rotate(0.2 * tornK);
    slipRect(g, 80, 1020 + s.dy, 920, 110, { rot: s.rot, h: Math.max(s.h, tornK), frame: false, draw: (q, w, h) => {
      q.textAlign = 'left'; q.textBaseline = 'middle';
      richFill(q, [['very', C.ink], [' + yalın sıfat: ', C.ink], ['very short', C.ink]], -w / 2 + 30, 2, '600 40px Fredoka');
      checkMark(q, w / 2 - 350, 0, .8, C.than, t, TG.very + 0.4);
      richFill(q, [['very shorter', C.ink]], w / 2 - 305, 2, '600 40px Fredoka');
      q.strokeStyle = C.red; q.lineWidth = 4; const sw = 200 * prog(t, TG.veryX, 0.2); q.beginPath(); q.moveTo(w / 2 - 309, 2); q.lineTo(w / 2 - 309 + sw * 1.15, 2); q.stroke();
    } });
    stampX(g, 980, 1075, .7, t, TG.veryX + 0.1); g.restore();
  }
  if (t >= TG.tear && t < TG.tear + 0.5) flecks(g, t, TG.tear, [540, 960], [C.slip, C.paper, C.intf], 16, 1.2);
  // change (a): a small difference
  if (t >= TG.small && t < TG.clear + 0.5) {
    const cl = prog(t, TG.clear, 0.45), s = slapAt(t, TG.small, -120, -3, -1);
    g.save(); g.translate(lerp(0, -1300, EASE.i(cl)), 0);
    slipRect(g, 60, 830 + s.dy, 960, 100, { rot: s.rot, h: Math.max(s.h, cl), fill: C.caption, frame: false, draw: (q, w, h) => {
      q.textAlign = 'center'; q.textBaseline = 'middle'; richFill(q, [['küçük fark: ', C.ink], ['slightly / a bit', C.intf], [' shorter', C.comp]], 0, 3, '600 42px Fredoka', 'center'); } });
    g.restore();
  }
  // change (b): a long adjective: much shorter → much more expensive
  if (t >= TG.mini && t < TG.clear + 0.5) {
    const cl = prog(t, TG.clear, 0.45), s = slapAt(t, TG.mini, -120, 2, 0.5);
    g.save(); g.translate(lerp(0, 1300, EASE.i(cl)), 0);
    const y = 965 + s.dy; let x = 70;
    x += piece(g, x, y, 'much', C.intf, { font: '54px "Lilita One"', h: 90, lift: s.h }) + 16;
    if (t < TG.more) piece(g, x, y, 'shorter', C.comp, { font: '54px "Lilita One"', h: 90, lift: s.h });
    else {
      const m = slapAt(t, TG.more, -90, -8, -1);
      const wm = piece(g, x, y + m.dy, 'more', C.comp, { font: '54px "Lilita One"', h: 90, lift: m.h, rot: m.rot, glow: 1 - prog(t, TG.more + 1.0, 0.8) });
      const e = slapAt(t, TG.more + 0.35, -90, 6, 1); if (e.on) piece(g, x + wm + 16, y + e.dy, 'expensive', C.comp, { font: '54px "Lilita One"', h: 90, lift: e.h, rot: e.rot });
    }
    if (t >= TG.expX) {
      const s2 = slapAt(t, TG.expX, -80, 4, 2);
      slipRect(g, 600, 1090 + s2.dy, 400, 84, { rot: s2.rot, h: s2.h, frame: false, draw: (q, w, h) => { q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = C.ink; q.font = '600 38px Fredoka'; q.fillText('much expensiver', 0, 3); } });
      stampX(g, 960, 1128, .62, t, TG.expX + 0.35);
    }
    g.restore();
  }
  // change (c): the negative
  if (t >= TG.bus) {
    const s = slapAt(t, TG.bus, -120, -2, -0.5), y = 860 + s.dy; let x = 40; const f = { font: '46px "Lilita One"', h: 84, lift: s.h };
    const gl = clamp(1 - prog(t, TG.busG + 1.6, 0.8), 0, 1) * (t >= TG.busG ? 1 : 0);
    x += piece(g, x, y, 'The bus', C.subj, f) + 12;
    x += piece(g, x, y, "isn't", C.verb, { ...f, glow: gl }) + 12;
    x += piece(g, x, y, 'much', C.intf, { ...f, glow: gl }) + 12;
    piece(g, x, y, 'cheaper', C.comp, f);
    piece(g, 300, y + 100, 'than the train.', C.than, f);
    if (t >= TG.notmuch) { const n = slapAt(t, TG.notmuch, -100, -4, -1.5);
      slipRect(g, 220, 1080 + n.dy, 640, 96, { rot: n.rot, h: n.h, fill: C.caption, double: true, draw: (q, w, h) => { q.textAlign = 'center'; q.textBaseline = 'middle'; richFill(q, [['not much', C.intf], [' = fark az', C.ink]], 0, 3, '600 44px Fredoka', 'center'); } }); }
  }
}
function CUTX(g) {   // x positions (from the strip's text start) of the four cuts between the word groups
  const s = 'The new route was much shorter than the old one.', parts = ['The new route ', 'was ', 'much ', 'shorter '];
  g.font = '600 44px Fredoka'; let acc = '', out = [];
  for (const p of parts) { acc += p; out.push(g.measureText(acc).width - g.measureText(' ').width / 2); }
  void s; return out;
}
function mix(a, b, u) { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], u))).join(',')})`; }
function evGram() {
  ev(TG.in + 0.22, 'slap'); for (let i = 0; i < 4; i++) ev(TG.cut0 + i * 0.35 + 0.1, 'snip'); ev(TG.spread, 'whoosh');
  ev(TG.pat + 0.22, 'slap'); ev(TG.very + 0.22, 'slap'); ev(TG.veryX + 0.15, 'thump'); ev(TG.tear, 'tear');
  ev(TG.far + 0.22, 'slap'); ev(TG.alot + 0.22, 'slap'); ev(TG.small + 0.22, 'pop'); ev(TG.back + 0.22, 'slap'); ev(TG.mini + 0.22, 'slap');
  ev(TG.more + 0.22, 'slap'); ev(TG.more + 0.57, 'slap'); ev(TG.expX + 0.22, 'pop'); ev(TG.expX + 0.4, 'thump'); ev(TG.clear, 'tear'); ev(TG.bus + 0.22, 'slap'); ev(TG.notmuch + 0.22, 'slap');
}

// ================================================================ PANEL 3 · check (a): plane or train
let TQ;
function quizTimes() { TQ = { in: T0('s23') - 1.2, freeze: T0('s23') + 0.3, opts: T0('s24'), cd0: T1('s24') + 0.1, cd1: T0('s25') - 0.05, ans: T0('s25') }; }
function plane(g, x, y, a, s, h) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); shadowOn(g, h, s);
  const p1 = new Path2D(); p1.moveTo(70, 0); p1.lineTo(-60, -34); p1.lineTo(-30, 0); p1.closePath();
  const p2 = new Path2D(); p2.moveTo(70, 0); p2.lineTo(-60, 30); p2.lineTo(-30, 0); p2.closePath();
  cardStroke(g, p1, '#F7F1E2', 5); cardStroke(g, p2, '#E2D7BE', 5); shadowOff(g);
  g.strokeStyle = 'rgba(43,34,25,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(70, 0); g.lineTo(-30, 0); g.stroke(); brass(g, -6, 0, 5); g.restore();
}
function train(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); shadowOn(g, .12, s);
  const cars = [[-190, '#4F6B57'], [-95, '#4F6B57']];
  for (const [cx, col] of cars) { const p = new Path2D(); p.rect(cx, -40, 86, 46); cardStroke(g, p, col, 5); }
  const eng = new Path2D(); eng.moveTo(0, 6); eng.lineTo(0, -46); eng.lineTo(40, -46); eng.lineTo(40, -26); eng.lineTo(92, -26); eng.lineTo(104, 6); eng.closePath(); cardStroke(g, eng, '#3A3330', 5);
  const ch = new Path2D(); ch.rect(66, -50, 14, 24); cardStroke(g, ch, '#B6573E', 4); shadowOff(g);
  g.fillStyle = 'rgba(240,230,205,.9)'; for (const cx of [-180, -150, -85, -55]) g.fillRect(cx, -32, 20, 16); g.fillRect(8, -38, 22, 16);
  for (const wx of [-170, -118, -75, -23, 18, 52, 84]) brass(g, wx, 10, 9);
  g.restore();
}
function panelQuiz(g, t) {
  // the printed map again, closer on Europe; a paper plane above a paper train
  const f = P(16, 47), z = 2.1;
  g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-f[0], -f[1]); blitMap(g, 1); g.restore();
  paperOver(g, 0, 0, W, H, .25);
  const tt = Math.min(t, TQ.freeze), r1 = [130, 1120], r2 = [980, 980];
  g.save(); g.setLineDash([16, 10]); g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, 1190); g.quadraticCurveTo(520, 1060, 1120, 1120); g.stroke(); g.restore();
  g.save(); g.setLineDash([6, 10]); g.strokeStyle = 'rgba(43,34,25,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(r1[0], r1[1] - 200); g.quadraticCurveTo(540, 520, r2[0], r2[1] - 250); g.stroke(); g.restore();
  const up = prog(twos(tt), TQ.in, 3.2), ut = prog(twos(tt), TQ.in, 3.2) * 0.42;
  const bz = (u, a, c, b) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * c + u * u * b;
  const px = bz(up, r1[0], 540, r2[0]), py = bz(up, r1[1] - 200, 520, r2[1] - 250), pa = Math.atan2(bz(up + .01, r1[1] - 200, 520, r2[1] - 250) - py, bz(up + .01, r1[0], 540, r2[0]) - px);
  const tx = lerp(160, 1240, ut), ty = bz(tx / 1080, 1190, 1060, 1120) - 8;
  train(g, tx, ty, 0.9); plane(g, px, py, pa, 1.15, 0.9);
  if (t >= TQ.freeze) { g.save(); g.globalAlpha = .18 * prog(t, TQ.freeze, .25); g.fillStyle = '#5A5048'; g.fillRect(0, 250, W, 1000); g.restore(); }
  // the question
  const qs = slapAt(t, T0('s23') - 0.45, -200, -4, -1);
  if (qs.on) slipRect(g, 50, 270 + qs.dy, 980, 210, { rot: qs.rot, h: qs.h, double: true, draw: (q, w, h) => {
    q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillStyle = C.ink; q.font = '600 30px Fredoka'; q.fillText('SIRA SENDE', -w / 2 + 36, -h / 2 + 40);
    q.textAlign = 'center';
    const fill = t >= TQ.ans; const font = '60px "Lilita One"';
    richFill(q, [['A plane is ', C.ink], [fill ? 'far' : '____', fill ? C.intf : C.ink], [' faster', C.comp]], 0, -4, font, 'center');
    richFill(q, [['than a train.', C.than]], 0, 62, font, 'center');
  } });
  for (const [i, L, word] of [[0, 'a)', 'very'], [1, 'b)', 'far']]) {
    const o = slapAt(t, TQ.opts + i * 0.3 - 0.4, -120, i ? 5 : -5, i ? 2 : -2); if (!o.on) continue;
    const right = i === 1 && t >= TQ.ans, wrong = i === 0 && t >= TQ.ans;
    slipRect(g, 110 + i * 460, 500 + o.dy, 400, 120, { rot: o.rot, h: o.h, fill: right ? C.intf : C.slip, frameCol: right ? '#FFF8E8' : C.ink, draw: (q, w, h) => {
      q.textAlign = 'center'; q.textBaseline = 'middle'; q.globalAlpha = wrong ? .45 : 1; q.fillStyle = right ? '#FFF8E8' : C.ink; q.font = '64px "Lilita One"'; q.fillText(`${L} ${word}`, 0, 4); } });
    if (right) { checkMark(g, 110 + i * 460 + 360, 520, 1, C.than, t, TQ.ans + 0.1); glowRect(g, 110 + i * 460, 500, 400, 120, 1 - prog(t, TQ.ans + 1.2, .8)); }
  }
  countdown(g, 540, 760, t, TQ.cd0, TQ.cd1);
  if (t >= TQ.ans + 0.6) { const s = slapAt(t, WT('s25', 'faster') - 0.1, -100, 3, 1);
    if (s.on) slipRect(g, 90, 690 + s.dy, 900, 100, { rot: s.rot, h: s.h, fill: C.caption, frame: false, draw: (q, w, h) => { q.textAlign = 'center'; q.textBaseline = 'middle';
      richFill(q, [['faster', C.comp], [' zaten karşılaştırma → ', C.ink], ['far', C.intf]], 0, 3, '600 42px Fredoka', 'center'); } }); }
}
function evQuiz() { ev(TQ.in, 'whoosh'); ev(T0('s23') - 0.23, 'slap'); ev(TQ.opts - 0.18, 'slap'); ev(TQ.opts + 0.12, 'slap'); for (let k = 0; k < 3; k++) ev(TQ.cd0 + k * (TQ.cd1 - TQ.cd0) / 3, 'tick'); ev(TQ.ans, 'ding'); ev(WT('s25', 'faster') + 0.12, 'pop'); }

// ================================================================ PANEL 4 · check (b): build it yourself (two phones)
let TB;
function buildTimes() { TB = { card: T0('s26a') - 0.1, hint: WT('s26', 'dayanıyor') - 0.1, cd0: T1('s26') + 0.1, cd1: T0('s27') - 0.05, ans: T0('s27'), alt: T1('s27') + 0.15 }; }
function phone(g, x, y, s, bars, rot, tag) {
  g.save(); g.translate(x, y); g.rotate(rot * D2R); g.scale(s, s); shadowOn(g, .15, s);
  const body = new Path2D(); body.roundRect(-90, -170, 180, 340, 26); cardStroke(g, body, '#3A3330', 6); shadowOff(g);
  g.fillStyle = '#DDE7E4'; g.fillRect(-72, -140, 144, 270); paperOver(g, -72, -140, 144, 270, .3);
  g.strokeStyle = C.ink; g.lineWidth = 5; g.strokeRect(-40, -60, 80, 140); g.fillStyle = C.ink; g.fillRect(-16, -74, 32, 14);
  for (let i = 0; i < 4; i++) { if (i < bars) { g.fillStyle = C.comp; g.fillRect(-30, 52 - i * 33, 60, 26); } }
  g.fillStyle = C.ink; g.font = '600 26px Fredoka'; g.textAlign = 'center'; g.fillText(tag, 0, 118); brass(g, 0, -152, 6);
  g.restore();
}
function panelBuild(g, t) {
  g.fillStyle = C.page; g.fillRect(0, 0, W, H); paperOver(g, 0, 0, W, H, .5);
  g.save(); g.globalAlpha = .16; const f = P(60, 20); g.translate(540, 960); g.scale(1.6, 1.6); g.translate(-f[0], -f[1]); blitMap(g, 1); g.restore();
  phone(g, 330, 1190, 0.82, 1, -6, 'old'); phone(g, 760, 1170, 0.9, 4, 5, 'new');
  const c = slapAt(t, TB.card, -200, -4, -1);
  if (c.on) slipRect(g, 50, 270 + c.dy, 980, 250, { rot: c.rot, h: c.h, double: true, draw: (q, w, h) => {
    q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.fillStyle = C.ink; q.font = '600 30px Fredoka'; q.fillText('KENDİN KUR', -w / 2 + 40, -h / 2 + 58);
    richFill(q, [['Yeni telefonun pili eskisinden', C.ink]], -w / 2 + 40, -h / 2 + 126, '600 50px Fredoka');
    richFill(q, [['çok ', C.intf], ['daha uzun', C.comp], [' dayanıyor.', C.ink]], -w / 2 + 40, -h / 2 + 196, '600 50px Fredoka');
  } });
  const hs = slapAt(t, TB.hint, -100, 4, 2);
  if (hs.on) slipRect(g, 660, 535 + hs.dy, 300, 76, { rot: hs.rot, h: hs.h, frame: false, draw: (q, w, h) => { q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = C.ink; q.font = 'italic 40px "IM Fell English"'; q.fillText('(last long)', 0, 3); } });
  countdown(g, 540, 700, t, TB.cd0, TB.cd1);
  if (t >= TB.ans) {
    const pcs = [['The new battery', C.subj, 50, 640], ['lasts', C.verb, 590, 640], ['much', C.intf, 50, 760], ['longer', C.comp, 300, 760], ['than the old one', C.than, 50, 880]];
    pcs.forEach(([tx, col, x, y], i) => { const s = slapAt(t, TB.ans + i * 0.28, -110, i % 2 ? 4 : -4, i % 2 ? 0.8 : -0.8); if (s.on) piece(g, x, y + s.dy, tx, col, { font: '54px "Lilita One"', h: 92, lift: s.h, rot: s.rot }); });
  }
  if (t >= TB.alt) { const s = slapAt(t, TB.alt, -100, 3, 1.5);
    slipRect(g, 590, 860 + s.dy, 440, 110, { rot: s.rot, h: s.h, fill: C.caption, frame: false, draw: (q, w, h) => { q.textAlign = 'center'; q.textBaseline = 'middle';
      richFill(q, [['far', C.intf], [' / ', C.ink], ['a lot', C.intf], [' longer', C.comp]], 0, 2, '600 40px Fredoka', 'center'); } });
    checkMark(g, 990, 870, .9, C.than, t, TB.alt + 0.3); }
}
function evBuild() { ev(TB.card + 0.22, 'slap'); ev(TB.hint + 0.22, 'pop'); for (let k = 0; k < 3; k++) ev(TB.cd0 + k * (TB.cd1 - TB.cd0) / 3, 'tick'); for (let i = 0; i < 5; i++) ev(TB.ans + i * 0.28 + 0.22, 'slap'); ev(TB.alt + 0.22, 'pop'); }

// ================================================================ PANEL 5 · the title card (seen when the page is revealed)
function panelTitle(g) {
  g.fillStyle = '#E9DFC6'; g.fillRect(0, 0, W, H); paperOver(g, 0, 0, W, H, .5);
  slipRect(g, 80, 520, 920, 760, { rot: -1.2, double: true, draw: (q, w, h) => {
    q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = C.ink;
    q.font = '600 40px Fredoka'; q.fillText('DİLBİLGİSİ · YDT / YDS', 0, -260);
    q.font = '110px "Lilita One"'; q.fillStyle = C.ink; q.fillText('very shorter', 0, -120); q.strokeStyle = C.red; q.lineWidth = 9; q.beginPath(); q.moveTo(-330, -116); q.lineTo(330, -124); q.stroke();
    richFill(q, [['much', C.intf], [' shorter', C.comp]], 0, 40, '120px "Lilita One"', 'center');
    q.font = 'italic 44px "IM Fell English"'; q.fillStyle = C.ink; q.fillText('the Suez Canal, 1869', 0, 190);
    q.font = '600 46px Fredoka'; q.fillText('ingilizcecim.com', 0, 290);
  } });
  ship(g, 830, 1400, 0, 1.4, 0.2, true); scissors(g, 240, 1420, -0.4, 0.4, 0.2);
}

// ================================================================ THE PAGE and its camera
const GUT = 50, PW = W, PH = H;
const PAN = [{ c: 0, r: 0, f: panelOpen }, { c: 1, r: 0, f: panelMap }, { c: 0, r: 1, f: panelGram }, { c: 1, r: 1, f: panelQuiz }, { c: 0, r: 2, f: panelBuild }, { c: 1, r: 2, f: panelTitle }];
PAN.forEach(p => { p.x = GUT + p.c * (PW + GUT); p.y = GUT + p.r * (PH + GUT); p.cx = p.x + PW / 2; p.cy = p.y + PH / 2; });
const PAGE = { w: 2 * PW + 3 * GUT, h: 3 * PH + 4 * GUT };
let CK, TS;   // camera keys; summary times
function camKeys() {
  const a = T1('s02') + 0.15, b = T1('s08') + 0.35, c = T0('s23') - 0.85, d = T0('s26') - 0.55, e = T0('s29') - 0.25;
  const pv = i => [PAN[i].cx, PAN[i].cy, 1], all = [PAGE.w / 2, PAGE.h / 2 + 40, 0.305];
  CK = [[0, [...pv(0).slice(0, 2), 1.0]], [a, [PAN[0].cx, PAN[0].cy, 1.03]], [a + 0.6, pv(1), 'io'],
    [b, pv(1)], [b + 0.35, [(PAN[1].cx + PAN[2].cx) / 2, (PAN[1].cy + PAN[2].cy) / 2, 0.62], 'i'], [b + 0.75, pv(2), 'o'],
    [c, [PAN[2].cx, PAN[2].cy, 1.0]], [c + 0.6, pv(3), 'io'],
    [d, pv(3)], [d + 0.3, [(PAN[3].cx + PAN[4].cx) / 2, (PAN[3].cy + PAN[4].cy) / 2, 0.62], 'i'], [d + 0.65, pv(4), 'o'],
    [e, pv(4)], [e + 1.1, all, 'io'], [99, [all[0], all[1], 0.315]]];
  TS = { pull: e, card: e + 1.0, l1: e + 1.5, l2: WT('s29', 'much') - 0.2, l3: WT('s29', 'güçlendirir') + 0.2, strips: T0('s32') - 0.75, x: WT('s32', 'much') - 0.1, ok: WT('s32', 'shorter'), site: T1('s32') + 0.2 };
  ev(a, 'whoosh'); ev(b, 'whoosh'); ev(c, 'whoosh'); ev(d, 'whoosh'); ev(e, 'whoosh');
  ev(TS.card + 0.22, 'slapBig'); ev(TS.l1, 'pop'); ev(TS.l2, 'pop'); ev(TS.l3, 'pop'); ev(TS.strips + 0.22, 'slap'); ev(TS.strips + 0.5, 'slap'); ev(TS.x + 0.12, 'thump'); ev(TS.ok, 'ding'); ev(TS.site + 0.22, 'slap');
}
function camAt(t) { const v = K(t, CK); return { cx: v[0], cy: v[1], s: v[2] }; }
const PCV = PAN.map(() => canvas(PW, PH));
let TABLE, PAGEBG;
function drawPage(t) {
  const cam = camAt(t), g = MAIN;
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(TABLE, 0, 0);
  g.save(); g.translate(540, 960); g.scale(cam.s, cam.s); g.translate(-cam.cx, -cam.cy);
  shadowOn(g, 0.3, 1 / cam.s); g.fillStyle = C.paper; g.fillRect(0, 0, PAGE.w, PAGE.h); shadowOff(g);
  const x0 = cam.cx - 540 / cam.s, x1 = cam.cx + 540 / cam.s, y0 = cam.cy - 960 / cam.s, y1 = cam.cy + 960 / cam.s;
  PAN.forEach((p, i) => {
    if (p.x > x1 || p.x + PW < x0 || p.y > y1 || p.y + PH < y0) return;
    const q = PCV[i].getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.save(); q.beginPath(); q.rect(0, 0, PW, PH); q.clip();
    p.f(q, panelTime(i, t), i === 1 && t >= TM.q && t < T1('s08') + 0.6); q.restore();
    g.drawImage(PCV[i], p.x, p.y);
    g.strokeStyle = C.ink; g.lineWidth = 7; g.strokeRect(p.x, p.y, PW, PH);
  });
  g.restore();
}
function panelTime(i, t) {   // each panel's clock stops once the camera has left it for good (the page shows each final state)
  const stop = [T1('s02') + 0.8, T1('s08') + 1.2, T0('s23') - 0.3, T0('s26') + 0.2, 999, 999][i];
  return Math.min(t, stop);
}
function summary(g, t) {
  if (t < TS.card) return;
  const s = slapAt(t, TS.card, -300, -5, -0.8);
  slipRect(g, 40, 250 + s.dy, 1000, 1110, { rot: s.rot, h: s.h, double: true, draw: (q, w, h) => {
    q.textAlign = 'center'; q.textBaseline = 'alphabetic'; q.fillStyle = C.ink; q.font = '64px "Lilita One"'; q.fillText('ÖZET', 0, -h / 2 + 92);
    const L = (y, t0, runs) => { if (t < t0) return; q.save(); q.globalAlpha = prog(t, t0, .25); richFill(q, runs, -w / 2 + 50, y, '600 38px Fredoka'); q.restore(); };
    q.textAlign = 'left';
    L(-h / 2 + 170, TS.l1, [['Ne zaman? ', C.ink]]); L(-h / 2 + 222, TS.l1, [['İki şeyi karşılaştırırken farkın büyük', C.ink]]); L(-h / 2 + 270, TS.l1, [['olduğunu söylemek için.', C.ink]]);
    L(-h / 2 + 348, TS.l2, [['Nasıl? ', C.ink], ['much / far / a lot', C.intf], [' + ', C.ink], ['shorter', C.comp]]);
    L(-h / 2 + 400, TS.l2, [['much more', C.intf], [' + uzun sıfat', C.comp], ['  ·  very + yalın sıfat', C.ink]]);
    L(-h / 2 + 478, TS.l3, [['Örnek: ', C.ink], ['The new route was ', C.subj], ['much ', C.intf], ['shorter', C.comp]]);
    L(-h / 2 + 530, TS.l3, [['than the old one.', C.than]]);
    q.strokeStyle = 'rgba(43,34,25,.45)'; q.lineWidth = 2; q.beginPath(); q.moveTo(-w / 2 + 50, -h / 2 + 580); q.lineTo(w / 2 - 50, -h / 2 + 580); q.stroke();
  } });
  // the two strips from the opening come back
  [['The new route was very shorter.', 0], ['The new route was much shorter.', 1]].forEach(([txt, i]) => {
    const a = slapAt(t, TS.strips + i * 0.28, -120, i ? 3 : -3, i ? 1 : -1); if (!a.on) return;
    const y = 860 + i * 135 + a.dy, ok = i === 1 && t >= TS.ok;
    slipRect(g, 80, y, 920, 116, { rot: a.rot, h: a.h, frame: false, fill: ok ? '#F8E3C8' : C.slip, draw: (q, w, h) => {
      q.textAlign = 'left'; q.textBaseline = 'middle';
      if (i === 0) { richFill(q, [[txt, C.ink]], -w / 2 + 30, 3, '46px "Lilita One"'); if (t >= TS.x) { q.strokeStyle = C.red; q.lineWidth = 6; q.beginPath(); q.moveTo(-w / 2 + 26, 4); q.lineTo(-w / 2 + 26 + 760 * prog(t, TS.x, .2), 0); q.stroke(); } }
      else richFill(q, [['The new route was ', C.ink], ['much', C.intf], [' shorter.', C.comp]], -w / 2 + 30, 3, '46px "Lilita One"');
    } });
    if (i === 0) stampX(g, 930, 918, .75, t, TS.x + 0.1);
    if (ok) checkMark(g, 945, 1053, 1.1, C.than, t, TS.ok);
  });
  const st = slapAt(t, TS.site, -120, -3, -1.5);
  if (st.on) slipRect(g, 290, 1245 + st.dy, 500, 96, { rot: st.rot, h: st.h, fill: C.ink, frame: false, draw: (q) => { q.fillStyle = C.slip; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '52px "Lilita One"'; q.fillText('ingilizcecim.com', 0, 4); } });
}
function drawKapak(g) {   // cover: the series label + title over the fullest frame (the map with both routes)
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  slipRect(g, 60, 300, 960, 420, { rot: -1.5, double: true, draw: (q, w, h) => {
    q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = C.ink; q.font = '600 38px Fredoka'; q.fillText('DİLBİLGİSİ · YDT / YDS', 0, -150);
    q.font = '120px "Lilita One"'; q.fillText('very shorter?', 0, -46); q.strokeStyle = C.red; q.lineWidth = 9; q.beginPath(); q.moveTo(-360, -42); q.lineTo(360, -50); q.stroke();
    richFill(q, [['much', C.intf], [' shorter', C.comp]], 0, 104, '144px "Lilita One"', 'center');
  } });
  g.restore();
}

// ---------------------------------------------------------------- frame
function render(t) {
  t = t + FROM;
  drawPage(t);
  const g = MAIN; g.setTransform(1, 0, 0, 1, 0, 0);
  summary(g, t);
  if (!KAPAK) caption(g, t); else drawKapak(g);
  // warm vignette
  const v = g.createRadialGradient(540, 900, 700, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,25,10,.22)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
window.render = render;

async function boot() {
  Z = await (await fetch('ses/zaman.json')).json();
  Z.satirlar.forEach(l => { LN[l.id] = l; });
  GEO = await (await fetch('harita.json')).json();
  FULL = Z.dur - 0.75; TO = +(QS.get('to') || FULL); window.DUR = TO - FROM;
  await Promise.all(['600 40px Fredoka', 'italic 600 40px Fredoka', '40px "Lilita One"', '40px FellSC', 'italic 40px "IM Fell English"', '40px OldStd', '40px OldStdB'].map(f => document.fonts.load(f, 'AğŞİ1869')));
  TEX = makePaper(1200, 1200, 7);
  RO = poly(OLD); RN = poly(NEW); RC = poly(CANAL);
  bakeMaps();
  TABLE = canvas(W, H); { const g = TABLE.getContext('2d'); g.fillStyle = C.table; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .7; g.drawImage(TEX, 0, 0, W, H); }
  mapTimes(); gramTimes(); quizTimes(); buildTimes(); camKeys(); buildCaps();
  evOpen(); evMap(); evGram(); evQuiz(); evBuild();
  window.EV = EVQ.filter(e => e.t >= FROM && e.t < TO).map(e => ({ ...e, t: +(e.t - FROM).toFixed(3) })).sort((a, b) => a.t - b.t);
  window.TEXTS = [];
  window.READY = true;
}
boot();
