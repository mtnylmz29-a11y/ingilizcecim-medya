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
const KEY = /^(rağmen|zincire|despite|although|-ing|zincir)/i;
const groups: { ws: Wd[]; a: number; b: number }[] = [];
for (const l of LINES) {
  if (l.id === "s05" || l.id === "s06") continue;
  let cur: Wd[] = [];
  const flush = () => { if (cur.length) groups.push({ ws: cur, a: cur[0].a, b: cur[cur.length - 1].b }); cur = []; };
  // the first sentence of s04 is read off the card itself
  for (const w of l.id === "s04" ? byLine[l.id].slice(5) : byLine[l.id]) {
    if (cur.length && (cur.reduce((s, x) => s + x.w.length + 1, 0) + w.w.length > 17 || cur.length >= 3)) flush();
    cur.push(w); if (/[.,;:!?]$/.test(w.w)) flush();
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
const DES: [string, string][] = [["Despite", Y], ["the chain,", N], ["the ships entered the Golden Horn.", WH]];
const ALT: [string, string][] = [["Although", Y], ["there was a chain,", C], ["the ships entered the Golden Horn.", WH]];
const Count: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  if (t < a || t >= b) return null;
  const u = (t - a) / (b - a), n = Math.min(3, 3 - Math.floor(u * 3)), r = 78, c = 2 * Math.PI * r;
  return (
    <div style={{ position: "absolute", left: 440, top: 1330, width: 200, height: 200 }}>
      <svg width={200} height={200}><circle cx={100} cy={100} r={92} fill="rgba(20,17,36,.88)" /><circle cx={100} cy={100} r={r} fill="none" stroke={Y} strokeWidth={13} strokeDasharray={c} strokeDashoffset={c * u} transform="rotate(-90 100 100)" /></svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 104, color: WH }}>{n}</div>
    </div>
  );
};

export const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const g = groups.find((x) => t >= x.a && t < x.b);
  const wa = (id: string, w: string) => (byLine[id].find((x) => x.w.toLowerCase().startsWith(w)) ?? byLine[id][0]).a;
  const a4 = L("s04").t0, a5 = L("s05").t0 - 0.12, a8 = L("s08").t0 - 0.12, a9 = L("s09").t0 - 0.12, a10 = L("s10").t0 - 0.05, a11 = L("s11").t0 - 0.12, a12 = L("s12").t0, a13 = L("s13").t0 - 0.12;
  const xT = wa("s10", "yanlış");
  return (
    <AbsoluteFill>
      <style>{css}</style>
      {g ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1405, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 88, lineHeight: 1.1,
          WebkitTextStroke: "11px #000", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,.55)" }}>
          {g.ws.map((w, i) => <span key={i} style={{ color: KEY.test(w.w) ? Y : WH }}>{w.w} </span>)}
        </div>
      ) : null}

      {/* the Turkish sentence, then its two translations under it */}
      <Card t={t} a={a4} b={a8}>
        <Sent t={t} parts={[["Zincire rağmen", Y], ["gemiler Haliç'e girdi.", WH]]} line="s04" size={46} />
        {t >= a5 ? <div style={{ opacity: pop(t, a5) }}><Rule /><Sent t={t} parts={DES} line="s05" /></div> : null}
        {t >= L("s06").t0 - 0.12 ? <div style={{ opacity: pop(t, L("s06").t0 - 0.12) }}><Rule /><Sent t={t} parts={ALT} line="s06" /></div> : null}
      </Card>
      <Count t={t} a={L("s07").t1 + 0.1} b={a8} />

      {/* despite + noun / -ing */}
      <Card t={t} a={a8} b={a9}>
        <div style={{ fontWeight: 900, fontSize: 74 }}><span style={{ color: Y }}>despite</span> + <span style={{ color: N }}>isim</span></div>
        <div style={{ marginTop: 14 }}><Sent t={t} parts={DES} size={56} /></div>
        {t >= wa("s08", "ya") ? <div style={{ opacity: pop(t, wa("s08", "ya")) }}><Rule />
          <div style={{ fontWeight: 900, fontSize: 70 }}><span style={{ color: Y }}>despite</span> + <span style={{ color: N }}>fiil-ing</span></div>
          <div style={{ marginTop: 10 }}><Sent t={t} parts={[["Despite", Y], ["seeing the chain,", N], ["they didn't stop.", WH]]} size={54} /></div></div> : null}
      </Card>

      {/* although + clause */}
      <Card t={t} a={a9} b={a10}>
        <div style={{ fontWeight: 900, fontSize: 74 }}><span style={{ color: Y }}>although</span> + <span style={{ color: C }}>tam cümle</span></div>
        <div style={{ marginTop: 14 }}><Sent t={t} parts={ALT} size={56} /></div>
        {t >= wa("s09", "öznesi") ? <div style={{ opacity: pop(t, wa("s09", "öznesi")), marginTop: 22, fontWeight: 800, fontSize: 50 }}>
          <span style={{ color: C }}>there was</span> → özne ve fiil var</div> : null}
      </Card>

      {/* the trap */}
      <Card t={t} a={a10} b={a11}>
        <Tag c={R}>YDT TUZAĞI</Tag>
        <div style={{ marginTop: 22, fontWeight: 800, fontSize: 66, color: t >= xT ? R : WH, textDecoration: t >= xT ? "line-through" : "none", textDecorationThickness: 9 }}>Despite there was a chain</div>
        {t >= xT + 0.7 ? <div style={{ opacity: pop(t, xT + 0.7) }}><Rule />
          <div style={{ fontWeight: 800, fontSize: 56, lineHeight: 1.35 }}>✓ <span style={{ color: Y }}>Despite</span> <span style={{ color: N }}>the chain</span><br />✓ <span style={{ color: Y }}>Although</span> <span style={{ color: C }}>there was a chain</span></div></div> : null}
      </Card>

      {/* quiz */}
      <Card t={t} a={a11} b={a13}>
        <Tag c={Y}>SIRA SENDE</Tag>
        <div style={{ marginTop: 20, fontWeight: 800, fontSize: 64, lineHeight: 1.2 }}>{t >= a12 ? <span style={{ color: Y }}>Although</span> : <span style={{ color: Y }}>______</span>} <span style={{ color: t >= a12 ? C : WH }}>it was raining,</span><br />we went out.</div>
        <div style={{ display: "flex", gap: 26, justifyContent: "center", marginTop: 30 }}>
          {[["A) Although", true], ["B) Despite", false]].map(([s, ok]) => (
            <div key={s as string} style={{ padding: "12px 30px 14px", borderRadius: 22, fontWeight: 800, fontSize: 56, border: `5px solid ${t >= a12 ? (ok ? C : "rgba(255,255,255,.3)") : WH}`,
              background: t >= a12 && ok ? "#2c8f3f" : "transparent", opacity: t >= a12 && !ok ? 0.4 : 1 }}>{s}</div>))}
        </div>
        {t >= a12 + 0.35 ? <div style={{ opacity: pop(t, a12 + 0.35), marginTop: 24, fontWeight: 800, fontSize: 48 }}><span style={{ color: C }}>it was raining</span> = özne + fiil, tam cümle</div> : null}
      </Card>
      <Count t={t} a={L("s11").t1 + 0.1} b={a12 - 0.05} />

      {/* summary + site */}
      <Card t={t} a={a13} b={DUR + 1} top={300}>
        <div style={{ fontWeight: 900, fontSize: 76, lineHeight: 1.3 }}><span style={{ color: Y }}>despite</span> + <span style={{ color: N }}>isim / -ing</span><br /><span style={{ color: Y }}>although</span> + <span style={{ color: C }}>cümle</span></div>
        {t >= L("s13").t1 - 0.3 ? <div style={{ opacity: pop(t, L("s13").t1 - 0.3) }}><Rule /><div style={{ fontWeight: 900, fontSize: 98, color: Y }}>ingilizcecim.com</div></div> : null}
      </Card>
    </AbsoluteFill>
  );
};
export const CAPTION_END = DUR;

/** cover (inputProps { kapak: true }): title inside the middle 1080x1350, over the launch shot */
export const Kapak: React.FC = () => {
  const st: React.CSSProperties = { WebkitTextStroke: "26px #14101f", paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,.5)" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT, textAlign: "center" }}>
      <style>{css}</style>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1190, whiteSpace: "nowrap", fontWeight: 900, fontSize: 128, lineHeight: 1.1 }}>
        <div style={{ ...st, color: Y }}>Despite mı,</div><div style={{ ...st, color: WH }}>Although mu?</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490 }}><span style={{ display: "inline-block", padding: "12px 34px 14px", borderRadius: 24, background: Y, color: "#14101f", fontWeight: 800, fontSize: 50 }}>Dilbilgisi · YDT / YDS</span></div>
    </AbsoluteFill>
  );
};
