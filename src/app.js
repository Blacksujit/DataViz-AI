import { buildStory } from "./story.js";
import { FORMATS, THEMES } from "./render.js";
import { planAd, adLength, drawAd } from "./ad.js";
import { synthesize, playSoundtrack, audioContext } from "./audio.js";
import { recordVideo } from "./export.js";
import { localModelAvailable, rewriteHeadline } from "./ai.js";

const SAMPLES = {
  phones: "20% of users own an iPhone, 50% own a Samsung, and the rest own a variety of brands",
  revenue: "month,revenue\nJan,12000\nFeb,15500\nMar,14800\nApr,21000\nMay,26400\nJun,31000",
  ranking: "region,sales\nNorth,420\nSouth,310\nEast,515\nWest,260",
};
const $ = (id) => document.getElementById(id);
const canvas = $("stage");
const ctx = canvas.getContext("2d");
let story, scenes, theme = "aurora", began = 0, at = 0, playing = true, busy = false, voices = null, voiceKey = "", sound = null, logo = null;
const brand = () => ({ name: $("brand").value.trim(), cta: $("cta").value, hook: $("headline").value, insight: $("insight").value, color: $("color").value, logo });

const say = (message, error = false) => {
  $("status").textContent = message;
  $("status").classList.toggle("error", error);
};
const draw = (t) => drawAd(ctx, story, scenes, theme, brand(), t);
const quiet = () => { sound?.stop(); sound = null; };

function plan() {
  scenes = planAd(story, brand());
  if (voices && voiceKey === key()) scenes.forEach((s, i) => (s.seconds = Math.max(s.seconds, voices[i].duration + 0.6)));
}
const key = () => JSON.stringify([$("voice").value, scenes.map((s) => s.voice)]);

async function prepareVoice() {
  plan();
  if (!$("voice").value) return (voices = null);
  if (voiceKey !== key() || !voices) {
    voices = await synthesize(scenes.map((s) => s.voice), $("voice").value, say);
    voiceKey = key();
  }
  plan();
}

const FIELDS = ["data", "brand", "cta", "color", "format", "voice"];
const save = () => { try { localStorage.setItem("dataviz", JSON.stringify({ theme, ...Object.fromEntries(FIELDS.map((id) => [id, $(id).value])) })); } catch {} };
const NAMES = { hook: "Hook", stat: "Big number", chart: "Chart", insight: "Takeaway", cta: "Call to action" };

function timeline() {
  $("timeline").replaceChildren(...scenes.map((scene, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = NAMES[scene.type];
    b.style.flex = `${scene.seconds} 1 0`;
    const start = adLength(scenes.slice(0, i));
    b.onclick = () => { pause(); at = start + Math.min(1.8, scene.seconds - 0.1); };
    return b;
  }));
}
function pause() { playing = false; quiet(); $("play").textContent = "Play"; }
function resume(from = at) { playing = true; began = performance.now() - from * 1000; $("play").textContent = "Pause"; }
const replan = () => { if (story) { plan(); timeline(); save(); } };

// A browser keeps audio off until a real click, which would cut the recording short.
async function startAudio() {
  const ac = audioContext();
  await Promise.race([ac.resume(), new Promise((r) => setTimeout(r, 1500))]);
  if (ac.state !== "running") throw new Error("Your browser blocked audio. Click the button again.");
}

function lock(on) {
  busy = on;
  document.querySelectorAll("button, select, input, textarea").forEach((el) => (el.disabled = on));
}

function build() {
  try {
    quiet();
    story = buildStory($("data").value);
    $("headline").value = story.title;
    $("insight").value = story.takeaway;
    [canvas.width, canvas.height] = FORMATS[$("format").value];
    plan();
    timeline();
    save();
    resume(0);
    $("export").disabled = false;
    say(`${story.items.length} values · ${story.chart} chart · ${Math.round(adLength(scenes))} second ad`);
  } catch (error) {
    say(error.message, true);
  }
}

function loop(now) {
  if (story && !busy) {
    const total = adLength(scenes);
    if (playing) at = ((now - began) / 1000) % (total + 1);
    const t = Math.min(at, total);
    draw(t);
    $("seek").value = t / total;
    $("time").textContent = `${t.toFixed(1)} / ${total.toFixed(1)} s`;
  }
  requestAnimationFrame(loop);
}

$("build").onclick = build;
$("format").onchange = build;
["headline", "insight", "brand", "cta"].forEach((id) => ($(id).oninput = replan));
["color", "voice"].forEach((id) => ($(id).onchange = save));
$("play").onclick = () => (playing ? pause() : resume(at >= adLength(scenes) ? 0 : at));
$("seek").oninput = (e) => { pause(); at = e.target.value * adLength(scenes); };
$("poster").onclick = () => {
  if (!story) return;
  pause();
  at = adLength(scenes.slice(0, 2)) + 3;
  draw(at);
  canvas.toBlob((blob) => download(blob, "dataviz-poster.png"));
};
function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
$("logo").onchange = async (e) => (logo = e.target.files[0] ? await createImageBitmap(e.target.files[0]) : null);
$("replay").onclick = async () => {
  if (!story) return;
  quiet();
  lock(true);
  try {
    await startAudio();
    await prepareVoice();
    timeline();
    sound = playSoundtrack(scenes, voices, { music: $("music").checked });
    say("Playing.");
    resume(0);
  } catch (error) {
    say(error.message, true);
  } finally {
    lock(false);
  }
};
$("file").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2e6) return say("Please use a CSV under 2 MB.", true);
  $("data").value = await file.text();
  build();
};
document.querySelectorAll("[data-sample]").forEach((b) => (b.onclick = () => { $("data").value = SAMPLES[b.dataset.sample]; build(); }));
Object.keys(THEMES).forEach((name) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = name;
  b.setAttribute("aria-pressed", name === theme);
  b.onclick = () => {
    theme = name;
    save();
    [...$("themes").children].forEach((c) => c.setAttribute("aria-pressed", c === b));
  };
  $("themes").append(b);
});

$("export").onclick = async () => {
  quiet();
  lock(true);
  try {
    if ($("voice").value || $("music").checked) await startAudio();
    await prepareVoice();
    timeline();
    const seconds = adLength(scenes);
    say(`Recording ${Math.round(seconds)} seconds. Keep this tab open and visible.`);
    let track;
    if (voices || $("music").checked) {
      sound = playSoundtrack(scenes, voices, { music: $("music").checked });
      track = sound.track;
    }
    $("progress").hidden = false;
    const frame = (t) => { draw(t); $("progress").value = t / seconds; };
    const { blob, extension } = await recordVideo(canvas, seconds, frame, { audioTrack: track });
    download(blob, `dataviz-ad.${extension}`);
    say(`Saved dataviz-ad.${extension}`);
  } catch (error) {
    say(error.message, true);
  } finally {
    quiet();
    $("progress").hidden = true;
    lock(false);
    resume(0);
  }
};

localModelAvailable().then((ok) => ($("ai").hidden = !ok));
$("ai").onclick = async () => {
  if (!story) return;
  say("Asking the on-device model…");
  try {
    $("headline").value = await rewriteHeadline(story);
    replan();
    resume(0);
    say("Headline updated.");
  } catch (error) {
    say(error.message, true);
  }
};

$("data").value = SAMPLES.phones;
try {
  const saved = JSON.parse(localStorage.getItem("dataviz")) || {};
  FIELDS.forEach((id) => saved[id] != null && ($(id).value = saved[id]));
  if (saved.theme in THEMES) {
    theme = saved.theme;
    [...$("themes").children].forEach((c) => c.setAttribute("aria-pressed", c.textContent === theme));
  }
} catch {}
build();
requestAnimationFrame(loop);
