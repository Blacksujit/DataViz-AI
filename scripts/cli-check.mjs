// Issue 70's done-when: the command line makes a playable MP4 for every benchmark shop. Renders the 30 shops at
// 10 frames a second (every scene and cut is drawn; only the frame count is lower), and one shop at the full 30, then
// reads each file back with ffprobe and checks its length against the plan.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { shop } from "../bench/shops.mjs";
import { plan } from "../bin/dataviz.mjs";

const dir = mkdtempSync(join(tmpdir(), "dataviz-cli-"));
const length = (file) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }));
const failures = [];
const runs = [...Array.from({ length: 30 }, (_, i) => [i, "10"]), [0, "30"]];
for (const [i, fps] of runs) {
  const csv = join(dir, `${i}.csv`), out = join(dir, `${i}-${fps}.mp4`);
  writeFileSync(csv, shop(i));
  try {
    execFileSync(process.execPath, ["bin/dataviz.mjs", "render", csv, "--fps", fps, "--out", out], { stdio: ["ignore", "ignore", "pipe"] });
    const want = plan(shop(i)).seconds, got = length(out);
    if (Math.abs(got - want) > 0.5) failures.push(`shop ${i} at ${fps} fps: ${got.toFixed(1)} s, planned ${want.toFixed(1)} s`);
  } catch (e) {
    failures.push(`shop ${i} at ${fps} fps: exit ${e.status}: ${String(e.stderr).trim()}`);
  }
}
console.log(`${runs.length - failures.length} of ${runs.length} renders made a playable MP4 of the planned length.`);
if (failures.length) { console.error(failures.join("\n")); process.exit(1); }
