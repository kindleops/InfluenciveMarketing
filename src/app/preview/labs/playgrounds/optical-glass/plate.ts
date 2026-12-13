/* The typographic plate for the optical glass playground, drawn on a 2D
   canvas and handed to WebGL as a texture. Archivo is registered a second
   time with its width range declared, so the canvas can use the width axis
   through font-stretch keywords (canvas has no font-variation-settings). */

export type PlateFonts = { display: string; mono: string; serif: string; widths: boolean };

const STRETCH = [
  { k: "extra-condensed", w: "62.5" },
  { k: "condensed", w: "75" },
  { k: "semi-condensed", w: "87.5" },
  { k: "normal", w: "100" },
  { k: "semi-expanded", w: "112.5" },
  { k: "expanded", w: "125" },
] as const;

function firstFamily(varName: string): string {
  const root = document.querySelector(".labs-root") ?? document.documentElement;
  const list = getComputedStyle(root).getPropertyValue(varName).trim();
  return list.split(",")[0]?.trim().replace(/^["']|["']$/g, "") ?? "";
}

function fontUrl(family: string): string | null {
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      if (rule.style.getPropertyValue("font-family").trim().replace(/^["']|["']$/g, "") !== family) continue;
      const m = /url\((["']?)(.*?)\1\)/.exec(rule.style.getPropertyValue("src"));
      // Firefox keeps the URL relative to the stylesheet; FontFace resolves against the page.
      if (m) return new URL(m[2], sheet.href ?? window.location.href).href;
    }
  }
  return null;
}

let loading: Promise<PlateFonts> | null = null;

/** Loads the plate's fonts once: Archivo with its width range, Plex Mono and Newsreader. */
export function loadPlateFonts(): Promise<PlateFonts> {
  if (loading) return loading;
  loading = (async () => {
    const arch = firstFamily("--l-archivo");
    const mono = firstFamily("--l-mono") || "monospace";
    const serif = firstFamily("--l-newsreader") || "serif";
    let display = arch ? `"${arch}"` : "sans-serif";
    let widths = false;
    const url = arch ? fontUrl(arch) : null;
    if (url && typeof FontFace !== "undefined") {
      try {
        const face = new FontFace("Plate Archivo", `url(${url})`, { weight: "100 900", stretch: "extra-condensed expanded" });
        await face.load();
        document.fonts.add(face);
        display = '"Plate Archivo"';
        widths = true;
      } catch {
        widths = false;
      }
    }
    await Promise.all([document.fonts.load(`16px "${mono}"`), document.fonts.load(`16px "${serif}"`), document.fonts.load(`800 40px ${display}`)]).catch(() => undefined);
    return { display, mono: `"${mono}", monospace`, serif: `"${serif}", Georgia, serif`, widths };
  })();
  return loading;
}

export type PlateSpec = { width: number; height: number; dpr: number; text: string; tone: "paper" | "obsidian"; fonts: PlateFonts };

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width <= max || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, ink: string) {
  const n = 36;
  ctx.fillStyle = ink;
  for (let i = 0; i < n; i += 2) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, (i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1;
  for (const k of [1, 0.66, 0.33]) {
    ctx.beginPath();
    ctx.arc(x, y, r * k, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function mark(ctx: CanvasRenderingContext2D, x: number, y: number, ink: string) {
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + 12, y);
  ctx.moveTo(x, y - 12);
  ctx.lineTo(x, y + 12);
  ctx.stroke();
}

/** Draws the plate at device resolution. Coordinates below are CSS pixels. */
export function drawPlate(canvas: HTMLCanvasElement, spec: PlateSpec) {
  const { width: W, height: H, dpr, fonts } = spec;
  canvas.width = Math.max(1, Math.round(W * dpr));
  canvas.height = Math.max(1, Math.round(H * dpr));
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const paper = spec.tone === "paper";
  const ink = paper ? "#121316" : "#ece8df";
  const bg = paper ? "#e9e5dc" : "#0b0c0f";
  const rule = paper ? "rgba(18,19,22,0.08)" : "rgba(236,232,223,0.07)";
  const narrow = W < 720;
  const m = narrow ? 20 : Math.round(Math.min(64, Math.max(28, W * 0.04)));
  const F = (weight: number, stretch: string, size: number, family = fonts.display) => `${weight} ${fonts.widths ? stretch + " " : ""}${size}px ${family}`;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = rule;
  for (let x = 0; x < W; x += 32) ctx.fillRect(x, 0, 1, H);
  for (let y = 0; y < H; y += 32) ctx.fillRect(0, y, W, 1);

  // Top strip: real metadata.
  ctx.fillStyle = ink;
  ctx.textBaseline = "alphabetic";
  ctx.font = F(500, "condensed", 12);
  ctx.fillText("Plate I · Optical glass playground", m, m + 12);
  if (!narrow) {
    const right = `Archivo · wdth 62.5–125 · wght 100–900 · ${Math.round(W)} × ${Math.round(H)} px`;
    ctx.fillText(right, W - m - ctx.measureText(right).width, m + 12);
  }
  ctx.fillRect(m, m + 20, W - m * 2, 1);

  // Headline: the visitor's words, as large as the space allows.
  const text = spec.text.trim() || "Light bends here";
  const maxW = W - m * 2;
  const maxH = H * (narrow ? 0.34 : 0.4);
  let size = Math.min(H * 0.3, narrow ? 120 : 260);
  let lines: string[] = [];
  for (; size > 18; size -= 2) {
    ctx.font = F(860, "expanded", size);
    lines = wrap(ctx, text, maxW);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (widest <= maxW && lines.length * size * 0.9 <= maxH && lines.length <= 4) break;
  }
  ctx.font = F(860, "expanded", size);
  let y = m + 36 + size * 0.8;
  for (const l of lines) {
    ctx.fillText(l, m - size * 0.04, y);
    y += size * 0.9;
  }

  // Width ramp: the first word at six settings of the width axis.
  const word = (text.split(/\s+/)[0] || "Glass").slice(0, 14);
  const perRow = narrow ? 3 : 6;
  const cellW = (W - m * 2) / perRow;
  let ry = y - size * 0.9 + 26 + (narrow ? 26 : 40);
  ctx.fillRect(m, ry - 22, W - m * 2, 1);
  STRETCH.forEach((st, i) => {
    const col = i - Math.floor(i / perRow) * perRow;
    const row = Math.floor(i / perRow);
    const cx = m + col * cellW;
    const cy = ry + row * (narrow ? 64 : 0);
    let fs = narrow ? 30 : 44;
    ctx.font = F(200 + i * 120, st.k, fs);
    while (ctx.measureText(word).width > cellW - 12 && fs > 10) {
      fs -= 1;
      ctx.font = F(200 + i * 120, st.k, fs);
    }
    ctx.fillText(word, cx, cy + 10);
    ctx.font = `10px ${fonts.mono}`;
    ctx.fillText(narrow ? `${st.w} / ${200 + i * 120}` : `wdth ${st.w} · wght ${200 + i * 120}`, cx, cy + 28);
  });
  ry += narrow ? 64 * 2 + 10 : 70;

  // Optical targets and a note.
  const left = narrow ? H - m - 220 : ry + 24;
  const r = narrow ? Math.min(W * 0.2, 76) : Math.max(40, Math.min(H * 0.16, W * 0.11, (H - m - 40 - left) / 2));
  const sx = W - m - r;
  const sy = narrow ? H - m - 40 - r : Math.max(left + r, H - m - 40 - r);
  star(ctx, sx, sy, r, ink);
  ctx.font = F(500, "condensed", 11);
  const sl = "Siemens star · 36 spokes";
  ctx.fillText(sl, sx + r - ctx.measureText(sl).width, sy + r + 18);

  // Line pairs, pitch in CSS pixels.
  let bx = narrow ? m : sx - r - 40 - 5 * 46;
  const by = narrow ? H - m - 120 : sy - 30;
  for (const p of narrow ? [12, 8, 6] : [12, 8, 6, 4, 3]) {
    for (let k = 0; k < 5; k++) ctx.fillRect(bx + k * p, by, p / 2, 60);
    ctx.font = `10px ${fonts.mono}`;
    ctx.fillText(`${p} px`, bx, by + 76);
    bx += p * 5 + 14;
  }

  if (!narrow) {
    ctx.font = `17px ${fonts.serif}`;
    const note =
      "Drag the glass. Every pixel under it reads the plate from where its ray lands after bending at the surface, once for red, once for green, once for blue.";
    const nl = wrap(ctx, note, Math.min(420, sx - r - 80 - 5 * 46 - m));
    let ny = H - m - 34 - (nl.length - 1) * 24;
    for (const l of nl) {
      ctx.fillText(l, m, ny);
      ny += 24;
    }
  }

  // Bottom strip.
  ctx.fillRect(m, H - m - 14, W - m * 2, 1);
  ctx.font = F(500, "condensed", 11);
  ctx.fillText("Example plate · your words, set live · nothing leaves this page", m, H - m);
  for (const [x, yy] of [
    [m / 2, m / 2],
    [W - m / 2, m / 2],
    [m / 2, H - m / 2],
    [W - m / 2, H - m / 2],
  ])
    if (!narrow) mark(ctx, x, yy, ink);
}
