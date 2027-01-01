// DataViz AI's MCP server (spec 034, phase 2), spoken to over stdio as an agent would
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { shop } from "../bench/shops.mjs";

const dir = mkdtempSync(join(tmpdir(), "dataviz-mcp-"));
const file = join(dir, "sales.csv");
writeFileSync(file, shop(0));

async function connected(fn) {
  const client = new Client({ name: "test", version: "1" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: ["bin/dataviz-mcp.mjs"] }));
  try { return await fn(client); } finally { await client.close(); }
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
  const r = await connected((c) => c.callTool({ name: "render_sales_video", arguments: { file, shape: "1:1", style: "festive" } }, undefined, { timeout: 120_000 }));
  assert.ok(!r.isError, text(r));
  assert.ok(existsSync(join(dir, "sales.mp4")));
});
