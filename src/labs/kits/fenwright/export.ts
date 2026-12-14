/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Browser-side exports for the Fenwright kit: SVG files serialised from the
 * artefacts on the page (with the --fw-* variables replaced by literal
 * values), mark files from geometry, and a ZIP of everything. Nothing is
 * uploaded; files are made in the page and handed to the browser. */

import { cssVars, type Tokens } from "@/labs/sites/fenwright/tokens";
import { lockupSvg, markSvg, widthFromAxis, wordmarkSvg } from "@/labs/sites/fenwright/marks";
import { LICENCE_TEXT, NOTICE, readme, tokensCss, tokensJson } from "./kit";
import { zip, type ZipEntry } from "./zip";
import { labsFile } from "@/labs/static-path";

const FONT_STACKS: Record<string, string> = {
  "var(--fw-sans)": "Archivo, 'Arial Narrow', sans-serif",
  "var(--fw-serif)": "Newsreader, Georgia, serif",
};

/** Replaces every var(--fw-*) with its value for these tokens. */
export function resolveVars(svg: string, t: Tokens): string {
  const vars = cssVars(t);
  let out = svg;
  for (const [k, v] of Object.entries(FONT_STACKS)) out = out.split(k).join(v);
  out = out.replace(/var\((--fw-[\w-]+)\)/g, (m, name: string) => vars[name] ?? m);
  return out;
}

/** Serialises an on-page artefact (marked data-export="id") as a standalone SVG file. */
export function exportSvg(id: string, t: Tokens, unit: "mm" | "px"): string | null {
  const node = document.querySelector<SVGSVGElement>(`svg[data-export="${id}"]`);
  if (!node) return null;
  const clone = node.cloneNode(true) as SVGSVGElement;
  const [, , w, h] = (clone.getAttribute("viewBox") ?? "0 0 100 100").split(/\s+/).map(Number);
  clone.removeAttribute("style");
  clone.removeAttribute("data-export");
  clone.setAttribute("width", `${w}${unit}`);
  clone.setAttribute("height", `${h}${unit}`);
  const xml = new XMLSerializer().serializeToString(clone);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Fenwright · ${NOTICE}. Proposed terms, pending legal review: use and adapt, including commercially; no redistribution or resale of the unchanged assets; not for use as a real business identity. -->\n${resolveVars(xml, t)}\n`;
}

export function markFiles(t: Tokens, wdth: number, pen: number): ZipEntry[] {
  const opts = { width: widthFromAxis(wdth), pen };
  const light = { ink: t.ink, accent: t.accent, paper: t.paper };
  const dark = { ink: t.paper, accent: t.accentOnInk, paper: t.ink };
  return [
    { name: "marks/fenwright-mark-light.svg", data: markSvg(light) },
    { name: "marks/fenwright-mark-dark.svg", data: markSvg(dark) },
    { name: "marks/fenwright-wordmark-light.svg", data: wordmarkSvg(light, opts) },
    { name: "marks/fenwright-wordmark-dark.svg", data: wordmarkSvg(dark, opts) },
    { name: "marks/fenwright-lockup-light.svg", data: lockupSvg(light, opts) },
    { name: "marks/fenwright-lockup-dark.svg", data: lockupSvg(dark, opts) },
  ];
}

export function download(name: string, data: string | Uint8Array, type: string) {
  const blob = new Blob([typeof data === "string" ? data : new Uint8Array(data)], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const FONT_FILES = ["archivo-latin-var.woff2", "newsreader-latin-var.woff2", "newsreader-latin-var-italic.woff2", "OFL.txt"];

/** Builds the full kit archive. `apps` are artefact ids on the page with their file names. */
export async function buildZip(t: Tokens, wdth: number, pen: number, custom: boolean, apps: { id: string; file: string; unit: "mm" | "px" }[], drawings: { id: string; file: string }[]): Promise<Uint8Array> {
  const entries: ZipEntry[] = [
    { name: "fenwright-kit/README.txt", data: readme(t, custom) },
    { name: "fenwright-kit/LICENSE.txt", data: LICENCE_TEXT },
    { name: "fenwright-kit/tokens/fenwright.tokens.json", data: tokensJson(t) },
    { name: "fenwright-kit/tokens/fenwright.css", data: tokensCss(t) },
    ...markFiles(t, wdth, pen).map((e) => ({ ...e, name: `fenwright-kit/${e.name}` })),
  ];
  for (const a of apps) {
    const svg = exportSvg(a.id, t, a.unit);
    if (svg) entries.push({ name: `fenwright-kit/${a.file}`, data: svg });
  }
  for (const d of drawings) {
    const svg = exportSvg(d.id, t, "px");
    if (svg) entries.push({ name: `fenwright-kit/${d.file}`, data: svg });
  }
  for (const f of FONT_FILES) {
    try {
      const res = await fetch(labsFile(`kits/fenwright/fonts/${f}`));
      if (res.ok) entries.push({ name: `fenwright-kit/fonts/${f}`, data: new Uint8Array(await res.arrayBuffer()) });
    } catch {
      // Fonts are optional in the archive; the README says where they come from.
    }
  }
  return zip(entries);
}
