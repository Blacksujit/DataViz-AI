#!/usr/bin/env node
// DataViz AI as an MCP server (spec 034, phase 2): a coding agent reads a sales file and renders its video on the
// user's own computer, through the same engine and figure check as the studio and the command line.
// It speaks MCP's stdio transport directly (JSON-RPC 2.0, one message a line): the two tools need no more, and the
// official SDK brings a dependency whose licence our dependency review does not allow.
import { openSync, readFileSync, fstatSync, closeSync, realpathSync } from "node:fs";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { isAbsolute, resolve, extname } from "node:path";
import { plan, render, STYLES, SHAPES } from "./dataviz.mjs";

const PROTOCOL = "2025-06-18";

const MAX_BYTES = 50 * 1024 * 1024;
const options = {
  style: { type: "string", enum: STYLES, description: "Look of the video. Default kinetic." },
  shape: { type: "string", enum: SHAPES, description: "9:16 for Reels, Status and Shorts; 1:1 for feeds; 16:9 for wide. Default 9:16." },
  review: { type: "boolean", description: "Open and close as \"Your year in one Reel\" when the file has a sales year." },
  brand: { type: "string", description: "The shop's name, spoken on the last scene." },
  lang: { type: "string", enum: ["en", "hi"], description: "Script language. Default en." },
};
export const TOOLS = [
  {
    name: "read_sales_file",
    description: "Read a sales file (CSV or TSV with a date column and an amount column) and return the video's script, scene by scene, without rendering. Every figure in it is computed from the file. Use it to show the person what the video will say.",
    inputSchema: { type: "object", properties: { file: { type: "string", description: "Path to the sales file." }, ...options }, required: ["file"] },
    annotations: { readOnlyHint: true },
  },
  {
    name: "render_sales_video",
    description: "Render the sales file to an MP4 on this computer (silent; needs ffmpeg). The same figure check as the DataViz AI studio runs first, and nothing is uploaded. Returns the file path and length.",
    inputSchema: { type: "object", properties: { file: { type: "string", description: "Path to the sales file." }, out: { type: "string", description: "Where to write the MP4. Default: next to the sales file, with .mp4." }, ...options }, required: ["file"] },
  },
];

function readFile(file) {
  const path = isAbsolute(file) ? file : resolve(file);
  if (/\.xlsx$/i.test(path)) throw new Error("Save the sheet as CSV first; this reads CSV and TSV files.");
  // one open file, checked and read through the same handle, so the file can't change between the check and the read
  let fd;
  try { fd = openSync(path, "r"); } catch { throw new Error(`No file at ${path}.`); }
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile()) throw new Error(`${path} is not a file.`);
    if (stat.size > MAX_BYTES) throw new Error("That file is over 50 MB.");
    return { path, text: readFileSync(fd, "utf8") };
  } finally { closeSync(fd); }
}

const pick = (args) => ({ style: args.style, shape: args.shape, review: args.review, brand: args.brand, lang: args.lang });
const lines = (scenes) => scenes.map((s, i) => `${i + 1}. ${s.type}: ${[s.text, s.voice].filter(Boolean).join(" / ") || "(no words)"}`).join("\n");

export async function call(name, args = {}) {
  const { path, text } = readFile(String(args.file ?? ""));
  if (name === "read_sales_file") {
    const { scenes, seconds, problems } = plan(text, pick(args));
    return `${scenes.length} scenes, ${seconds.toFixed(1)} s.${problems.length ? ` Figure check would fail on: ${problems.join(", ")}.` : " Figure check passes."}\n${lines(scenes)}`;
  }
  if (name === "render_sales_video") {
    const out = args.out ? resolve(String(args.out)) : path.slice(0, path.length - extname(path).length) + ".mp4";
    if (extname(out).toLowerCase() !== ".mp4") throw new Error("out must end in .mp4.");
    const made = await render(text, { ...pick(args), out });
    return `Made ${made.out}: ${made.seconds.toFixed(1)} s, ${made.scenes} scenes. Every number is from the file.`;
  }
  throw new Error(`Unknown tool ${name}.`);
}

// one JSON-RPC request in, its reply out (null for a notification)
export async function handle(msg) {
  const reply = (result) => ({ jsonrpc: "2.0", id: msg.id, result });
  if (msg.id === undefined) return null;
  switch (msg.method) {
    case "initialize":
      return reply({ protocolVersion: msg.params?.protocolVersion ?? PROTOCOL, capabilities: { tools: {} }, serverInfo: { name: "dataviz-ai", version: "0.1.0" } });
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS });
    case "tools/call":
      try { return reply({ content: [{ type: "text", text: await call(msg.params?.name, msg.params?.arguments) }] }); }
      catch (e) { return reply({ isError: true, content: [{ type: "text", text: e.message }] }); }
    default:
      return { jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: `Unknown method ${msg.method}` } };
  }
}

export function serve(input = process.stdin, output = process.stdout) {
  const send = (m) => output.write(JSON.stringify(m) + "\n");
  createInterface({ input }).on("line", async (line) => {
    if (!line.trim()) return;
    let msg;
    try { msg = JSON.parse(line); } catch { return send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }); }
    const out = await handle(msg);
    if (out) send(out);
  });
}

// run as a server (directly or through npx's link), not when a test imports it
const self = () => { try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { return false; } };
if (self()) serve();
