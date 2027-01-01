// Smoke check after a production deploy: node scripts/smoke.mjs https://dataviz.sujit.top
// Each page must answer 200 and carry the text that proves the right app is serving it, and every script the studio
// loads must answer too. It cannot tell that the studio runs without errors: the real-browser tests (issue 51) do
// that. Staging is the production image built and served in CI's docker job (docs/RELEASING.md).
const base = (process.argv[2] ?? "https://dataviz.sujit.top").replace(/\/$/, "");
const PAGES = [
  ["/", "Your sales file"],
  ["/studio", "DataViz AI"],
  ["/pricing", "Brand setup"],
  ["/manifest.webmanifest", "DataViz"],
];
const HEADERS = ["x-content-type-options", "referrer-policy", "strict-transport-security", "x-frame-options",
  "permissions-policy", "content-security-policy-report-only"];
let failed = 0;
const report = (ok, status, what) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${status} ${what}`); };
for (const [path, marker] of PAGES) {
  try {
    const res = await fetch(base + path, { redirect: "follow" });
    const body = await res.text();
    report(res.ok && body.includes(marker), res.status, `${path}${res.ok && body.includes(marker) ? "" : ` (expected "${marker}")`}`);
    // the security headers every page must carry (SECURITY.md, issue 55)
    for (const name of HEADERS) report(res.headers.has(name), res.status, `${path} header ${name}`);
    // every inline script on the page is covered by a hash, and script-src allows no other inline script (issue 121)
    const csp = res.headers.get("content-security-policy") ?? res.headers.get("content-security-policy-report-only") ?? "";
    const scriptSrc = csp.match(/script-src([^;]*)/)?.[1] ?? "";
    if (body.startsWith("<!DOCTYPE") || body.startsWith("<html")) {
      const { createHash } = await import("node:crypto");
      const inline = [...body.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).filter(Boolean);
      const missing = inline.filter((js) => !scriptSrc.includes(`'sha256-${createHash("sha256").update(js, "utf8").digest("base64")}'`));
      report(!scriptSrc.includes("'unsafe-inline'") && missing.length === 0, res.status, `${path} policy covers its ${inline.length} inline scripts${missing.length ? ` (${missing.length} missing)` : ""}`);
    }
    if (path === "/studio") {
      const scripts = [...body.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => new URL(m[1], base + "/").href);
      if (!scripts.length) report(false, "---", "/studio loads no scripts");
      for (const src of scripts) {
        const js = await fetch(src);
        report(js.ok, js.status, new URL(src).pathname);
      }
    }
  } catch (error) {
    report(false, "----", `${path} (${error.message})`);
  }
}
process.exit(failed ? 1 : 0);
