// DataViz AI's MCP server (spec 034, phase 2), spoken to over stdio as an agent would
import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";
import { mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { shop } from "../bench/shops.mjs";

const dir = mkdtempSync(join(tmpdir(), "dataviz-mcp-"));
const file = join(dir, "sales.csv");
writeFileSync(file, shop(0));

// a minimal MCP client over stdio: initialize, then one request at a time
async function connected(fn) {
  const child = spawn(process.execPath, ["bin/dataviz-mcp.mjs"], { stdio: ["pipe", "pipe", "inherit"] });
  const waiting = new Map();
  createInterface({ input: child.stdout }).on("line", (line) => { const m = JSON.parse(line); waiting.get(m.id)?.(m); });
  let id = 0;
  const request = (method, params) => new Promise((done, fail) => {
    const n = ++id;
    waiting.set(n, (m) => (m.error ? fail(new Error(m.error.message)) : done(m.result)));
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: n, method, params }) + "\n");
  });
  const init = await request("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } });
  assert.equal(init.serverInfo.name, "dataviz-ai");
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
  const client = { listTools: () => request("tools/list", {}), callTool: (p) => request("tools/call", p) };
  try { return await fn(client); } finally { child.kill(); }
}
const text = (r) => r.content.map((c) => c.text).join("");

test("the server lists its two tools", async () => {
  const { tools } = await connected((c) => c.listTools());
  assert.deepEqual(tools.map((t) => t.name).sort(), ["read_sales_file", "render_sales_video"]);
});

test("reading a file returns the script with the figure check's verdict", async () => {
  const r = await connected((c) => c.callTool({ name: "read_sales_file", arguments: { file } }));
  assert.ok(!r.isError, text(r));
  assert.match(text(r), /Figure check passes/);
  assert.match(text(r), /made-with/);
});

test("a missing file and a wrong output type come back as tool errors", async () => {
  const missing = await connected((c) => c.callTool({ name: "read_sales_file", arguments: { file: join(dir, "nope.csv") } }));
  assert.ok(missing.isError);
  const wrong = await connected((c) => c.callTool({ name: "render_sales_video", arguments: { file, out: join(dir, "x.gif") } }));
  assert.ok(wrong.isError);
  assert.match(text(wrong), /\.mp4/);
});

test("rendering writes the MP4 next to the file", { skip: spawnSync("ffmpeg", ["-version"]).status !== 0 }, async () => {
  const r = await connected((c) => c.callTool({ name: "render_sales_video", arguments: { file, shape: "1:1", style: "festive" } }));
  assert.ok(!r.isError, text(r));
  assert.ok(existsSync(join(dir, "sales.mp4")));
});
