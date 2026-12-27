// ingilizcecim.com · 27 Aralık 2026 · "So mu, Such mı?" — stil: game-show (lemo-opuscar demosunun motoru: engine.js)
// Anlatım: sistem/ANLATIM_SABLONU.md (açılış → sahne → soru → parçalar + kalıp → değişim → iki kontrol sorusu → özet). Zamanlama: ses/zaman.json
(async () => {
const Q = new URLSearchParams(location.search), KAPAK = Q.get('kapak') === '1';
const Z = await (await fetch('ses/zaman.json')).json();
const L = Object.fromEntries(Z.satirlar.map(l => [l.id, l]));
const DUR = Z.dur;
const T0 = id => L[id].t0, T1 = id => L[id].t1;
const norm = s => s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '');
function wt(id, w, n = 0, frac = null) {     // satırda bir kelimenin başladığı an (whisper); yoksa metindeki oranla
  const l = L[id], k = l.kelimeler || [], target = norm(w); let c = 0;
  for (const x of k) if (norm(x.w).startsWith(target)) { if (c === n) return x.t0; c++; }
  const f = frac ?? Math.max(0, l.metin.toLocaleLowerCase('tr').indexOf(w.toLocaleLowerCase('tr'))) / l.metin.length;
  return l.t0 + (l.t1 - l.t0) * f;
}
world = document.getElementById('world'); cam = document.getElementById('cam');
flash = document.getElementById('flash'); fade = document.getElementById('fade');
const hud = document.getElementById('hud');
for (const w of [500, 600, 700]) await document.fonts.load(`${w} 60px Fredoka`, 'ĞğŞşİıÇçÖöÜüAa?!·→✓✗+=');
await document.fonts.ready;

// —— renk kodu (video boyunca sabit) ——
const RC = { oz: '#2B3A8C', fiil: '#8A93A6', ss: '#FF8C42', sif: '#3D6DF2', isim: '#8B5CF6', son: '#22A85A', hl: '#FFD23F', bad: '#E8384F' };
// —— setler ——
const SET = { open: ['#FFB870', '#FFA85A', '#E8924E'], so: ['#8ED1FC', '#A3DAFD', '#5FA8D6'], such: ['#FF8FB1', '#FFA3C0', '#D9668A'],
  parca: ['#FFF1D6', '#FFE3B5'], degis: ['#3FB8AF', '#56C7BE'], sira: ['#6B4FBB', '#7A5FCB', '#46318F'], ozet: ['#26264A', '#30306A'] };

// —— zaman çizelgesi ——
const tA = {
  c1: T1('s01') + 0.05, s1: T0('s03') + 0.3,
  c2: T1('s04') + 0.15, s2: T0('s05') + 0.15,
  q: T1('s05') + 0.35, parca: T1('s07') + 0.4, degis: T1('s11') + 0.35,
  c4: T0('s18') - 0.95, sa: T0('s18') + 0.35, sb: T1('s20') + 0.35, ozet: T1('s23') + 0.35,
  logo: T1('s24') + 1.7,
};
const FREEZE = [[T1('s06'), T0('s07')], [T1('s19'), T0('s20')], [T1('s21'), T0('s22')]];
const frozen = t => FREEZE.some(([a, b]) => t >= a && t < b);
const tw = t => { for (const [a, b] of FREEZE) if (t >= a && t < b) return a; return t; };   // donma anında hareket durur

// ortak: Ece ve Mert
const ECE = { shirt: '#4D7CFE', hair: '#3B2418', long: true, acc: 'headphones', name: 'Ece', tagCol: '#2B3A8C' };
const MERT = { shirt: '#5BD68A', hair: '#1B1B1B', long: false, acc: 'scarf', name: 'Mert', tagCol: '#1E7A46' };

// zengin cümle: parçalar [metin, renk, {outline}] ; satır satır
function sentence(p, rows, x, y, size, lh) { return rows.map((r, i) => richLine(p, r, x, y + i * lh, size)); }
function hlRect(p, item, y, size, col = RC.hl) {   // kelimenin arkasında sarı parıltı
  return el('rect', { x: item.x - 10, y: y - size * 0.86, width: item.w + 20, height: size * 1.12, rx: 14, fill: col, ...SO, 'stroke-width': 5 }, p);
}
function check(p, x, y, col = RC.son) { const g = el('g', {}, p); el('circle', { cx: 0, cy: 0, r: 40, fill: col, ...SO, 'stroke-width': 6 }, g); el('path', { d: 'M -18 2 L -4 16 L 20 -14', fill: 'none', stroke: K.white, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); tf(g, x, y, 0); return g; }
function cross(p, x, y) { const g = el('g', {}, p); el('circle', { cx: 0, cy: 0, r: 36, fill: RC.bad, ...SO, 'stroke-width': 6 }, g); el('path', { d: 'M -14 -14 L 14 14 M 14 -14 L -14 14', stroke: K.white, 'stroke-width': 10, 'stroke-linecap': 'round' }, g); tf(g, x, y, 0); return g; }
// renkli parça çipi (etiket altta)
function chip(p, s, col, label, o = {}) {
  const size = o.size || 58, g = el('g', {}, p), w = measure(s, size) + 44, h = size * 1.5;
  const frame = o.frame;   // isim grubu: mor çerçeve, içi krem
  el('rect', { x: 8, y: 8, width: w, height: h, rx: 22, fill: K.ol }, g);
  const box = el('rect', { x: 0, y: 0, width: w, height: h, rx: 22, fill: frame ? K.cream : col, ...SO, 'stroke-width': 7 }, g);
  if (frame) box.setAttribute('stroke', RC.isim), box.setAttribute('stroke-width', 10);
  let tx;
  if (o.parts) { const r = richLine(g, o.parts, 22, h * 0.68, size, 'start'); tx = r; }
  else tx = gtext(g, s, w / 2, h * 0.68, size, { sw: size * 0.15 });
  let lab = null;
  if (label) { lab = txt(g, label, { x: w / 2, y: h + 44, 'font-size': 34, 'font-family': FR, 'font-weight': 700, fill: o.labCol || K.ol, 'text-anchor': 'middle' }); }
  return { g, w, h, box, tx, lab };
}
function layoutRow(chips, y, gap = 18, cx = 500) { const tot = chips.reduce((a, c) => a + c.w, 0) + gap * (chips.length - 1); let x = cx - tot / 2; for (const c of chips) { c.x = x; c.y = y; x += c.w + gap; } }
function chipPop(c, t, t0, d = 0.3) { if (t < t0) { op(c.g, 0); return; } op(c.g, 1); const p = E.back(seg(t, t0, t0 + d)); c.g.setAttribute('transform', `translate(${c.x + c.w / 2} ${c.y + c.h / 2}) scale(${p.toFixed(3)}) translate(${-c.w / 2} ${-c.h / 2})`); }
function stamp(c, t, t0, rot = -8) { if (t < t0) { op(c, 0); return; } op(c, 1); const p = seg(t, t0, t0 + 0.18); return p; }
// sayaç: üç vuruş (3-2-1)
function counter(p, x, y, t0) {
  const g = el('g', {}, p); const cs = [];
  for (let i = 0; i < 3; i++) { const c = el('g', {}, g); el('circle', { cx: 0, cy: 0, r: 52, fill: K.yellow, ...SO, 'stroke-width': 7 }, c); gtext(c, String(3 - i), 0, 22, 64, { fill: K.white, sw: 10 }); cs.push(c); }
  [0, 1, 2].forEach(i => { ev(t0 + i * 1.0, 'click'); punch(t0 + i * 1.0, 0.012); });
  return t => { const k = Math.floor(t - t0); cs.forEach((c, i) => { const on = t >= t0 && k === i; op(c, on ? 1 : 0); if (on) tf(c, x, y, 1 + 0.25 * Math.exp(-(t - t0 - i) * 8)); }); };
}

// =============== 0. AÇILIŞ ===============
scene(0, tA.c1, (g, s) => {
  bg(g, SET.open[0]); const st = stripes(g, SET.open[1], 60, -30); floor(g, SET.open[2]);
  const top = cardBox(g, 70, 290, 900, 230, K.ol, 40, 12, 8);
  const tl = [gtext(g, 'Sınav o kadar zordu ki', 520, 385, 70, { fill: K.yellow, sw: 0 }), gtext(g, 'bitiremedim.', 520, 470, 70, { fill: K.yellow, sw: 0 })];
  const strips = [
    [[['The test was ', K.ol], ['so', RC.ss, { outline: true }], [' difficult', K.ol]], [['that I couldn\'t finish it.', K.ol]]],
    [[['It was ', K.ol], ['such', RC.ss, { outline: true }], [' a difficult test', K.ol]], [['that I couldn\'t finish it.', K.ol]]],
  ].map((rows, i) => { const gg = el('g', {}, g); cardBox(gg, -440, -110, 880, 220, K.cream, 34, 12, 8); sentence(gg, rows, -20, -18, 54, 74); const ck = check(gg, 400, -100); return { gg, ck, t0: 0.7 + i * 0.5 }; });
  const people = [person(g, MERT), person(g, ECE)];
  const qj = judge(g, 'Fark nerede?', 520, 1260, wt('s01', 'Peki'), K.yellow, T1('s01') - wt('s01', 'Peki') + 0.1, 100);
  s.fx.push(qj);
  strips.forEach(x => ev(x.t0, 'pop')); ev(wt('s01', 'İki'), 'ding'); ev(wt('s01', 'Peki'), 'pop'); punch(wt('s01', 'Peki'), 0.03);
  return t => {
    stripesAnim(st, t, 40);
    const p0 = popS(t, 0.05); tf(top.g, 520, 405, p0); top.g.setAttribute('transform', `translate(520 405) scale(${p0}) translate(-520 -405)`); tl.forEach(e => op(e, t > 0.15 ? 1 : 0));
    strips.forEach((x, i) => { const p = popS(t, x.t0); tf(x.gg, 520, 700 + i * 260, p, i ? 1.2 : -1.2); tf(x.ck, 400, -100, popS(t, wt('s01', 'İki') + i * 0.15)); });
    people.forEach((c, i) => { tf(c.g, i ? 760 : 300, 1330 + hopY(t, 14, i * 0.5), 0.95); face(c, { blink: blinkAt(t, i), brow: t > wt('s01', 'Peki') ? 1 : 0, sq: 1 - 0.04 * Math.exp(-frac(t) * 10) }); });
    s.fx.forEach(f => f(t));
  };
});

// =============== 1. TUR · SO ===============
roundCard(tA.c1, tA.s1, '1. TUR', 'SO', K.blue, '#6A92FF', ic => { el('rect', { x: -60, y: -76, width: 120, height: 150, rx: 10, fill: K.white, ...SO }, ic); for (let i = 0; i < 4; i++) el('line', { x1: -36, y1: -40 + i * 30, x2: 36, y2: -40 + i * 30, stroke: K.ol, 'stroke-width': 6 }, ic); });
scene(tA.s1, tA.c2, (g, s) => {
  const [c0, c1, c2] = SET.so; bg(g, c0); const st = stripes(g, c1, 50, -20);
  // koridor: kapı, deneme sınavı kâğıdı, saat, pano
  el('rect', { x: -60, y: 760, width: W + 120, height: 26, fill: '#6FB8E8', ...SO, 'stroke-width': 6 }, g);
  const door = el('g', {}, g);
  el('rect', { x: 600 + 12, y: 830 + 12, width: 330, height: 500, fill: K.ol }, door);
  el('rect', { x: 600, y: 830, width: 330, height: 500, rx: 6, fill: K.wood, ...SO }, door);
  el('rect', { x: 630, y: 860, width: 270, height: 200, rx: 6, fill: '#E2B07E', ...SO, 'stroke-width': 6 }, door);
  el('circle', { cx: 895, cy: 1100, r: 14, fill: K.yellow, ...SO, 'stroke-width': 5 }, door);
  const paper = el('g', { transform: 'translate(765 905) rotate(-3)' }, door);
  el('rect', { x: -110, y: -60, width: 220, height: 120, fill: K.white, ...SO, 'stroke-width': 5 }, paper);
  txt(paper, 'DENEME', { x: 0, y: -8, 'font-size': 38, 'font-family': FR, 'font-weight': 700, fill: K.ol, 'text-anchor': 'middle' });
  txt(paper, 'SINAVI', { x: 0, y: 36, 'font-size': 38, 'font-family': FR, 'font-weight': 700, fill: RC.bad, 'text-anchor': 'middle' });
  for (const x of [-92, 92]) el('rect', { x: x - 14, y: -74, width: 28, height: 22, fill: '#FFE9A8', opacity: .9 }, paper);
  const clock = el('g', { transform: 'translate(170 545)', opacity: KAPAK ? 0 : 1 }, g);
  el('circle', { cx: 0, cy: 0, r: 70, fill: K.white, ...SO }, clock); const hand = el('line', { x1: 0, y1: 0, x2: 0, y2: -48, stroke: K.ol, 'stroke-width': 8, 'stroke-linecap': 'round' }, clock); el('line', { x1: 0, y1: 0, x2: 34, y2: 0, stroke: K.ol, 'stroke-width': 8, 'stroke-linecap': 'round' }, clock);
  floor(g, c2);
  for (let i = 0; i < 6; i++) el('line', { x1: i * 200 - 40, y1: 1340, x2: i * 200 - 140, y2: 1920, stroke: '#4F97C4', 'stroke-width': 6 }, g);
  const mert = person(g, MERT), ece = person(g, ECE);
  const sheet = el('g', {}, ece.prop); el('rect', { x: -40, y: -56, width: 80, height: 104, rx: 6, fill: K.white, ...SO, 'stroke-width': 5 }, sheet); for (let i = 0; i < 3; i++) el('line', { x1: -24, y1: -30 + i * 24, x2: 24, y2: -30 + i * 24, stroke: K.ol, 'stroke-width': 4 }, sheet);
  const bn = banner(g, '1. TUR · SO', 'Sınav çıkışı', K.sky);
  const bM = bubble(g, ['How was the mock test?'], 50, 560, 150, -1), bMt = el('g', {}, bM.g); richLine(bMt, [['How was the mock test?', K.ol]], 30, 78, 50, 'start');
  const eL = wrap("It was so difficult that I couldn't finish it.", 50, 560);
  const bE = bubble(g, eL, 50, 620, 470, 1);
  eL.forEach((ln, i) => { const parts = ln.split(/(\bso\b)/).filter(Boolean).map(x => x === 'so' ? [x, RC.ss, { outline: true }] : [x, K.ol]); richLine(bE.g, parts, 30, 78 + i * bE.lh, 50, 'start'); });
  ev(T0('s03') - 0.05, 'pop'); ev(T0('s04') - 0.05, 'pop'); ev(tA.s1 + 0.4, 'thump');
  return t => {
    stripesAnim(st, t, 20);
    hand.setAttribute('transform', `rotate(${(t * 30) % 360})`);
    const lt = t;
    // Ece kapıdan çıkar
    const ex = lerp(860, 740, E.out(seg(lt, tA.s1, tA.s1 + 0.6)));
    tf(ece.g, ex, 1330 + hopY(lt, 6), 1.12); tf(mert.g, 250, 1330 + hopY(lt, 6, .5), 1.12);
    setArm(ece.armFront, 70, -130, 110, -170); tf(ece.prop, 110 * 0.95 + 0, 0, 0); ece.prop.setAttribute('transform', 'translate(105 -175) rotate(10)');
    const eTalk = talking(L.s04, t), mTalk = talking(L.s03, t);
    face(ece, { talk: eTalk, blink: blinkAt(t, 1), brow: t > T0('s04') ? -0.5 : 0, tilt: t > T0('s04') ? -4 : 0 });
    face(mert, { talk: mTalk, blink: blinkAt(t, 2), brow: 0.6, tilt: 4 });
    setArm(mert.armFront, 70, -130, 96, -40);
    const pm = popS(t, T0('s03') - 0.05); bM.g.setAttribute('transform', `translate(50 ${KAPAK ? -900 : 700}) translate(150 ${bM.h}) scale(${pm}) translate(-150 ${-bM.h})`);
    const pe = popS(t, T0('s04') - 0.05); bE.g.setAttribute('transform', `translate(340 ${KAPAK ? -900 : 420}) translate(470 ${bE.h}) scale(${pe}) translate(-470 ${-bE.h})`);
    bannerAnim(bn, KAPAK ? -1 : t, tA.s1, tA.c2 + 1);
  };
});

// =============== 2. TUR · SUCH ===============
roundCard(tA.c2, tA.s2, '2. TUR', 'SUCH', '#E8508A', '#F06A9C', ic => { el('rect', { x: -46, y: -80, width: 92, height: 160, rx: 18, fill: K.navy, ...SO }, ic); el('rect', { x: -32, y: -60, width: 64, height: 110, rx: 6, fill: K.sky }, ic); });
scene(tA.s2, tA.q, (g, s) => {
  const [c0, c1, c2] = SET.such; bg(g, c0); const st = stripes(g, c1, 50, 20);
  // akşam: pencere (ay), raf, koltuk
  const win = el('g', {}, g); el('rect', { x: 92, y: 692, width: 360, height: 300, rx: 10, fill: K.ol }, win); el('rect', { x: 80, y: 680, width: 360, height: 300, rx: 10, fill: K.navy, ...SO }, win);
  el('path', { d: 'M 340 740 A 40 40 0 1 0 340 820 A 30 30 0 1 1 340 740 Z', fill: K.yellow, ...SO, 'stroke-width': 5 }, win);
  for (const [x, y] of [[150, 740], [230, 860], [390, 900], [120, 930]]) el('path', { d: starPath(4, 12, 4), transform: `translate(${x} ${y})`, fill: K.white }, win);
  el('line', { x1: 260, y1: 680, x2: 260, y2: 980, stroke: K.ol, 'stroke-width': 8 }, win); el('line', { x1: 80, y1: 830, x2: 440, y2: 830, stroke: K.ol, 'stroke-width': 8 }, win);
  floor(g, c2);
  const sofa = el('g', {}, g); el('rect', { x: 560, y: 1080, width: 480, height: 200, rx: 40, fill: K.purple, ...SO }, sofa); el('rect', { x: 520, y: 1160, width: 560, height: 170, rx: 40, fill: '#7E63CC', ...SO }, sofa);
  const lamp = el('g', {}, g); el('line', { x1: 160, y1: 1330, x2: 160, y2: 1090, stroke: K.ol, 'stroke-width': 10 }, lamp); el('path', { d: 'M 100 1090 L 220 1090 L 190 1010 L 130 1010 Z', fill: K.yellow, ...SO }, lamp);
  const ece = person(g, ECE);
  const phone = el('g', {}, ece.prop); el('rect', { x: -22, y: -40, width: 44, height: 80, rx: 10, fill: K.navy, ...SO, 'stroke-width': 5 }, phone);
  const bn = banner(g, '2. TUR · SUCH', 'Akşam, telefonda', K.pink);
  // telefon baloncuğu
  const pb = el('g', {}, g); cardBox(pb, 0, 0, 520, 120, K.white, 30, 10, 7); el('circle', { cx: 60, cy: 60, r: 34, fill: K.green, ...SO, 'stroke-width': 5 }, pb);
  el('path', { d: 'M 48 50 q 4 -10 12 -6 l 6 8 q -4 6 0 10 q 4 4 10 0 l 8 6 q 4 8 -6 12 q -34 -6 -30 -30 Z', fill: K.white }, pb);
  richLine(pb, [['Annem: ', K.ol], ['Sınav nasıldı?', '#6B4FBB']], 112, 76, 42, 'start');
  const eL = wrap("It was such a difficult test that I couldn't finish it.", 50, 600);
  const bE = bubble(g, eL, 50, 660, 470, 1);
  eL.forEach((ln, i) => { const parts = ln.split(/(\bsuch\b)/).filter(Boolean).map(x => x === 'such' ? [x, RC.ss, { outline: true }] : [x, K.ol]); richLine(bE.g, parts, 30, 78 + i * bE.lh, 50, 'start'); });
  ev(tA.s2 + 0.1, 'pop'); ev(T0('s05') + 0.3, 'pop');
  return t => {
    stripesAnim(st, t, 20);
    tf(ece.g, 780, 1330 + hopY(t, 5), 1.15);
    setArm(ece.armFront, 70, -130, 60, -230); ece.prop.setAttribute('transform', 'translate(64 -232) rotate(-12)');
    face(ece, { talk: talking(L.s05, t), blink: blinkAt(t, 3), tilt: 6, brow: -0.3 });
    const pp = popS(t, tA.s2 + 0.1); pb.setAttribute('transform', `translate(260 ${KAPAK ? -900 : 440}) translate(260 60) scale(${pp}) translate(-260 -60)`);
    const pe = popS(t, T0('s05') + 0.3); bE.g.setAttribute('transform', `translate(300 ${KAPAK ? -900 : 610}) translate(470 ${bE.h}) scale(${pe}) translate(-470 ${-bE.h})`);
    bannerAnim(bn, KAPAK ? -1 : t, tA.s2, tA.q + 1);
  };
});

// =============== SORU: anlam farklı mı? ===============
scene(tA.q, tA.parca, (g, s) => {
  CUTS.push(tA.q); ev(tA.q, 'whoosh');
  bg(g, '#FFD23F'); const st = stripes(g, '#FFDE66', 60, -30); floor(g, '#E8B830');
  const qp = [person(g, MERT), person(g, ECE)];
  const qcard = cardBox(g, 60, 280, 900, 170, K.ol, 40, 12, 8);
  const qtx = gtext(g, 'İki cümlenin anlamı farklı mı?', 510, 390, 58, { fill: K.white, sw: 0 });
  const A = el('g', {}, g), Bq = el('g', {}, g);
  cardBox(A, 60, 520, 900, 250, K.cream, 34, 14, 8); cardBox(Bq, 60, 900, 900, 250, K.cream, 34, 14, 8);
  txt(A, 'Koridorda · Mert\'e', { x: 100, y: 580, 'font-size': 34, 'font-family': FR, 'font-weight': 700, fill: '#2B6CB0' });
  txt(Bq, 'Telefonda · annesine', { x: 100, y: 960, 'font-size': 34, 'font-family': FR, 'font-weight': 700, fill: '#C2185B' });
  const ra = sentence(A, [[['It was ', K.ol], ['so', RC.ss, { outline: true }], [' difficult', K.ol]], [['that I couldn\'t finish it.', K.ol]]], 510, 660, 56, 76);
  const rb = sentence(Bq, [[['It was ', K.ol], ['such', RC.ss, { outline: true }], [' a difficult test', K.ol]], [['that I couldn\'t finish it.', K.ol]]], 510, 1040, 56, 76);
  // vurgu kutuları ("difficult", "a difficult test") metnin arkasına
  const hA = el('g', {}, A), hB = el('g', {}, Bq); A.insertBefore(hA, ra[0].items[0].e); Bq.insertBefore(hB, rb[0].items[0].e);
  const iA = ra[0].items[2], iB = rb[0].items[2];
  el('rect', { x: iA.x + measure(' ', 56) - 8, y: 660 - 50, width: iA.w - measure(' ', 56) + 16, height: 66, rx: 14, fill: K.hl || RC.hl }, hA);
  el('rect', { x: iB.x + measure(' ', 56) - 8, y: 1040 - 50, width: iB.w - measure(' ', 56) + 16, height: 66, rx: 14, fill: RC.hl }, hB);
  const eq = el('g', {}, g); el('rect', { x: -70, y: -50, width: 140, height: 100, rx: 24, fill: RC.son, ...SO }, eq); for (const y of [-20, 12]) el('rect', { x: -38, y: y - 8, width: 76, height: 16, rx: 8, fill: K.white, stroke: K.ol, 'stroke-width': 4 }, eq);
  const cnt = counter(g, 540, 1180, T1('s06') + 0.05);
  const jd = judge(g, 'Anlam aynı!', 520, 1260, T0('s07') + 0.1, K.white, 1.6, 96);
  s.fx.push(cnt, jd);
  const tHl = wt('s07', 'Değişen', 0, 0.45);
  ev(T0('s06'), 'pop'); ev(T0('s07') + 0.1, 'thump'); punch(T0('s07') + 0.1, 0.04); ev(tHl, 'ding');
  return t => {
    stripesAnim(st, tw(t), 30);
    const p = popS(t, tA.q + 0.05); qcard.g.setAttribute('transform', `translate(510 365) scale(${p}) translate(-510 -365)`); op(qtx, t > tA.q + 0.12 ? 1 : 0);
    tf(A, 0, -40, 1); tf(Bq, 0, -70, 1);
    const ok = t > T0('s07') + 0.1; qp.forEach((c, i) => { tf(c.g, i ? 760 : 300, 1330 + (frozen(t) ? 0 : hopY(t, 6, i * .5)), 0.72); face(c, { think: !ok && t > T0('s06'), tilt: ok ? 0 : (i ? -6 : 6), blink: blinkAt(t, i + 4), brow: ok ? 1 : 0, sq: hitSq(t, T0('s07') + 0.1) }); });
    op(hA, t > tHl ? 1 : 0); op(hB, t > tHl ? 1 : 0);
    const pe = t < T0('s07') ? 0 : 1; const y = lerp(300, 780, E.in(seg(t, T0('s07') - 0.2, T0('s07') + 0.1)));
    op(eq, pe); tf(eq, 510, y, 1 + 0.2 * Math.exp(-(t - T0('s07') - 0.1) * 10) * (t > T0('s07') + 0.1 ? 1 : 0));
    s.fx.forEach(f => f(t));
  };
});

// =============== PARÇALAR + KALIP ===============
scene(tA.parca, tA.degis, (g, s) => {
  CUTS.push(tA.parca); ev(tA.parca, 'whoosh');
  bg(g, SET.parca[0]); dots(g, SET.parca[1], 80, 12);
  const bn = banner(g, 'PARÇALAR', 'Cümleyi ayıralım', K.orange);
  const r1 = [chip(g, 'It', RC.oz, 'özne'), chip(g, 'was', RC.fiil, 'fiil'), chip(g, 'so', RC.ss, 'so'), chip(g, 'difficult', RC.sif, 'sıfat')];
  const r1b = [chip(g, "that I couldn't finish it", RC.son, 'sonuç', { size: 48 })];
  const r2 = [chip(g, 'It', RC.oz, 'özne'), chip(g, 'was', RC.fiil, 'fiil'), chip(g, 'such', RC.ss, 'such'),
    chip(g, 'a difficult test', null, 'isim grubu', { frame: true, parts: [['a ', K.ol], ['difficult', RC.sif, { outline: true }], [' test', RC.isim]], labCol: RC.isim })];
  const r2b = [chip(g, "that I couldn't finish it", RC.son, 'sonuç', { size: 48 })];
  layoutRow(r1, 390); layoutRow(r1b, 540); layoutRow(r2, 740); layoutRow(r2b, 890);
  const k1 = el('g', {}, g), k2 = el('g', {}, g);
  cardBox(k1, 60, 1070, 900, 110, K.white, 28, 10, 7); cardBox(k2, 60, 1210, 900, 110, K.white, 28, 10, 7);
  richLine(k1, [['so', RC.ss, { outline: true }], [' + ', K.ol], ['sıfat / zarf', RC.sif], [' + ', K.ol], ['that + sonuç', RC.son]], 510, 1143, 46);
  richLine(k2, [['such', RC.ss, { outline: true }], [' + ', K.ol], ['a/an + (sıfat) + isim', RC.isim], [' + ', K.ol], ['that + sonuç', RC.son]], 510, 1283, 44);
  const tR1 = T0('s08') + 0.9, tDif = wt('s08', 'difficult', 0, 0.85) , tR2 = T0('s10'), tGrp = wt('s10', 'grubu', 0, 0.55), tSon = T0('s11'), tK = wt('s11', 'Kısacası', 0, 0.42);
  const times1 = r1.map((c, i) => tR1 + i * 0.25), times2 = r2.map((c, i) => tR2 + i * 0.25);
  const glow = [];
  times1.forEach(x => ev(x, 'pop')); times2.forEach(x => ev(x, 'pop')); ev(tDif, 'ding'); ev(tGrp, 'ding'); ev(tSon, 'pop'); ev(tK, 'whoosh'); ev(tK + 0.6, 'pop');
  s.fx.push(burst(g, r1[3].x + r1[3].w / 2, r1[3].y + 30, tDif, K.yellow, 0.8), burst(g, r2[3].x + r2[3].w / 2, r2[3].y + 30, tGrp, K.lime, 0.9));
  return t => {
    r1.forEach((c, i) => chipPop(c, t, times1[i])); r2.forEach((c, i) => chipPop(c, t, times2[i]));
    chipPop(r1b[0], t, tR1 + 1.0); chipPop(r2b[0], t, tR2 + 1.0);
    // sonuç parçaları s11'de zıplar
    for (const c of [r1b[0], r2b[0]]) if (t > tSon && t < tSon + 0.4) c.g.setAttribute('transform', `translate(${c.x} ${c.y - 16 * Math.sin(seg(t, tSon, tSon + 0.4) * Math.PI)})`);
    // kalıp kartları
    for (const [k, t0, i] of [[k1, tK, 0], [k2, tK + 0.6, 1]]) { const p = popS(t, t0); k.setAttribute('transform', `translate(510 ${1125 + i * 140}) scale(${p}) translate(-510 ${-1125 - i * 140})`); }
    // değişen parça sarı çerçeve
    r1[3].box.setAttribute('stroke', t > tDif && t < tDif + 1.6 ? K.yellow : K.ol); r1[3].box.setAttribute('stroke-width', t > tDif && t < tDif + 1.6 ? 14 : 7);
    bannerAnim(bn, t, tA.parca, tA.degis + 1);
    s.fx.forEach(f => f(t));
  };
});

// =============== DEĞİŞİM ===============
scene(tA.degis, tA.c4, (g, s) => {
  CUTS.push(tA.degis); ev(tA.degis, 'whoosh');
  bg(g, SET.degis[0]); dots(g, SET.degis[1], 90, 14);
  const bn = banner(g, 'Değişim', 'Yalnızca isim değişir', K.lime);
  const board = cardBox(g, 50, 400, 920, 900, K.cream, 40, 14, 9);
  // (a) such + isim
  const ys = 470;
  const suchC = chip(g, 'such', RC.ss, null); suchC.x = 90; suchC.y = ys;
  const aC = chip(g, 'a', K.white, null); aC.x = 90 + suchC.w + 16; aC.y = ys; aC.tx.setAttribute('fill', K.ol); aC.tx.setAttribute('stroke-width', 0);
  const nouns = [['difficult test', 'tekil'], ['difficult questions', 'çoğul'], ['bad weather', 'sayılamaz']].map(([s, lab]) => { const c = chip(g, s, null, null, { frame: true, parts: s === 'bad weather' ? [['bad', RC.sif, { outline: true }], [' weather', RC.isim]] : [['difficult', RC.sif, { outline: true }], [' ' + s.split(' ')[1], RC.isim]] }); c.lab = lab; return c; });
  const tagN = el('g', {}, g); const tagT = txt(tagN, '', { x: 0, y: 0, 'font-size': 36, 'font-family': FR, 'font-weight': 700, fill: RC.isim });
  // (b) so + zarf (yalnızca ekranda)
  const bRow = el('g', {}, g); richLine(bRow, [['so', RC.ss, { outline: true }], [' fast', RC.sif, { outline: true }], ['  (zarf)', '#2B8F88']], 90, 0, 48, 'start'); richLine(bRow, [['She spoke ', K.ol], ['so', RC.ss], [' fast that I couldn\'t follow her.', K.ol]], 90, 52, 36, 'start');
  // (c) so many + isim
  const soC = chip(g, 'so', RC.ss, null), manyC = chip(g, 'many', K.yellow, null), qC = chip(g, 'questions', null, null, { frame: true, parts: [['questions', RC.isim]] });
  manyC.tx.setAttribute('fill', K.ol); manyC.tx.setAttribute('stroke-width', 0);
  soC.x = 90; soC.y = 790; manyC.x = soC.x + soC.w + 16; manyC.y = 790; qC.x = manyC.x + manyC.w + 16; qC.y = 790;
  const cNote = el('g', {}, g); txt(cNote, 'many / much + isim → yine so', { x: 90, y: 935, 'font-size': 40, 'font-family': FR, 'font-weight': 700, fill: '#2B8F88' });
  // (d) that düşebilir
  const dRow = el('g', {}, g); const dl = richLine(dRow, [['It was ', K.ol], ['so', RC.ss, { outline: true }], [' loud ', RC.sif], ['(that)', RC.son], [' we couldn\'t sleep.', K.ol]], 90, 0, 45, 'start');
  const thatE = dl.items[3].e;
  txt(dRow, 'konuşmada that sık düşer', { x: 90, y: 60, 'font-size': 38, 'font-family': FR, 'font-weight': 700, fill: '#2B8F88' });
  // hata kartları
  const bads = [['so a difficult test', 130], ['such difficult', 590]].map(([s2, x]) => { const c = el('g', {}, g); cardBox(c, 0, 0, s2.length * 22 + 60, 90, '#FFE1E3', 24, 8, 6); txt(c, s2, { x: 30, y: 60, 'font-size': 40, 'font-family': FR, 'font-weight': 700, fill: RC.bad, 'text-decoration': 'line-through' }); const bw = s2.length * 22 + 60; const x2 = cross(c, bw, 4); return { c, x, x2, bw }; });
  const tDrop = wt('s13', 'çoğulsa', 0, 0.6), tQ = Math.max(tDrop + 0.8, T1('s13') - 0.4), tW = tQ + 1.0, tB = tW + 0.7, tC = T0('s15'), tMany = wt('s15', 'many', 0, 0.12), tD = T1('s16') - 0.5, tThat = tD + 0.4, tBad = T1('s16') + 0.25;
  ev(tDrop, 'thump'); ev(tQ, 'ding'); ev(tW, 'ding'); ev(tB, 'pop'); ev(tC, 'pop'); ev(tMany, 'ding'); ev(tD, 'pop'); ev(tThat, 'click'); ev(tBad, 'thump'); ev(tBad + 0.35, 'thump');
  punch(tDrop, 0.02); punch(tBad, 0.03);
  return t => {
    const pb = popS(t, tA.degis + 0.1); board.g.setAttribute('transform', `translate(510 850) scale(${pb}) translate(-510 -850)`);
    chipPop(suchC, t, tA.degis + 0.35);
    // "a" düşer
    if (t < tDrop) chipPop(aC, t, tA.degis + 0.5); else { const p = seg(t, tDrop, tDrop + 0.6); op(aC.g, 1 - p); aC.g.setAttribute('transform', `translate(${aC.x} ${aC.y + 400 * E.in(p)}) rotate(${30 * p})`); }
    const ni = t < tQ ? 0 : t < tW ? 1 : 2; const nx = t < tDrop ? aC.x + aC.w + 16 : lerp(aC.x + aC.w + 16, aC.x, E.out(seg(t, tDrop + 0.3, tDrop + 0.6)));
    nouns.forEach((c, i) => { c.x = nx; c.y = ys; if (i === ni) chipPop(c, t, i === 0 ? tA.degis + 0.6 : (i === 1 ? tQ : tW), 0.25); else op(c.g, 0); c.box.setAttribute('stroke', (i > 0 && t < (i === 1 ? tQ : tW) + 1.2) ? K.yellow : RC.isim); });
    op(tagN, t > tA.degis + 0.6 ? 1 : 0); tagT.textContent = nouns[ni].lab; tf(tagN, nx + 12, ys + nouns[ni].h + 46);
    const pB = popS(t, tB); op(bRow, t > tB ? 1 : 0); bRow.setAttribute('transform', `translate(0 680) translate(90 0) scale(${pB}) translate(-90 0)`);
    chipPop(soC, t, tC); chipPop(manyC, t, tMany); chipPop(qC, t, tMany + 0.25);
    manyC.box.setAttribute('stroke-width', t > tMany && t < tMany + 1.2 ? 14 : 7);
    op(cNote, t > tMany + 0.4 ? 1 : 0);
    const pD = popS(t, tD); dRow.setAttribute('transform', `translate(0 1045) translate(90 0) scale(${pD}) translate(-90 0)`);
    op(thatE, t > tThat + 0.3 ? 0.35 + 0.15 * Math.sin(t * 6) : 1);
    bads.forEach((b, i) => { const p = popS(t, tBad + i * 0.35); b.c.setAttribute('transform', `translate(${b.x} 1170) scale(${p}) rotate(${i ? 3 : -3})`); tf(b.x2, b.bw, 4, popS(t, tBad + i * 0.35 + 0.15)); });
    bannerAnim(bn, t, tA.degis, tA.c4 + 1);
    s.fx.forEach(f => f(t));
  };
});

// =============== SIRA SENDE ===============
roundCard(tA.c4, tA.sa, 'SIRA SENDE', '2 SORU', K.purple, '#7E63CC', ic => { gtext(ic, '?', 0, 50, 150, { fill: K.yellow, sw: 18 }); });
function quizSet(g) { bg(g, SET.sira[0]); const r = raysEl(g, 28, SET.sira[1]); floor(g, SET.sira[2]); return r; }
function podium(p, col, label) { const g = el('g', {}, p); el('path', { d: 'M -150 0 L 150 0 L 130 -200 L -130 -200 Z', fill: col, ...SO }, g); el('rect', { x: -110, y: -180, width: 220, height: 60, rx: 12, fill: K.ol }, g); const light = el('rect', { x: -96, y: -168, width: 192, height: 36, rx: 8, fill: '#444' }, g); gtext(g, label, 0, -50, 52, { sw: 9 }); return { g, light }; }
scene(tA.sa, tA.sb, (g, s) => {
  const rays = quizSet(g);
  const mert = person(g, MERT), ece = person(g, ECE);
  const pM = podium(g, K.green, 'Mert'), pE = podium(g, K.blue, 'Ece');
  const bn = banner(g, 'SIRA SENDE · 1', 'Boşluğa ne gelir?', K.yellow);
  const brd = cardBox(g, 60, 420, 900, 260, K.cream, 40, 14, 9);
  const l1 = richLine(g, [['It was ', K.ol], ['______', K.ol], [' a long queue', K.ol]], 510, 525, 60);
  const l2 = richLine(g, [['that we left.', K.ol]], 510, 615, 60);
  const blank = l1.items[1], aLong = l1.items[2];
  const fill = gtext(g, 'such', blank.x + blank.w / 2, 518, 60, { fill: RC.ss, sw: 9 });
  const frm = el('rect', { x: aLong.x + measure(' ', 60) - 10, y: 525 - 54, width: aLong.w - measure(' ', 60) + 20, height: 74, rx: 16, fill: 'none', stroke: RC.isim, 'stroke-width': 8 }, g);
  const frmLab = txt(g, 'isim grubu', { x: aLong.x + aLong.w / 2, y: 470, 'font-size': 32, 'font-family': FR, 'font-weight': 700, fill: RC.isim, 'text-anchor': 'middle' });
  const opts = [['a)  so', 300], ['b)  such', 720]].map(([s2, x]) => { const c = el('g', {}, g); const bx = cardBox(c, -180, -60, 360, 120, K.white, 60, 10, 8); gtext(c, s2, 0, 22, 62, { fill: K.white, sw: 10 }); tf(c, x, 790); return { c, bx }; });
  const cnt = counter(g, 510, 935, T1('s19') + 0.05);
  const jd = judge(g, 'DOĞRU!', 720, 405, T0('s20'), K.lime, 1.8, 110);
  const bs = burst(g, 720, 790, T0('s20'), K.yellow, 1.1);
  s.fx.push(cnt, jd, bs);
  ev(tA.sa + 0.2, 'pop'); ev(tA.sa + 0.5, 'pop'); ev(tA.sa + 0.7, 'pop'); ev(T0('s20'), 'ding'); punch(T0('s20'), 0.05);
  const tFrm = wt('s20', 'long', 0, 0.45);
  return t => {
    const tt = tw(t);
    rays.setAttribute('transform', `translate(540 1000) rotate(${tt * 8})`);
    const right = t >= T0('s20');
    tf(mert.g, 300, 1180 + hopY(tt, frozen(t) ? 0 : 10), 0.85); tf(ece.g, 760, 1180 + hopY(tt, frozen(t) ? 0 : 10, .5), 0.85);
    tf(pM.g, 300, 1330 + hopY(tt, 0), 0.8); tf(pE.g, 760, 1330, 0.8);
    const hey = right && t < T0('s20') + 1.2;
    setArm(ece.armFront, 70, -130, hey ? 110 : 96, hey ? -300 : -40); setArm(ece.armBack, -70, -130, hey ? -110 : -96, hey ? -300 : -40);
    face(ece, { talk: hey, blink: blinkAt(t, 1), think: frozen(t), brow: hey ? 1 : 0 }); face(mert, { talk: false, blink: blinkAt(t, 2), think: frozen(t), tilt: frozen(t) ? 6 : 0, sq: hitSq(t, T0('s20')) });
    pE.light.setAttribute('fill', right ? K.lime : '#444'); pM.light.setAttribute('fill', '#444');
    const pb = popS(t, tA.sa + 0.05); brd.g.setAttribute('transform', `translate(510 550) scale(${pb}) translate(-510 -550)`);
    [...l1.items, ...l2.items].forEach(it => op(it.e, t > tA.sa + 0.15 ? 1 : 0));
    op(blank.e, right ? 0 : 1); op(fill, right ? 1 : 0);
    op(frm, t > tFrm ? 1 : 0); op(frmLab, t > tFrm ? 1 : 0);
    opts.forEach((o, i) => { const p = popS(t, tA.sa + 0.5 + i * 0.2); o.c.setAttribute('transform', `translate(${i ? 720 : 300} 790) scale(${p * (i && right ? 1.08 : 1)})`); o.bx.m.setAttribute('fill', i === 1 && right ? RC.son : (i === 0 ? '#8A93A6' : K.orange)); });
    bannerAnim(bn, t, tA.sa, tA.sb + 1);
    s.fx.forEach(f => f(t));
  };
});
scene(tA.sb, tA.ozet, (g, s) => {
  CUTS.push(tA.sb); ev(tA.sb, 'whoosh');
  const rays = quizSet(g);
  const bn = banner(g, 'SIRA SENDE · 2', 'Kendin kur', K.yellow);
  const pr = cardBox(g, 60, 420, 900, 190, K.ol, 40, 12, 8);
  gtext(pr.g, 'Kahve o kadar sıcaktı ki', 510, 500, 58, { fill: K.yellow, sw: 0 }); gtext(pr.g, 'içemedim.', 510, 575, 58, { fill: K.yellow, sw: 0 });
  const r1 = [chip(g, 'The coffee', RC.oz, 'özne'), chip(g, 'was', RC.fiil, 'fiil'), chip(g, 'so', RC.ss, 'so'), chip(g, 'hot', RC.sif, 'sıfat')];
  const r1b = [chip(g, "that I couldn't drink it", RC.son, 'sonuç', { size: 48 })];
  layoutRow(r1, 680); layoutRow(r1b, 830);
  const alt = el('g', {}, g); cardBox(alt, 0, 0, 900, 250, K.cream, 34, 12, 8);
  txt(alt, 'İkinci yol:', { x: 36, y: 60, 'font-size': 36, 'font-family': FR, 'font-weight': 700, fill: '#6B4FBB' });
  const al = richLine(alt, [['It was ', K.ol], ['such', RC.ss, { outline: true }], ['      ', K.ol], [' hot coffee', RC.isim]], 36, 150, 54, 'start');
  richLine(alt, [['that I couldn\'t drink it.', RC.son]], 36, 222, 50, 'start');
  const slot = al.items[2]; el('rect', { x: slot.x + 8, y: 150 - 46, width: slot.w - 8, height: 60, rx: 10, fill: 'none', stroke: K.ol, 'stroke-width': 4, 'stroke-dasharray': '10 8' }, alt);
  const arrow = el('g', {}, alt); el('path', { d: `M ${slot.x + 20} 150 L ${slot.x + 20} 0`, stroke: '#E0A800', 'stroke-width': 0 }, arrow);
  const note = el('g', {}, alt); el('rect', { x: 440, y: 14, width: 440, height: 70, rx: 35, fill: K.yellow, ...SO, 'stroke-width': 5 }, note); txt(note, '“a” yok: coffee sayılamaz', { x: 660, y: 62, 'font-size': 34, 'font-family': FR, 'font-weight': 700, fill: K.ol, 'text-anchor': 'middle' });
  const cnt = counter(g, 510, 760, T1('s21') + 0.05);
  const tAns = T0('s22'), tAlt = T0('s23'), tNote = wt('s23', 'coffee', 0, 0.45);
  const times = r1.map((c, i) => tAns + i * 0.22);
  s.fx.push(cnt, judge(g, 'DOĞRU!', 760, 1045, tAns + 1.0, K.lime, 1.4, 96));
  times.forEach(x => ev(x, 'pop')); ev(tAns + 1.0, 'ding'); ev(tAlt, 'pop'); ev(tNote, 'ding');
  return t => {
    rays.setAttribute('transform', `translate(540 1000) rotate(${tw(t) * 8})`);
    const pp = popS(t, tA.sb + 0.05); pr.g.setAttribute('transform', `translate(510 515) scale(${pp}) translate(-510 -515)`);
    r1.forEach((c, i) => chipPop(c, t, times[i])); chipPop(r1b[0], t, tAns + 0.95);
    const pa = popS(t, tAlt); alt.setAttribute('transform', `translate(60 1030) scale(1 ${pa.toFixed(3)})`); op(alt, t > tAlt ? 1 : 0);
    op(note, t > tNote ? 1 : 0);
    bannerAnim(bn, t, tA.sb, tA.ozet + 1);
    s.fx.forEach(f => f(t));
  };
});

// =============== ÖZET: rapor kartı ===============
scene(tA.ozet, DUR + 1, (g, s) => {
  CUTS.push(tA.ozet); ev(tA.ozet, 'whoosh');
  bg(g, SET.ozet[0]); const rays = raysEl(g, 24, SET.ozet[1]);
  const rc = cardBox(g, 50, 280, 920, 720, K.cream, 40, 14, 9);
  gtext(rc.g, 'ÖZET', 510, 370, 72, { fill: K.yellow, sw: 11 });
  el('line', { x1: 100, y1: 400, x2: 920, y2: 400, stroke: K.ol, 'stroke-width': 5, 'stroke-dasharray': '14 10' }, rc.g);
  const rows = [
    ['Ne zaman?', [['Bir şeyin derecesini ve', K.ol]], [['sonucunu söylerken.', K.ol]]],
    ['Nasıl?', [['so', RC.ss, { outline: true }], [' + sıfat / zarf (+ many/much)', RC.sif]], [['such', RC.ss, { outline: true }], [' + (a/an) + isim', RC.isim], ['  · that + sonuç', RC.son]]],
    ['Örnek:', [['It was ', K.ol], ['such', RC.ss, { outline: true }], [' a difficult test', RC.isim]], [['that I couldn\'t finish it.', RC.son]]],
  ];
  const rowG = rows.map(([h, a, b], i) => { const gg = el('g', {}, rc.g); const y = 470 + i * 180; txt(gg, h, { x: 100, y, 'font-size': 40, 'font-family': FR, 'font-weight': 700, fill: '#E8508A' }); richLine(gg, a, 100, y + 58, 42, 'start'); richLine(gg, b, 100, y + 112, 42, 'start'); return gg; });
  // açılıştaki iki çeviri ✓
  const back = [0, 1].map(i => { const gg = el('g', {}, g); cardBox(gg, 0, 0, 920, 120, K.white, 30, 10, 7);
    richLine(gg, i ? [['It was ', K.ol], ['such', RC.ss, { outline: true }], [' a difficult test', RC.isim], [' …', K.ol]] : [['The test was ', K.ol], ['so', RC.ss, { outline: true }], [' difficult', RC.sif], [' …', K.ol]], 40, 78, 46, 'start');
    const ck = check(gg, 860, 60); return { gg, ck }; });
  const foot = txt(g, 'so that (= -sın diye) başka bir yapı', { x: 510, y: 1340, 'font-size': 34, 'font-family': FR, 'font-weight': 700, fill: K.white, 'text-anchor': 'middle', opacity: .9 });
  const logo = el('g', { opacity: 0 }, hud); el('rect', { x: -700, y: -1200, width: 2400, height: 3000, fill: K.navy, opacity: 0.75 }, logo); cardBox(logo, -380, -110, 760, 220, K.yellow, 50, 14, 9); gtext(logo, 'ingilizcecim.com', 0, 24, 84, { fill: K.white, sw: 13 }); txt(logo, 'YDT · YDS İngilizce', { x: 0, y: 82, 'font-size': 36, 'font-family': FR, 'font-weight': 700, fill: K.ol, 'text-anchor': 'middle' });
  const tRows = [tA.ozet + 0.3, T0('s24') + 0.2, wt('s24', 'sıfat', 0, 0.45)], tBack = T1('s24') + 0.05, tLogo = tA.logo;
  tRows.forEach(x => ev(x, 'pop')); ev(tBack, 'pop'); ev(tBack + 0.4, 'pop'); ev(tBack + 0.6, 'ding'); ev(tLogo, 'ding'); punch(tLogo, 0.04);
  return t => {
    rays.setAttribute('transform', `translate(540 900) rotate(${t * 6})`);
    const p = popS(t, tA.ozet + 0.05); rc.g.setAttribute('transform', `translate(510 640) scale(${p}) rotate(${-1.5 * p}) translate(-510 -640)`);
    rowG.forEach((gg, i) => { const q = seg(t, tRows[i], tRows[i] + 0.35); op(gg, q > 0 ? 1 : 0); gg.setAttribute('transform', `translate(${(1 - E.out(q)) * -40} 0)`); });
    back.forEach((b, i) => { const q = popS(t, tBack + i * 0.4); b.gg.setAttribute('transform', `translate(50 ${1050 + i * 145}) scale(1 ${q.toFixed(3)})`); op(b.gg, q > 0 ? 1 : 0); tf(b.ck, 860, 60, popS(t, tBack + 0.6 + i * 0.15)); });
    op(foot, t > tBack + 0.8 ? 0.9 : 0);
    const pl = popS(t, tLogo); op(logo, t > tLogo ? 1 : 0); tf(logo, 540, 930, pl, -2);
  };
});

// =============== ALTYAZI (telop plakası) ===============
const NOSUB = new Set(['s03', 's04', 's05']);
// s14 ve s17 süre için yalnızca ekranda ("such difficult questions / bad weather", "konuşmada that sık düşer")
const subG = el('g', {}, hud), subBg = el('rect', { rx: 30, fill: K.ol, opacity: 0.88 }, subG), subT = el('g', {}, subG);
const KEY = { so: RC.ss, such: RC.ss, "so'dan": RC.ss, "such'tan": RC.ss, 'that': RC.son, "that'ten": RC.son };
const CH = [];   // her satır için kelime öbekleri
for (const l of Z.satirlar) {
  if (NOSUB.has(l.id)) continue;
  const ws = l.metin.split(' '), k = l.kelimeler || [];
  const tot = l.metin.length; let c = 0;
  const times = ws.map(w => { const a = l.t0 + (l.t1 - l.t0) * c / tot; c += w.length + 1; return a; });
  if (k.length === ws.length) k.forEach((x, i) => times[i] = x.t0);
  let cur = [], ci = 0;
  const flush = (end) => { if (cur.length) CH.push({ t0: times[ci], t1: end, words: cur.slice() }); };
  ws.forEach((w, i) => { const s2 = [...cur, w].join(' '); if (cur.length && (measure(s2, 52) > 860 || /[.?:;]$/.test(cur[cur.length - 1]))) { flush(times[i]); cur = []; ci = i; } cur.push(w); });
  flush(l.t1 + 0.25);
}
const subCache = new Map();
function drawSub(t) {
  const ch = CH.find(c => t >= c.t0 && t < c.t1);
  if (!ch || KAPAK) { op(subG, 0); return; } op(subG, 1);
  if (!subCache.has(ch)) {
    const gg = el('g', {}); const parts = ch.words.map((w, i) => { const key = KEY[w.toLocaleLowerCase('en').replace(/[.,:;?!]/g, '')]; return [(i ? ' ' : '') + w, key || K.white, { outline: false }]; });
    const r = richLine(gg, parts, 540, 0, 52); subCache.set(ch, { gg, w: r.total });
  }
  const c = subCache.get(ch); while (subT.firstChild) subT.removeChild(subT.firstChild); subT.appendChild(c.gg);
  const y = 1475; c.gg.setAttribute('transform', `translate(0 ${y})`);
  subBg.setAttribute('x', 540 - c.w / 2 - 34); subBg.setAttribute('width', c.w + 68); subBg.setAttribute('y', y - 56); subBg.setAttribute('height', 80);
}

// =============== KAPAK ===============
const kap = el('g', {}, hud); show(kap, KAPAK);
if (KAPAK) {
  el('rect', { x: 0, y: 0, width: W, height: H, fill: K.ol, opacity: 0.18 }, kap);
  const tg = el('g', { transform: 'translate(540 420)' }, kap); const tw2 = measure('YDT · YDS Dilbilgisi', 40) + 60;
  el('rect', { x: -tw2 / 2, y: -46, width: tw2, height: 72, rx: 36, fill: K.ol }, tg); txt(tg, 'YDT · YDS Dilbilgisi', { x: 0, y: 4, 'font-size': 40, 'font-family': FR, 'font-weight': 700, fill: K.yellow, 'text-anchor': 'middle' });
  const r1 = richLine(kap, [['SO', RC.ss, { outline: true }], [' mu,', K.white, { outline: true }]], 540, 600, 160);
  const r2 = richLine(kap, [['SUCH', RC.ss, { outline: true }], [' mı?', K.white, { outline: true }]], 540, 770, 160);
}

// =============== render ===============
function render(t) {
  for (const s of scenes) { const on = t >= s.t0 && t < s.t1; show(s.g, on); if (on) s.update(t); }
  drawSub(t);
  let z = 1; for (const [t0, a] of PUNCH) if (t >= t0 && t < t0 + 0.16) z += a * Math.pow(1 - (t - t0) / 0.16, 2);
  cam.setAttribute('transform', `translate(${(CX * (1 - z)).toFixed(2)} ${(CY * (1 - z)).toFixed(2)}) scale(${z.toFixed(4)})`);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.08) fl = Math.max(fl, 0.5 * (1 - (t - c) / 0.08));
  op(flash, fl); op(fade, seg(t, DUR - 0.5, DUR));
}
EV.sort((a, b) => a.t - b.t);
window.DUR = DUR; window.EV = EV.filter(e => e.t < DUR); window.TEXTS = Z.satirlar.map(s => s.metin);
window.render = t => render(t);
render(parseFloat(Q.get('t') || '0'));
window.READY = true;
})();
