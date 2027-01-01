#!/usr/bin/env node
// DataViz AI as an MCP server (spec 034, phase 2): a coding agent reads a sales file and renders its video on the
// user's own computer, through the same engine and figure check as the studio and the command line. Runs over stdio.
import { readFileSync, existsSync, statSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isAbsolute, resolve, extname } from "node:path";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { plan, render, STYLES, SHAPES } from "./dataviz.mjs";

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
  if (!existsSync(path)) throw new Error(`No file at ${path}.`);
  if (/\.xlsx$/i.test(path)) throw new Error("Save the sheet as CSV first; this reads CSV and TSV files.");
  if (statSync(path).size > MAX_BYTES) throw new Error("That file is over 50 MB.");
  return { path, text: readFileSync(path, "utf8") };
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

export function server() {
  const s = new Server({ name: "dataviz-ai", version: "0.1.0" }, { capabilities: { tools: {} } });
  s.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
  s.setRequestHandler(CallToolRequestSchema, async (req) => {
    try { return { content: [{ type: "text", text: await call(req.params.name, req.params.arguments) }] }; }
    catch (e) { return { isError: true, content: [{ type: "text", text: e.message }] }; }
  });
  return s;
}

// run as a server (directly or through npx's link), not when a test imports it
const self = () => { try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { return false; } };
if (self()) await server().connect(new StdioServerTransport());
