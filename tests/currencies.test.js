// Currencies beyond ₹ and $ (issue 91): the right symbol in the video, and every figure passes the figure check
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";
import { figureProblems } from "../src/engine/checks.js";

// a year with a November peak, the amounts written the way a shop in that currency writes them
const year = (amount, header = "Sales") => ["Date," + header, ...Array.from({ length: 12 }, (_, m) =>
  `2025-${String(m + 1).padStart(2, "0")}-15,"${amount((m === 10 ? 48000 : 12000 + m * 310))}"`)].join("\n");

const FILES = {
  AED: [year((v) => `AED ${v.toLocaleString("en")}`), "AED"],
  "AED after": [year((v) => `${v} AED`), "AED"],
  "AED header": [year((v) => String(v), "Sales (AED)"), "AED"],
  pound: [year((v) => `£${v.toLocaleString("en")}`), "£"],
  euro: [year((v) => `€${v.toLocaleString("en")}`), "€"],
  Rs: [year((v) => `Rs ${v.toLocaleString("en-IN")}`), "₹"],
  "Rs.": [year((v) => `Rs. ${v.toLocaleString("en-IN")}`), "₹"],
  "₨": [year((v) => `₨${v.toLocaleString("en-IN")}`), "₹"],
};

for (const [name, [csv, unit]] of Object.entries(FILES)) {
  test(`${name}: the video speaks ${unit} and every figure is in the file`, () => {
    const story = buildStory(csv);
    assert.equal(story.season?.unit, unit);
    const scenes = planAd(story, {});
    const said = scenes.map((s) => `${s.voice ?? ""} ${s.text ?? ""}`).join(" ");
    assert.ok(said.includes(unit === "AED" ? "AED " : unit), said);
    assert.deepEqual(figureProblems(story, scenes, { generated: scenes }), []);
  });
}

test("two currencies in one column are refused", () => {
  const csv = "Date,Sales\n" + Array.from({ length: 12 }, (_, m) => `2025-${String(m + 1).padStart(2, "0")}-15,${m % 2 ? "AED 100" : "£100"}`).join("\n");
  assert.throws(() => buildStory(csv), /one currency/);
});
