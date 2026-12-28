import { buildStory } from "./story.js";
import { FORMATS, THEMES } from "./render.js";
import { planAd, adLength, drawAd } from "./ad.js";
import { synthesize, playSoundtrack } from "./audio.js";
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
let story, scenes, theme = "aurora", began = 0, busy = false, voices = null, voiceKey = "", sound = null, logo = null;
const brand = () => ({ name: $("brand").value.trim(), cta: $("cta").value, hook: $("headline").value, color: $("color").value, logo });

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

function lock(on) {
  busy = on;
  document.querySelectorAll("button, select, input, textarea").forEach((el) => (el.disabled = on));
}

function build() {
  try {
    quiet();
    story = buildStory($("data").value);
    $("headline").value = story.title;
    [canvas.width, canvas.height] = FORMATS[$("format").value];
    plan();
    began = performance.now();
    $("export").disabled = false;
    say(`${story.items.length} values · ${story.chart} chart · ${Math.round(adLength(scenes))} second ad`);
  } catch (error) {
    say(error.message, true);
  }
}

function loop(now) {
  if (story && !busy) draw(((now - began) / 1000) % (adLength(scenes) + 1));
  requestAnimationFrame(loop);
}

$("build").onclick = build;
$("format").onchange = build;
["headline", "brand", "cta"].forEach((id) => ($(id).oninput = () => story && plan()));
$("logo").onchange = async (e) => (logo = e.target.files[0] ? await createImageBitmap(e.target.files[0]) : null);
$("replay").onclick = async () => {
  if (!story) return;
  quiet();
  lock(true);
  try {
    await prepareVoice();
    sound = playSoundtrack(scenes, voices, { music: $("music").checked });
    say("Playing.");
  } catch (error) {
    say(`Voice-over failed: ${error.message}`, true);
  } finally {
    lock(false);
    began = performance.now();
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
    [...$("themes").children].forEach((c) => c.setAttribute("aria-pressed", c === b));
  };
  $("themes").append(b);
});

$("export").onclick = async () => {
  quiet();
  lock(true);
  try {
    await prepareVoice();
    const wantsSound = voices || $("music").checked;
    let track;
    const seconds = adLength(scenes);
    say(`Recording ${Math.round(seconds)} seconds. Keep this tab open and visible.`);
    if (wantsSound) {
      sound = playSoundtrack(scenes, voices, { music: $("music").checked });
      track = sound.track;
    }
    const { blob, extension } = await recordVideo(canvas, seconds, draw, { audioTrack: track });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `dataviz-ad.${extension}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    say(`Saved dataviz-ad.${extension}`);
  } catch (error) {
    say(error.message, true);
  } finally {
    quiet();
    lock(false);
    began = performance.now();
  }
};

localModelAvailable().then((ok) => ($("ai").hidden = !ok));
$("ai").onclick = async () => {
  if (!story) return;
  say("Asking the on-device model…");
  try {
    $("headline").value = await rewriteHeadline(story);
    plan();
    began = performance.now();
    say("Headline updated.");
  } catch (error) {
    say(error.message, true);
  }
};

$("data").value = SAMPLES.phones;
build();
requestAnimationFrame(loop);
