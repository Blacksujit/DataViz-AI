const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const SHORT_MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const C = { background: "#0A1020", surface: "#121D31", track: "#26354D", previous: "#52627A", white: "#F7F9FC", secondary: "#C5D0E0", accentFallback: "#64E5C2" };
export function drawSeason(ctx, facts, scene, t, { accent, brand, w, h }) {
if (!ctx || !facts || !scene || !(w > 0) || !(h > 0)) return;
const shortSide = Math.min(w, h);
const minFont = Math.ceil(shortSide * 0.03);
const margin = shortSide * 0.07;
const contentWidth = Math.max(1, w - margin * 2);
const captions = brand?.captions === true;
const usableBottom = captions ? h * 0.79 : h * 0.91;
const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const smooth = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const duration = Number.isFinite(scene.seconds) && scene.seconds > 0 ? scene.seconds : 1;
const progress = smooth(clamp((Number(t) || 0) / duration));
function hexToRgb(hex) {
const match = /^#([0-9a-f]{6})$/i.exec(hex || "");
if (!match) return null;
const n = parseInt(match[1], 16);
return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbToHex(r, g, b) {
const channel = v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0");
return `#${channel(r)}${channel(g)}${channel(b)}`;
}
function accessibleAccent(input) {
const rgb = hexToRgb(input);
if (!rgb) return C.accentFallback;
const brightness = rgb.r * 0.299 + rgb.g * 0.587 + rgb.b * 0.114;
if (brightness >= 145) return input.toLowerCase();
const mix = 0.58;
return rgbToHex(rgb.r + (255 - rgb.r) * mix, rgb.g + (255 - rgb.g) * mix, rgb.b + (255 - rgb.b) * mix);
}
const highlight = accessibleAccent(accent);
function formatNumber(value, decimals = 2) {
const n = Number(value);
if (!Number.isFinite(n)) return "";
if (Number.isInteger(n)) return String(n);
return n.toFixed(decimals).replace(/\.?0+$/, "");
}
function groupedNumber(value, indian = false) {
const n = Number(value);
if (!Number.isFinite(n)) return "";
const negative = n < 0 ? "-" : "";
const absolute = Math.abs(n);
const fixed = Number.isInteger(absolute) ? String(absolute) : absolute.toFixed(2).replace(/\.?0+$/, "");
const [integer, decimal] = fixed.split(".");
let grouped;
if (!indian) {
grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
} else {
const lastThree = integer.slice(-3);
const remaining = integer.slice(0, -3);
grouped = remaining ? remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree : lastThree;
}
return negative + grouped + (decimal ? "." + decimal : "");
}
function formatValue(value) {
const n = Number(value);
if (!Number.isFinite(n)) return "";
const unit = typeof facts.unit === "string" ? facts.unit : "";
const isRupee = unit === "₹" || unit === "रु";
if (isRupee) { return unit + groupedNumber(n, true); }
const abs = Math.abs(n);
let result;
if (abs >= 1_000_000) { result = formatNumber(n / 1_000_000) + "M"; }
else if (abs >= 10_000) { result = formatNumber(n / 1_000) + "K"; }
else { result = groupedNumber(n); }
return unit + result;
}
function formatShare(value) {
const n = Number(value);
if (!Number.isFinite(n)) return "";
return formatNumber(n) + "%";
}
function roundedRect(x, y, width, height, radius, color, alpha = 1) {
if (width <= 0 || height <= 0) return;
ctx.fillStyle = color;
ctx.globalAlpha = clamp(alpha);
ctx.beginPath();
ctx.roundRect(x, y, width, height, Math.min(radius, width / 2, height / 2));
ctx.fill();
ctx.globalAlpha = 1;
}
function wrapText(text, maxWidth, fontSize) {
ctx.font = `800 ${fontSize}px sans-serif`;
const tokens = String(text ?? "").trim().split(/\s+/).filter(Boolean);
if (!tokens.length) return [];
const lines = [];
let current = "";
function appendLongToken(token) {
let chunk = "";
for (const character of token) {
const candidate = chunk + character;
if (chunk && ctx.measureText(candidate).width > maxWidth) {
if (current) { lines.push(current); current = ""; }
lines.push(chunk);
chunk = character;
} else { chunk = candidate; }
}
current = chunk;
}
for (const token of tokens) {
const candidate = current ? current + " " + token : token;
if (ctx.measureText(candidate).width <= maxWidth) { current = candidate; continue; }
if (current) { lines.push(current); current = ""; }
if (ctx.measureText(token).width <= maxWidth) { current = token; }
else { appendLongToken(token); }
}
if (current) lines.push(current);
return lines;
}
function textBlock(text, box, options = {}) {
const { preferred = shortSide * 0.075, align = "center", color = C.white, alpha = progress, weight = 800, lineSpacing = 1.16 } = options;
if (text === undefined || text === null || String(text) === "") return;
const maxWidth = Math.max(1, box.width);
const maxHeight = Math.max(1, box.height);
let fontSize = Math.max(minFont, Math.round(preferred));
let lines = wrapText(text, maxWidth, fontSize);
while (fontSize > minFont && lines.length * fontSize * lineSpacing > maxHeight) {
fontSize = Math.max(minFont, fontSize - 1);
lines = wrapText(text, maxWidth, fontSize);
}
const lineHeight = fontSize * lineSpacing;
const totalHeight = lines.length * lineHeight;
const top = box.y + Math.max(0, (maxHeight - totalHeight) / 2);
ctx.font = `${weight} ${fontSize}px sans-serif`;
ctx.textAlign = align;
ctx.fillStyle = color;
ctx.globalAlpha = clamp(alpha);
const x = align === "left" ? box.x : align === "right" ? box.x + box.width : box.x + box.width / 2;
lines.forEach((line, index) => { ctx.fillText(line, x, top + fontSize * 0.9 + index * lineHeight); });
ctx.globalAlpha = 1;
}
function drawHeader(label, year, y = h * 0.105) {
const offset = (1 - progress) * shortSide * 0.035;
textBlock(label.toUpperCase(), { x: margin, y: y + offset, width: contentWidth, height: shortSide * 0.055 }, { preferred: shortSide * 0.037, color: highlight });
if (year !== undefined && year !== null) {
textBlock(String(year), { x: margin, y: y + shortSide * 0.065 + offset, width: contentWidth, height: shortSide * 0.07 }, { preferred: shortSide * 0.06, color: C.secondary });
}
}
function normalizeValues(values) {
return Array.isArray(values) ? values.slice(0, 12).map(value => { const n = Number(value); return Number.isFinite(n) ? Math.max(0, n) : 0; }) : Array(12).fill(0);
}
function drawComparisonBars(currentValues, previousValues) {
const current = normalizeValues(currentValues);
const previous = normalizeValues(previousValues);
const maxValue = Math.max(1, ...current, ...previous);
const baseY = Math.min(h * 0.72, usableBottom - shortSide * 0.09);
const chartTop = h * 0.46;
const chartHeight = Math.max(shortSide * 0.08, baseY - chartTop);
const cellWidth = contentWidth / 12;
const pairWidth = cellWidth * 0.67;
const barWidth = pairWidth * 0.43;
const gap = pairWidth * 0.10;
ctx.fillStyle = C.track;
ctx.globalAlpha = 0.9;
ctx.fillRect(margin, baseY, contentWidth, Math.max(2, shortSide * 0.003));
ctx.globalAlpha = 1;
for (let i = 0; i < 12; i++) {
const cellX = margin + i * cellWidth;
const startX = cellX + (cellWidth - pairWidth) / 2;
const local = smooth((progress - i * 0.018) / 0.77);
const previousHeight = chartHeight * previous[i] / maxValue * local;
const currentHeight = chartHeight * current[i] / maxValue * local;
roundedRect(startX, baseY - previousHeight, barWidth, previousHeight, shortSide * 0.012, C.previous, 0.85);
roundedRect(startX + barWidth + gap, baseY - currentHeight, barWidth, currentHeight, shortSide * 0.012, highlight, 1);
}
const legendY = baseY + shortSide * 0.025;
const legendWidth = contentWidth / 2;
roundedRect(margin + shortSide * 0.012, legendY + shortSide * 0.014, shortSide * 0.018, shortSide * 0.018, shortSide * 0.008, highlight);
textBlock("THIS SEASON", { x: margin + shortSide * 0.04, y: legendY, width: legendWidth - shortSide * 0.04, height: shortSide * 0.05 }, { align: "left", preferred: shortSide * 0.032, color: C.secondary });
roundedRect(margin + legendWidth + shortSide * 0.012, legendY + shortSide * 0.014, shortSide * 0.018, shortSide * 0.018, shortSide * 0.008, C.previous);
textBlock("LAST SEASON", { x: margin + legendWidth + shortSide * 0.04, y: legendY, width: legendWidth - shortSide * 0.04, height: shortSide * 0.05 }, { align: "left", preferred: shortSide * 0.032, color: C.secondary });
}
function drawPeakBars(values, peakIndex) {
const months = normalizeValues(values);
const maximum = Math.max(1, ...months);
const baseY = Math.min(h * 0.685, usableBottom - shortSide * 0.12);
const chartTop = h * 0.445;
const chartHeight = Math.max(shortSide * 0.08, baseY - chartTop);
const cellWidth = contentWidth / 12;
const barWidth = cellWidth * 0.57;
ctx.fillStyle = C.track;
ctx.globalAlpha = 0.9;
ctx.fillRect(margin, baseY, contentWidth, Math.max(2, shortSide * 0.003));
ctx.globalAlpha = 1;
for (let i = 0; i < 12; i++) {
const valueHeight = chartHeight * months[i] / maximum;
const local = smooth((progress - i * 0.022) / 0.74);
const animatedHeight = valueHeight * local;
const x = margin + i * cellWidth + (cellWidth - barWidth) / 2;
roundedRect(x, baseY - animatedHeight, barWidth, animatedHeight, shortSide * 0.012, i === peakIndex ? highlight : C.previous, i === peakIndex ? 1 : 0.88);
textBlock(SHORT_MONTHS[i], { x: margin + i * cellWidth, y: baseY + shortSide * 0.018, width: cellWidth, height: shortSide * 0.052 }, { preferred: shortSide * 0.034, color: i === peakIndex ? C.white : C.secondary });
}
}
function drawHook() {
const headline = facts.repeats ? "The seasonal pattern is back." : "This season took a different turn.";
drawHeader("SEASON SIGNAL", facts.year, h * 0.095);
textBlock(headline, { x: margin, y: h * 0.235, width: contentWidth, height: h * 0.19 }, { preferred: shortSide * 0.085, alpha: progress, lineSpacing: 1.12 });
drawComparisonBars(facts.months, facts.before);
}
function drawPeak() {
const rawPeak = Number(facts.peak);
const peakIndex = Number.isFinite(rawPeak) ? clamp(Math.floor(rawPeak), 0, 11) : 0;
const peakMonth = MONTHS[peakIndex];
const value = formatValue(facts.value);
textBlock(`${peakMonth} was the peak`, { x: margin, y: h * 0.105 + (1 - progress) * shortSide * 0.035, width: contentWidth, height: h * 0.12 }, { preferred: shortSide * 0.075 });
roundedRect(margin + contentWidth * 0.27, h * 0.265, contentWidth * 0.46, shortSide * 0.012, shortSide * 0.006, highlight, progress);
textBlock(value, { x: margin, y: h * 0.285 + (1 - progress) * shortSide * 0.055, width: contentWidth, height: h * 0.13 }, { preferred: shortSide * 0.145, color: C.white });
drawPeakBars(facts.months, peakIndex);
}
function drawShare() {
const category = facts.category || {};
const name = String(category.top || "");
const share = formatShare(category.share);
textBlock("LEADING PRODUCT", { x: margin, y: h * 0.15 + (1 - progress) * shortSide * 0.035, width: contentWidth, height: shortSide * 0.07 }, { preferred: shortSide * 0.05, color: highlight });
roundedRect(margin + contentWidth * 0.08, h * 0.275, contentWidth * 0.84, h * 0.29, shortSide * 0.035, C.surface, progress);
textBlock(name, { x: margin + contentWidth * 0.12, y: h * 0.29, width: contentWidth * 0.76, height: h * 0.26 }, { preferred: shortSide * 0.085, color: C.white });
textBlock(share, { x: margin, y: h * 0.625 + (1 - progress) * shortSide * 0.055, width: contentWidth, height: h * 0.15 }, { preferred: shortSide * 0.15, color: highlight });
}
function drawAction() {
const rawPeak = Number(facts.peak);
const peakIndex = Number.isFinite(rawPeak) ? clamp(Math.floor(rawPeak), 0, 11) : 0;
const readyMonth = MONTHS[(peakIndex + 11) % 12];
textBlock("BE READY BY", { x: margin, y: h * 0.17 + (1 - progress) * shortSide * 0.04, width: contentWidth, height: shortSide * 0.08 }, { preferred: shortSide * 0.055, color: highlight });
textBlock(readyMonth, { x: margin, y: h * 0.315 + (1 - progress) * shortSide * 0.06, width: contentWidth, height: h * 0.19 }, { preferred: shortSide * 0.13, color: C.white });
const lineY = h * 0.665;
const lineHeight = shortSide * 0.018;
const lineWidth = contentWidth * 0.76;
const lineX = margin + (contentWidth - lineWidth) / 2;
roundedRect(lineX, lineY, lineWidth, lineHeight, lineHeight / 2, C.track);
roundedRect(lineX, lineY, lineWidth * progress, lineHeight, lineHeight / 2, highlight);
const markerSize = shortSide * 0.04;
const markerX = lineX + lineWidth * progress - markerSize / 2;
roundedRect(clamp(markerX, lineX - markerSize / 2, lineX + lineWidth - markerSize / 2), lineY - markerSize * 0.55, markerSize, markerSize, markerSize / 2, C.white, progress);
textBlock(readyMonth, { x: lineX - shortSide * 0.015, y: lineY + shortSide * 0.055, width: lineWidth * 0.48, height: shortSide * 0.055 }, { align: "left", preferred: shortSide * 0.036, color: C.secondary });
textBlock(MONTHS[peakIndex], { x: lineX + lineWidth * 0.52, y: lineY + shortSide * 0.055, width: lineWidth * 0.48 + shortSide * 0.015, height: shortSide * 0.055 }, { align: "right", preferred: shortSide * 0.036, color: C.secondary });
}
ctx.globalAlpha = 1;
ctx.fillStyle = C.background;
ctx.fillRect(0, 0, w, h);
roundedRect(margin * 0.45, margin * 0.45, contentWidth + margin * 0.1, Math.min(h * 0.84, usableBottom - margin * 0.2), shortSide * 0.035, C.surface, 0.24);
switch (scene.type) {
case "season-hook": drawHook(); break;
case "season-peak": drawPeak(); break;
case "season-share": drawShare(); break;
case "season-action": drawAction(); break;
default: textBlock("Your season, at a glance", { x: margin, y: h * 0.35, width: contentWidth, height: h * 0.2 }, { preferred: shortSide * 0.085 });
}
ctx.globalAlpha = 1;
}
