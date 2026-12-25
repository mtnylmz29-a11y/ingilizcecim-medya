// ingilizcecim · 2026-12-25 · "The former / the latter" — ipad-sketch page (content). Engine: engine.js.
// One tall tablet page (2 columns × 4 rows of 1080×1100 sections); timing comes from ses/zaman.json.
const PAL = { blue: '#7aa3dc', blueDk: '#4f7fc4', green: '#93c27c', greenDk: '#5f9a55', strip: '#f6e7c1', card: '#f5e9c4',
  tintW: '#aac6ec', tintE: '#bfdca9', grey: '#bab2a7', sage: '#a9c79a', land: '#e6d3a8' };
let Z = null; const LN = {};
const ln = id => LN[id];
// time of the first spoken word that starts with `w` in line id (falls back to a fraction of the line)
function wt(id, w, frac = 0) {
  const l = LN[id]; if (!l) return 0;
  const k = (l.kelimeler || []).find(q => q.w.toLowerCase().replace(/[^a-zçğıöşü0-9']/g, '').startsWith(w.toLowerCase()));
  return k ? k.t0 : l.t0 + (l.t1 - l.t0) * frac;
}
const dur = id => LN[id].t1 - LN[id].t0;

// ---------- small drawing helpers (all built from PEN / BLOB / TXT of the engine) ----------
function rectP(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
function box(x0, y0, x1, y1, t0, d, o = {}) {
  const j = () => rnd(-2, 2);
  const P = [[x0 + j(), y0 + j()], [x1 + j(), y0 + j()], [x1 + j(), y1 + j()], [x0 + j(), y1 + j()], [x0 + j(), y0 + 3]];
  return PEN(P, { w: o.w ?? 2.2, smooth: false, ta: 0.03, tb: 0.03, wob: 0.6, layer: o.layer, p: o.p }, t0, d);
}
function cardBlock(x0, y0, x1, y1, col, t0, d, o = {}) { return BLOB(rectP(x0, y0, x1, y1), col, { dx: 9, dy: 7, a: o.a ?? 0.7, amp: 2, ang: -0.15, sp: 14, stop: o.stop }, t0, d); }
// colour block under characters i0..i1 of a written text
function hl(e, i0, i1, col, t0, d = 0.12, o = {}) {
  const T = e.T, c0 = T.chars[i0], c1 = T.chars[i1], x0 = T.x + c0.ox - 6, x1 = T.x + c1.ox + c1.adv + 6;
  const y0 = T.y - T.size * (o.top ?? 0.72), y1 = T.y + T.size * (o.bot ?? 0.16);
  return BLOB([[x0, y0 + 2], [x1, y0 - 2], [x1 + 3, y1], [x0 - 3, y1 + 2]], col, { dx: 8, dy: 7, a: o.a ?? 0.85, amp: 1.8, ang: -0.12, sp: 10, replace: o.replace, stop: o.stop }, t0, d);
}
function hls(e, sub, col, t0, d, o) { const i = e.T.s.indexOf(sub); if (i < 0) { console.warn('hls miss', sub); return t0; } return hl(e, i, i + [...sub].length - 1, col, t0, d, o); }
// screen box of a substring (world units) for arrows
function subBox(e, sub) { const T = e.T, i = T.s.indexOf(sub), c0 = T.chars[i], c1 = T.chars[i + [...sub].length - 1];
  return { x0: T.x + c0.ox, x1: T.x + c1.ox + c1.adv, y0: T.y - T.size * 0.72, y1: T.y + T.size * 0.16, cx: T.x + (c0.ox + c1.ox + c1.adv) / 2 }; }
function W_(s, x, y, size, f, t0, d, o = {}) { return TXT(s, x, y, size, Object.assign({ f, k: f === 'CB' ? 0.84 : 0.8 }, o), t0, d); }
// coloured ribbon arrow (colour block along the path, pencil line on top, pencil head)
function ribbon(P, col, t0, d, o = {}) {
  const Sp = spline(P, 3), w = o.w ?? 7, A = [], B = [];
  for (let i = 0; i < Sp.length; i++) { const a = Sp[Math.max(0, i - 1)], b = Sp[Math.min(Sp.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    A.push([Sp[i][0] + nx * w, Sp[i][1] + ny * w]); B.push([Sp[i][0] - nx * w, Sp[i][1] - ny * w]); }
  BLOB(A.concat(B.reverse()), col, { dx: 5, dy: 4, a: 0.9, amp: 1, ang: Math.atan2(P[P.length - 1][1] - P[0][1], P[P.length - 1][0] - P[0][0]) + 1.57, sp: 6 }, t0 + d * 0.55, d * 0.4);
  return arrow(P, { layer: 'graph', w: 2.6, head: 20 }, t0, d * 0.6);
}
function cross(cx, cy, r, t0, d) { PEN([[cx - r, cy - r], [cx + r * 0.9, cy + r]], { layer: 'coral', w: 6.5, ta: 0.08, tb: 0.15, wob: 0.8 }, t0, d * 0.5);
  return PEN([[cx + r, cy - r * 0.95], [cx - r * 0.85, cy + r]], { layer: 'coral', w: 6.5, ta: 0.08, tb: 0.15, wob: 0.8 }, t0 + d * 0.5, d * 0.5); }
function tick(cx, cy, r, col, t0, d) {
  const P = [[cx - r, cy], [cx - r * 0.25, cy + r * 0.72], [cx + r * 1.05, cy - r * 0.95]];
  const Sh = [[cx - r - 8, cy - 4], [cx - r * 0.25, cy + r * 0.58], [cx + r * 1.0, cy - r * 1.05], [cx + r * 1.12, cy - r * 0.82], [cx - r * 0.22, cy + r * 0.92], [cx - r - 6, cy + 10]];
  BLOB(Sh, col, { dx: 6, dy: 5, a: 0.95, amp: 1.2, ang: -0.6, sp: 7 }, t0 + d * 0.5, d * 0.5);
  return PEN(P, { w: 3.4, smooth: false, ta: 0.05, tb: 0.1, wob: 0.6 }, t0, d * 0.5);
}
function capsule(n, label, x, y, t0) {
  circleStroke(x + 34, y - 22, 36, { w: 2.4, a0: -2.2 }, t0, 0.14);
  BLOB(ell(x + 34, y - 22, 36, 36, 0, 0, TAU, 32), C.mustard, { dx: 7, dy: 6, a: 0.85, ang: -0.4, sp: 8 }, t0 + 0.15, 0.08);
  W_(String(n), x + 21, y - 2, 56, 'CB', t0 + 0.2, 0.12);
  return W_(label, x + 92, y, 62, 'CB', t0 + 0.3, 0.42);
}
// countdown chips for the frozen moments (screen space, a paper chip with a coral ring that empties)
const PAUSES = [];
function pause(t0, t1, wx, wy) { PAUSES.push({ t0, t1, wx, wy }); }
// clip a closed polygon to x >= X (or x <= X)
function clipX(P, X, keepRight) {
  const inside = p => keepRight ? p[0] >= X : p[0] <= X, out = [];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) { const u = (X - a[0]) / (b[0] - a[0]); out.push([X, a[1] + (b[1] - a[1]) * u]); } }
  return out;
}

function buildPage() {
  R = mulberry(20261225);
  const sec = (c, r) => [c * 1120, r * 1320];
  let t;

  // ================= A1 · opening: one Turkish sentence, two translations =================
  {
    const [ox, oy] = sec(0, 0), s1 = ln('s01'), s2 = ln('s02'), s3 = ln('s03');
    PEN([[ox + 60, oy + 192], [ox + 1010, oy + 190]], { layer: 'light', w: 1.2, p: 0.5 }, 0.02, 0.1);
    PEN([[ox + 60, oy + 302], [ox + 1010, oy + 300]], { layer: 'light', w: 1.2, p: 0.5 }, 0.1, 0.1);
    const a = W_('İspanya ve Portekiz', ox + 70, oy + 180, 92, 'CB', s1.t0, dur('s01') * 0.55);
    const b = W_('dünyayı ikiye böldü.', ox + 70, oy + 290, 92, 'CB', s1.t0 + dur('s01') * 0.55, dur('s01') * 0.42);
    hls(a, 'İspanya', PAL.blue, s1.t1 - 0.05, 0.14); hls(a, 'Portekiz', PAL.green, s1.t1 + 0.08, 0.14);
    const c = W_('İlki batıyı, ikincisi doğuyu aldı.', ox + 70, oy + 405, 64, 'CM', s2.t0, dur('s02') * 0.85);
    hls(c, 'İlki', PAL.blue, wt('s02', 'ikinci') - 0.05, 0.1, { a: 0.6 }); hls(c, 'ikincisi', PAL.green, s2.t1 - 0.05, 0.12, { a: 0.6 });
    // the two paper strips
    t = s3.t0 - 0.05;
    box(ox + 70, oy + 462, ox + 1010, oy + 628, t, 0.22); cardBlock(ox + 70, oy + 462, ox + 1010, oy + 628, PAL.strip, t + 0.22, 0.12);
    circleStroke(ox + 112, oy + 545, 26, { w: 2.2 }, t + 0.3, 0.08); W_('1', ox + 103, oy + 562, 44, 'CB', t + 0.36, 0.06);
    const st1a = W_('The former took the west;', ox + 160, oy + 530, 56, 'CM', t + 0.4, 0.55);
    const st1b = W_('the latter took the east.', ox + 160, oy + 598, 56, 'CM', t + 0.95, 0.5);
    t = t + 1.45;
    box(ox + 70, oy + 668, ox + 1010, oy + 834, t, 0.2); cardBlock(ox + 70, oy + 668, ox + 1010, oy + 834, PAL.strip, t + 0.2, 0.12);
    circleStroke(ox + 112, oy + 751, 26, { w: 2.2 }, t + 0.28, 0.08); W_('2', ox + 102, oy + 768, 44, 'CB', t + 0.33, 0.06);
    const st2a = W_('The latter took the west;', ox + 160, oy + 736, 56, 'CM', t + 0.38, 0.5);
    const st2b = W_('the former took the east.', ox + 160, oy + 804, 56, 'CM', t + 0.88, 0.45);
    const hq = W_('Hangisi?', ox + 690, oy + 960, 84, 'CB', wt('s03', 'hangi', 0.8), 0.4);
    PEN([[ox + 684, oy + 985], [ox + 840, oy + 979], [ox + 990, oy + 986]], { layer: 'coral', w: 5, ta: 0.05, tb: 0.3, wob: 1 }, wt('s03', 'hangi', 0.8) + 0.42, 0.14);
    // bookend (s29–s30): the wrong strip crossed out, the right one ticked and coloured
    const e29 = ln('s29'), e30 = ln('s30');
    PEN([[ox + 150, oy + 722], [ox + 600, oy + 717], [ox + 860, oy + 724]], { layer: 'coral', w: 4.2, ta: 0.03, tb: 0.05, wob: 0.8 }, e29.t0 + 0.2, 0.22);
    PEN([[ox + 150, oy + 790], [ox + 600, oy + 786], [ox + 860, oy + 792]], { layer: 'coral', w: 4.2, ta: 0.03, tb: 0.05, wob: 0.8 }, e29.t0 + 0.45, 0.22);
    cross(ox + 945, oy + 751, 34, e29.t0 + 0.7, 0.24);
    tick(ox + 940, oy + 540, 36, PAL.blueDk, e30.t0 + 0.05, 0.3);
    hls(st1a, 'The former', PAL.blue, e30.t0 + 0.35, 0.14); hls(st1b, 'the latter', PAL.green, e30.t0 + 0.5, 0.14);
    hls(st1a, 'took the west', C.mustard, e30.t0 + 0.65, 0.16, { a: 0.7 });
    CUE.A1 = [ox + 540, oy + 550];
  }

  // ================= B1 · the scene: 1494, the line on the map =================
  {
    const [ox, oy] = sec(1, 0), s4 = ln('s04'), s5 = ln('s05');
    const mx = lx => ox + 40 + lx, my = ly => oy + 160 + ly * 0.84, M = P => P.map(([x, y]) => [mx(x), my(y)]);
    t = s4.t0;
    const yr = W_('1494', ox + 60, oy + 120, 100, 'CB', t, 0.3);
    hl(yr, 0, 3, C.mustard, t + 0.3, 0.1, { a: 0.8 });
    PEN([[ox + 58, oy + 140], [ox + 250, oy + 137]], { w: 2, ta: 0.05, tb: 0.1 }, t + 0.42, 0.08);
    W_('Tordesillas', ox + 272, oy + 112, 54, 'CM', t + 0.5, 0.3);
    box(ox + 40, oy + 160, ox + 1040, oy + 850, t + 0.15, 0.3, { layer: 'light', w: 1.6 });
    // coasts (rough equirectangular sketch, lon −100…20, lat 50N…40S)
    const NA = [[283, 46], [250, 73], [208, 109], [175, 150], [158, 173], [163, 205], [170, 230], [160, 236], [140, 200], [118, 185], [83, 182], [40, 205], [25, 219], [30, 262], [42, 292], [70, 300], [100, 264], [112, 285], [108, 319], [125, 345], [142, 365], [165, 372], [180, 380], [192, 374], [150, 400], [100, 420], [40, 380], [0, 330], [0, 0], [300, 0]];
    const SA = [[192, 374], [240, 362], [317, 360], [380, 405], [417, 455], [470, 470], [542, 506], [530, 550], [508, 592], [490, 640], [475, 665], [433, 710], [390, 760], [350, 801], [330, 820], [262, 820], [242, 729], [215, 650], [208, 592], [175, 545], [158, 501], [167, 446], [180, 400]];
    const AF = [[1000, 150], [880, 165], [800, 160], [760, 178], [740, 215], [715, 260], [688, 322], [700, 360], [740, 395], [792, 410], [860, 412], [908, 419], [925, 470], [942, 565], [950, 650], [958, 729], [983, 765], [1000, 760]];
    const EU = [[1000, 120], [930, 128], [858, 128], [800, 120], [770, 118], [755, 95], [760, 70], [785, 60], [821, 36], [796, 15], [830, 0], [1000, 0]];
    const PT = [[754, 75], [775, 68], [781, 95], [775, 118], [757, 118], [752, 95]];
    const tc = s4.t0 + 0.55, cd = dur('s04') * 0.75;
    PEN(M(NA.slice(0, 27)), { w: 2.2, ta: 0.05, tb: 0.05, wob: 0.6 }, tc, cd * 0.3);
    PEN(M(SA.concat([SA[0]])), { w: 2.3, ta: 0.05, tb: 0.05, wob: 0.6 }, tc + cd * 0.3, cd * 0.3);
    PEN(M(AF.slice(0, 17)), { w: 2.2, ta: 0.05, tb: 0.05, wob: 0.6 }, tc + cd * 0.6, cd * 0.22);
    PEN(M(EU.slice(0, 11)), { w: 2.2, ta: 0.05, tb: 0.05, wob: 0.6 }, tc + cd * 0.82, cd * 0.12);
    PEN(M([[775, 68], [781, 95], [775, 118]]), { w: 1.4, p: 0.8, wob: 0.3 }, tc + cd * 0.94, cd * 0.05);
    [[633, 300], [645, 318], [628, 322]].forEach(([x, y], i) => circleStroke(mx(x), my(y), 5, { w: 1.6 }, tc + cd * 0.6 + i * 0.03, 0.03));
    // the line: 370 leagues west of Cape Verde (≈ 46°W), dashed, coral
    const LX = 445, dl = wt('s04', 'divided', 0.6);
    for (let k = 0; k < 15; k++) { const y0 = 8 + k * 54; PEN([[mx(LX), my(y0)], [mx(LX + rnd(-1, 1)), my(y0 + 32)]], { layer: 'coral', w: 4, ta: 0.1, tb: 0.1, wob: 0.3 }, dl + k * 0.035, 0.035); }
    // land and sea coloured by the line: west = Spain (blue), east = Portugal (green)
    const tw = wt('s05', 'former', 0.2), te = wt('s05', 'latter', 0.7);
    BLOB(M(rectP(4, 4, LX - 3, 816)), PAL.tintW, { dx: 4, dy: 4, a: 0.45, amp: 2.5, ang: 1.2, sp: 16 }, tw, 0.35);
    BLOB(M(NA), PAL.blue, { dx: 6, dy: 5, a: 0.9, ang: -0.6, sp: 10 }, tw + 0.3, 0.14);
    BLOB(M(clipX(SA, LX, false)), PAL.blue, { dx: 6, dy: 5, a: 0.9, ang: -0.6, sp: 10 }, tw + 0.42, 0.16);
    BLOB(M(rectP(LX + 3, 4, 996, 816)), PAL.tintE, { dx: 4, dy: 4, a: 0.45, amp: 2.5, ang: 1.2, sp: 16 }, te, 0.35);
    BLOB(M(clipX(SA, LX, true)), PAL.green, { dx: 6, dy: 5, a: 0.9, ang: -0.6, sp: 9 }, te + 0.3, 0.12);
    BLOB(M(AF), PAL.green, { dx: 6, dy: 5, a: 0.9, ang: -0.6, sp: 10 }, te + 0.4, 0.14);
    BLOB(M(EU.concat([[1000, 120]])), PAL.land, { dx: 6, dy: 5, a: 0.75, ang: -0.6, sp: 10, cuts: [M(PT)] }, te + 0.52, 0.08);
    BLOB(M([[781, 68], [858, 70], [858, 128], [781, 122]]), PAL.blueDk, { dx: 4, dy: 3, a: 0.85, ang: -0.6, sp: 6 }, tw + 0.58, 0.06);
    BLOB(M(PT), PAL.greenDk, { dx: 3, dy: 3, a: 0.9, ang: -0.6, sp: 5 }, te + 0.6, 0.05);
    W_('Spain', mx(864), my(104), 36, 'CM', tw + 0.66, 0.16);
    W_('Portugal', mx(585), my(160), 40, 'CM', te + 0.68, 0.18);
    PEN(M([[742, 150], [752, 118]]), { w: 1.4, p: 0.8 }, te + 0.86, 0.04);
    W_('BATI', mx(120), my(760), 46, 'CB', tw + 0.1, 0.16);
    W_('DOĞU', mx(560), my(640), 46, 'CB', te + 0.1, 0.16);
    // the sentence on a caption card under the map
    const tcard = s4.t0 + 0.1;
    box(ox + 40, oy + 875, ox + 1040, oy + 1098, tcard, 0.2); cardBlock(ox + 40, oy + 875, ox + 1040, oy + 1098, PAL.card, tcard + 0.2, 0.12);
    const l1 = W_('In 1494, Spain and Portugal divided', ox + 72, oy + 926, 46, 'CM', s4.t0 + 0.3, dur('s04') * 0.55);
    W_('the newly discovered lands.', ox + 72, oy + 976, 46, 'CM', s4.t0 + 0.3 + dur('s04') * 0.55, dur('s04') * 0.38);
    const l3 = W_('The former took the west, and', ox + 72, oy + 1030, 46, 'CM', s5.t0, dur('s05') * 0.5);
    const l4 = W_('the latter took the east.', ox + 72, oy + 1080, 46, 'CM', s5.t0 + dur('s05') * 0.5, dur('s05') * 0.45);
    hls(l1, 'Spain', PAL.blue, wt('s04', 'spain', 0.4) + 0.1, 0.1); hls(l1, 'Portugal', PAL.green, wt('s04', 'portugal', 0.5) + 0.1, 0.1);
    hls(l3, 'The former', PAL.blue, tw + 0.05, 0.12); hls(l4, 'the latter', PAL.green, te + 0.05, 0.12);
    // step 2: the question, the frozen frame, the answer
    const s6 = ln('s06'), s7 = ln('s07');
    W_('Batıyı kim aldı?', ox + 600, oy + 118, 62, 'CB', s6.t0, dur('s06') * 0.9);
    PEN([[ox + 596, oy + 138], [ox + 800, oy + 132], [ox + 1010, oy + 139]], { layer: 'coral', w: 4.5, ta: 0.05, tb: 0.3, wob: 1 }, s6.t1, 0.14);
    pause(s6.t1 + 0.1, s7.t0, mx(250), my(520));
    BLOB(M(rectP(4, 4, LX - 3, 816)), PAL.tintW, { dx: 4, dy: 4, a: 0.85, amp: 2.5, ang: 1.2, sp: 16, replace: true, cuts: [M(NA), M(clipX(SA, LX, false))] }, s7.t0, 0.3);
    const ans = W_('İspanya', mx(195), my(300), 64, 'CB', s7.t0 + 0.12, 0.3);
    W_('Portekiz', mx(515), my(255), 52, 'CB', wt('s07', 'çünkü', 0.4), 0.25);
    W_('önce anılan', mx(205), my(352), 40, 'CM', wt('s07', 'önce', 0.6), 0.25, { layer: 'coral' });
    CUE.B1 = [ox + 540, oy + 550]; CUE.map = [ox + 540, oy + 520];
  }

  // ================= A2 · break the sentence into parts, the pattern =================
  {
    const [ox, oy] = sec(0, 1), s7 = ln('s07'), s10 = ln('s10'), s11 = ln('s11'), s12 = ln('s12');
    const tA2 = s7.t1 + 0.1;
    capsule(1, 'Cümleyi parçalayalım', ox + 40, oy + 100, tA2);
    // row 1: Spain · and · Portugal
    const tS = tA2 + 0.55, tP = tA2 + 1.0;
    const sp = W_('Spain', ox + 100, oy + 300, 82, 'CB', tS, 0.22);
    box(ox + 80, oy + 225, ox + 100 + sp.T.tot + 22, oy + 330, tS + 0.22, 0.14);
    hl(sp, 0, 4, PAL.blue, tS + 0.36, 0.1);
    W_('and', ox + 330, oy + 296, 62, 'CM', tS + 0.4, 0.12);
    const po = W_('Portugal', ox + 470, oy + 300, 82, 'CB', tP, 0.26);
    box(ox + 450, oy + 225, ox + 470 + po.T.tot + 22, oy + 330, tP + 0.26, 0.14);
    hl(po, 0, 7, PAL.green, tP + 0.4, 0.1);
    W_('1. anılan', ox + 96, oy + 385, 44, 'CM', tP + 0.55, 0.2, { layer: 'coral' });
    W_('2. anılan', ox + 500, oy + 385, 44, 'CM', tP + 0.8, 0.2, { layer: 'coral' });
    // row 2: The former → Spain
    const fo = W_('The former', ox + 100, oy + 540, 76, 'CB', Math.max(s10.t0, tP + 1.1), 0.4);
    box(ox + 80, oy + 470, ox + 100 + fo.T.tot + 22, oy + 568, s10.t0 + 0.4, 0.14);
    hl(fo, 0, 9, PAL.blue, s10.t0 + 0.55, 0.12);
    W_('took the west', ox + 120 + fo.T.tot + 30, oy + 536, 58, 'CM', s10.t0 + 0.7, 0.36);
    ribbon([[ox + 150, oy + 466], [ox + 118, oy + 420], [ox + 140, oy + 342]], PAL.blueDk, wt('s10', 'gösterir', 0.6), 0.36, { w: 6 });
    // row 3: the latter → Portugal
    const la = W_('the latter', ox + 100, oy + 680, 76, 'CB', s11.t0, 0.4);
    box(ox + 80, oy + 610, ox + 100 + la.T.tot + 22, oy + 708, s11.t0 + 0.4, 0.14);
    hl(la, 0, 9, PAL.green, s11.t0 + 0.55, 0.12);
    W_('took the east', ox + 120 + la.T.tot + 30, oy + 676, 58, 'CM', s11.t0 + 0.7, 0.36);
    ribbon([[ox + 100 + la.T.tot + 26, oy + 640], [ox + 560, oy + 600], [ox + 640, oy + 470], [ox + 640, oy + 342]], PAL.greenDk, wt('s11', 'gösterir', 0.6), 0.45, { w: 6 });
    // the pattern card
    t = s12.t0;
    box(ox + 60, oy + 760, ox + 1020, oy + 990, t, 0.2); cardBlock(ox + 60, oy + 760, ox + 1020, oy + 990, PAL.sage, t + 0.2, 0.14, { a: 0.35 });
    W_('Kalıp:', ox + 90, oy + 830, 54, 'CB', t + 0.3, 0.2);
    const ab = W_('A and B …', ox + 270, oy + 832, 66, 'CB', t + 0.55, 0.4);
    hls(ab, 'A', PAL.blue, t + 0.95, 0.08); hls(ab, 'B', PAL.green, t + 1.05, 0.08);
    const fl = W_('The former = A · the latter = B', ox + 90, oy + 940, 58, 'CM', t + 1.45, 0.75);
    hls(fl, 'The former = A', PAL.blue, t + 2.2, 0.12, { a: 0.6 }); hls(fl, 'the latter = B', PAL.green, t + 2.34, 0.12, { a: 0.6 });
    W_('çoğunlukla yazı dili · okuma parçaları', ox + 90, oy + 1065, 44, 'CM', t + 2.5, 0.5);
    PEN([[ox + 290, oy + 1080], [ox + 380, oy + 1076], [ox + 452, oy + 1082]], { layer: 'coral', w: 4, ta: 0.05, tb: 0.3, wob: 0.7 }, t + 3.02, 0.12);
    CUE.A2 = [ox + 540, oy + 550];
  }

  // ================= B2 · what changes: swap the order =================
  {
    const [ox, oy] = sec(1, 1), s15 = ln('s15'), s16 = ln('s16'), s17 = ln('s17'), t18 = s17.t1 - 0.2;
    capsule(2, 'Sıra değişirse', ox + 40, oy + 100, s15.t0 - 0.3);
    // first the old order, then it is rubbed out and written the other way round
    const t0 = s15.t0 + 0.1;
    const old = W_('Spain and Portugal', ox + 90, oy + 300, 80, 'CB', t0, 0.45);
    hls(old, 'Spain', PAL.blue, t0 + 0.45, 0.08); hls(old, 'Portugal', PAL.green, t0 + 0.55, 0.08);
    const tsw = wt('s15', 'portugal', 0.7) - 0.05;
    OCC(rectP(ox + 60, oy + 210, ox + 1040, oy + 340), tsw);
    const nw = W_('Portugal and Spain', ox + 90, oy + 300, 80, 'CB', tsw + 0.02, 0.5);
    hls(nw, 'Portugal', C.mustard, tsw + 0.52, 0.1, { a: 0.9 }); hls(nw, 'Spain', C.mustard, tsw + 0.64, 0.08, { a: 0.9 });
    hls(nw, 'Portugal', PAL.blue, s15.t1 + 0.15, 0.12, { replace: true }); hls(nw, 'Spain', PAL.green, s15.t1 + 0.3, 0.1, { replace: true });
    const pb = subBox(nw, 'Portugal'), sb = subBox(nw, 'Spain');
    W_('1. anılan', pb.x0 + 10, oy + 385, 44, 'CM', s15.t1 + 0.25, 0.2, { layer: 'coral' });
    W_('2. anılan', sb.x0 - 10, oy + 385, 44, 'CM', s15.t1 + 0.42, 0.2, { layer: 'coral' });
    // the rest stays: The former took the west — now it points at Portugal
    const r2 = W_('The former took the west.', ox + 90, oy + 540, 62, 'CM', s16.t0 + 0.1, 0.6);
    hls(r2, 'The former', PAL.blue, s16.t0 + 0.7, 0.12);
    ribbon([[ox + 180, oy + 486], [ox + 150, oy + 440], [pb.cx - 30, oy + 412]], PAL.blueDk, wt('s16', 'portekiz', 0.6) - 0.1, 0.36, { w: 6 });
    cross(ox + 905, oy + 515, 40, s17.t0 + 0.05, 0.26);
    W_('tarih yanlış', ox + 690, oy + 625, 46, 'CB', s17.t0 + 0.35, 0.3, { layer: 'coral' });
    const sr = W_('Anlamı sıra belirler.', ox + 90, oy + 720, 70, 'CB', wt('s17', 'anlam', 0.5), 0.5);
    hls(sr, 'sıra', C.mustard, wt('s17', 'sıra', 0.85) + 0.05, 0.12, { a: 0.85 });
    // three or more names
    const th = W_('Spain, Portugal and England', ox + 90, oy + 850, 56, 'CM', t18, 0.4);
    hls(th, 'England', PAL.grey, t18 + 0.42, 0.08, { a: 0.9 });
    W_('3+ isim: the latter ?', ox + 90, oy + 930, 52, 'CM', t18 + 0.5, 0.25, { layer: 'coral' });
    const nn = W_('→ the first · the last · ismin kendisi', ox + 90, oy + 1020, 54, 'CB', t18 + 0.78, 0.45);
    hls(nn, 'the first', C.mustard, t18 + 1.25, 0.08, { a: 0.7 }); hls(nn, 'the last', C.mustard, t18 + 1.34, 0.08, { a: 0.7 });
    CUE.B2 = [ox + 540, oy + 550];
  }

  // ================= A3 · check (a): Edison and Tesla =================
  {
    const [ox, oy] = sec(0, 2), s20 = ln('s20'), s21 = ln('s21'), s22 = ln('s22'), s23 = ln('s23'), t19 = s20.t0 - 0.5;
    capsule(3, 'Sıra sende', ox + 40, oy + 100, t19);
    const tg = W_("1880'ler", ox + 740, oy + 96, 58, 'CB', t19 + 0.5, 0.25); hl(tg, 0, 7, C.mustard, t19 + 0.75, 0.08, { a: 0.75 });
    // a bulb (left) and an alternator coil with a wave (right), joined by a cable
    t = s20.t0;
    const bx = ox + 250, by = oy + 300;
    const bulb = ell(bx, by - 20, 78, 84, 0, 0.55 + Math.PI / 2 + 0.25, 0.55 + Math.PI / 2 + TAU - 0.25 + 0.0, 40);
    PEN(ell(bx, by - 20, 78, 84, 0, 2.2, 2.2 + TAU * 0.82, 40), { w: 2.4, ta: 0.05, tb: 0.05 }, t, 0.24);
    PEN([[bx - 34, by + 52], [bx - 30, by + 92]], { w: 2.3 }, t + 0.24, 0.05); PEN([[bx + 34, by + 52], [bx + 30, by + 92]], { w: 2.3 }, t + 0.29, 0.05);
    for (let k = 0; k < 3; k++) PEN([[bx - 32, by + 98 + k * 14], [bx + 32, by + 98 + k * 14]], { w: 2.0 }, t + 0.34 + k * 0.04, 0.04);
    PEN([[bx - 22, by + 30], [bx - 14, by - 20], [bx - 4, by + 2], [bx + 4, by - 22], [bx + 12, by + 2], [bx + 22, by + 30]], { w: 1.8, p: 0.85, smooth: false }, t + 0.5, 0.1);
    BLOB(ell(bx, by - 20, 78, 84, 0, 0, TAU, 40), '#f7dd85', { dx: 7, dy: 6, a: 0.75, ang: -0.5, sp: 10, holes: [ell(bx - 28, by - 54, 16, 10, -0.6, 0, TAU, 14)] }, t + 0.62, 0.12);
    BLOB(rectP(bx - 34, by + 90, bx + 34, by + 132), '#b8a48a', { dx: 4, dy: 4, a: 0.8, ang: 0, sp: 6 }, t + 0.74, 0.05);
    const gx = ox + 780, gy = oy + 290;
    circleStroke(gx, gy, 90, { w: 2.5, a0: -2 }, t + 0.8, 0.2);
    PEN(Array.from({ length: 33 }, (_, k) => [gx - 70 + k * 140 / 32, gy - Math.sin(k / 32 * TAU) * 44]), { w: 2.6, layer: 'graph' }, t + 1.02, 0.2);
    BLOB(ell(gx, gy, 90, 90, 0, 0, TAU, 40), '#d9e7cf', { dx: 6, dy: 5, a: 0.7, ang: -0.5, sp: 10 }, t + 1.24, 0.1);
    PEN(bez([bx + 34, by + 120], [bx + 200, by + 190], [gx - 200, gy + 210], [gx - 40, gy + 88], 30), { w: 2.0, p: 0.85, wob: 1.2 }, t + 1.36, 0.22);
    const ed = W_('Edison', ox + 160, oy + 520, 64, 'CB', wt('s20', 'edison', 0.1), 0.25); hl(ed, 0, 5, PAL.blue, wt('s20', 'edison', 0.1) + 0.26, 0.1);
    const te = W_('Tesla', ox + 700, oy + 520, 64, 'CB', wt('s20', 'tesla', 0.3), 0.22); hl(te, 0, 4, PAL.green, wt('s20', 'tesla', 0.3) + 0.24, 0.1);
    // the sentence and the two options
    box(ox + 50, oy + 570, ox + 1030, oy + 770, s20.t0 + 0.2, 0.18); cardBlock(ox + 50, oy + 570, ox + 1030, oy + 770, PAL.card, s20.t0 + 0.38, 0.1);
    const q1 = W_('Edison and Tesla both worked on electricity.', ox + 76, oy + 640, 44, 'CM', s20.t0 + 0.3, dur('s20') * 0.8);
    hls(q1, 'Edison', PAL.blue, s20.t1 - 0.1, 0.08); hls(q1, 'Tesla', PAL.green, s20.t1, 0.08);
    const q2 = W_('______ supported direct current (DC).', ox + 76, oy + 725, 46, 'CM', s21.t0, dur('s21') * 0.85);
    const oa = W_('a) The former', ox + 90, oy + 880, 62, 'CB', s22.t0, 0.35);
    box(ox + 66, oy + 815, ox + 90 + oa.T.tot + 26, oy + 905, s22.t0 + 0.35, 0.12);
    const ob = W_('b) The latter', ox + 580, oy + 880, 62, 'CB', s22.t0 + 0.5, 0.35);
    box(ox + 556, oy + 815, ox + 580 + ob.T.tot + 26, oy + 905, s22.t0 + 0.85, 0.12);
    pause(s22.t1 + 0.1, s23.t0, ox + 915, oy + 432);
    hls(oa, 'The former', PAL.blue, s23.t0 + 0.05, 0.14);
    tick(ox + 90 + oa.T.tot + 70, oy + 850, 32, PAL.blueDk, s23.t0 + 0.2, 0.26);
    hls(q2, '______', PAL.blue, s23.t0 + 0.35, 0.12, { a: 0.9 });
    W_('The former', ox + 82, oy + 696, 34, 'CB', s23.t0 + 0.45, 0.2);
    W_('DC', bx + 96, by - 70, 58, 'CB', wt('s23', 'doğru', 0.4), 0.16, { layer: 'coral' });
    W_('Edison önce anıldı → the former', ox + 90, oy + 1010, 48, 'CM', wt('s23', 'önce', 0.7) - 0.2, 0.55);
    CUE.A3 = [ox + 540, oy + 550];
  }

  // ================= B3 · check (b): build it yourself — Fatih and Kanuni =================
  {
    const [ox, oy] = sec(1, 2), s24 = ln('s24'), s25 = ln('s25'), s26 = ln('s26');
    capsule(4, 'Kendin kur', ox + 40, oy + 100, s24.t0);
    t = s24.t0 + 0.4;
    // Istanbul: a dome and two minarets; Vienna: a city wall with a tower and a spire
    const ix = ox + 270, iy = oy + 430;
    PEN([[ix - 150, iy], [ix + 150, iy]], { w: 2.4 }, t, 0.1);
    PEN(ell(ix, iy - 60, 92, 82, 0, Math.PI, TAU, 30), { w: 2.5 }, t + 0.1, 0.16);
    PEN([[ix - 96, iy], [ix - 96, iy - 60], [ix + 96, iy - 60], [ix + 96, iy]], { w: 2.2, smooth: false }, t + 0.26, 0.1);
    PEN([[ix, iy - 142], [ix, iy - 170]], { w: 2 }, t + 0.36, 0.03);
    [-140, 140].forEach((dx, i) => { const x = ix + dx; PEN([[x - 9, iy], [x - 9, iy - 200], [x, iy - 245], [x + 9, iy - 200], [x + 9, iy]], { w: 2.1, smooth: false }, t + 0.4 + i * 0.1, 0.1); });
    BLOB(ell(ix, iy - 60, 92, 82, 0, Math.PI, TAU, 30).concat([[ix + 92, iy - 60]]), PAL.blue, { dx: 6, dy: 5, a: 0.8, ang: -0.5, sp: 9 }, t + 0.62, 0.1);
    BLOB(rectP(ix - 96, iy - 60, ix + 96, iy), '#d9c9a6', { dx: 6, dy: 5, a: 0.8, ang: -0.5, sp: 9 }, t + 0.7, 0.06);
    W_('İstanbul · 1453', ix - 130, iy + 58, 42, 'CM', t + 0.78, 0.3);
    const vx = ox + 790, vy = oy + 430;
    const wall = [[vx - 160, vy]]; for (let k = 0; k < 8; k++) { const x = vx - 160 + k * 40; wall.push([x, vy - 90], [x + 20, vy - 90], [x + 20, vy - 72], [x + 40, vy - 72]); } wall.push([vx + 160, vy - 72], [vx + 160, vy]);
    PEN(wall, { w: 2.2, smooth: false, wob: 0.4 }, t + 0.5, 0.24);
    PEN([[vx - 30, vy - 90], [vx - 30, vy - 190], [vx, vy - 290], [vx + 30, vy - 190], [vx + 30, vy - 90]], { w: 2.3, smooth: false }, t + 0.76, 0.12);
    BLOB(wall.concat([[vx - 160, vy]]), PAL.green, { dx: 6, dy: 5, a: 0.8, ang: -0.5, sp: 9 }, t + 0.9, 0.1);
    BLOB([[vx - 30, vy - 90], [vx - 30, vy - 190], [vx, vy - 290], [vx + 30, vy - 190], [vx + 30, vy - 90]], PAL.greenDk, { dx: 5, dy: 4, a: 0.75, ang: -0.5, sp: 7 }, t + 1.0, 0.06);
    W_('Viyana · 1529', vx - 120, vy + 58, 42, 'CM', t + 1.06, 0.3);
    // the Turkish sentence
    const f1 = W_('Fatih ve Kanuni:', ox + 70, oy + 600, 62, 'CB', wt('s24', 'fatih', 0.6), 0.4);
    hls(f1, 'Fatih', PAL.blue, wt('s24', 'kanuni', 0.9), 0.1); hls(f1, 'Kanuni', PAL.green, s24.t1, 0.1);
    const f2 = W_("İlki İstanbul'u fethetti,", ox + 70, oy + 680, 54, 'CM', s25.t0, dur('s25') * 0.5);
    const f3 = W_("ikincisi Viyana'yı kuşattı.", ox + 70, oy + 752, 54, 'CM', s25.t0 + dur('s25') * 0.5, dur('s25') * 0.45);
    hls(f2, 'İlki', PAL.blue, wt('s25', 'ikinci', 0.5), 0.1, { a: 0.6 }); hls(f3, 'ikincisi', PAL.green, s25.t1, 0.1, { a: 0.6 });
    pause(s25.t1 + 0.1, s26.t0, ox + 900, oy + 640);
    // the model answer
    box(ox + 50, oy + 800, ox + 1030, oy + 1010, s26.t0 - 0.1, 0.16); cardBlock(ox + 50, oy + 800, ox + 1030, oy + 1010, PAL.card, s26.t0 + 0.06, 0.1);
    const a1 = W_('The former conquered Istanbul;', ox + 80, oy + 880, 56, 'CM', s26.t0 + 0.05, dur('s26') * 0.5);
    const a2 = W_('the latter besieged Vienna.', ox + 80, oy + 965, 56, 'CM', s26.t0 + dur('s26') * 0.5, dur('s26') * 0.45);
    hls(a1, 'The former', PAL.blue, wt('s26', 'conquer', 0.3), 0.12); hls(a2, 'the latter', PAL.green, wt('s26', 'besieg', 0.75), 0.12);
    CUE.B3 = [ox + 540, oy + 550];
  }

  // ================= A4 · one-screen summary =================
  {
    const [ox, oy] = sec(0, 3), s27 = ln('s27'), s28 = ln('s28');
    t = s27.t0 - 0.2;
    box(ox + 40, oy + 40, ox + 1040, oy + 1060, t, 0.3); cardBlock(ox + 40, oy + 40, ox + 1040, oy + 1060, PAL.sage, t + 0.3, 0.16, { a: 0.3 });
    const oz = W_('Özet', ox + 80, oy + 150, 86, 'CB', t + 0.3, 0.25); hl(oz, 0, 3, C.mustard, t + 0.55, 0.08, { a: 0.85 });
    W_('Ne zaman?', ox + 80, oy + 265, 56, 'CB', t + 0.6, 0.22);
    W_('İki isimden sonra, isimleri tekrar', ox + 80, oy + 335, 48, 'CM', t + 0.85, 0.45);
    W_('etmeden onlara dönerken', ox + 80, oy + 392, 48, 'CM', t + 1.3, 0.35);
    W_('(çoğunlukla yazı dili)', ox + 80, oy + 449, 44, 'CM', t + 1.65, 0.3, { layer: 'light' });
    W_('Nasıl?', ox + 80, oy + 560, 56, 'CB', s28.t0 - 0.2, 0.18);
    const p1 = W_('A and B …', ox + 80, oy + 640, 60, 'CB', s28.t0, 0.3);
    hls(p1, 'A', PAL.blue, s28.t0 + 0.3, 0.06); hls(p1, 'B', PAL.green, s28.t0 + 0.37, 0.06);
    const p2 = W_('The former = A · the latter = B', ox + 80, oy + 720, 54, 'CM', s28.t0 + 0.45, 0.6);
    hls(p2, 'The former = A', PAL.blue, s28.t0 + 1.05, 0.1, { a: 0.6 }); hls(p2, 'the latter = B', PAL.green, s28.t0 + 1.16, 0.1, { a: 0.6 });
    W_('Örnek:', ox + 80, oy + 830, 56, 'CB', s28.t0 + 1.3, 0.18);
    const e1 = W_('Spain and Portugal …', ox + 80, oy + 905, 52, 'CM', s28.t0 + 1.5, 0.35);
    hls(e1, 'Spain', PAL.blue, s28.t0 + 1.86, 0.06); hls(e1, 'Portugal', PAL.green, s28.t0 + 1.93, 0.06);
    const e2 = W_('The former took the west.', ox + 80, oy + 980, 52, 'CM', s28.t0 + 2.0, 0.4);
    hls(e2, 'The former', PAL.blue, s28.t0 + 2.42, 0.08);
    CUE.A4 = [ox + 540, oy + 550];
  }

  // ================= B4 · the title, written last =================
  {
    const [ox, oy] = sec(1, 3), e30 = ln('s30'), tt = e30.t1 + 0.35;
    const h1 = W_('The former', ox + 90, oy + 330, 150, 'CB', tt, 0.45, { jit: 0.4 });
    const h2 = W_('the latter', ox + 90, oy + 520, 150, 'CB', tt + 0.45, 0.45, { jit: 0.4 });
    hls(h1, 'former', PAL.blue, tt + 0.9, 0.12); hls(h2, 'latter', PAL.green, tt + 1.02, 0.12);
    PEN([[ox + 96, oy + 572], [ox + 500, oy + 565], [ox + 900, oy + 574]], { layer: 'coral', w: 6, ta: 0.06, tb: 0.25, wob: 1.1 }, tt + 1.15, 0.14);
    W_('ilk anılan · ikinci anılan', ox + 96, oy + 660, 56, 'CM', tt + 1.3, 0.35);
    const ic = W_('ingilizcecim.com', ox + 96, oy + 860, 96, 'CB', tt + 1.7, 0.4);
    hl(ic, 0, 15, C.mustard, tt + 2.12, 0.14, { a: 0.8 });
    CUE.B4 = [ox + 540, oy + 550]; CUE.done = tt + 2.3;
  }

  // ================= camera =================
  // each section is framed so its content sits between the top (250 px) and the subtitle chip
  const Zs = 0.95, at = (p, z = Zs, dx = 0, dy = 0, r = 0) => ({ x: p[0] + dx, y: p[1] + 165 / z + dy, z, r });
  const k = (tm, p, kind) => Object.assign({ t: tm, k: kind }, p);
  const s = id => ln(id).t0, e = id => ln(id).t1, END = window.DUR;
  CAM = [
    k(0.0, at([CUE.A1[0] - 200, CUE.A1[1] - 370], 1.45, 0, 0, -1.6), 'd'),
    k(s('s01') + dur('s01') * 0.5, at([CUE.A1[0] - 120, CUE.A1[1] - 330], 1.4, 0, 0, -1.4), 'd'),
    k(s('s02') + 0.2, at(CUE.A1, 0.98, 0, 0, -0.8), 'g'),
    k(s('s04') - 0.2, at(CUE.A1, 0.98, 6, 4, -0.6), 'd'),
    k(s('s04') + 0.55, at(CUE.B1, 0.96, 0, 0, 0.8), 'g'),
    k(s('s06') - 0.1, at(CUE.B1, 0.97, 4, 2, 0.6), 'd'),
    k(s('s06') + 0.5, at(CUE.B1, 1.02, 10, -20, 0.4), 'g'),
    k(e('s07') - 0.1, at(CUE.B1, 1.03, 12, -22, 0.3), 'd'),
    k(e('s07') + 0.75, at(CUE.A2, 0.96, 0, 0, -0.8), 'g'),
    k(e('s12') + 0.9, at(CUE.A2, 0.97, 6, 4, -0.6), 'd'),
    k(s('s15') + 0.35, at(CUE.B2, 0.96, 0, 0, 0.8), 'g'),
    k(e('s17') + 1.0, at(CUE.B2, 0.97, 6, 4, 0.6), 'd'),
    k(s('s20') + 0.5, at(CUE.A3, 0.96, 0, 0, -0.8), 'g'),
    k(e('s23'), at(CUE.A3, 0.97, 6, 4, -0.6), 'd'),
    k(s('s24') + 0.5, at(CUE.B3, 0.96, 0, 0, 0.8), 'g'),
    k(e('s26'), at(CUE.B3, 0.97, 6, 4, 0.6), 'd'),
    k(s('s27') + 0.3, at(CUE.A4, 0.96, 0, 0, -0.6), 'g'),
    k(e('s28') + 0.2, at(CUE.A4, 0.97, 5, 3, -0.5), 'd'),
    k(s('s29') + 0.25, at(CUE.A1, 0.98, 0, 0, -0.6), 'g'),
    k(e('s30') + 0.1, at(CUE.A1, 0.99, 4, 2, -0.5), 'd'),
    k(e('s30') + 0.8, { x: 1100, y: 2530, z: 0.36, r: 0 }, 'g'),           // the whole page
    k(e('s30') + 1.05, { x: 1100, y: 2532, z: 0.362, r: 0 }, 'd'),
    k(e('s30') + 1.8, at(CUE.B4, 0.96, 0, 0, 0.5), 'g'),
    k(END + 0.5, at(CUE.B4, 0.975, 6, 3, 0.4), 'd')];
  CAM.forEach((b, i) => { if (i && b.k === 'g' && b.t > CAM[i - 1].t) SFX.push({ t: CAM[i - 1].t, type: 'whoosh', d: b.t - CAM[i - 1].t, pan: 0 }); });
  PAUSES.forEach(p => SFX.push({ t: p.t1 - 0.05, type: 'ding', d: 0, pan: 0 }));

  // countdown chips (3 · 2 · 1) for the frozen moments
  DYN.push({ t0: 0, t1: 1e9, draw(tm, c) {
    for (const p of PAUSES) { if (tm < p.t0 || tm > p.t1 + 0.15) continue;
      const u = clamp((tm - p.t0) / (p.t1 - p.t0)), [X, Y] = toScreen(c, p.wx, p.wy), r = 62, fade = clamp((p.t1 + 0.15 - tm) / 0.15) * clamp((tm - p.t0) / 0.15);
      ctx.save(); ctx.globalAlpha = fade;
      ctx.fillStyle = '#e4d6bd'; ctx.beginPath(); ctx.arc(X + 7, Y + 6, r, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fbf7ee'; ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = C.coral; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(X, Y, r - 12, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - u)); ctx.stroke();
      ctx.fillStyle = C.graphite; ctx.font = '72px CB'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(Math.max(1, Math.ceil(3 * (1 - u) - 1e-6))), X, Y + 4);
      ctx.restore(); }
  } });
}

// ---------- subtitles: a paper chip, one or two lines, the spoken word lifted; key words keep their colour ----------
const KEYC = { former: '#3f6fb8', ilki: '#3f6fb8', spain: '#3f6fb8', 'ispanya': '#3f6fb8', edison: '#3f6fb8', fatih: '#3f6fb8',
  latter: '#4a8a3e', ikincisi: '#4a8a3e', portugal: '#4a8a3e', portekiz: '#4a8a3e', tesla: '#4a8a3e', kanuni: '#4a8a3e' };
const SWAP = { s15: 1, s16: 1 };
let SUBS = [];
function buildSubs() {
  const L = Z.satirlar;
  SUBS = L.map((l, i) => {
    const words = l.metin.split(/\s+/), n = words.length, k = l.kelimeler || [];
    const wt0 = words.map((_, j) => k.length === n ? k[j].t0 : l.t0 + (l.t1 - l.t0) * j / n);
    const next = L[i + 1] ? L[i + 1].t0 : l.t1 + 1.2;
    return { id: l.id, en: l.dil === 'en', words, wt0, t0: l.t0 - 0.06, t1: Math.min(l.t1 + 0.7, next - 0.04) };
  });
}
function subLines(words, maxW) {
  ctx.font = '600 50px Fredoka'; const out = [[]]; let w = 0;
  words.forEach(s => { const ww = ctx.measureText(s + ' ').width; if (w + ww > maxW && out[out.length - 1].length) { out.push([]); w = 0; } out[out.length - 1].push(s); w += ww; });
  return out;
}
function drawSubs(t) {
  const q = SUBS.find(c => t >= c.t0 && t < c.t1); if (!q) return;
  const fin = clamp((t - q.t0) / 0.2), fout = clamp((q.t1 - t) / 0.15);
  const lines = subLines(q.words, 820), lh = 64, h = lines.length * lh + 36;
  ctx.save(); ctx.font = '600 50px Fredoka';
  const w = Math.max(...lines.map(L => ctx.measureText(L.join(' ')).width)) + 60, x = 64, y = 1520 - h;
  ctx.globalAlpha = fout;
  ctx.beginPath(); ctx.rect(x - 20, y - 20, (w + 40) * eo(fin), h + 40); ctx.clip();
  ctx.fillStyle = '#e4d6bd'; ctx.globalAlpha = fout * 0.85; ctx.beginPath(); ctx.roundRect(x + 10, y + 9, w, h, 14); ctx.fill();
  ctx.fillStyle = q.en ? '#fff6dc' : '#fbf7ee'; ctx.globalAlpha = fout; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  if (q.en) { ctx.fillStyle = C.mustard; ctx.fillRect(x, y + 10, 8, h - 20); }
  ctx.textBaseline = 'alphabetic'; let j = 0;
  lines.forEach((L, li) => { let cx = x + 30; const by = y + 18 + lh * (li + 1) - 14;
    L.forEach(s => { const key = s.toLowerCase().replace(/[^a-zçğıöşü]/g, '').replace(/'.*$/, '');
      let col = KEYC[key.replace(/(yı|yi|u|ı|nın|nin)$/, '')] || KEYC[key];
      if (SWAP[q.id] && col) col = (key === 'portugal' || key === 'portekiz') ? '#3f6fb8' : (key === 'spain' ? '#4a8a3e' : col);
      const said = t >= q.wt0[j] - 0.02, isNow = said && (j === q.words.length - 1 || t < q.wt0[j + 1]);
      ctx.globalAlpha = fout * (said ? 1 : 0.38);
      if (isNow && !col) { const ww = ctx.measureText(s).width; ctx.fillStyle = 'rgba(241,192,79,0.55)'; ctx.fillRect(cx - 4, by - 40, ww + 8, 50); }
      ctx.fillStyle = col || C.graphite; ctx.fillText(s, cx, by);
      cx += ctx.measureText(s + ' ').width; j++; }); });
  ctx.restore();
}

// ---------- cover (?kapak=1): series tag + title over the frame ----------
function drawKapak() {
  ctx.save();
  ctx.fillStyle = '#e4d6bd'; ctx.beginPath(); ctx.roundRect(76, 318, 928, 330, 22); ctx.fill();
  ctx.fillStyle = '#fbf7ee'; ctx.beginPath(); ctx.roundRect(64, 306, 928, 330, 22); ctx.fill();
  ctx.fillStyle = C.coral; ctx.font = '600 44px Fredoka'; ctx.textBaseline = 'alphabetic'; ctx.fillText('YDT · DİLBİLGİSİ', 104, 376);
  ctx.font = '132px CB';
  const hlw = (pre, word, y, col) => { const x0 = 100 + ctx.measureText(pre).width, w = ctx.measureText(word).width;
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col; ctx.fillRect(x0 - 6, y - 92, w + 14, 108); ctx.globalCompositeOperation = 'source-over'; };
  hlw('The ', 'former', 506, 'rgba(122,163,220,0.9)'); hlw('the ', 'latter', 616, 'rgba(147,194,124,0.9)');
  ctx.fillStyle = C.graphite; ctx.fillText('The former', 100, 506); ctx.fillText('the latter?', 100, 616);
  ctx.restore();
}
const _rf = renderFull;
renderFull = function (t) { _rf(t); if (KAPAK) drawKapak(); };

async function boot() {
  GLY = await (await fetch('glyphs.json')).json();
  Z = await (await fetch('ses/zaman.json')).json();
  Z.satirlar.forEach(l => { LN[l.id] = l; });
  FULL = Z.dur + 1.5; TO = +(QS.get('to') ?? FULL); window.DUR = TO - FROM;
  await Promise.all([['CB', 'Ağ'], ['CM', 'Ağ'], ['600 40px Fredoka', 'Ağ']].map(([f, s]) => document.fonts.load(f.includes('px') ? f : `40px ${f}`, s)));
  buildGrain();
  CACHE = mkTarget(); WORK = mkTarget(); TG = CACHE;
  buildPage(); buildSubs();
  EL.sort((a, b) => a.t0 - b.t0);   // chronological: the mark cache and OCC/replace depend on it
  NIBS = EL.filter(e => e.nib);
  const ev = [];
  NIBS.forEach((e, i) => { const prev = NIBS.slice(0, i).reduce((m, q) => Math.max(m, q.t0 + q.d), -1);
    if (e.t0 - prev > 0.25 && e.kind !== 'light') ev.push({ t: e.t0, type: 'click', d: 0, pan: 0 }); });
  for (const e of EL) if (e.kind === 'pencil' || e.kind === 'write' || e.kind === 'color' || e.kind === 'light') ev.push({ t: e.t0, type: 'mark_' + e.kind, d: e.d, pan: 0 });
  ev.push(...SFX);
  window.EV = ev.filter(e => e.t >= FROM && e.t < TO).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4), d: +e.d.toFixed(4) }));
  window.CUE = CUE;
  window.READY = true;
}
boot();
