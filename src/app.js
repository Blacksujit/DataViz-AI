import { buildStory } from "./story.js";
import { drawFrame, FORMATS, THEMES } from "./render.js";
import { recordVideo } from "./export.js";
import { localModelAvailable, rewriteHeadline } from "./ai.js";

const SAMPLES = {
  share: "60% use phones and 25% use laptops and 15% use tablets",
  revenue: "month,revenue\nJan,12000\nFeb,15500\nMar,14800\nApr,21000\nMay,26400\nJun,31000",
  ranking: "region,sales\nNorth,420\nSouth,310\nEast,515\nWest,260",
};
const $ = (id) => document.getElementById(id);
const canvas = $("stage");
const ctx = canvas.getContext("2d");
let story, theme = "aurora", began = 0, busy = false, headline = "";

const say = (message, error = false) => {
  $("status").textContent = message;
  $("status").classList.toggle("error", error);
};
const draw = (t) => drawFrame(ctx, story, theme, t);

function build() {
  try {
    story = buildStory($("data").value);
    headline = $("headline").value = story.title;
    [canvas.width, canvas.height] = FORMATS[$("format").value];
    began = performance.now();
    $("export").disabled = false;
    say(`${story.items.length} values · ${story.chart} chart`);
  } catch (error) {
    say(error.message, true);
  }
}

function loop(now) {
  if (story && !busy) draw(Math.min((now - began) / 1000, story.duration));
  requestAnimationFrame(loop);
}

$("build").onclick = build;
$("format").onchange = build;
$("replay").onclick = () => (began = performance.now());
$("headline").oninput = () => story && (story.title = $("headline").value || headline);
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
  busy = true;
  document.querySelectorAll("button, select").forEach((el) => (el.disabled = true));
  say(`Recording ${story.duration} seconds. Keep this tab open and visible.`);
  try {
    const { blob, extension } = await recordVideo(canvas, story.duration, draw);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `dataviz-story.${extension}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    say(`Saved dataviz-story.${extension}`);
  } catch (error) {
    say(error.message, true);
  } finally {
    busy = false;
    began = performance.now() - story.duration * 1000;
    document.querySelectorAll("button, select").forEach((el) => (el.disabled = false));
  }
};

localModelAvailable().then((ok) => ($("ai").hidden = !ok));
$("ai").onclick = async () => {
  if (!story) return;
  say("Asking the on-device model…");
  try {
    story.title = $("headline").value = await rewriteHeadline(story);
    began = performance.now();
    say("Headline updated.");
  } catch (error) {
    say(error.message, true);
  }
};

$("data").value = SAMPLES.revenue;
build();
requestAnimationFrame(loop);
