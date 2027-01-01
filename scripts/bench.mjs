// npm run bench: every benchmark, each one even when an earlier one fails, then a summary (spec 028).
// Exits non-zero when any benchmark fails or falls below its floor in bench/baseline.json.
import { spawnSync } from "node:child_process";

// The held-out set is not here: it measures generalisation once per release (npm run bench:heldout, RELEASING), and is
// never used to pass or fail a change (spec 028).
const RUNS = [["reading, dev", ["bench/reading.mjs"]],
  ["stress", ["bench/stress.mjs"]], ["story variety", ["bench/run.mjs"]], ["look", ["bench/quality.mjs"]]];
const results = RUNS.map(([name, args]) => {
  console.log(`\n=== ${name}`);
  return [name, spawnSync(process.execPath, args, { stdio: "inherit" }).status];
});
console.log("\n=== summary");
for (const [name, status] of results) console.log(`${status === 0 ? "pass" : "FAIL"}  ${name}`);
process.exitCode = results.some(([, status]) => status !== 0) ? 1 : 0;
