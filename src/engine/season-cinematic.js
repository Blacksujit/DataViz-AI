// Style 2 of spec 016: every cut is different, and the data carries the eye across it. The lit month becomes the
// peak bar, the bar breaks into the share squares, and the lit squares rebuild as the run-up columns.
import { mn, yearAt, shortFigure } from "./season.js";
import { INK, box, caption, clamp, ease, font, layout, wrap, write } from "./season-render.js";
import { backdrop, bars, beats, calendar, glowing, headline, kicker, pill, pop, span } from "./season-kinetic.js";

const lerp = (a, b, p) => a + (b - a) * p;
const inOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
// repeatable scatter, so every render of a frame is the same
const noise = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

const layoutFor = (w, h) => {
  const l = layout(w, h), wide = w > h, low = w === h ? 7 * l.u : 0, tall = h > w;
  if (tall) {
    l.head = { ...l.head, y: l.head.y + 3 * l.u };
    l.viz = { ...l.viz, y: h * 0.41, h: h * 0.32 };
  }
  return { ...l, wide, low, tall, barArea: wide ? l.viz : { ...l.viz, y: l.viz.y + 2 * l.u, h: l.viz.h - low } };
};

// Where things sit, so one scene can start exactly where the last one ended.
function peakCell(f, v, u) {
  const cols = v.w / v.h > 1.4 ? 4 : 3, rows = 12 / cols, gap = 2.2 * u;
  const cw = (v.w - gap * (cols - 1)) / cols, ch = Math.min(cw * 0.72, (v.h - gap * (rows - 1)) / rows);
  const x = v.x + (f.peak % cols) * (cw + gap), y = v.y + Math.floor(f.peak / cols) * (ch + gap);
  return { x: x - cw * 0.08, y: y - ch * 0.08, w: cw * 1.16, h: ch * 1.16 };
}

function peakBar(f, v, u) {
  const max = Math.max(...f.months, ...(f.before ?? [0])), slot = v.w / 12, height = (f.value / max) * (v.h - 10 * u);
  return { x: v.x + f.peak * slot + slot * 0.12, y: v.y + v.h - 6 * u - height, w: slot * 0.76, h: height };
}

function squares(l) {
  const top = l.wide ? l.viz.y : l.viz.y + 6 * l.u, side = Math.min(l.viz.w, l.viz.h - (top - l.viz.y) - l.low), gap = side / 10;
  const x = l.viz.x + (l.viz.w - side) / 2;
  return { gap, at: (i) => ({ x: x + (i % 10) * gap + gap * 0.42, y: top + Math.floor(i / 10) * gap + gap * 0.42 }) };
}

function columns(f, l) {
  const v = { ...l.viz, y: l.viz.y + (l.wide ? 0 : 2 * l.u), h: l.viz.h - (l.wide ? 14 * l.u : l.low + 16 * l.u) };
  const from = Math.max(0, f.peak - 2), shown = f.months.slice(from, f.peak + 1), gap = 3 * l.u;
  const width = (v.w - gap * 2) / 3, max = Math.max(...shown), left = v.x + (v.w - shown.length * width - (shown.length - 1) * gap) / 2;
  return { area: v, list: shown.map((value, i) => ({ x: left + i * (width + gap), y: v.y + v.h - (value / max) * (v.h - 2 * l.u), w: width, h: (value / max) * (v.h - 2 * l.u), month: from + i })) };
}

// Lines cross in from opposite sides.
function cross(ctx, parts, { x, y, w }, size, t, at, accent) {
  let line = y;
  parts.forEach(([text, hot], i) => {
    const p = ease(span(t, at + i * 0.18, 0.55));
    ctx.globalAlpha = p;
    write(ctx, text, x + (1 - p) * w * (i % 2 ? 1 : -1), line, size, { color: hot ? accent : "#f4f1ea", weight: 900, max: w });
    ctx.globalAlpha = 1;
    line += size * 1.05;
  });
}

function impact(ctx, x, y, u, t, accent) {
  if (t <= 0 || t >= 0.9) return;
  const p = ease(t / 0.9);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.2 * u * (1 - p);
  ctx.globalAlpha = 1 - p;
  ctx.beginPath();
  ctx.arc(x, y, 4 * u + 46 * u * p, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = accent;
  for (let i = 0; i < 36; i++) {
    const angle = -Math.PI * noise(i), reach = (14 + 34 * noise(i + 50)) * u * p, s = (0.6 + noise(i + 9)) * u * (1 - p);
    ctx.fillRect(x + Math.cos(angle) * reach - s / 2, y + Math.sin(angle) * reach + 22 * u * p * p - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
}

// Slow specks at three depths, for a sense of space.
function dust(ctx, w, h, u, t, accent) {
  for (let i = 0; i < 54; i++) {
    const depth = 1 + (i % 3), size = 0.18 * depth * u;
    ctx.globalAlpha = 0.09 * depth;
    ctx.fillStyle = i % 5 ? "#8aa0ff" : accent;
    ctx.fillRect(noise(i + 3) * w + Math.sin(t * 0.5 + i) * u * depth, (((noise(i + 70) * h - t * u * depth * 1.3) % h) + h) % h, size, size);
  }
  ctx.globalAlpha = 1;
}

// Sales rain into the peak bar; its level rises with the count and settles with a wave.
function fill(ctx, bar, u, t, accent) {
  const p = ease(span(t, 0, 1.3)), level = bar.h * p, top = bar.y + bar.h - level;
  glowing(ctx, accent, 6 * u * p, () => box(ctx, bar.x, top, bar.w, level, 1.2 * u, accent));
  if (t > 0 && t < 1.7) {
    const calm = 1 - span(t, 1.1, 0.6);
    ctx.fillStyle = accent;
    for (let k = 0; k < 12; k++) {
      const crest = (0.8 + Math.sin(k * 0.9 + t * 16)) * 0.7 * u * calm * p;
      ctx.fillRect(bar.x + (k / 12) * bar.w, top - crest, bar.w / 12 + 0.5, crest);
    }
    for (let i = 0; i < 46; i++) {
      const fall = (t - noise(i) * 1.1) / 0.45;
      if (fall <= 0 || fall >= 1) continue;
      const s = (0.5 + noise(i + 9) * 0.8) * u;
      ctx.fillRect(bar.x + noise(i + 30) * (bar.w - s), lerp(bar.y - 30 * u, top - s, fall * fall), s, s * (1 + 2 * fall));
    }
  }
}

// Bricks drop under gravity, bounce once and stack to the exact height of each month.
function stack(ctx, c, color, u, t, at) {
  const rows = Math.max(1, Math.round(c.h / (c.w / 4))), bh = c.h / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < 4; k++) {
      const i = r * 4 + k, start = at + (r / rows) * 0.75 + noise(i + c.month) * 0.1;
      const fall = (t - start) / 0.42;
      if (fall <= 0) continue;
      const rest = c.y + c.h - (r + 1) * bh, bounce = fall > 1 && fall < 1.6 ? Math.sin(((fall - 1) / 0.6) * Math.PI) * 1.4 * u : 0;
      const y = fall < 1 ? lerp(rest - 36 * u, rest, fall * fall) : rest - bounce;
      ctx.fillStyle = color;
      ctx.fillRect(c.x + (k * c.w) / 4 + 0.15 * u, y + 0.15 * u, c.w / 4 - 0.3 * u, bh - 0.3 * u);
    }
  }
}

// A square on a curved path, with a short trail behind it.
function flyer(ctx, from, to, p, size, color, bend) {
  if (p <= 0) return;
  for (let k = p < 1 ? 3 : 0; k >= 0; k--) {
    const q = inOut(clamp(p - k * 0.05)), s = size * (1 - k * 0.18);
    ctx.globalAlpha = k ? 0.18 : 1;
    ctx.fillStyle = color;
    ctx.fillRect(lerp(from.x, to.x, q) + Math.sin(q * Math.PI) * bend - s / 2, lerp(from.y, to.y, q) - Math.sin(q * Math.PI) * Math.abs(bend) * 0.5 - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
}

export function drawSeason(ctx, f, scene, t, { accent, brand, w, h, pulse = 0 }) {
  const l = layoutFor(w, h), { u, head, viz } = l;
  const spoken = scene.spokenFor ?? scene.seconds - 0.6, at = beats(scene.voice, spoken);
  backdrop(ctx, w, h, u, t, accent, scene.type === "season-peak" ? ease(span(t, 0.6, 0.4)) : 0.35 + 0.4 * pulse); // the glow hits with the kick drum

  dust(ctx, w, h, u, t, accent);

  if (scene.type === "season-hook") {
    kicker(ctx, brand.name ? `${brand.name} · ${f.period ?? f.year}` : `Your ${f.period ?? f.year} sales`, head, u, t, accent);
    headline(ctx, [["One month"], ["carries it.", true]], head, 11 * u, t, 0.15, accent);
    const spotAt = (at[1] ?? 2.4) + 0.2;
    calendar(ctx, f, viz, u, t, accent, spotAt);
    const cell = peakCell(f, viz, u);
    impact(ctx, cell.x + cell.w / 2, cell.y + cell.h / 2, u, t - spotAt - 0.15, accent);
  } else if (scene.type === "season-peak") {
    const landed = 1.9, shake = t > landed && t < landed + 0.4 ? Math.sin((t - landed) * 70) * 1.6 * u * (1 - (t - landed) / 0.4) : 0;
    kicker(ctx, `${mn(f, f.peak)} ${yearAt(f, f.peak)}`, head, u, t, accent);
    const climbed = f.value * ease(span(t, 0.6, 1.3));
    const punch = 1 + 0.18 * Math.sin(Math.PI * span(t, landed, 0.35));
    ctx.globalAlpha = span(t, 0.6, 0.2);
    write(ctx, shortFigure(Number.isInteger(f.value) ? Math.round(climbed) : climbed, f.unit), head.x, head.y + 6 * u + shake, 19 * u * punch, { max: head.w, weight: 900, color: accent });
    ctx.globalAlpha = 1;
    pill(ctx, `${f.multiple}× an average other month`, head.x, head.y + 10 * u, 3.8 * u, u, accent, pop(span(t, at[1] ?? 2.5, 0.45)), head.w);
    bars(ctx, f, { ...l.barArea, y: l.barArea.y + shake }, u, t, accent, 1e9, at[2] ?? 4);
    const bar = peakBar(f, l.barArea, u);
    fill(ctx, { ...bar, y: bar.y + shake }, u, t - 0.6, accent);
    impact(ctx, bar.x + bar.w / 2, bar.y, u, t - landed, accent);
    // cut 1: the lit month swells to fill the frame, then pours into its bar
    if (t < 0.62) {
      const cell = peakCell(f, viz, u), full = { x: -2 * u, y: -2 * u, w: w + 4 * u, h: h + 4 * u };
      const foot = { x: bar.x, y: bar.y + bar.h - u, w: bar.w, h: u };
      const [a, b, p] = t < 0.26 ? [cell, full, inOut(t / 0.26)] : [full, foot, inOut((t - 0.26) / 0.36)];
      box(ctx, lerp(a.x, b.x, p), lerp(a.y, b.y, p), lerp(a.w, b.w, p), lerp(a.h, b.h, p), 2.6 * u, accent);
      if (t < 0.3) write(ctx, mn(f, f.peak).slice(0, 3).toUpperCase(), lerp(cell.x + cell.w / 2, w / 2, inOut(t / 0.26)), lerp(cell.y + cell.h / 2, h / 2, inOut(t / 0.26)) + 4 * u, lerp(4.2 * u, 22 * u, t / 0.3), { align: "center", color: INK, weight: 900 });
    }
  } else if (scene.type === "season-share") {
    kicker(ctx, f.category.name.replace(/productline/i, "product line").replace(/_/g, " "), head, u, t, accent);
    const share = f.category.share * ease(span(t, 0.8, 0.9));
    ctx.globalAlpha = span(t, 0.8, 0.3);
    write(ctx, `${Math.round(share)}%`, head.x, head.y + 6 * u, 19 * u, { color: accent, weight: 900, max: head.w });
    ctx.globalAlpha = 1;
    cross(ctx, wrapLines(ctx, `of all sales come from ${f.category.top}.`, head.w, 5.6 * u), { ...head, y: head.y + 14 * u }, 5.6 * u, t, 0.7, accent);
    // cut 2: the peak bar breaks into a hundred squares
    const grid = squares(l), bar = peakBar(f, l.barArea, u);
    for (let i = 0; i < 100; i++) {
      const from = { x: bar.x + noise(i) * bar.w, y: bar.y + noise(i + 200) * bar.h }, to = grid.at(i);
      const p = span(t, noise(i + 400) * 0.3, 0.85);
      const color = p < 1 || i < f.category.share ? accent : "#1b1f33";
      if (p <= 0) box(ctx, from.x - u, from.y - u, 2 * u, 2 * u, 0, accent);
      else if (p < 1) flyer(ctx, from, to, p, grid.gap * 0.84, color, (noise(i + 600) - 0.5) * 34 * u);
      else {
        const size = grid.gap * 0.84 * (1 + 0.25 * Math.sin(Math.PI * span(t, 1.45 + (i / Math.max(1, f.category.share)) * 0.9, 0.25)) * (i < f.category.share));
        box(ctx, to.x - size / 2, to.y - size / 2, size, size, grid.gap * 0.18, color);
      }
    }
  } else {
    kicker(ctx, `Next ${mn(f, f.peak)}`, head, u, t, accent);
    cross(ctx, [["Be ready by"], [`${mn(f, (f.peak + 11) % 12)}.`, true]], head, 10 * u, t, 0.2, accent);
    const { list, area } = columns(f, l), grid = squares(l);
    // cut 3: the lit squares scatter upward and come back down as the run-up
    const lit = f.category?.share ?? 40;
    if (t < 0.8) {
      const bar = peakBar(f, l.barArea, u);
      for (let i = 0; i < lit; i++) {
        const from = f.category ? grid.at(i % 100) : { x: bar.x + noise(i) * bar.w, y: bar.y + noise(i + 9) * bar.h };
        flyer(ctx, from, { x: list[i % list.length].x + noise(i) * list[i % list.length].w, y: -10 * u }, Math.max(0.001, span(t, noise(i + 5) * 0.25, 0.55)), grid.gap * 0.7, accent, (noise(i + 33) - 0.5) * 40 * u);
      }
    }
    list.forEach((c, i) => {
      const hot = c.month === f.peak, color = hot ? accent : i ? "#5663d6" : "#323b8f", done = ease(span(t, 2.1 + i * 0.1, 0.3));
      if (done < 1) stack(ctx, c, color, u, t, 0.5 + i * 0.3);
      if (!done) return;
      ctx.globalAlpha = done;
      const paint = () => box(ctx, c.x, c.y, c.w, c.h, 2.4 * u, color);
      if (hot) glowing(ctx, accent, 6 * u * done, paint);
      else paint();
      const inside = c.h > 7 * u;
      write(ctx, mn(f, c.month).slice(0, 3).toUpperCase(), c.x + c.w / 2, inside ? c.y + 5.5 * u : c.y - 1.8 * u, 4 * u, { align: "center", weight: 900, color: inside && hot ? INK : "#f4f1ea" });
      ctx.globalAlpha = 1;
    });
    const top = list.at(-1);
    impact(ctx, top.x + top.w / 2, top.y, u, t - 2.2, accent);
    const cta = brand.cta?.trim() || "See your own peak month";
    ctx.font = font(4.4 * u, 900);
    const width = Math.min(viz.w, ctx.measureText(cta).width + 8 * u);
    pill(ctx, cta, viz.x + (viz.w - width) / 2, area.y + area.h + 3 * u, 4.4 * u, u, "#f4f1ea", pop(span(t, at[1] ?? 2.2, 0.5)), viz.w);
    if (brand.logo) {
      const s = Math.min((22 * u) / brand.logo.width, (9 * u) / brand.logo.height);
      ctx.drawImage(brand.logo, head.x, head.y - 24 * u, brand.logo.width * s, brand.logo.height * s);
    }
  }
  if (brand.captions) caption(ctx, scene.voice, t, spoken, w, l.tall ? h - 22 * u : h, u);
}

function wrapLines(ctx, text, width, size) {
  ctx.font = font(size, 900);
  return wrap(ctx, text, width).map((row) => [row]);
}
