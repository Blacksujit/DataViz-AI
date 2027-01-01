// The studio's figure check (figureProblems): every recorded line and the button text, never the shop's own name.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";
import { figureProblems } from "../src/engine/checks.js";
import { FILES } from "../bench/shops.mjs";
import { SHORT_STORIES } from "../bench/quality.mjs";

const year = buildStory(FILES[0]), short = SHORT_STORIES[0];

test("the planned lines pass for both kinds of story", () => {
  for (const story of [year, short]) { const planned = planAd(story, {}); assert.deepEqual(figureProblems(story, planned, { generated: planned }), []); }
});
test("a button that claims a figure not in the data blocks the export", () => {
  assert.notDeepEqual(figureProblems(year, planAd(year, {}), { cta: "Save 73% this week" }), []);
  assert.notDeepEqual(figureProblems(short, planAd(short, {}), { cta: "Save 73% this week" }), []);
});
test("a shop name with a number in it is not a figure", () => {
  for (const story of [year, short]) assert.deepEqual(figureProblems(story, planAd(story, { name: "Studio 54" }), { generated: planAd(story, {}) }), []);
});
test("a button figure must appear, with its sign and unit, in the video's own lines", () => {
  const generated = planAd(year, {});
  const check = (cta) => figureProblems(year, generated, { cta, generated });
  assert.deepEqual(check("Save 100% today"), ["100%"]);
  assert.deepEqual(check("Studio 54 sale: 54% off"), ["54", "54%"]);
  assert.deepEqual(check("See your own file"), []);
  const fell = [...generated, { type: "fact-yoy", voice: "Sales fell -20% this year." }];
  assert.deepEqual(figureProblems(year, fell, { cta: "Get 20% off", generated: fell }).filter((p) => p === "20%"), ["20%"]);
  assert.deepEqual(figureProblems(year, fell, { cta: "Get 20 dollars off", generated: fell }).filter((p) => p === "$20"), ["$20"]);
});
test("numbers written in words are caught unless the engine wrote them, in English and Hindi", () => {
  const generated = planAd(year, {});
  assert.deepEqual(figureProblems(year, generated, { generated }), []);
  assert.ok(figureProblems(year, generated, { cta: "Save seventy-three", generated }).includes("seventy"));
  const edit = (extra) => generated.map((s, i) => (i === 1 ? { ...s, voice: `${s.voice} ${extra}` } : s));
  assert.ok(figureProblems(year, edit("Sales rose by forty."), { generated }).includes("forty"));
  assert.ok(figureProblems(year, edit("बिक्री चालीस बढ़ी।"), { generated }).includes("चालीस"));
  assert.deepEqual(figureProblems(year, edit("It is one of my favourites."), { generated }), []);
});
test("the spoken gap and the on-screen takeaway give the same figure", () => {
  const story = buildStory("region,sales\nNorth,3.005\nSouth,2");
  const scenes = planAd(story, {});
  const insight = scenes.find((s) => s.type === "insight");
  assert.match(insight.voice, /1\.01/);
  assert.match(insight.text, /1\.01/);
  assert.deepEqual(figureProblems(story, scenes, { generated: scenes }), []);
});

test("a number word that is part of a name in the file is not a figure", () => {
  const story = buildStory("region,sales\nNorth,20\nThree shops,10");
  const generated = planAd(story, {});
  const question = planAd(story, { hook: "North or Three shops: who leads?" });
  assert.deepEqual(figureProblems(story, question, { generated }), []);
});

test("a changed sign or unit on the engine's own figure is caught, and Hindi digits are read", () => {
  const planned = planAd(year, {});
  const at = planned.findIndex((s) => s.type === "fact-top-seller");
  const figure = planned[at].voice.match(/\d+/)[0];
  const edit = (voice) => planned.map((s, i) => (i === at ? { ...s, voice } : s));
  assert.deepEqual(figureProblems(year, planned, { generated: planned }), []);
  assert.ok(figureProblems(year, edit(planned[at].voice.replace(figure, `${figure}%`)), { generated: planned }).includes(`${figure}%`));
  assert.ok(figureProblems(year, edit(`Tea fell ${figure} of every 100 rupees.`), { generated: planned }).includes(`-${figure}`));
  const hindi = planAd(year, { lang: "hi" });
  const edited = hindi.map((s, i) => (i === 1 ? { ...s, voice: `${s.voice} २१७३` } : s));
  assert.ok(figureProblems(year, edited, { generated: hindi }).includes("2173"));
});
test("a fall said in words is a minus, before the figure in English and after it in Hindi", () => {
  for (const voice of ["Sales fell 20% this year.", "Sales decreased by 20%.", "A decline of 20% in March.", "बिक्री 20% घटी।"]) {
    const lines = [{ type: "fact-yoy", voice }];
    assert.ok(figureProblems(year, lines, { cta: "Get 20% off", generated: lines }).includes("20%"), voice);
  }
});

test("every benchmark shop and short story passes the figure check unedited, in English and Hindi (spec 028, G1)", () => {
  const stories = [...FILES.map((csv) => buildStory(csv)), ...SHORT_STORIES];
  assert.equal(stories.length, 63);
  for (const [i, story] of stories.entries()) for (const lang of ["en", "hi"]) {
    const generated = planAd(story, { lang });
    assert.deepEqual(figureProblems(story, planAd(story, { lang, name: "Shop 7" }), { generated }), [], `story ${i}, ${lang}`);
  }
});

test("100 is rejected unless supported by the file", () => {
  const generated = planAd(year, {});
  const edited = generated.map((s, i) => (i === 1 ? { ...s, voice: "Sales were up 100% this year." } : s));
  assert.ok(figureProblems(year, edited, { generated }).includes("100"));

  // Without a category column, "of every 100" has no category backing either.
  const noCatRows = Array.from({ length: 12 }, (_, m) => `2025-${String(m + 1).padStart(2, "0")}-01,${m === 11 ? 500 : 120}`);
  const noCat = buildStory(["Date,Sales", ...noCatRows].join("\n"));
  const noCatPlan = planAd(noCat, {});
  const badHundred = noCatPlan.map((s, i) => (i === 1 ? { ...s, voice: "Tea took 100 of every 100 rupees." } : s));
  assert.ok(figureProblems(noCat, badHundred, { generated: noCatPlan }).includes("100"));

  const rows = Array.from({ length: 12 }, (_, m) => `2025-${String(m + 1).padStart(2, "0")}-01,${m === 11 ? 300 : 100},Tea`);
  const withHundred = buildStory(["Date,Sales,Item", ...rows].join("\n"));
  const withHundredPlan = planAd(withHundred, {});
  const backed = withHundredPlan.map((s, i) => (i === 1 ? { ...s, voice: "Most months brought 100 rupees." } : s));
  assert.deepEqual(figureProblems(withHundred, backed, { generated: withHundredPlan }), []);

  // A category that holds the whole year backs "100% of all sales".
  const wholeRows = Array.from({ length: 12 }, (_, m) => `2025-${String(m + 1).padStart(2, "0")}-01,${m === 11 ? 300 : 150},Tea\n2025-${String(m + 1).padStart(2, "0")}-01,0,Coffee`);
  const whole = buildStory(["Date,Sales,Item", ...wholeRows].join("\n"));
  const wholePlan = planAd(whole, {});
  const wholeShare = wholePlan.map((s, i) => (i === 1 ? { ...s, voice: "Tea brought 100% of all sales." } : s));
  assert.deepEqual(figureProblems(whole, wholeShare, { generated: wholePlan }), []);
});
