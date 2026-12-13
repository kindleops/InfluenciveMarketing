/* MIT licence · Copyright (c) 2026 Ascervon
   Halvarre kit: every downloadable file, generated in the browser from the
   current settings (nothing is uploaded), and the ZIP of all of them. */

import { cartonDielineSvg, ctx, labelDielineSvg } from "./art";
import { derivePalette, FICTIONAL_LINE, fonts, KIT_VERSION, shareQuery, type KitConfig } from "./brand";
import { guidelinesHtml } from "./guidelines";
import { lockupSvg, markSvg, wordmarkSvg } from "./marks";
import { tokensCss, tokensJson } from "./tokens";
import { zipStore } from "./zip";

export type KitFile = { path: string; mime: string; label: string; content: string };

const XML = '<?xml version="1.0" encoding="UTF-8"?>\n';

export const LICENSE_TEXT = `Halvarre identity kit (K5), v${KIT_VERSION}
${FICTIONAL_LINE}

PROPOSED TERMS, PENDING REVIEW BY COUNSEL. NOT LEGAL ADVICE.

1. Kit artwork, layouts, dielines and guidelines (everything in this archive
   except tokens/ and css/): Creative Commons Attribution 4.0 International
   (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/legalcode
   Credit: "Halvarre kit by Ascervon Labs (fictional brand), CC BY 4.0".

2. tokens/ and css/: MIT licence (text below).

3. Not licensed: the Halvarre name, wordmark and mark as the identity of a
   real business, product or service. CC BY 4.0 does not grant trademark
   rights (its section 2(b)(2)). Halvarre is fictional; the name has had a
   general web search only, not a trademark search.

4. Founder decision D3 (direction approved, wording pending counsel): you may
   use what you learn from this kit in commercial work; you may not
   redistribute or resell the kit's creative assets unchanged, as a kit or a
   template. CC BY 4.0 by itself permits redistribution, so the final wording
   of this condition is with counsel. Until then, please treat it as a request.

5. Fonts are not included. Newsreader and Archivo are licensed by their
   authors under the SIL Open Font License 1.1.

6. Example data: products, formulas, batch numbers and the .example addresses
   are fictional. Nothing in this kit is a real product or a skincare claim.

---

MIT License

Copyright (c) 2026 Ascervon

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

export function kitFiles(cfg: KitConfig): KitFile[] {
  const p = derivePalette(cfg);
  const c = ctx(cfg, p, fonts(cfg, "file"));
  const files: KitFile[] = [
    { path: "tokens/halvarre.tokens.json", mime: "application/design-tokens+json", label: "Design tokens, DTCG 2025.10", content: tokensJson(cfg) },
    { path: "css/halvarre.css", mime: "text/css", label: "CSS custom properties", content: tokensCss(cfg) },
    { path: "marks/halvarre-wordmark-on-light.svg", mime: "image/svg+xml", label: "Wordmark, on light", content: XML + wordmarkSvg(p.ink) },
    { path: "marks/halvarre-wordmark-on-dark.svg", mime: "image/svg+xml", label: "Wordmark, on dark", content: XML + wordmarkSvg(p.onNight, p.night) },
    { path: "marks/halvarre-wordmark-small-cut-on-light.svg", mime: "image/svg+xml", label: "Wordmark, small cut, on light", content: XML + wordmarkSvg(p.ink, undefined, true) },
    { path: "marks/halvarre-mark-on-light.svg", mime: "image/svg+xml", label: "Mark, on light", content: XML + markSvg(p.ink, undefined) },
    { path: "marks/halvarre-mark-on-dark.svg", mime: "image/svg+xml", label: "Mark, on dark", content: XML + markSvg(p.onNight, undefined, p.night) },
    { path: "marks/halvarre-lockup-on-light.svg", mime: "image/svg+xml", label: "Lockup, on light", content: XML + lockupSvg(p.ink, undefined) },
    { path: "dielines/halvarre-label-40x64mm.svg", mime: "image/svg+xml", label: "Front label dieline, 40 × 64 mm", content: XML + labelDielineSvg(c, { forFile: true }) },
    { path: "dielines/halvarre-carton-40x40x120mm.svg", mime: "image/svg+xml", label: "Carton dieline, 40 × 40 × 120 mm", content: XML + cartonDielineSvg(c, { forFile: true }) },
    { path: "guidelines/halvarre-guidelines.html", mime: "text/html", label: "Guidelines, printable (open, then print or save as PDF)", content: guidelinesHtml(cfg) },
  ];
  const readme = `Halvarre identity kit (K5), v${KIT_VERSION}
${FICTIONAL_LINE}

A complete identity system for a fictional small-batch skincare brand,
published by Ascervon Labs as reference material. Not client work.

Settings used for this export${shareQuery(cfg) ? `: ${shareQuery(cfg)}` : ": the house defaults"}
(open the kit page with this query to see the same state).

Contents
${files.map((f) => `  ${f.path.padEnd(44)} ${f.label}`).join("\n")}
  LICENSE.txt                                  Licence terms (proposed)
  settings.json                                The settings behind these files

Notes
  - Marks are drawn geometry; they do not need a font.
  - Labels, dielines and guidelines use live type: install Newsreader and
    Archivo (SIL OFL 1.1). Outline type before sending files to a printer.
  - Dieline colours: cut magenta, fold and safe cyan, bleed dotted grey.
`;
  files.push({ path: "settings.json", mime: "application/json", label: "Settings", content: `${JSON.stringify({ kit: "K5 Halvarre", version: KIT_VERSION, fictional: true, settings: cfg }, null, 2)}\n` });
  files.push({ path: "LICENSE.txt", mime: "text/plain", label: "Licence", content: LICENSE_TEXT });
  files.push({ path: "README.txt", mime: "text/plain", label: "Read me", content: readme });
  return files;
}

export function kitZip(cfg: KitConfig): Uint8Array {
  return zipStore(kitFiles(cfg).map((f) => ({ name: `halvarre-kit/${f.path}`, data: f.content })));
}

export function byteLength(s: string): number {
  return new TextEncoder().encode(s).length;
}
