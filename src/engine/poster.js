// One-page infographic (4:5) from the same facts as the video.
import { fmt } from "./story.js";
import { CHARTS, THEMES, background, wrap, fit, font } from "./render.js";
import { brandTheme } from "./ad.js";
import { coverRect } from "./backdrop.js";

export const POSTER_SIZE = [1080, 1350];

export function drawPoster(ctx, story, themeName, brand = {}) {
  const { theme, accent } = brandTheme(themeName, brand.color);
  const [w, h] = POSTER_SIZE;
  const pad = 72;
  ctx.save();
  background(ctx, w, h, theme, 2);
  if (brand.backdrop) {
    ctx.drawImage(brand.backdrop, ...coverRect(brand.backdrop.width, brand.backdrop.height, w, h, 1), 0, 0, w, h);
    ctx.globalAlpha = 0.86;
    ctx.fillStyle = theme.bg[0];
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = "left";
  ctx.fillStyle = accent;
  ctx.fillRect(pad, pad, 96, 10);
  ctx.fillStyle = theme.text;
  ctx.font = font(68, 800);
  const lines = wrap(ctx, (brand.hook || "").trim() || story.title, w - pad * 2);
  lines.forEach((l, i) => ctx.fillText(l, pad, pad + 96 + i * 78));
  let y = pad + 96 + (lines.length - 1) * 78;

  const top = story.items[story.highlight];
  ctx.fillStyle = accent;
  ctx.font = font(150, 800);
  const figure = fmt(top.value, story.unit);
  ctx.fillText(figure, pad, y + 190);
  const used = ctx.measureText(figure).width;
  ctx.fillStyle = theme.muted;
  ctx.font = font(34, 600);
  ctx.fillText(fit(ctx, top.label, w - pad * 2 - used - 32), pad + used + 32, y + 190);
  y += 240;

  CHARTS[story.chart](ctx, story, theme, { x: pad, y, w: w - pad * 2, h: h - y - 260 }, 20);

  ctx.textAlign = "left";
  ctx.fillStyle = theme.text;
  ctx.font = font(36, 700);
  wrap(ctx, (brand.insight || "").trim() || story.takeaway, w - pad * 2).slice(0, 2).forEach((l, i) => ctx.fillText(l, pad, h - 200 + i * 46));

  const cta = (brand.cta || "").trim();
  if (cta) {
    ctx.font = font(30, 700);
    const width = Math.min(520, ctx.measureText(cta).width + 72);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(w - pad - width, h - pad - 62, width, 62, 31);
    ctx.fill();
    ctx.fillStyle = "#08110d";
    ctx.textAlign = "center";
    ctx.fillText(fit(ctx, cta, width - 40), w - pad - width / 2, h - pad - 21);
  }
  ctx.textAlign = "left";
  if (brand.logo) {
    const s = Math.min(240 / brand.logo.width, 70 / brand.logo.height);
    ctx.drawImage(brand.logo, pad, h - pad - brand.logo.height * s, brand.logo.width * s, brand.logo.height * s);
  } else if (brand.name) {
    ctx.fillStyle = theme.muted;
    ctx.font = font(30, 700);
    ctx.fillText(fit(ctx, brand.name, 400), pad, h - pad - 20);
  }
  ctx.restore();
}
