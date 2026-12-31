// The offline cache must not take away the address a web worker was started with (the voice worker broke that way).
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

test("a cached worker script is returned without its own address", async () => {
  const dir = mkdtempSync(join(tmpdir(), "sw-"));
  mkdirSync(join(dir, "out"));
  writeFileSync(join(dir, "out", "index.html"), "");
  execFileSync(process.execPath, [resolve("scripts/sw.mjs")], { cwd: dir });

  const listeners = {};
  const cached = new Response("worker code", { headers: { "content-type": "application/javascript" } });
  Object.defineProperty(cached, "url", { value: "https://site.test/w.js" });
  new Function("self", "caches", "location", readFileSync(join(dir, "out", "sw.js"), "utf8"))(
    { addEventListener: (name, f) => (listeners[name] = f) },
    { match: async () => cached },
    { origin: "https://site.test" },
  );

  let reply;
  listeners.fetch({ request: { method: "GET", mode: "cors", destination: "worker", url: "https://site.test/w.js#params=1" }, respondWith: (r) => (reply = r) });
  const response = await reply;
  assert.equal(response.url, "");
  assert.equal(response.headers.get("content-type"), "application/javascript");
  assert.equal(await response.text(), "worker code");
});
