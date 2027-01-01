// Content Security Policy with build-time hashes in place of 'unsafe-inline' scripts (issue 121).
// The static export puts inline <script> tags in every page and a static host can't add per-request nonces, so after
// `next build` this hashes every inline script in out/**/*.html and writes the policy for nginx (build/csp-header.conf,
// included by nginx.conf in the production image) and for the local server the browser tests use (build/csp.txt).
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// "report-only" while the live studio is checked with the voice-over and a backdrop in use; then "enforce".
export const MODE = "report-only";

const SOURCES = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "'wasm-unsafe-eval'", "https://cdn.jsdelivr.net"],
  "worker-src": ["'self'", "blob:"],
  "connect-src": ["'self'", "https://docs.google.com", "https://*.googleusercontent.com", "https://cdn.jsdelivr.net", "https://huggingface.co", "https://*.huggingface.co", "https://*.hf.co", "https://tongyi-mai-z-image-turbo.hf.space"],
  "img-src": ["'self'", "data:", "blob:", "https://tongyi-mai-z-image-turbo.hf.space"],
  "media-src": ["'self'", "blob:", "data:"],
  "style-src": ["'self'", "'unsafe-inline'"],
  "font-src": ["'self'", "data:"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
};

const INLINE = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? pages(path) : path.endsWith(".html") ? [path] : [];
  });
}

export function hashes(htmlFiles) {
  const found = new Set();
  for (const file of htmlFiles) {
    for (const [, body] of readFileSync(file, "utf8").matchAll(INLINE)) {
      if (body) found.add(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
    }
  }
  return [...found].sort();
}

export function policy(scriptHashes) {
  const sources = { ...SOURCES, "script-src": [...SOURCES["script-src"], ...scriptHashes] };
  if (sources["script-src"].includes("'unsafe-inline'")) throw new Error("script-src must not allow 'unsafe-inline'.");
  return Object.entries(sources).map(([k, v]) => `${k} ${v.join(" ")}`).join("; ");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = new URL("../", import.meta.url).pathname;
  const files = pages(join(root, "out"));
  if (!files.length) throw new Error("No pages in out/. Run next build first.");
  const found = hashes(files);
  const value = policy(found);
  mkdirSync(join(root, "build"), { recursive: true });
  const header = MODE === "enforce" ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only";
  writeFileSync(join(root, "build/csp-header.conf"), `# written by scripts/csp.mjs at build time; do not edit\nadd_header ${header} "${value}" always;\n`);
  writeFileSync(join(root, "build/csp.txt"), value);
  console.log(`csp: ${found.length} inline script hashes from ${files.length} pages (${MODE}), ${value.length} characters`);
}
