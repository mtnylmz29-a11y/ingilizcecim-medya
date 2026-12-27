// Word captions (bold white, black edge) in the lower third, clear of every face, and the lesson cards on top: the two
// English sentences are always shown WHOLE, side by side with the Turkish one, colour-coded (connector yellow, noun
// phrase orange, clause green). Text comes from ses.json's written lines; timing from the whisper words in zaman.json.
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { FPS, LINES, DUR } from "./story";

const FONT = "RubikCap";
const css = `@font-face { font-family: '${FONT}'; src: url('${staticFile("fonts/Rubik.ttf")}') format('truetype'); font-weight: 300 900; font-display: block; }`;
const Y = "#ffd84a", N = "#ff9d3c", C = "#7be07b", R = "#ff5a4e", WH = "#ffffff";

type Wd = { w: string; a: number; b: number };
const byLine: Record<string, Wd[]> = {};
for (const l of LINES) {
  const toks = l.metin.split(/\s+/).filter(Boolean), hw = l.kelimeler;
  const t0 = hw.length ? hw[0].t0 : l.t0, t1 = hw.length ? hw[hw.length - 1].t1 : l.t1;
  let times: [number, number][] = [];
  if (hw.length === toks.length) times = hw.map((h) => [h.t0, h.t1]);
  else {
    const tot = toks.reduce((s, x) => s + x.length + 2, 0); let acc = 0;
    for (const x of toks) { const a = t0 + ((t1 - t0) * acc) / tot; acc += x.length + 2; times.push([a, t0 + ((t1 - t0) * acc) / tot]); }
  }
  byLine[l.id] = toks.map((w, i) => ({ w, a: times[i][0] - 0.03, b: i + 1 < toks.length ? times[i + 1][0] - 0.03 : times[i][1] + 0.15 }));
}
const L = (id: string) => LINES.find((l) => l.id === id)!;
/** running captions: 1-3 word groups of the Turkish lines (the English lines live on the card) */
const KEY = /^(mıknatıs|passive|is|are|the|powder|pressed|üçüncü|neodimyum|demir|bor)([.,:;!?]|$)/i;
const EN = new Set(["s03", "s05", "s07", "s09", "s11", "s16", "s18", "s20"]);
const groups: { ws: Wd[]; a: number; b: number }[] = [];
for (const l of LINES) {
  if (EN.has(l.id)) continue;
  let cur: Wd[] = [];
  const flush = () => { if (cur.length) groups.push({ ws: cur, a: cur[0].a, b: cur[cur.length - 1].b }); cur = []; };
  for (const w of byLine[l.id]) {
    if (cur.length && (cur.reduce((s, x) => s + x.w.length + 1, 0) + w.w.length > 18 || cur.length >= 3)) flush();
    cur.push(w); if (/[.,;:!?]"?$/.test(w.w)) flush();
  }
  flush();
}
groups.forEach((g, i) => { const n = groups[i + 1]; if (n && n.a - g.b < 0.35) g.b = n.a; });

const pop = (t: number, a: number) => { const u = Math.max(0, Math.min(1, (t - a) / 0.22)); return 1 - (1 - u) ** 3; };
const Card: React.FC<{ t: number; a: number; b: number; top?: number; children: React.ReactNode }> = ({ t, a, b, top = 268, children }) => {
  if (t < a || t >= b) return null;
  const k = pop(t, a);
  return (
    <div style={{ position: "absolute", left: 48, right: 48, top, padding: "30px 34px 34px", borderRadius: 36, background: "rgba(20,17,36,.90)", border: "5px solid rgba(255,216,74,.9)",
      boxShadow: "0 14px 0 rgba(0,0,0,.28)", fontFamily: FONT, color: WH, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * -26}px)` }}>{children}</div>
  );
};
/** an English sentence; words light up as they are spoken when `line` is given */
const Sent: React.FC<{ t: number; parts: [string, string][]; line?: string; size?: number }> = ({ t, parts, line, size = 56 }) => {
  let i = 0; const ws = line ? byLine[line] : null;
  return (
    <div style={{ fontWeight: 800, fontSize: size, lineHeight: 1.16 }}>
      {parts.map(([s, col], p) => s.split(" ").map((w, k) => { const on = !ws || t >= (ws[i]?.a ?? 0); i++; return <span key={`${p}-${k}`} style={{ color: col, opacity: on ? 1 : 0.28 }}>{w} </span>; }))}
    </div>
  );
};
const Tag: React.FC<{ children: React.ReactNode; c?: string; mt?: number }> = ({ children, c = WH, mt = 0 }) => (
  <div style={{ display: "inline-block", marginTop: mt, padding: "8px 26px 10px", borderRadius: 18, border: `4px solid ${c}`, color: c, fontWeight: 800, fontSize: 50 }}>{children}</div>
);
const Rule = () => <div style={{ height: 4, background: "rgba(255,255,255,.22)", margin: "24px 10px" }} />;
type Part = [string, string];
const SEN: Record<string, Part[]> = {
  s03: [["Neodymium, iron and boron", N], ["are melted", Y], ["together.", WH]],
  s05: [["The metal", N], ["is ground", Y], ["into a fine powder.", WH]],
  s07: [["The powder", N], ["is pressed", Y], ["in a magnetic field.", WH]],
  s09: [["The block", N], ["is heated and cut", Y], ["into shape.", WH]],
  s11: [["Finally,", WH], ["it", N], ["is magnetized.", Y]],
};
const STAGES: { n: number; tr: string; en: string; ad: string; note?: Part[] }[] = [
  { n: 1, tr: "s02", en: "s03", ad: "Eritme" },
  { n: 2, tr: "s04", en: "s05", ad: "Toz hâline getirme", note: [["grind →", WH], ["ground", Y]] },
  { n: 3, tr: "s06", en: "s07", ad: "Presleme" },
  { n: 4, tr: "s08", en: "s09", ad: "Fırınlama ve kesme", note: [["cut →", WH], ["cut", Y]] },
  { n: 5, tr: "s10", en: "s11", ad: "Mıknatıslama" },
];
const Badge: React.FC<{ n: number; s?: number }> = ({ n, s = 84 }) => (
  <span style={{ display: "inline-flex", width: s, height: s, borderRadius: s / 4, background: Y, color: "#14101f", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: s * 0.72, lineHeight: 1 }}>{n}</span>
);
const HL: React.FC<{ on: boolean; children: React.ReactNode; c: string }> = ({ on, children, c }) => <span style={{ color: c, opacity: on ? 1 : 0.22 }}>{children}</span>;
/** size comparison: red blood cell (about 7 micrometres) next to one powder grain (about 3) */
const Compare: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  if (t < a || t >= b) return null; const k = pop(t, a);
  return (
    <div style={{ position: "absolute", right: 48, top: 470, width: 500, padding: "18px 20px 20px", borderRadius: 30, background: "rgba(20,17,36,.9)", border: "4px solid rgba(255,255,255,.55)", fontFamily: FONT, color: WH, opacity: k, transform: `scale(${0.85 + 0.15 * k})` }}>
      <svg width={460} height={190} viewBox="0 0 460 190">
        <circle cx={130} cy={95} r={84} fill="#d8483e" stroke="#241726" strokeWidth={7} /><circle cx={130} cy={95} r={40} fill="#b8352f" />
        <path d="M322 76 L352 62 L378 80 L380 108 L356 128 L326 118 L314 98 Z" fill="#aab2c0" stroke="#241726" strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <div style={{ display: "flex", fontWeight: 800, fontSize: 36, textAlign: "center", whiteSpace: "nowrap" }}><div style={{ width: 260 }}>alyuvar</div><div style={{ width: 200 }}>toz tanesi</div></div>
    </div>
  );
};
const Count: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  if (t < a || t >= b) return null;
  const u = (t - a) / (b - a), n = Math.min(3, 3 - Math.floor(u * 3)), r = 78, c = 2 * Math.PI * r;
  return (
    <div style={{ position: "absolute", left: 440, top: 1390, width: 200, height: 200 }}>
      <svg width={200} height={200}><circle cx={100} cy={100} r={92} fill="rgba(20,17,36,.88)" /><circle cx={100} cy={100} r={r} fill="none" stroke={Y} strokeWidth={13} strokeDasharray={c} strokeDashoffset={c * u} transform="rotate(-90 100 100)" /></svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 104, color: WH }}>{n}</div>
    </div>
  );
};

export const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const g = groups.find((x) => t >= x.a && t < x.b);
  const wa = (id: string, w: string) => (byLine[id].find((x) => x.w.toLowerCase().startsWith(w)) ?? byLine[id][0]).a;
  const at = (id: string) => L(id).t0 - 0.12;
  return (
    <AbsoluteFill>
      <style>{css}</style>
      {g ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1405, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 88, lineHeight: 1.1,
          WebkitTextStroke: "11px #000", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,.55)" }}>
          {g.ws.map((w, i) => <span key={i} style={{ color: KEY.test(w.w) ? Y : WH }}>{w.w} </span>)}
        </div>
      ) : null}

      {/* the five stages: name first, the English sentence when it is spoken */}
      {STAGES.map((x, i) => (
        <Card key={x.n} t={t} a={at(x.tr)} b={i < 4 ? at(STAGES[i + 1].tr) : at("s12")}>
          <div style={{ display: "flex", gap: 24, alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 60 }}><Badge n={x.n} />{x.ad}</div>
          {x.n === 1 && t < at("s03") ? <div style={{ display: "flex", gap: 22, justifyContent: "center", marginTop: 22 }}>
            {[["Nd", "neodimyum", "#ffe08a"], ["Fe", "demir", "#dfe5ee"], ["B", "bor", "#ffb27a"]].map(([sym, ad, c]) => { const on = t >= wa("s02", ad) - 0.05; return (
              <div key={sym} style={{ width: 270, padding: "10px 0 14px", borderRadius: 20, border: `4px solid ${on ? c : "rgba(255,255,255,.25)"}`, opacity: on ? 1 : 0.35 }}>
                <div style={{ fontWeight: 900, fontSize: 84, lineHeight: 1, color: c }}>{sym}</div><div style={{ fontWeight: 800, fontSize: 38 }}>{ad}</div></div>); })}</div> : null}
          {t >= at(x.en) ? <div style={{ opacity: pop(t, at(x.en)), marginTop: 20 }}><Sent t={t} parts={SEN[x.en]} line={x.en} size={62} /></div> : null}
          {x.note && t >= at(x.en) + 0.9 ? <div style={{ opacity: pop(t, at(x.en) + 0.9), marginTop: 14, fontWeight: 800, fontSize: 48 }}>{x.note.map(([w, c]) => <span key={w} style={{ color: c }}>{w} </span>)}</div> : null}
        </Card>
      ))}
      <Compare t={t} a={wa("s04", "alyuvardan") - 0.1} b={at("s05")} />

      {/* five sentences, no doer */}
      <Card t={t} a={at("s12")} b={at("s13")}>
        <div style={{ fontWeight: 800, fontSize: 56, lineHeight: 1.32, display: "inline-block", textAlign: "left" }}>
          {[["are melted"], ["is ground"], ["is pressed"], ["is heated and cut"], ["is magnetized"]].map(([v], i) => (
            <div key={v} style={{ opacity: t >= at("s12") + 0.15 + i * 0.22 ? 1 : 0 }}><Badge n={i + 1} s={54} /> <span style={{ color: Y, marginLeft: 14 }}>{v}</span></div>))}
        </div>
        {t >= wa("s12", "işi") ? <div style={{ opacity: pop(t, wa("s12", "işi")) }}><Rule /><div style={{ fontWeight: 900, fontSize: 68 }}>Kim yaptı? <span style={{ color: R }}>Yazmıyor.</span></div></div> : null}
      </Card>
      <Count t={t} a={L("s12").t1 + 0.1} b={L("s13").t0 - 0.05} />

      <Card t={t} a={at("s13")} b={at("s14")}>
        <div style={{ fontWeight: 900, fontSize: 70, color: "rgba(255,255,255,.55)", textDecoration: "line-through", textDecorationThickness: 8, textDecorationColor: R }}>Kim yaptı?</div>
        <div style={{ marginTop: 10, fontWeight: 900, fontSize: 78, opacity: t >= wa("s13", "metale") ? 1 : 0 }}>Metale <span style={{ color: Y }}>ne yapıldı?</span></div>
        {t >= wa("s13", "passive") ? <div style={{ opacity: pop(t, wa("s13", "passive")) }}><Rule /><div style={{ fontWeight: 900, fontSize: 68, color: Y }}>Present Simple Passive</div></div> : null}
      </Card>

      {/* the pattern, piece by piece */}
      <Card t={t} a={at("s14")} b={at("s15")}>
        <div style={{ fontWeight: 900, fontSize: 72, lineHeight: 1.2, whiteSpace: "nowrap" }}>
          <HL c={N} on={t >= wa("s14", "the")}>The powder</HL> <HL c={C} on={t >= wa("s14", "is")}>is</HL> <HL c={Y} on={t >= wa("s14", "pressed")}>pressed.</HL>
        </div>
        {t >= wa("s14", "fiilin") ? <div style={{ opacity: pop(t, wa("s14", "fiilin")) }}><Rule /><div style={{ fontWeight: 900, fontSize: 72 }}><span style={{ color: C }}>am / is / are</span> + <span style={{ color: Y }}>V3</span></div></div> : null}
      </Card>

      {/* pressing or pressed */}
      <Card t={t} a={at("s15")} b={at("s19")}>
        <div style={{ fontWeight: 900, fontSize: 63, whiteSpace: "nowrap", opacity: t >= at("s16") ? 1 : 0, color: t >= at("s17") ? R : WH }}>{t >= at("s17") ? "✗ " : ""}The powder is pressing.</div>
        {t >= at("s17") ? <div style={{ opacity: pop(t, at("s17")), marginTop: 6, fontWeight: 800, fontSize: 48 }}>→ Toz (bir şeyi) sıkıştırıyor.</div> : null}
        {t >= at("s18") ? <div style={{ opacity: pop(t, at("s18")) }}><Rule /><div style={{ fontWeight: 900, fontSize: 63, whiteSpace: "nowrap", color: C }}>✓ The powder is pressed.</div><div style={{ marginTop: 6, fontWeight: 800, fontSize: 48 }}>→ Toz sıkıştırılır.</div></div> : null}
      </Card>

      {/* quiz */}
      <Card t={t} a={at("s19")} b={at("s22")}>
        <Tag c={Y}>SIRA SENDE</Tag>
        <div style={{ marginTop: 18, fontWeight: 800, fontSize: 62 }}>Mıknatıslar test edilir.</div>
        <div style={{ marginTop: 14, whiteSpace: "nowrap", fontWeight: 900, fontSize: 70 }}><span style={{ color: N }}>The magnets</span> {[["are", C], ["tested.", Y]].map(([w, c]) => <React.Fragment key={w}><span style={{ color: t >= at("s20") ? c : "transparent", borderBottom: `7px solid ${t >= at("s20") ? "transparent" : WH}`, lineHeight: 1, display: "inline-block" }}>{w}</span> </React.Fragment>)}</div>
        {t >= at("s21") ? <div style={{ opacity: pop(t, at("s21")), marginTop: 12, fontWeight: 800, fontSize: 50 }}>magnet<span style={{ color: N }}>s</span> (çoğul) → <span style={{ color: C }}>are</span></div> : null}
      </Card>
      <Count t={t} a={L("s19").t1 + 0.1} b={L("s20").t0 - 0.05} />

      {/* summary + site */}
      <Card t={t} a={at("s22")} b={DUR + 1} top={300}>
        <div style={{ fontWeight: 900, fontSize: 84 }}><span style={{ color: C }}>am / is / are</span> + <span style={{ color: Y }}>V3</span></div>
        <div style={{ marginTop: 8, whiteSpace: "nowrap", fontWeight: 800, fontSize: 45 }}>İşi yapan değil, yapılan iş önemliyse</div>
        {t >= L("s22").t1 - 0.3 ? <div style={{ opacity: pop(t, L("s22").t1 - 0.3) }}><Rule /><div style={{ fontWeight: 900, fontSize: 98, color: Y }}>ingilizcecim.com</div></div> : null}
      </Card>
    </AbsoluteFill>
  );
};
export const CAPTION_END = DUR;

/** cover (inputProps { kapak: true }): title inside the middle 1080x1350, over the magnetizing shot */
export const Kapak: React.FC = () => {
  const st: React.CSSProperties = { WebkitTextStroke: "26px #14101f", paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,.5)" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT, textAlign: "center" }}>
      <style>{css}</style>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1190, whiteSpace: "nowrap", fontWeight: 900, fontSize: 128, lineHeight: 1.1 }}>
        <div style={{ ...st, color: Y }}>Mıknatıs nasıl</div><div style={{ ...st, color: WH }}>yapılır?</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490 }}><span style={{ display: "inline-block", padding: "12px 34px 14px", borderRadius: 24, background: Y, color: "#14101f", fontWeight: 800, fontSize: 50 }}>Present Simple Passive · YDT / YDS</span></div>
    </AbsoluteFill>
  );
};
