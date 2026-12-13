/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Social card drawing on a 1200 × 630 canvas, three original type-led
 * templates. Fonts are passed in (family names already loaded by the page);
 * text is wrapped and sized to fit by measuring, so nothing overflows.
 */

export const CARD_W = 1200;
export const CARD_H = 630;

export type CardFonts = { sans: string; sansWide: string | null; serif: string; grotesk: string; mono: string };
export type CardInput = { template: "ledger" | "folio" | "specimen"; title: string; kicker: string; site: string; domain: string; accent: string; tone: "dark" | "light" };

/* WCAG 2 luminance, for picking legible ink on the accent. */
function lum(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
export const contrast = (a: string, b: string) => {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const inkOn = (bg: string, dark = "#101214", light = "#f4f2ee") => (contrast(bg, dark) >= contrast(bg, light) ? dark : light);

function setFont(ctx: CanvasRenderingContext2D, weight: number, size: number, family: string, stretch?: "expanded" | "normal") {
  ctx.font = `${weight} ${stretch === "expanded" ? "expanded " : ""}${size}px ${family}`;
  const c = ctx as CanvasRenderingContext2D & { fontStretch?: string };
  if ("fontStretch" in c) c.fontStretch = stretch ?? "normal";
}

/** Greedy word wrap at the given font. Long single words are kept whole. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Largest size (from max down to min) at which the text fits in maxLines and maxWidth. */
function fit(ctx: CanvasRenderingContext2D, text: string, o: { weight: number; family: string; max: number; min: number; maxWidth: number; maxLines: number; stretch?: "expanded" | "normal" }) {
  const at = (size: number) => {
    setFont(ctx, o.weight, size, o.family, o.stretch);
    const lines = wrap(ctx, text, o.maxWidth);
    return lines.length <= o.maxLines && lines.every((l) => ctx.measureText(l).width <= o.maxWidth) ? lines : null;
  };
  for (let size = o.max; size >= o.min; size -= 2) {
    const lines = at(size);
    if (!lines) continue;
    // Avoid a lone last word: accept type up to a fifth smaller for one line fewer.
    if (lines.length > 1 && !/\s/.test(lines[lines.length - 1])) {
      for (let t = size - 2; t >= Math.max(o.min, size * 0.8); t -= 2) {
        const fewer = at(t);
        if (fewer && fewer.length < lines.length) return { size: t, lines: fewer };
      }
      setFont(ctx, o.weight, size, o.family, o.stretch);
    }
    return { size, lines };
  }
  setFont(ctx, o.weight, o.min, o.family, o.stretch);
  const lines = wrap(ctx, text, o.maxWidth);
  const kept = lines.slice(0, o.maxLines);
  if (lines.length > o.maxLines) {
    let last = kept[kept.length - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > o.maxWidth) last = last.slice(0, -1);
    kept[kept.length - 1] = `${last.trimEnd()}…`;
  }
  return { size: o.min, lines: kept };
}

export function drawCard(ctx: CanvasRenderingContext2D, input: CardInput, f: CardFonts): { titleInk: string; background: string } {
  const { template, accent } = input;
  const title = input.title.trim() || "Untitled page";
  ctx.save();
  ctx.clearRect(0, 0, CARD_W, CARD_H);
  ctx.textBaseline = "alphabetic";
  let background: string;
  let titleInk: string;

  if (template === "ledger") {
    background = input.tone === "dark" ? "#111315" : "#e6e8ea";
    titleInk = input.tone === "dark" ? "#f2f3f4" : "#111315";
    const sub = input.tone === "dark" ? "#9aa1a7" : "#4a5157";
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 18, CARD_H);
    // kicker
    setFont(ctx, 600, 30, f.grotesk);
    ctx.fillStyle = sub;
    ctx.fillText(input.kicker.toUpperCase(), 84, 112);
    // title
    const family = f.sansWide ?? f.sans;
    const t = fit(ctx, title, { weight: 800, family, max: 132, min: 54, maxWidth: CARD_W - 168, maxLines: 3, stretch: f.sansWide ? "expanded" : "normal" });
    ctx.fillStyle = titleInk;
    const lh = t.size * 1.02;
    const top = 150 + t.size;
    t.lines.forEach((l, i) => ctx.fillText(l, 80, top + i * lh));
    // footer rule and names
    ctx.fillStyle = input.tone === "dark" ? "rgba(242,243,244,0.22)" : "rgba(17,19,21,0.25)";
    ctx.fillRect(84, CARD_H - 112, CARD_W - 168, 2);
    setFont(ctx, 700, 30, f.grotesk);
    ctx.fillStyle = titleInk;
    ctx.fillText(input.site, 84, CARD_H - 62);
    setFont(ctx, 400, 26, f.mono);
    ctx.fillStyle = sub;
    ctx.textAlign = "right";
    ctx.fillText(input.domain, CARD_W - 84, CARD_H - 62);
    ctx.textAlign = "left";
  } else if (template === "folio") {
    background = input.tone === "dark" ? "#1b1a17" : "#f2eee5";
    titleInk = input.tone === "dark" ? "#f2eee5" : "#1b1a17";
    const sub = input.tone === "dark" ? "#b9b2a4" : "#5e574b";
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    ctx.strokeStyle = sub;
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, CARD_W - 80, CARD_H - 80);
    ctx.lineWidth = 1;
    ctx.strokeRect(50, 50, CARD_W - 100, CARD_H - 100);
    ctx.fillStyle = accent;
    ctx.fillRect(110, 118, 56, 6);
    setFont(ctx, 500, 28, f.grotesk);
    ctx.fillStyle = sub;
    ctx.fillText(input.kicker, 184, 130);
    const t = fit(ctx, title, { weight: 500, family: f.serif, max: 104, min: 52, maxWidth: CARD_W - 240, maxLines: 3 });
    ctx.fillStyle = titleInk;
    const lh = t.size * 1.08;
    const block = lh * (t.lines.length - 1) + t.size;
    const top = 140 + (CARD_H - 140 - 150 - block) / 2 + t.size * 0.82;
    t.lines.forEach((l, i) => ctx.fillText(l, 108, top + i * lh));
    setFont(ctx, 600, 28, f.grotesk);
    ctx.fillStyle = titleInk;
    ctx.fillText(input.site, 110, CARD_H - 104);
    setFont(ctx, 400, 24, f.mono);
    ctx.fillStyle = sub;
    ctx.textAlign = "right";
    ctx.fillText(input.domain, CARD_W - 110, CARD_H - 104);
    ctx.textAlign = "left";
  } else {
    background = accent;
    titleInk = inkOn(accent);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    // monogram: the site's first letter, very large, cropped at the right edge
    const letter = (input.site.trim()[0] ?? "A").toUpperCase();
    setFont(ctx, 900, 600, f.sansWide ?? f.sans, f.sansWide ? "expanded" : "normal");
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = titleInk;
    ctx.textAlign = "right";
    ctx.fillText(letter, CARD_W - 36, CARD_H + 70);
    ctx.textAlign = "left";
    ctx.globalAlpha = 1;
    setFont(ctx, 600, 28, f.grotesk);
    ctx.fillStyle = titleInk;
    ctx.globalAlpha = 0.8;
    ctx.fillText(input.kicker, 72, 104);
    ctx.globalAlpha = 1;
    const t = fit(ctx, title, { weight: 800, family: f.grotesk, max: 104, min: 50, maxWidth: 860, maxLines: 3 });
    const lh = t.size * 1.04;
    t.lines.forEach((l, i) => ctx.fillText(l, 68, 150 + t.size + i * lh));
    ctx.fillRect(72, CARD_H - 120, 64, 4);
    setFont(ctx, 700, 30, f.grotesk);
    ctx.fillText(input.site, 72, CARD_H - 66);
    setFont(ctx, 400, 24, f.mono);
    ctx.globalAlpha = 0.8;
    ctx.fillText(input.domain, 72, CARD_H - 30);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  return { titleInk, background };
}
