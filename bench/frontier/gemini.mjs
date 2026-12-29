const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MONTHS_SHORT = ['J','F','M','A','M','J','J','A','S','O','N','D'];
const BG = '#0b0e14';
const TEXT_PRIMARY = '#f8fafc';
const TEXT_MUTED = '#94a3b8';
const BAR_IDLE = '#2a3342';
const TRACK = '#1e2532';
function clamp(v, min = 0, max = 1) { return Math.max(min, Math.min(max, v)); }
function easeOutCubic(x) { const t = clamp(x); return 1 - Math.pow(1 - t, 3); }
function easeOutBack(x) { const t = clamp(x); const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
function progressAt(t, delay, duration) { if (duration <= 0) return 1; return clamp((t - delay) / duration, 0, 1); }
function formatIndianFull(num) {
  const rounded = Math.round(num);
  const sign = rounded < 0 ? '-' : '';
  const str = String(Math.abs(rounded));
  if (str.length <= 3) return sign + str;
  const lastThree = str.slice(-3);
  const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${sign}${rest},${lastThree}`;
}
function formatFigure(value, unit = '') {
  const n = Number(value) || 0;
  if (unit === '₹') { return `₹${formatIndianFull(n)}`; }
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  let formatted;
  if (abs >= 1000000) {
    formatted = (abs / 1000000).toFixed(2).replace(/\.?0+$/, '') + 'M';
  } else if (abs >= 10000) {
    formatted = (abs / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  } else {
    formatted = Math.round(abs).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  return `${sign}${unit}${formatted}`;
}
function setFont(ctx, size, weight = '800') { ctx.font = `${weight} ${Math.round(size)}px sans-serif`; }
function fitFontSize(ctx, text, maxSize, minSize, maxWidth, weight = '800') {
  let size = Math.max(minSize, maxSize);
  setFont(ctx, size, weight);
  if (ctx.measureText(text).width <= maxWidth) return size;
  while (size > minSize) {
    size -= 1;
    setFont(ctx, size, weight);
    if (ctx.measureText(text).width <= maxWidth) return size;
  }
  return minSize;
}
function wrapLines(ctx, text, maxWidth, size, weight = '800', maxLines = 4) {
  setFont(ctx, size, weight);
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (let i = 0; i < words.length; i += 1) {
    const test = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(' ');
        current = rest;
        break;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}
function drawRoundedRect(ctx, x, y, w, h, r, color, alpha = 1) {
  if (w <= 0 || h <= 0) return;
  const radius = Math.min(r, w / 2, h / 2);
  ctx.globalAlpha = clamp(alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.globalAlpha = 1;
}
function drawAccentHex(accent) { return typeof accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : '#38bdf8'; }
function drawHookScene(ctx, facts, p, layout, accentColor) {
  const { safeX, safeY, safeW, safeH, minFont, cx } = layout;
  const headline = facts.repeats ? `${facts.year}: Same Peak Every Year?` : `${facts.year}: One Month Changed It`;
  const sub = facts.multiple ? `${facts.multiple.toFixed ? facts.multiple.toFixed(1) : facts.multiple}x bigger than average` : `12 months tracked`;
  const badgeP = easeOutCubic(progressAt(p, 0.0, 0.35));
  const titleP = easeOutCubic(progressAt(p, 0.12, 0.45));
  const barP = easeOutCubic(progressAt(p, 0.25, 0.55));
  const subP = easeOutCubic(progressAt(p, 0.35, 0.45));
  const badgeFont = Math.max(minFont, safeW * 0.036);
  const badgeText = `${facts.year} SEASONALITY`;
  setFont(ctx, badgeFont, '700');
  const bw = Math.min(safeW, ctx.measureText(badgeText).width + badgeFont * 1.4);
  const bh = badgeFont * 1.7;
  const by = safeY + safeH * 0.12 + (1 - badgeP) * (safeH * 0.04);
  drawRoundedRect(ctx, cx - bw / 2, by, bw, bh, bh / 2, TRACK, badgeP);
  ctx.globalAlpha = badgeP;
  ctx.fillStyle = accentColor;
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, cx, by + bh * 0.66);
  ctx.globalAlpha = 1;
  let titleSize = Math.max(minFont * 1.4, Math.min(safeW * 0.11, safeH * 0.13));
  let lines = wrapLines(ctx, headline, safeW * 0.94, titleSize, '800', 3);
  while (lines.length > 3 && titleSize > minFont) {
    titleSize -= 2;
    lines = wrapLines(ctx, headline, safeW * 0.94, titleSize, '800', 3);
  }
  const lineH = titleSize * 1.16;
  const totalTitleH = lines.length * lineH;
  const titleStartY = safeY + safeH * 0.46 - totalTitleH / 2 + titleSize * 0.8 + (1 - titleP) * (safeH * 0.05);
  ctx.globalAlpha = titleP;
  ctx.fillStyle = TEXT_PRIMARY;
  ctx.textAlign = 'center';
  setFont(ctx, titleSize, '800');
  lines.forEach((line, i) => { ctx.fillText(line, cx, titleStartY + i * lineH); });
  ctx.globalAlpha = 1;
  const ruleW = safeW * 0.28 * barP;
  const ruleH = Math.max(4, minFont * 0.18);
  const ruleY = titleStartY + (lines.length - 1) * lineH + titleSize * 0.45;
  drawRoundedRect(ctx, cx - ruleW / 2, ruleY, ruleW, ruleH, ruleH / 2, accentColor, barP);
  const subSize = fitFontSize(ctx, sub, Math.max(minFont, safeW * 0.048), minFont, safeW * 0.92, '600');
  const subY = ruleY + ruleH + subSize * 1.6 + (1 - subP) * (safeH * 0.03);
  ctx.globalAlpha = subP;
  ctx.fillStyle = TEXT_MUTED;
  ctx.textAlign = 'center';
  setFont(ctx, subSize, '600');
  ctx.fillText(sub, cx, Math.min(subY, safeY + safeH - minFont * 0.5));
  ctx.globalAlpha = 1;
}
function drawPeakScene(ctx, facts, p, layout, accentColor) {
  const { safeX, safeY, safeW, safeH, minFont, cx } = layout;
  const months = Array.isArray(facts.months) ? facts.months : [];
  const peakIdx = clamp(Math.round(facts.peak || 0), 0, 11);
  const peakName = MONTHS[peakIdx] || 'Peak';
  const peakVal = typeof facts.value === 'number' ? facts.value : (months[peakIdx] || 0);
  const unit = facts.unit || '';
  const headerP = easeOutCubic(progressAt(p, 0.0, 0.35));
  const barsP = easeOutCubic(progressAt(p, 0.12, 0.65));
  const labelSize = Math.max(minFont, Math.min(safeW * 0.04, safeH * 0.05));
  const labelY = safeY + labelSize * 1.1;
  ctx.globalAlpha = headerP;
  ctx.fillStyle = TEXT_MUTED;
  ctx.textAlign = 'center';
  setFont(ctx, labelSize, '700');
  ctx.fillText('PEAK MONTH', cx, labelY);
  const monthSize = fitFontSize(ctx, peakName.toUpperCase(), Math.max(minFont * 1.3, Math.min(safeW * 0.1, safeH * 0.1)), minFont, safeW * 0.94, '800');
  const monthY = labelY + monthSize * 1.05 + (1 - headerP) * (safeH * 0.02);
  ctx.fillStyle = TEXT_PRIMARY;
  setFont(ctx, monthSize, '800');
  ctx.fillText(peakName.toUpperCase(), cx, monthY);
  const shownVal = peakVal * barsP;
  const valStr = formatFigure(shownVal, unit);
  const valSize = fitFontSize(ctx, formatFigure(peakVal, unit), Math.max(minFont * 1.15, Math.min(safeW * 0.085, safeH * 0.09)), minFont, safeW * 0.94, '800');
  const valY = monthY + valSize * 1.12;
  ctx.fillStyle = accentColor;
  setFont(ctx, valSize, '800');
  ctx.fillText(valStr, cx, valY);
  ctx.globalAlpha = 1;
  const chartTop = valY + minFont * 1.0;
  const labelMonthSize = Math.max(minFont, Math.min(safeW / 20, safeH * 0.055));
  const chartBottom = safeY + safeH - labelMonthSize * 1.45;
  const chartH = Math.max(minFont * 2, chartBottom - chartTop);
  const maxVal = Math.max(1, peakVal, ...months.map((v) => Number(v) || 0));
  const gap = Math.max(4, safeW * 0.014);
  const barW = (safeW - gap * 11) / 12;
  for (let i = 0; i < 12; i += 1) {
    const val = Math.max(0, Number(months[i]) || 0);
    const ratio = val / maxVal;
    const localP = easeOutCubic(progressAt(p, 0.1 + i * 0.025, 0.5));
    const h = Math.max(4, ratio * chartH * localP);
    const x = safeX + i * (barW + gap);
    const y = chartBottom - h;
    const isPeak = i === peakIdx;
    drawRoundedRect(ctx, x, chartTop, barW, chartH, Math.min(8, barW / 3), TRACK, 0.45);
    drawRoundedRect(ctx, x, y, barW, h, Math.min(8, barW / 3), isPeak ? accentColor : BAR_IDLE, isPeak ? 1 : 0.9);
    const mLabel = MONTHS_SHORT[i];
    ctx.fillStyle = isPeak ? accentColor : TEXT_MUTED;
    ctx.textAlign = 'center';
    setFont(ctx, labelMonthSize, isPeak ? '800' : '600');
    ctx.fillText(mLabel, x + barW / 2, chartBottom + labelMonthSize * 1.12);
  }
}
function drawShareScene(ctx, facts, p, layout, accentColor) {
  const { safeX, safeY, safeW, safeH, minFont, cx } = layout;
  const topName = (facts.category && facts.category.top) ? String(facts.category.top) : 'Top Product';
  const shareNum = clamp(Number(facts.category && facts.category.share) || 0, 0, 100);
  const inP = easeOutCubic(progressAt(p, 0.0, 0.38));
  const barP = easeOutCubic(progressAt(p, 0.18, 0.62));
  const popP = easeOutBack(progressAt(p, 0.12, 0.5));
  const eyeSize = Math.max(minFont, Math.min(safeW * 0.04, safeH * 0.05));
  const eyeY = safeY + safeH * 0.14;
  ctx.globalAlpha = inP;
  ctx.fillStyle = TEXT_MUTED;
  ctx.textAlign = 'center';
  setFont(ctx, eyeSize, '700');
  ctx.fillText('LEADING CATEGORY', cx, eyeY);
  const pctStr = `${Math.round(shareNum * barP)}%`;
  const finalPctStr = `${Math.round(shareNum)}%`;
  const pctSize = fitFontSize(ctx, finalPctStr, Math.max(minFont * 2.2, Math.min(safeW * 0.24, safeH * 0.28)), minFont * 1.5, safeW * 0.9, '800');
  const pctY = safeY + safeH * 0.48 + (1 - Math.min(1, popP)) * (safeH * 0.04);
  ctx.fillStyle = accentColor;
  setFont(ctx, pctSize, '800');
  ctx.fillText(pctStr, cx, pctY);
  const barW = safeW * 0.88;
  const barH = Math.max(minFont * 0.55, safeH * 0.055);
  const barX = cx - barW / 2;
  const barY = pctY + minFont * 1.1;
  drawRoundedRect(ctx, barX, barY, barW, barH, barH / 2, TRACK, inP);
  drawRoundedRect(ctx, barX, barY, barW * (shareNum / 100) * barP, barH, barH / 2, accentColor, 1);
  const nameSize = fitFontSize(ctx, topName, Math.max(minFont * 1.2, Math.min(safeW * 0.085, safeH * 0.095)), minFont, safeW * 0.92, '800');
  const nameY = Math.min(safeY + safeH - minFont * 0.4, barY + barH + nameSize * 1.35);
  ctx.globalAlpha = inP;
  ctx.fillStyle = TEXT_PRIMARY;
  setFont(ctx, nameSize, '800');
  ctx.fillText(topName, cx, nameY);
  ctx.globalAlpha = 1;
}
function drawActionScene(ctx, facts, p, layout, accentColor) {
  const { safeY, safeW, safeH, minFont, cx } = layout;
  const peakIdx = clamp(Math.round(facts.peak || 0), 0, 11);
  const prepIdx = (peakIdx + 11) % 12;
  const prepMonth = MONTHS[prepIdx];
  const peakMonth = MONTHS[peakIdx];
  const topP = easeOutCubic(progressAt(p, 0.0, 0.35));
  const midP = easeOutBack(progressAt(p, 0.14, 0.48));
  const botP = easeOutCubic(progressAt(p, 0.3, 0.45));
  const eyeSize = Math.max(minFont, Math.min(safeW * 0.045, safeH * 0.055));
  const eyeY = safeY + safeH * 0.22 + (1 - topP) * (safeH * 0.03);
  ctx.globalAlpha = topP;
  ctx.fillStyle = TEXT_MUTED;
  ctx.textAlign = 'center';
  setFont(ctx, eyeSize, '700');
  ctx.fillText('BE READY BY', cx, eyeY);
  ctx.globalAlpha = 1;
  const monthText = prepMonth.toUpperCase();
  const monthSize = fitFontSize(ctx, monthText, Math.max(minFont * 1.5, Math.min(safeW * 0.12, safeH * 0.14)), minFont * 1.2, safeW * 0.82, '800');
  setFont(ctx, monthSize, '800');
  const pillW = Math.min(safeW * 0.92, ctx.measureText(monthText).width + monthSize * 1.2);
  const pillH = monthSize * 1.75;
  const pillX = cx - pillW / 2;
  const pillY = safeY + safeH * 0.48 - pillH / 2 + (1 - Math.min(1, midP)) * (safeH * 0.05);
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, Math.min(28, pillH / 3), accentColor, clamp(midP));
  ctx.globalAlpha = clamp(midP);
  ctx.fillStyle = BG;
  ctx.textAlign = 'center';
  setFont(ctx, monthSize, '800');
  ctx.fillText(monthText, cx, pillY + pillH * 0.68);
  ctx.globalAlpha = 1;
  const note = `Ahead of the ${peakMonth} peak`;
  const noteSize = fitFontSize(ctx, note, Math.max(minFont, Math.min(safeW * 0.048, safeH * 0.055)), minFont, safeW * 0.92, '600');
  const noteY = Math.min(safeY + safeH - minFont * 0.4, pillY + pillH + noteSize * 1.65);
  ctx.globalAlpha = botP;
  ctx.fillStyle = TEXT_PRIMARY;
  ctx.textAlign = 'center';
  setFont(ctx, noteSize, '600');
  ctx.fillText(note, cx, noteY);
  ctx.globalAlpha = 1;
}
export function drawSeason(ctx, facts, scene, t, { accent, brand, w, h }) {
  const safeFacts = facts || {};
  const safeScene = scene || { type: 'season-hook', seconds: 3 };
  const safeBrand = brand || {};
  const accentColor = drawAccentHex(accent);
  ctx.globalAlpha = 1;
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  const shortSide = Math.min(w, h);
  const minFont = Math.max(12, shortSide * 0.03);
  const padX = w * 0.07;
  const padTop = h * 0.08;
  const padBottom = safeBrand.captions ? h * 0.2 : h * 0.08;
  const layout = { safeX: padX, safeY: padTop, safeW: Math.max(1, w - padX * 2), safeH: Math.max(1, h - padTop - padBottom), minFont, cx: w / 2, cy: padTop + (h - padTop - padBottom) / 2 };
  const duration = Math.max(0.01, Number(safeScene.seconds) || 3);
  const p = clamp((Number(t) || 0) / duration, 0, 1);
  switch (safeScene.type) {
    case 'season-peak': drawPeakScene(ctx, safeFacts, p, layout, accentColor); break;
    case 'season-share': drawShareScene(ctx, safeFacts, p, layout, accentColor); break;
    case 'season-action': drawActionScene(ctx, safeFacts, p, layout, accentColor); break;
    case 'season-hook':
    default: drawHookScene(ctx, safeFacts, p, layout, accentColor); break;
  }
}
