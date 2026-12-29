// Scores a scene-drawing module on the test briefs: node bench/run.mjs [module exporting drawSeason]
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { checkScene, score } from "../src/engine/checks.js";
import { planSeason } from "../src/engine/season.js";
import { FORMATS } from "../src/engine/render.js";

const file = process.argv[2] ?? "src/engine/season-render.js";
const { drawSeason } = await import(pathToFileURL(resolve(file)));
const briefs = JSON.parse(readFileSync(new URL("briefs.json", import.meta.url)));
const rules = {};
let scenes = 0, passed = 0, total = 0;
for (const { facts, business } of briefs) {
  for (const [format, [w, h]] of Object.entries(FORMATS)) {
    for (const scene of planSeason(facts)) {
      let failures;
      try {
        failures = checkScene((ctx, t) => drawSeason(ctx, facts, scene, t, { accent: "#ffb020", brand: { name: business, captions: true }, w, h }),
          { w, h, seconds: scene.seconds, facts, scene: scene.type, series: scene.type === "season-peak" ? facts.months : undefined });
      } catch (error) {
        failures = [{ rule: "crash", detail: error.message }];
      }
      scenes++;
      passed += !failures.length;
      total += failures.some((f) => f.rule === "crash") ? 0 : score(failures);
      for (const f of failures) rules[f.rule] ??= { count: 0, example: `${format} ${scene.type}: ${f.detail}` }, rules[f.rule].count++;
    }
  }
}
console.log(JSON.stringify({ file, scenes, passRate: +(passed / scenes).toFixed(3), meanScore: +(total / scenes).toFixed(3), rules }, null, 2));
