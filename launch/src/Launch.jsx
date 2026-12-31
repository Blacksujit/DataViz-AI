// DataViz AI launch video (spec 022). Every figure comes from the sample sales file through the real engine.
import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Loop, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { buildStory } from "../../src/engine/story.js";
import { planAd, drawAd } from "../../src/engine/ad.js";
import { MONTHS } from "../../src/engine/season.js";
import { SAMPLES } from "../../src/components/studio/samples.js";

export const FPS = 30;
const S = { roll: 0, read: 105, find: 315, ad: 615, formats: 1065, flag: 1215, end: 1365 };
export const LENGTH = 1650;

// Till roll tokens, as in src/app/(v2)/theme.css
const T = { paper: "#fbfbf9", ink: "#131313", soft: "#5c5a55", rule: "#d9d6cf", rest: "#c9c5bc", peak: "#e0201b", flag: "#b00020", screen: "#18181a", screenInk: "#eceae6" };
const SIGN = "'Archivo Variable', Archivo, sans-serif";
const MONO = "'JetBrains Mono Variable', monospace";

const csv = SAMPLES["Toy vehicle sales"];
const story = buildStory(csv);
const f = story.season;
const plan = planAd(story, {});
const BRAND = { color: T.peak, style: "ledger" };
const n = (v) => v.toLocaleString("en");

const useV = () => { const { width, height } = useVideoConfig(); return { v: height > width, w: width, h: height, u: Math.min(width, height) / 1080 }; };
const rise = (frame, at, len = 18) => interpolate(frame, [at, at + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

function Sign({ children, size, color = T.ink, style }) {
  return <div style={{ fontFamily: SIGN, fontWeight: 800, fontStretch: "125%", fontSize: size, lineHeight: 1.02, letterSpacing: "-0.012em", color, ...style }}>{children}</div>;
}
function Line({ label, value, peak, stamp, size, at, frame }) {
  const p = rise(frame, at, 10);
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: size * 0.4, opacity: p, transform: `translateY(${(1 - p) * 12}px)`, fontSize: size, fontFamily: SIGN }}>
      <span>{label}</span>
      <span style={{ flex: 1, borderBottom: `3px dotted ${T.ink}`, opacity: 0.3, transform: "translateY(-0.3em)" }} />
      <span style={{ fontFamily: MONO, fontWeight: peak ? 700 : 500, color: peak ? T.peak : T.ink }}>{value}</span>
      {stamp && <Stamp at={at + 14} frame={frame} size={size * 0.5} />}
    </div>
  );
}
function Stamp({ at, frame, size }) {
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 11, mass: 0.6 } });
  return <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, color: T.peak, border: `${Math.max(2, size * 0.1)}px solid ${T.peak}`, padding: "0 0.4em", borderRadius: 3, transform: `rotate(-5deg) scale(${interpolate(s, [0, 1], [2.2, 1])})`, opacity: s, display: "inline-block" }}>CHECKED</span>;
}
function Receipt({ children, width, pad }) {
  return (
    <div style={{ background: "#fff", border: `2px solid ${T.rule}`, borderBottom: 0, width, padding: `${pad}px ${pad}px ${pad * 1.6}px`, display: "flex", flexDirection: "column", gap: pad * 0.5,
      WebkitMask: "radial-gradient(circle 9px at 50% 100%,#0000 98%,#000) 0 0/24px 100% repeat-x" }}>{children}</div>
  );
}
function AdCanvas({ format, t, height }) {
  const ref = useRef(null);
  const [cw, ch] = { "9:16": [720, 1280], "1:1": [1080, 1080], "16:9": [1280, 720] }[format];
  useLayoutEffect(() => { drawAd(ref.current.getContext("2d"), story, plan, "aurora", BRAND, t); }, [t]);
  return <canvas ref={ref} width={cw} height={ch} style={{ height, width: (height * cw) / ch, borderRadius: 10, display: "block" }} />;
}

// 1. A till roll of the real export scrolls by
function Roll() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  const rows = csv.split("\n").slice(0, 60);
  const y = -frame * 6 * u;
  const p = rise(frame, 28, 20);
  return (
    <AbsoluteFill style={{ background: T.paper }}>
      <div style={{ position: "absolute", left: v ? "12%" : "8%", top: 0, width: v ? "76%" : 520 * u, height: "100%", background: "#fff", borderLeft: `2px solid ${T.rule}`, borderRight: `2px solid ${T.rule}`, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${y}px)`, padding: 28 * u, fontFamily: MONO, fontSize: 22 * u, lineHeight: 1.7, color: T.soft }}>{rows.map((r, i) => <div key={i}>{r}</div>)}</div>
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: v ? "flex-end" : "center", justifyContent: v ? "center" : "flex-end", padding: v ? `0 8% 14%` : `0 7% 0 0` }}>
        <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: T.paper, padding: 24 * u, maxWidth: v ? "100%" : 980 * u }}>
          <Sign size={(v ? 96 : 104) * u}>Your sales file is an ad you haven't made yet.</Sign>
        </div>
      </div>
    </AbsoluteFill>
  );
}

// 2. The file is read on the device and its columns print as a receipt
function Read() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  const rows = Math.round(interpolate(frame, [70, 120], [0, f.rows], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <AbsoluteFill style={{ background: T.paper, flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: 80 * u, padding: 80 * u }}>
      <div style={{ maxWidth: v ? "100%" : 760 * u }}>
        <div style={{ fontFamily: MONO, fontSize: 30 * u, color: T.soft, opacity: rise(frame, 0) }}>sales-2004.csv</div>
        <Sign size={84 * u} style={{ marginTop: 18 * u, opacity: rise(frame, 8) }}>Drop it in. It's read on your device, never uploaded.</Sign>
      </div>
      <Receipt width={(v ? 860 : 700) * u} pad={36 * u}>
        <div style={{ fontFamily: MONO, fontSize: 24 * u, color: T.soft }}>Columns found</div>
        <Line frame={frame} at={20} size={34 * u} label="ORDERDATE" value="date" />
        <Line frame={frame} at={36} size={34 * u} label="SALES" value="amount" />
        <Line frame={frame} at={52} size={34 * u} label="PRODUCTLINE" value="product" />
        <div style={{ borderTop: `3px dashed ${T.ink}`, marginTop: 10 * u, paddingTop: 16 * u, opacity: rise(frame, 66) }}>
          <Line frame={frame} at={66} size={36 * u} label={<b>Rows read</b>} value={n(rows)} />
        </div>
      </Receipt>
    </AbsoluteFill>
  );
}

// 3. The finding, as a data journalist would chart it
function Find() {
  const frame = useCurrentFrame(); const { v, u, w } = useV();
  const top = Math.max(...f.months);
  const chartW = v ? w * 0.84 : 1060 * u, chartH = (v ? 620 : 520) * u;
  return (
    <AbsoluteFill style={{ background: "#f4f3ef", flexDirection: v ? "column" : "row", alignItems: v ? "flex-start" : "center", justifyContent: "center", gap: 70 * u, padding: `${90 * u}px ${80 * u}px` }}>
      <div style={{ width: v ? "100%" : 640 * u }}>
        <div style={{ fontFamily: MONO, fontSize: 28 * u, color: T.soft, opacity: rise(frame, 0) }}>What it found</div>
        <Sign size={(v ? 108 : 92) * u} style={{ marginTop: 16 * u, opacity: rise(frame, 150) }}>{MONTHS[f.peak]} carried the whole year.</Sign>
        <div style={{ marginTop: 26 * u, display: "flex", flexDirection: "column", gap: 14 * u }}>
          <Line frame={frame} at={170} size={36 * u} label={`${MONTHS[f.peak]} sales`} value={n(f.value)} peak stamp />
          <Line frame={frame} at={200} size={36 * u} label="Against an average month" value={`${f.multiple}×`} stamp />
        </div>
      </div>
      <div style={{ width: chartW }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10 * u, height: chartH }}>
          {f.months.map((m, i) => {
            const g = rise(frame, 20 + i * 7, 22);
            const pk = i === f.peak;
            return (
              <div key={i} style={{ flex: 1, height: `${(100 * m * g) / top}%`, background: pk && frame > 130 ? T.peak : T.rest, position: "relative" }}>
                {pk && <div style={{ position: "absolute", top: -50 * u, left: "50%", transform: "translateX(-50%)", fontFamily: MONO, fontWeight: 700, fontSize: 30 * u, opacity: rise(frame, 135), whiteSpace: "nowrap" }}>{n(f.value)}</div>}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 10 * u, marginTop: 10 * u, fontFamily: MONO, fontSize: 24 * u, color: T.soft }}>
          {MONTHS.map((m, i) => <span key={m} style={{ flex: 1, textAlign: "center", color: i === f.peak ? T.ink : T.soft, fontWeight: i === f.peak ? 700 : 400 }}>{m[0]}</span>)}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// 4. The ad DataViz AI made from that file, drawn by the real engine
function Ad() {
  const frame = useCurrentFrame(); const { v, u, h } = useV();
  return (
    <AbsoluteFill style={{ background: T.screen, color: T.screenInk, flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: 80 * u, padding: 60 * u }}>
      <div style={{ maxWidth: v ? "100%" : 640 * u, opacity: rise(frame, 0) }}>
        <Sign size={84 * u} color={T.paper}>Then it writes the voice-over and makes the video.</Sign>
        <div style={{ fontFamily: MONO, fontSize: 26 * u, color: "#9a9893", marginTop: 26 * u }}>Made by DataViz AI from that file · 9:16</div>
      </div>
      <AdCanvas format="9:16" t={frame / FPS} height={v ? h * 0.62 : h * 0.86} />
    </AbsoluteFill>
  );
}

// 5a. One story, every shape
function Formats() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  const t = 14 + frame / FPS;
  const size = (v ? 380 : 480) * u;
  return (
    <AbsoluteFill style={{ background: T.screen, alignItems: "center", justifyContent: "center", gap: 50 * u, padding: 60 * u }}>
      <Sign size={76 * u} color={T.paper} style={{ opacity: rise(frame, 0), textAlign: "center" }}>Vertical, square or wide.</Sign>
      <div style={{ display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", gap: 36 * u }}>
        {["9:16", "1:1", "16:9"].map((fm, i) => <div key={fm} style={{ opacity: rise(frame, 10 + i * 10) }}><AdCanvas format={fm} t={t} height={fm === "16:9" ? size * 0.56 : fm === "1:1" ? size * 0.8 : size} /></div>)}
      </div>
    </AbsoluteFill>
  );
}

// 5b. A figure that is not in the file stops the export
function Flag() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  const typed = rise(frame, 30, 24);
  return (
    <AbsoluteFill style={{ background: T.paper, alignItems: "center", justifyContent: "center", padding: 90 * u }}>
      <div style={{ maxWidth: v ? "100%" : 1400 * u, display: "flex", flexDirection: "column", gap: 44 * u }}>
        <Sign size={(v ? 92 : 84) * u} style={{ opacity: rise(frame, 0) }}>Every figure is checked against your file.</Sign>
        <div style={{ borderLeft: `6px solid ${T.peak}`, paddingLeft: 30 * u, fontFamily: SIGN, fontSize: 44 * u, lineHeight: 1.45, opacity: rise(frame, 12) }}>
          Your best month was November, at <span style={{ fontFamily: MONO, background: T.ink, color: T.paper, padding: "0 0.25em" }}>{n(f.value)}</span>. That's{" "}
          <span style={{ fontFamily: MONO, color: T.flag, textDecoration: frame > 60 ? "underline wavy" : "none", opacity: typed }}>4.5×</span> a normal month.
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 28 * u, opacity: rise(frame, 70) }}>
          <span style={{ fontFamily: SIGN, fontWeight: 700, fontSize: 34 * u, padding: `${16 * u}px ${30 * u}px`, background: T.rule, color: T.soft, borderRadius: 3 }}>Export</span>
          <span style={{ fontFamily: SIGN, fontSize: 34 * u, color: T.flag }}>4.5× is not in your file. Export waits until it's fixed.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}

// 6. The offer and where to find it
function End() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  return (
    <AbsoluteFill style={{ background: T.ink, color: T.paper, alignItems: v ? "flex-start" : "center", justifyContent: "center", padding: 100 * u }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 30 * u, maxWidth: 1500 * u }}>
        <Sign size={(v ? 128 : 120) * u} color={T.paper} style={{ opacity: rise(frame, 0) }}>3 free videos a month.</Sign>
        <div style={{ fontFamily: SIGN, fontSize: 46 * u, color: "#c9c5bc", opacity: rise(frame, 20) }}>Or we make three for your brand: ₹2,999 in India, $149 elsewhere.</div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 30 * u, marginTop: 30 * u, opacity: rise(frame, 45) }}>
          <span style={{ fontFamily: SIGN, fontWeight: 800, fontStretch: "125%", fontSize: 64 * u }}>DataViz<span style={{ color: T.peak }}>.</span>AI</span>
          <span style={{ fontFamily: MONO, fontSize: 40 * u, background: T.peak, color: "#fff", padding: `${10 * u}px ${22 * u}px`, borderRadius: 3 }}>dataviz-ai-sujit.fly.dev</span>
        </div>
        <div style={{ fontFamily: MONO, fontSize: 28 * u, color: "#9a9893", opacity: rise(frame, 60) }}>Open source, MIT licence · github.com/Blacksujit/DataViz-AI</div>
      </div>
    </AbsoluteFill>
  );
}

// A light beat from the site's own drum samples, with a hit when the finding lands
function Beat() {
  return (
    <>
      <Loop durationInFrames={30}>
        <Audio src={staticFile("samples/bd_808.flac")} volume={0.45} />
        <Sequence from={15}><Audio src={staticFile("samples/hat_snap.flac")} volume={0.25} /></Sequence>
      </Loop>
      <Sequence from={S.find + 135}><Audio src={staticFile("samples/misc_cineboom.flac")} volume={0.6} /></Sequence>
      <Sequence from={S.find + 184}><Audio src={staticFile("samples/elec_chime.flac")} volume={0.5} /></Sequence>
      <Sequence from={S.flag + 60}><Audio src={staticFile("samples/elec_chime.flac")} volume={0.35} /></Sequence>
      {[S.read, S.find, S.ad, S.formats, S.flag, S.end].map((at) => <Sequence key={at} from={at - 6}><Audio src={staticFile("samples/perc_swoosh.flac")} volume={0.35} /></Sequence>)}
    </>
  );
}

export default function Launch() {
  const parts = [[Roll, S.roll, S.read], [Read, S.read, S.find], [Find, S.find, S.ad], [Ad, S.ad, S.formats], [Formats, S.formats, S.flag], [Flag, S.flag, S.end], [End, S.end, LENGTH]];
  return (
    <AbsoluteFill style={{ background: T.paper }}>
      {parts.map(([Part, from, to]) => <Sequence key={from} from={from} durationInFrames={to - from}><Part /></Sequence>)}
      <Beat />
    </AbsoluteFill>
  );
}
