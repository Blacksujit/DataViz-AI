<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
@font-face{font-family:A;font-weight:500;src:url(assets/archivo-latin-500-normal.woff2)}
@font-face{font-family:A;font-weight:800;src:url(assets/archivo-latin-800-normal.woff2)}
@font-face{font-family:A;font-weight:900;src:url(assets/archivo-latin-900-normal.woff2)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#07080d}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:A,sans-serif;color:#f4f1ea;
 background:radial-gradient(900px 900px at 50% 30%,#1b2140 0%,#07080d 70%)}
.glow{position:absolute;width:1100px;height:1100px;border-radius:50%;left:-10px;top:520px;opacity:0;
 background:radial-gradient(closest-side,rgba(255,168,38,.34),rgba(255,168,38,0))}
.grid{position:absolute;inset:-200px;opacity:.16;background-image:linear-gradient(#8aa0ff33 1px,transparent 1px),linear-gradient(90deg,#8aa0ff33 1px,transparent 1px);background-size:120px 120px}
.scene{position:absolute;inset:0;padding:170px 84px;visibility:hidden}
h1{font-weight:900;font-size:150px;line-height:.96;letter-spacing:-4px}
h2{font-weight:900;font-size:92px;line-height:1.02;letter-spacing:-2px}
p{font-weight:500;font-size:46px;line-height:1.35;color:#aab0c4}
.amber{color:#ffa826}
.kicker{font-weight:800;font-size:34px;letter-spacing:8px;color:#ffa826;margin-bottom:34px}
.line{display:block;overflow:hidden;padding-bottom:8px}
.line>span{display:block}
.cal{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:110px}
.cal i{font-style:normal;font-weight:800;font-size:48px;height:176px;display:flex;align-items:center;justify-content:center;border-radius:28px;background:#141828;border:2px solid #262c47;color:#69708c}
.chart{position:absolute;left:64px;right:64px;top:800px;height:780px;display:flex;gap:16px;align-items:flex-end}
.col{position:relative;flex:1;height:760px;display:flex;align-items:flex-end}
.col b,.col i{position:absolute;left:0;right:0;bottom:60px;border-radius:14px 14px 4px 4px;transform-origin:bottom}
.col b{background:linear-gradient(#7c8cff,#323b8f)}
.col i{border:3px dashed #ffffffb0;border-bottom:0;background:none}
.col.nov b{background:linear-gradient(#ffd27a,#ff8a00);box-shadow:0 0 70px #ff9a1f88}
.col span{position:absolute;bottom:0;width:100%;text-align:center;font-weight:800;font-size:30px;color:#69708c}
.col.nov span{color:#ffa826}
.figure{font-weight:900;font-size:230px;letter-spacing:-8px;line-height:1;font-variant-numeric:tabular-nums}
.pill{display:inline-block;margin-top:26px;padding:20px 38px;border-radius:99px;background:#ffa826;color:#130c00;font-weight:900;font-size:44px}
.legend{position:absolute;left:84px;top:1630px;font-size:36px}
.waffle{display:grid;grid-template-columns:repeat(10,1fr);gap:14px;margin-top:70px}
.waffle i{aspect-ratio:1;border-radius:14px;background:#171b2d}
.steps{display:flex;align-items:flex-end;gap:36px;height:520px;margin-top:90px}
.step{flex:1;border-radius:24px 24px 6px 6px;transform-origin:bottom;display:flex;align-items:flex-start;justify-content:center;padding-top:28px;font-weight:900;font-size:50px}
.cta{margin-top:110px;display:inline-block;padding:36px 60px;border-radius:24px;background:#f4f1ea;color:#07080d;font-weight:900;font-size:52px}
.foot{position:absolute;left:84px;bottom:60px;font-weight:500;font-size:28px;color:#5f6682}
.cap{position:absolute;left:70px;right:70px;bottom:118px;text-align:center;visibility:hidden}
.cap span{display:inline-block;padding:14px 28px;border-radius:18px;background:#000000b8;font-weight:800;font-size:42px;line-height:1.3}
</style>
</head>
<body>
<div id="root" data-composition-id="ad" data-width="1080" data-height="1920" data-start="0" data-duration="{{DURATION}}">
  <div class="grid"></div><div class="glow"></div>

  <section class="scene" id="s1">
    <div class="kicker">YOUR SALES YEAR</div>
    <h1><span class="line"><span>One month</span></span><span class="line"><span class="amber">carries it.</span></span></h1>
    <div class="cal">{{MONTHS}}</div>
  </section>

  <section class="scene" id="s2">
    <div class="kicker">NOVEMBER 2004</div>
    <div class="figure amber" id="count" data-to="{{NOV_RAW}}">0.00M</div>
    <p>in sales, in thirty days</p>
    <div class="pill" id="times">{{TIMES}}× an average other month</div>
    <div class="chart">{{BARS}}</div>
    <p class="legend" id="again">Dashed: 2003. Same spike, {{NOV_PREV}}.</p>
  </section>

  <section class="scene" id="s3">
    <div class="kicker">AND ONE PRODUCT LINE LEADS</div>
    <div class="figure"><span id="share" data-to="{{SHARE}}">0</span><span class="amber">%</span></div>
    <h2>of all sales are<br><span class="amber">{{TOP}}.</span></h2>
    <div class="waffle">{{CELLS}}</div>
  </section>

  <section class="scene" id="s4">
    <div class="kicker">SO DO THIS</div>
    <h1><span class="line"><span>Be stocked</span></span><span class="line"><span>by <span class="amber">October.</span></span></span></h1>
    <p style="margin-top:36px">The climb starts before the peak.</p>
    <div class="steps">
      <div class="step" style="height:calc(520px * {{SEP}} / {{NOV_RAW}});background:#323b8f">SEP</div>
      <div class="step" style="height:calc(520px * {{OCT}} / {{NOV_RAW}});background:#5663d6">OCT</div>
      <div class="step" style="height:520px;background:linear-gradient(#ffd27a,#ff8a00);color:#130c00">NOV</div>
    </div>
    <div class="cta">See your own peak month</div>
  </section>

  <div class="foot">{{SOURCE}} · DataViz AI</div>
  <div id="captions">{{CAPTIONS}}</div>
  <audio id="sound" data-start="0" data-duration="{{DURATION}}" data-track-index="1" data-volume="1" src="assets/mix.wav"></audio>
</div>
<script src="assets/gsap.min.js"></script>
<script>
const tl = gsap.timeline({ paused: true });
const scene = (id, at, out) => {
  tl.set(id, { visibility: "visible" }, at);
  if (out) tl.to(id, { opacity: 0, y: -90, duration: 0.35, ease: "power2.in" }, out - 0.35).set(id, { visibility: "hidden" }, out);
};
const count = (el, at, dur, format) => {
  const node = document.querySelector(el), o = { v: 0 };
  tl.to(o, { v: +node.dataset.to, duration: dur, ease: "power3.out", onUpdate: () => (node.textContent = format(o.v)) }, at);
};
const T = {{TIMING}};
const S = T.scenes.map((s) => s.start), C = T.scenes.map((s) => s.chunks.map((c) => c.at));
tl.fromTo(".grid", { y: 0 }, { y: 120, duration: T.duration, ease: "none" }, 0);
document.querySelectorAll(".cap").forEach((el) => tl.set(el, { visibility: "visible" }, +el.dataset.at)
  .fromTo(el, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.18 }, +el.dataset.at)
  .set(el, { visibility: "hidden" }, +el.dataset.until));

scene("#s1", 0, S[1]);
tl.from("#s1 .kicker", { opacity: 0, x: -40, duration: 0.4 }, 0.05)
  .from("#s1 .line>span", { yPercent: 115, duration: 0.6, stagger: 0.16, ease: "expo.out" }, 0.1)
  .from("#s1 .cal i", { scale: 0.6, opacity: 0, duration: 0.4, stagger: 0.05, ease: "back.out(1.8)" }, 0.55)
  .to("#s1 .cal i.nov", { backgroundColor: "#ffa826", borderColor: "#ffd27a", color: "#130c00", scale: 1.16, boxShadow: "0 0 90px #ff9a1faa", duration: 0.35, ease: "back.out(3)" }, C[0][1] + 0.3)
  .to("#s1 .cal i:not(.nov)", { opacity: 0.3, duration: 0.35 }, C[0][1] + 0.3);

scene("#s2", S[1], S[2]);
tl.from("#s2 .kicker", { opacity: 0, x: -40, duration: 0.4 }, C[1][0])
  .from("#s2 .col:not(.nov) b", { scaleY: 0, duration: 0.6, stagger: 0.07, ease: "power3.out" }, S[1] + 0.2)
  .from("#s2 .col span", { opacity: 0, duration: 0.3, stagger: 0.03 }, S[1] + 0.2)
  .from("#s2 .col.nov b", { scaleY: 0, duration: 0.9, ease: "elastic.out(1,0.7)" }, C[1][1])
  .to(".glow", { opacity: 1, duration: 0.3 }, C[1][1]).to(".glow", { opacity: 0.45, duration: 1.2 }, C[1][1] + 0.3)
  .from("#count,#s2 p:not(.legend)", { opacity: 0, y: 40, duration: 0.4, stagger: 0.08 }, C[1][1])
  .from("#times", { scale: 0, duration: 0.45, ease: "back.out(2)" }, C[1][2])
  .from("#s2 .col i", { opacity: 0, scaleY: 0, duration: 0.5, stagger: 0.04, ease: "power2.out" }, C[1][3])
  .from("#again", { opacity: 0, y: 30, duration: 0.4 }, C[1][3] + 0.5);
count("#count", C[1][1] + 0.1, Math.max(1, T.scenes[1].chunks[1].end - C[1][1] - 0.6), (v) => (v / 1000).toFixed(2) + "M");

scene("#s3", S[2], S[3]);
tl.to(".glow", { opacity: 0.2, duration: 0.5 }, S[2])
  .from("#s3 .kicker", { opacity: 0, x: -40, duration: 0.4 }, S[2] + 0.05)
  .from("#s3 .waffle i", { scale: 0, duration: 0.25, stagger: { amount: 0.6 } }, S[2] + 0.3)
  .from("#s3 .figure", { scale: 0.7, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, C[2][1])
  .from("#s3 h2", { opacity: 0, y: 50, duration: 0.5 }, C[2][1] + 0.1)
  .to("#s3 .waffle i.on", { backgroundColor: "#ffa826", duration: 0.12, stagger: { amount: 1.4 } }, C[2][1] + 0.6);
count("#share", C[2][1] + 0.6, 1.5, (v) => Math.round(v));

scene("#s4", S[3]);
tl.from("#s4 .kicker", { opacity: 0, x: -40, duration: 0.4 }, S[3] + 0.05)
  .from("#s4 .line>span", { yPercent: 115, duration: 0.6, stagger: 0.14, ease: "expo.out" }, C[3][1] - 0.2)
  .from("#s4 p", { opacity: 0, duration: 0.4 }, C[3][1] + 0.8)
  .from("#s4 .step", { scaleY: 0, duration: 0.55, stagger: 0.35, ease: "back.out(1.4)" }, C[3][1] + 0.3)
  .to(".glow", { opacity: 0.6, duration: 0.6 }, C[3][2])
  .from("#s4 .cta", { opacity: 0, y: 60, duration: 0.5, ease: "back.out(1.8)" }, C[3][2])
  .to("#s4 .cta", { scale: 1.04, duration: 0.45, repeat: 3, yoyo: true, ease: "sine.inOut" }, C[3][2] + 0.6);
window.__timelines = window.__timelines || {};
window.__timelines["ad"] = tl;
</script>
</body>
</html>
