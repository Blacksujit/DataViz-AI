// Serves the static export in out/ the way nginx does (clean URLs, 404 page), for the browser tests.
//   npm run build && node scripts/serve-out.mjs [port]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = new URL("../out/", import.meta.url).pathname;
// the browser tests run under the build's policy, enforced, so an inline script without a hash fails them (issue 121)
const csp = await readFile(new URL("../build/csp.txt", import.meta.url), "utf8").catch(() => "");
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".wasm": "application/wasm", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".csv": "text/csv", ".txt": "text/plain" };

async function find(path) {
  let decoded;
  try { decoded = decodeURIComponent(path); } catch { return null; } // a malformed address is a 404, not a crash
  const clean = normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  for (const candidate of [clean, `${clean}.html`, join(clean, "index.html")]) {
    const file = join(root, candidate);
    if (!file.startsWith(root)) return null;
    try { if ((await stat(file)).isFile()) return file; } catch {}
  }
  return null;
}

createServer(async (req, res) => {
  const file = await find(new URL(req.url, "http://x").pathname);
  const status = file ? 200 : 404;
  const body = await readFile(file ?? join(root, "404.html")).catch(() => "Not found");
  const type = TYPES[file ? extname(file) : ".html"] ?? "application/octet-stream";
  res.writeHead(status, { "content-type": type, ...(csp && type === "text/html" ? { "content-security-policy": csp } : {}) });
  res.end(body);
}).listen(port, () => console.log(`serving out/ on http://localhost:${port}`));
