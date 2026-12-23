// kadro.js — ingilizcecim "Will mi, Going To mu?" için özgün kadro ve dekor (scifi-toon motoru: toon.js + chars.js yüz parçaları)
// Deniz (17, lise son sınıf, hardal kapüşonlu, at kuyruğu) · Kerem (17, sınıf arkadaşı, kıvırcık saç, yeşil ceket)
// Yerel koordinat: orijin ayak hizası, y aşağı; face=1 sağa bakar (3/4 görünüm), -1 aynalar.
import { clamp, lerp, hash, vnoise, TAU } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text, S } from './toon.js';
import { eye, mouth, hand } from './chars.js';

export const K = {
  white: '#ffffff', mouthIn: '#4a1a2a', tongue: '#e8637a',
  // Deniz
  dSkin: '#e9b88f', dSkinS: '#c99168', dHair: '#3a2219', dHairS: '#24140e', hood: '#f2b33d', hoodS: '#cf8f1e', jean: '#3f5f9e', jeanS: '#2f4a7d', dShoe: '#f4f1ea', dShoeS: '#c9c2b4',
  // Kerem
  kSkin: '#c98c5f', kSkinS: '#a46d44', kHair: '#1e1a22', jacket: '#3e9a6a', jacketS: '#2c7650', tee: '#f4f1ea', kPant: '#4b4458', kPantS: '#37324a', kShoe: '#e8533f', kShoeS: '#b93c2b',
  phone: '#2b2f45', phoneS: '#1c1f30', screen: '#9fe7ff',
};

const sweat = (x, y, s = 1) => shape(spline([[x, y - 16 * s], [x + 9 * s, y + 4 * s], [x, y + 12 * s], [x - 9 * s, y + 4 * s]]), { fill: '#bfe9ff', lw: 5 });

// —— telefon (elde) ——
export function phone(x, y, a = 0, s = 1, { lit = 1, txt = '' } = {}) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-26, -48, 52, 96, 10), { fill: K.phone, lw: 6, shade: () => fillOnly(rr(-19, -38, 38, 72, 5), lit ? K.screen : '#3a4060', { boil: .2 }) });
  if (txt) text(txt, 0, -4, { font: '700 13px Fredoka', fill: INK });
  pop();
}

// —— ortak kişi çizimi ——
// P: {who, x, y, s, face, lean, bob, sq, lid, look, brow, mouth:{o,w,sm}, blink, closed, armR:{h,bend,fist}, armL, holdR, sit, headTilt, legL, legR, sweat, t, worry}
export function person(P) {
  const D = P.who === 'deniz';
  const C = D ? { skin: K.dSkin, skinS: K.dSkinS, top: K.hood, topS: K.hoodS, pant: K.jean, pantS: K.jeanS, shoe: K.dShoe, shoeS: K.dShoeS }
    : { skin: K.kSkin, skinS: K.kSkinS, top: K.jacket, topS: K.jacketS, pant: K.kPant, pantS: K.kPantS, shoe: K.kShoe, shoeS: K.kShoeS };
  const f = P.face ?? 1, H = D ? 1 : 1.06;
  push(); translate(P.x, P.y + (P.bob || 0)); scale((P.s ?? 1) * f, (P.s ?? 1) * (P.sq ?? 1));
  scale(1, H);
  // —— bacaklar ——
  const legL = P.legL || [0, 0], legR = P.legR || [0, 0];
  const legs = (sx, lg) => {
    if (P.sit) {   // oturuyor: kalça → diz yatay, diz → ayak dikey
      const hip = [sx * 22, -250], knee = [sx * 14 + 120, -250 + lg[1] * .2], ank = [sx * 10 + 120 + lg[0], -24];
      shape(noodle(hip, knee, 0, 52, 46), { fill: C.pant, lw: 7, shade: () => fillOnly(rect(-200, -246, 400, 30), C.pantS, { boil: .3 }) });
      shape(noodle(knee, ank, -4, 46, 40), { fill: C.pant, lw: 7 });
      foot(ank);
      return;
    }
    const hip = [sx * 28, -250], ank = [sx * 30 + lg[0], -26 + lg[1]];
    shape(noodle(hip, ank, sx * -4, 52, 42), { fill: C.pant, lw: 7, shade: () => fillOnly(rect(sx > 0 ? 10 : -200, -260, 190, 260), C.pantS, { boil: .3 }) });
    foot(ank);
  };
  const foot = ank => shape(spline([[ank[0] - 30, ank[1] + 26], [ank[0] - 26, ank[1] - 2], [ank[0] + 12, ank[1] - 6], [ank[0] + 52, ank[1] + 10], [ank[0] + 48, ank[1] + 28]]),
    { fill: C.shoe, lw: 7, shade: () => fillOnly(rect(ank[0] - 40, ank[1] + 16, 110, 20), C.shoeS, { boil: .3 }) });
  legs(-1, legL); legs(1, legR);
  push(); rotate(P.lean ?? 0);
  const shB = [-62, -452], shF = [58, -450];
  const armB = P.armL || { h: [-18, 190], bend: -16 }, armF = P.armR || { h: [22, 188], bend: 16 };
  const drawArm = (sh, arm, hold) => {
    const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
    shape(noodle(sh, hp, arm.bend ?? 0, 44, 34), { fill: C.top, lw: 7 });
    const ang = Math.atan2(hp[1] - sh[1], hp[0] - sh[0]);
    shape(ell(hp[0] - Math.cos(ang) * 4, hp[1] - Math.sin(ang) * 4, 19, 17, 18), { fill: C.topS, lw: 6 });
    hand(hp[0], hp[1], ang, 18, C.skin, { fist: !!hold || arm.fist });
    if (hold === 'phone') phone(hp[0] + 6, hp[1] - 30, (arm.pa ?? -.1), 1, { lit: 1 });
  };
  drawArm(shB, armB, P.holdL);
  // —— gövde ——
  if (D) {   // kapüşonlu
    const body = spline([[0, -476], [62, -458], [86, -380], [90, -250], [0, -236], [-90, -250], [-86, -380], [-62, -458]]);
    shape(body, { fill: C.top, lw: 7, shade: () => {
      fillOnly(spline([[30, -480], [100, -450], [110, -300], [96, -230], [50, -230], [70, -380]]), C.topS, { boil: .4 });
      fillOnly(rr(-52, -330, 104, 56, 18), C.topS, { boil: .3 });   // kanguru cep
    } });
    stroke([[-52, -330], [52, -330]], 5); stroke([[-14, -470], [-18, -400]], 4); stroke([[14, -470], [18, -404]], 4);   // ipler
    dot(-18, -398, 5); dot(18, -402, 5);
    shape(spline([[-58, -470], [0, -446], [58, -470], [40, -498], [-40, -498]]), { fill: C.topS, lw: 6 });   // kapüşon yakası
  } else {   // ceket + tişört
    const body = spline([[0, -480], [66, -462], [92, -380], [94, -246], [0, -234], [-94, -246], [-92, -380], [-66, -462]]);
    shape(body, { fill: C.top, lw: 7, shade: () => {
      fillOnly([[-22, -484], [22, -484], [16, -230], [-16, -230]], K.tee, { boil: .3 });
      fillOnly(spline([[40, -480], [110, -450], [112, -300], [100, -230], [60, -230], [70, -380]]), C.topS, { boil: .4 });
      fillOnly(rect(-120, -262, 240, 26), C.topS, { boil: .3 });
    } });
    stroke([[-22, -478], [-18, -236]], 5); stroke([[22, -478], [18, -236]], 5);
    shape([[-24, -484], [-60, -470], [-40, -420]], { fill: C.topS, lw: 5 }); shape([[24, -484], [60, -470], [40, -420]], { fill: C.topS, lw: 5 });
  }
  // boyun
  shape(noodle([8, -470], [14, -508], 2, 34, 34), { fill: C.skin, lw: 6 });
  push(); translate(22, -590); rotate(P.headTilt ?? 0);
  D ? headDeniz(P, C) : headKerem(P, C);
  pop();
  drawArm(shF, armF, P.holdR);
  pop();
  if (P.sweat) sweat(130, -700 + (P.sweat % 1) * 20, 1.1);
  pop();
}

function face(P, C, { ey = -8, er = [27, 31], er2 = [22, 27], mw = 50 } = {}) {
  const lid = P.blink ? 1 : clamp(P.lid ?? .12, 0, 1), look = P.look || [0, 0];
  eye(4, ey, er[0], er[1], { lid: P.closed ? 0 : lid, look, closed: P.closed, pupil: 4.6, skin: C.skin });
  eye(52, ey - 2, er2[0], er2[1], { lid: P.closed ? 0 : lid, look, closed: P.closed, pupil: 4.2, skin: C.skin });
  const br = P.brow ?? 0, wy = P.worry ?? 0;
  stroke([[-22, ey - 44 - br * 8 + wy * 6], [24, ey - 50 - br * 10 - wy * 6]], 7);
  stroke([[34, ey - 50 - br * 10 - wy * 6], [72, ey - 44 - br * 8 + wy * 6]], 6);
  shape(spline([[34, ey + 10], [44, ey + 34], [60, ey + 46], [48, ey + 54], [32, ey + 46]]), { fill: C.skin, lw: 6, shade: () => fillOnly(ell(48, ey + 50, 10, 6, 10), C.skinS, { boil: .3 }) });
  const m = P.mouth || {};
  mouth(36, ey + 82, mw, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? .25, skew: m.skew || 0, lw: 6 });
}

function headDeniz(P, C) {
  // at kuyruğu (arkada)
  const sw = Math.sin((P.t || 0) * 5) * 6;
  shape(spline([[-60, -60], [-120, -30 + sw * .3], [-138, 40 + sw], [-118, 96 + sw], [-96, 60], [-86, 0], [-64, -30]]), { fill: K.dHair, lw: 7, shade: () => fillOnly(ell(-120, 60, 18, 40, 12), K.dHairS, { boil: .3 }) });
  shape(ell(-70, -40, 16, 14, 14), { fill: '#d94f6b', lw: 5 });   // toka
  shape(ell(-62, 12, 15, 22, 16), { fill: C.skin, lw: 6 });   // kulak
  const HD = spline([[-10, -100], [50, -94], [80, -54], [86, 10], [78, 66], [46, 98], [2, 104], [-40, 86], [-68, 40], [-74, -24], [-52, -82]]);
  shape(HD, { fill: C.skin, lw: 7, shade: () => fillOnly(spline([[-80, -20], [-58, -96], [-96, -110]]), C.skinS, { boil: .3 }) });
  face(P, C);
  // saç (üst + perçem)
  shape(spline([[-80, -10], [-84, -70], [-40, -118], [30, -120], [80, -90], [96, -40], [70, -58], [40, -70], [14, -60], [-20, -66], [-50, -40], [-60, 0]]), { fill: K.dHair, lw: 7, shade: () => fillOnly(ell(40, -96, 40, 16, 16), K.dHairS, { boil: .3 }) });
}

function headKerem(P, C) {
  shape(ell(-64, 10, 16, 23, 16), { fill: C.skin, lw: 6, shade: () => fillOnly(ell(-60, 12, 6, 12, 10), C.skinS, { boil: .3 }) });
  const HD = spline([[-10, -100], [54, -94], [86, -54], [90, 14], [80, 70], [48, 102], [2, 108], [-42, 90], [-70, 42], [-76, -24], [-54, -82]]);
  shape(HD, { fill: C.skin, lw: 7, shade: () => { fillOnly(spline([[-40, 40], [30, 60], [96, 40], [96, 130], [-60, 130]]), C.skinS, { boil: .3 }); } });
  face(P, C, { mw: 54 });
  // kıvırcık saç: tümsekli bulut
  const cur = []; const N = 15;
  for (let i = 0; i <= N; i++) { const a = Math.PI * (1.02 + i / N * .98), r = 112 + (i % 2 ? 14 : 0); cur.push([6 + Math.cos(a) * r, -38 + Math.sin(a) * r * .78]); }
  cur.push([90, -50], [60, -64], [30, -58], [0, -66], [-40, -50], [-70, -20]);
  shape(spline(cur), { fill: K.kHair, lw: 7, shade: () => { for (let i = 0; i < 6; i++) stroke(arc(-60 + i * 26, -100 + (i % 2) * 14, 12, 9, Math.PI, TAU, 6), 3, { line: '#4a4458' }); } });
}

// —— "zaman girdabı": stilin tek parlayan cihazı (geçişler) — demo portalından uyarlandı, renk bizim ——
export function swirl(cx, cy, r, t, { open = 1, sx = 1, spin = 1 } = {}) {
  if (open <= .001) return;
  const R = r * open;
  push(); translate(cx, cy); scale(sx, 1);
  fillOnly(ell(0, 0, R * 1.5, R * 1.45, 48), 'rgba(80,220,255,.16)', { boil: .6 });
  const rim = []; const N = 22;
  for (let i = 0; i < N; i++) { const a = i / N * TAU, k = 1 + .08 * (vnoise(i * 1.7 + t * 3) - .5) * 2 + .04 * Math.sin(a * 5 + t * 6); rim.push([Math.cos(a) * R * k, Math.sin(a) * R * k]); }
  shape(spline(rim), { fill: '#2fb8ff', lw: 8, shade: () => {
    fillOnly(ell(0, 0, R * .9, R * .9, 40), '#6fd6ff', { boil: .3 });
    for (let k = 0; k < 5; k++) {
      const pts = [], pts2 = [];
      for (let j = 0; j <= 22; j++) { const u = j / 22, rr_ = R * (1 - u) * .95, a = k / 5 * TAU + u * 3.6 + t * 2.6 * spin; pts.push([Math.cos(a) * rr_, Math.sin(a) * rr_]); const a2 = a + .55 * (1 - u * .7); pts2.push([Math.cos(a2) * rr_, Math.sin(a2) * rr_]); }
      fillOnly([...pts, ...pts2.reverse()], k % 2 ? '#b9f1ff' : '#1a86d6', { boil: .4 });
    }
    fillOnly(ell(0, 0, R * .3, R * .3, 24), '#e6fbff', { boil: .5 });
  } });
  for (let i = 0; i < 12; i++) { const a = hash(i) * TAU + t * (1.5 + hash(i + 4) * 2), d = R * (1.05 + .25 * ((t * .8 + hash(i + 9)) % 1)); dot(Math.cos(a) * d, Math.sin(a) * d, 5 + hash(i + 2) * 4, i % 3 ? '#9fe9ff' : '#ffffff'); }
  pop();
}

// ———————————————— dekorlar (her mekânın kendi paleti) ————————————————
const X0 = -800, X1 = 1900;
// Yurt odası, akşam: mor duvar, lacivert pencere, sıcak masa lambası
export function roomEvening(t, { door = 1 } = {}) {
  fillOnly(rect(X0, -400, X1 - X0, 2000), '#5b4b8a', { boil: 0 });
  for (let x = -700; x < 1900; x += 180) stroke([[x, -400], [x, 1190]], 4, { line: '#4c3e77' });
  // pencere + ay
  shape(rr(560, 360, 360, 380, 12), { fill: '#1f2550', lw: 8, shade: () => { fillOnly(ell(820, 450, 40, 40, 24), '#f6efc4', { boil: .3 }); for (let i = 0; i < 7; i++) dot(600 + hash(i) * 280, 400 + hash(i + 3) * 300, 3, '#f6efc4'); } });
  stroke([[740, 360], [740, 740]], 7); stroke([[560, 550], [920, 550]], 7);
  shape(rr(540, 730, 400, 24, 6), { fill: '#8a6a4a', lw: 6 });
  // poster
  shape(rr(140, 380, 220, 290, 8), { fill: '#ff8a5c', lw: 7, shade: () => { fillOnly(ell(250, 500, 70, 70, 30), '#ffd36e', { boil: .3 }); fillOnly(rect(140, 560, 220, 110), '#2b9c98', { boil: .3 }); } });
  text('YDT', 250, 620, { font: '400 54px "Lilita One"', fill: '#fff', outlineW: 8 });
  // kapı (sol)
  if (door) { shape(rr(-420, 470, 300, 720, 6), { fill: '#a0785a', lw: 8, shade: () => fillOnly(rect(-420, 470, 60, 720), '#86603f', { boil: .3 }) }); dot(-150, 840, 12, '#f2c94c'); }
  // zemin
  shape(rect(X0, 1190, X1 - X0, 900), { fill: '#3b2f5c', lw: 7 });
  for (let k = 0; k < 4; k++) stroke([[X0, 1240 + k * 70 + k * k * 14], [X1, 1240 + k * 70 + k * k * 14]], 4, { line: '#2f254b' });
  shape(rect(X0, 1170, X1 - X0, 26), { fill: '#46386d', lw: 6 });
}
// Masa + lamba + kitaplar + laptop
export function desk(x, y, t, { lamp = 1 } = {}) {
  push(); translate(x, y);
  shape(rr(-20, -24, 520, 34, 6), { fill: '#c48a52', lw: 7, shade: () => fillOnly(rect(-30, -4, 540, 20), '#a06a38', { boil: .3 }) });
  shape(rect(10, 10, 26, 260), { fill: '#a06a38', lw: 6 }); shape(rect(450, 10, 26, 260), { fill: '#a06a38', lw: 6 });
  // kitap yığını
  [['#e8533f', 0], ['#3f8fd6', 30], ['#f2c94c', 58]].forEach(([c, dy], i) => shape(rr(300 + i * 6, -76 - dy + 30, 150, 26, 4), { fill: c, lw: 5 }));
  // açık defter
  shape([[60, -26], [200, -40], [206, -24], [64, -12]], { fill: '#fffaf0', lw: 5 });
  for (let k = 0; k < 3; k++) stroke([[80, -28 + k * 4 - k * 3], [180, -36 + k * 4 - k * 3]], 2.5, { line: '#8fb2d9' });
  // lamba
  if (lamp) {
    stroke(spline([[230, -24], [250, -130], [300, -190]], false), 8);
    shape(spline([[270, -220], [350, -230], [370, -170], [300, -160]]), { fill: '#3fb6a8', lw: 7 });
    fillOnly([[300, -165], [368, -172], [440, -24], [200, -24]], 'rgba(255,214,120,.28)', { boil: .5 });
  }
  pop();
}
export function chair(x, y) {
  push(); translate(x, y);
  shape(rr(-70, -230, 150, 26, 6), { fill: '#2b9c98', lw: 7 });
  shape(rr(-80, -470, 30, 260, 8), { fill: '#2b9c98', lw: 7 });
  stroke([[-60, -205], [-70, 0]], 8); stroke([[60, -205], [70, 0]], 8);
  pop();
}
// Sabah odası: sıcak sarı duvar, açık mavi gökyüzü
export function roomMorning(t) {
  fillOnly(rect(X0, -400, X1 - X0, 2000), '#ffd07a', { boil: 0 });
  for (let x = -700; x < 1900; x += 120) stroke([[x, -400], [x, 1190]], 3, { line: '#f0b95c' });
  shape(rr(120, 360, 420, 420, 12), { fill: '#bfe9ff', lw: 8, shade: () => { fillOnly(rect(120, 600, 420, 180), '#9fd8f5', { boil: .3 }); fillOnly(ell(440, 470, 54, 54, 24), '#fff3a0', { boil: .3 }); cloud(250, 520, .7); } });
  stroke([[330, 360], [330, 780]], 7); stroke([[120, 570], [540, 570]], 7);
  // yatak
  shape(rr(560, 980, 560, 210, 20), { fill: '#e8533f', lw: 7, shade: () => fillOnly(rect(560, 1100, 560, 90), '#c43f2b', { boil: .3 }) });
  shape(rr(900, 940, 180, 70, 30), { fill: '#fffaf0', lw: 6 });
  shape(rect(X0, 1190, X1 - X0, 900), { fill: '#d98e4a', lw: 7 });
  for (let k = 0; k < 4; k++) stroke([[X0, 1240 + k * 70 + k * k * 14], [X1, 1240 + k * 70 + k * k * 14]], 4, { line: '#bf7636' });
}
export function cloud(x, y, s = 1, col = '#ffffff', sh = '#dfe9f2') {
  push(); translate(x, y); scale(s);
  shape(spline([[-120, 30], [-130, -10], [-80, -50], [-30, -80], [30, -70], [80, -50], [130, -10], [120, 30]]), { fill: col, lw: 7, shade: () => fillOnly(rect(-140, 10, 280, 40), sh, { boil: .3 }) });
  pop();
}
// Okul koridoru: nane yeşili duvar, mercan dolaplar
export function corridor(t) {
  fillOnly(rect(X0, -400, X1 - X0, 2000), '#9ee6c8', { boil: 0 });
  fillOnly(rect(X0, -400, X1 - X0, 640), '#bff2dc', { boil: 0 });
  stroke([[X0, 240], [X1, 240]], 6, { line: '#6fc6a6' });
  for (let i = 0; i < 12; i++) {
    const lx = -600 + i * 190;
    shape(rr(lx, 560, 170, 630, 6), { fill: '#ff7f6b', lw: 7, shade: () => fillOnly(rect(lx + 120, 560, 50, 630), '#e2604c', { boil: .3 }) });
    for (let k = 0; k < 3; k++) stroke([[lx + 40, 620 + k * 18], [lx + 130, 620 + k * 18]], 4, { line: '#c94e3c' });
    shape(rr(lx + 130, 860, 18, 60, 6), { fill: '#3a3550', lw: 4 });
  }
  // duyuru panosu
  shape(rr(200, 300, 520, 200, 10), { fill: '#c48a52', lw: 7, shade: () => { fillOnly(rr(230, 325, 140, 150, 4), '#fffaf0', { boil: .3 }); fillOnly(rr(400, 330, 140, 110, 4), '#ffd36e', { boil: .3 }); fillOnly(rr(565, 325, 130, 140, 4), '#bfe9ff', { boil: .3 }); } });
  text('YDT DENEME', 300, 370, { font: '700 24px Fredoka', fill: INK });
  shape(rect(X0, 1190, X1 - X0, 900), { fill: '#6aa99a', lw: 7 });
  for (let k = 0; k < 5; k++) stroke([[X0, 1230 + k * 60 + k * k * 12], [X1, 1230 + k * 60 + k * k * 12]], 4, { line: '#55897c' });
}
// Salon (kapı zili): bej-mercan, kanepe, solda giriş kapısı
export function livingRoom(t, { ring = 0 } = {}) {
  fillOnly(rect(X0, -400, X1 - X0, 2000), '#f1e3c6', { boil: 0 });
  for (let x = -700; x < 1900; x += 90) stroke([[x, -400], [x, 1190]], 3, { line: '#e5d3ae' });
  shape(rr(-60, 420, 300, 770, 6), { fill: '#3e6e9e', lw: 8, shade: () => fillOnly(rect(-60, 420, 60, 770), '#2f567d', { boil: .3 }) });
  dot(200, 820, 13, '#f2c94c');
  // zil + titreşim
  shape(rr(270, 700, 40, 56, 8), { fill: '#fffaf0', lw: 5 }); dot(290, 728, 8, ring ? '#ff4d5e' : '#b8b0a0');
  if (ring) for (let k = 0; k < 3; k++) stroke(arc(290, 728, 40 + k * 22 + (t * 60 % 22), 40 + k * 22 + (t * 60 % 22), -.7, .7, 8), 5, { line: '#ff4d5e' });
  // tablo
  shape(rr(560, 380, 300, 220, 8), { fill: '#2b9c98', lw: 7, shade: () => { fillOnly([[560, 600], [680, 470], [780, 560], [860, 500], [860, 600]], '#1f6f6c', { boil: .3 }); fillOnly(ell(800, 440, 26, 26, 16), '#ffd36e', { boil: .3 }); } });
  // kanepe
  shape(rr(420, 900, 620, 210, 40), { fill: '#e8735a', lw: 7, shade: () => fillOnly(rect(420, 1040, 620, 80), '#c95a43', { boil: .3 }) });
  shape(rr(400, 960, 70, 200, 30), { fill: '#e8735a', lw: 7 }); shape(rr(990, 960, 70, 200, 30), { fill: '#e8735a', lw: 7 });
  shape(rr(480, 1000, 500, 80, 24), { fill: '#f59a82', lw: 6 });
  shape(rect(X0, 1190, X1 - X0, 900), { fill: '#b08a62', lw: 7 });
  for (let k = 0; k < 4; k++) stroke([[X0, 1240 + k * 70 + k * k * 14], [X1, 1240 + k * 70 + k * k * 14]], 4, { line: '#94714c' });
}
// Mutfak masası + bardak (yakın plan)
export function kitchen(t, { slide = 0, wob = 0, back = null } = {}) {
  fillOnly(rect(X0, -400, X1 - X0, 2000), '#2b9c98', { boil: 0 });
  for (let k = 0; k < 9; k++) for (let j = 0; j < 14; j++) shape(rect(-200 + j * 110, 200 + k * 110, 104, 104), { fill: (j + k) % 2 ? '#38aba6' : '#2f9f9a', lw: 3, line: '#23807c', boil: .3 });
  if (back) back();
  // masa
  shape(rect(X0, 1000, X1 - X0, 120), { fill: '#ff8a3d', lw: 8, shade: () => fillOnly(rect(X0, 1080, X1 - X0, 40), '#e06a20', { boil: .3 }) });
  fillOnly(rect(X0, 1120, X1 - X0, 900), '#1f6f6c', { boil: 0 });
  // kenar çizgisi vurgusu
  stroke([[960, 1000], [960, 1120]], 6);
  // bardak: slide 0 → 1 kenara doğru kayar
  const gx = lerp(600, 905, slide), tilt = Math.sin(wob * 30) * .05 * wob;
  push(); translate(gx, 1000); rotate(tilt);
  shape([[-60, -230], [60, -230], [48, 0], [-48, 0]], { fill: 'rgba(220,245,255,.75)', lw: 7, shade: () => { fillOnly([[-56, -150], [56, -150], [48, 0], [-48, 0]], '#ffb347', { boil: .3 }); fillOnly([[20, -232], [44, -232], [34, 4], [14, 4]], 'rgba(255,255,255,.6)', { boil: .2 }); } });
  shape(ell(0, -150, 56, 10, 20), { fill: '#ffc870', lw: 4 });
  pop();
  if (slide > .02) for (let k = 0; k < 3; k++) stroke([[gx - 80 - k * 40, 960 - k * 20], [gx - 130 - k * 40, 960 - k * 20]], 5, { line: 'rgba(27,20,34,.6)' });
  return gx;
}
// Pencere manzarası: sakin gök / kara bulutlar
export function skyPanel(t, dark) {
  if (!dark) {
    fillOnly(rect(-200, -200, 1500, 2400), '#7fd0ff', { boil: 0 });
    fillOnly(rect(-200, 300, 1500, 300), '#9edcff', { boil: 0 });
    fillOnly(rect(-200, 600, 1500, 1800), '#b9e8ff', { boil: 0 });
    cloud(260 + Math.sin(t * .4) * 20, 260, .8); cloud(820, 420, .6);
  } else {
    fillOnly(rect(-200, -200, 1500, 2400), '#4a4766', { boil: 0 });
    fillOnly(rect(-200, 300, 1500, 300), '#3b3856', { boil: 0 });
    fillOnly(rect(-200, 600, 1500, 1800), '#2e2b45', { boil: 0 });
    for (let i = 0; i < 4; i++) cloud(120 + i * 280 + Math.sin(t * .8 + i) * 18, 200 + (i % 2) * 120, 1.05, '#2a2740', '#1d1b2e');
  }
}
