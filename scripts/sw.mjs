// Writes out/sw.js after the build, so the site opens without a network once it has been visited.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = "out";
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const files = walk(root).map((f) => relative(root, f).replaceAll("\\", "/")).filter((f) => !/^(sw\.js|404\.html|_not-found)/.test(f) && !f.endsWith(".md")).sort();
const hash = createHash("sha256");
for (const f of files) hash.update(f).update(readFileSync(join(root, f)));
// nginx serves /studio from studio.html
const urls = files.map((f) => "/" + f.replace(/(^|\/)index\.html$/, "").replace(/\.html$/, ""));

writeFileSync(join(root, "sw.js"), `const SHELL = "shell-${hash.digest("hex").slice(0, 12)}", CDN = "cdn-1";
const FILES = ${JSON.stringify(urls)};
self.addEventListener("install", (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES))));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== CDN).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== "GET") return;
  // pages: the newest when online, the saved copy when not
  if (request.mode === "navigate") return e.respondWith(fetch(request).catch(() => caches.match(url.pathname, { ignoreSearch: true }).then((r) => r || caches.match("/studio"))));
  // the bundler passes a worker its settings after "#" in the address. A stored or fetched response carries an address
  // without it and the worker would take that one, so hand back a copy that has no address of its own.
  if (url.origin === location.origin && request.destination === "worker") return e.respondWith(caches.match(request, { ignoreSearch: true }).then((r) => r || fetch(request)).then((r) => new Response(r.body, { status: r.status, headers: r.headers })));
  if (url.origin === location.origin) return e.respondWith(caches.match(request, { ignoreSearch: true }).then((r) => r || fetch(request)));
  // the voice library is versioned in its address, so a saved copy never goes stale
  if (url.hostname === "cdn.jsdelivr.net") e.respondWith(caches.open(CDN).then((c) => c.match(request).then((r) => r || fetch(request).then((res) => { if (res.ok) c.put(request, res.clone()); return res; }))));
});
`);
console.log(`sw.js: ${files.length} files saved for offline use`);
