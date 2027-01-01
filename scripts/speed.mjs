// The speed budget (issue 54, spec 028 A6). Shop owners open the studio on mid-range phones over mobile data, so two
// numbers are held against bench/speed.json:
//   firstLoadKB    the gzipped bytes the studio page needs before it can run: its HTML plus every script and style
//                  it names. Fails when it grows more than 10% (the build is deterministic, so this never flakes).
//   firstPreviewMs the median time from opening /studio?sample=sweets to the first drawn preview frame, measured in
//                  Chromium by tests/e2e/speed.spec.mjs. It fails past 50% and warns past 10% until a week of nightly
//                  numbers shows how much GitHub's shared machines vary (issue 129); then the fail gate moves to 10%.
// Usage: npm run build && node scripts/speed.mjs [path to the timing file written by the browser test]
import { readFileSync, existsSync, appendFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const out = join(root, "out");

export const firstLoad = (dir = out) => {
  const html = readFileSync(join(dir, "studio.html"), "utf8");
  // every script and stylesheet the page names in its HTML, loaded, preloaded or async; the noModule polyfill is
  // skipped because the browsers that run the studio never fetch it
  const tags = [...html.matchAll(/<(?:script|link)\b[^>]*>/gi)].map((m) => m[0]).filter((t) => !/\bnoModule\b/i.test(t));
  const assets = [...new Set(tags.flatMap((t) => [...t.matchAll(/(?:src|href)\s*=\s*"(\/_next\/static\/[^"?#]+\.(?:js|css))"/gi)].map((m) => m[1])))];
  const gz = (buf) => gzipSync(buf, { level: 9 }).length;
  const bytes = gz(readFileSync(join(dir, "studio.html"))) + assets.reduce((sum, a) => sum + gz(readFileSync(join(dir, a))), 0);
  return { assets: assets.length, kb: Math.round((bytes / 1024) * 10) / 10 };
};

// pass, warn or fail for a number that should not grow: fail past `fail` (a share, 0.1 = 10%), warn past `warn`
export const verdict = (now, base, fail, warn = fail) => {
  const growth = now / base - 1;
  return { growth, state: growth > fail ? "fail" : growth > warn ? "warn" : "pass" };
};

const rows = [];
let failed = false;
const check = (name, now, base, fail, warn) => {
  const { growth, state } = verdict(now, base, fail, warn);
  if (state === "fail") failed = true;
  rows.push(`| ${name} | ${now} | ${base} | ${(growth * 100).toFixed(1)}% | ${state} |`);
};

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const budget = JSON.parse(readFileSync(join(root, "bench/speed.json"), "utf8"));
  const size = firstLoad();
  check(`Studio first load, KB gzipped (${size.assets} files)`, size.kb, budget.firstLoadKB, 0.1, 0.1);
  const timing = process.argv[2];
  if (timing) {
    if (!existsSync(timing)) { console.log(`${timing} is missing: the browser test did not write its timing`); process.exit(1); }
    const { medianMs, runs } = JSON.parse(readFileSync(timing, "utf8"));
    check(`Sample file to first preview, ms (median of ${runs.length})`, medianMs, budget.firstPreviewMs, 0.5, 0.1);
  }
  const table = ["| Budget | Now | Stored | Change | Result |", "|---|---|---|---|---|", ...rows].join("\n");
  console.log(table);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Speed budget\n\n${table}\n\n`);
  if (failed) console.log("Over budget. Make the change smaller, or ask the owner to raise bench/speed.json with the reason.");
  process.exit(failed ? 1 : 0);
}
