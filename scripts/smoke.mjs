// Smoke check after a deploy: node scripts/smoke.mjs https://dataviz.sujit.top
// Each page must answer 200 and carry the text that proves the right app is serving it.
const base = (process.argv[2] ?? "https://dataviz.sujit.top").replace(/\/$/, "");
const PAGES = [
  ["/", "DataViz AI"],
  ["/studio", "DataViz AI"],
  ["/pricing", "Brand setup"],
  ["/manifest.webmanifest", "DataViz"],
];
let failed = 0;
for (const [path, marker] of PAGES) {
  try {
    const res = await fetch(base + path, { redirect: "follow" });
    const body = await res.text();
    const ok = res.ok && body.includes(marker);
    if (!ok) failed++;
    console.log(`${ok ? "ok  " : "FAIL"} ${res.status} ${path}${ok ? "" : ` (expected "${marker}")`}`);
  } catch (error) {
    failed++;
    console.log(`FAIL ---- ${path} (${error.message})`);
  }
}
process.exit(failed ? 1 : 0);
