// Fails when a pull request lowers any floor in bench/baseline.json below the base branch's (spec 028: a number may
// improve; none may fall). Usage in CI: node scripts/check-baseline.mjs origin/master
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const base = process.argv[2] ?? "origin/master";
const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
// a missing base ref is an error, never a pass: only a base that truly has no floors file passes
try { git("rev-parse", "--verify", `${base}^{commit}`); }
catch { console.log(`${base} was not fetched; cannot compare floors`); process.exit(1); }
let before;
try { before = JSON.parse(git("show", `${base}:bench/baseline.json`)); }
catch { console.log(`no bench/baseline.json on ${base}; nothing to compare`); process.exit(0); }
const after = JSON.parse(readFileSync(new URL("../bench/baseline.json", import.meta.url), "utf8"));

const lowered = [];
const walk = (a, b, path) => {
  for (const [key, value] of Object.entries(a)) {
    if (key.startsWith("_")) continue;
    const here = [...path, key].join(".");
    if (typeof value === "object" && value) walk(value, b?.[key], [...path, key]);
    // "wrong" counts may not rise; every other number may not fall; a floor may not be deleted
    else if (typeof value === "number") {
      const now = b?.[key];
      if (typeof now !== "number" || (key === "wrong" ? now > value : now < value)) lowered.push(`${here}: ${value} -> ${now}`);
    }
  }
};
walk(before, after, []);
if (lowered.length) { console.log(`Floors lowered against ${base}:\n  ${lowered.join("\n  ")}`); process.exit(1); }
console.log(`floors are at or above ${base}`);
