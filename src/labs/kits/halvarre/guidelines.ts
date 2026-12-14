/* MIT licence · Copyright (c) 2026 Ascervon
   Halvarre kit: the printable identity guidelines (A4, one sheet per
   section), generated as one HTML document from the current settings. The
   Labs page renders it for printing; the ZIP carries it as a standalone file.
   Every page carries the fictional-brand line (doc 07 §5). */

import { cardBack, cardFront, cartonDielineSvg, ctx, frame, labelArtwork, labelDielineSvg, labelGridOverlay, LABEL, LABEL_ZONES, shelfCard } from "./art";
import { birch } from "./botanicals";
import { contrastPairs, derivePalette, FICTIONAL_LINE, fonts, grade, KIT_VERSION, typeScale, type KitConfig } from "./brand";
import { oklchCss, rgbCss } from "./color";
import { esc, markGroup, MIN, svgDoc, wordmarkGroup, WORDMARK_W } from "./marks";
import { VOICE } from "./voice";

export function guidelinesParts(cfg: KitConfig, where: "page" | "file"): { css: string; body: string; pages: number } {
  const p = derivePalette(cfg);
  const f = fonts(cfg, where);
  const c = ctx(cfg, p, f);
  const scale = typeScale(cfg);
  const pairs = contrastPairs(p);
  const wm = (h: number, fill: string) => svgDoc(WORDMARK_W, 100, wordmarkGroup(0, 0, 100, fill), { title: "Halvarre wordmark", width: `${((WORDMARK_W * h) / 100).toFixed(2)}mm`, height: `${h}mm` });
  const sheets: { title: string; html: string }[] = [];

  sheets.push({
    title: "Cover",
    html: `<div class="cover"><div class="cover-mark">${svgDoc(100, 100, markGroup(0, 0, 100, p.ink), { title: "Halvarre mark", width: "26mm", height: "26mm" })}</div>
<div class="cover-wm">${wm(18, p.ink)}</div>
<h1>Identity guidelines</h1>
<p class="lede">Cold light, few ingredients. A restrained apothecary identity for a small-batch skincare maker from the north.</p>
<dl class="meta"><dt>Version</dt><dd>${KIT_VERSION}</dd><dt>Kit</dt><dd>K5 · Ascervon Labs Founding Collection</dd><dt>Status</dt><dd>${esc(FICTIONAL_LINE)}. Not client work. Not the identity of a real business.</dd></dl></div>`,
  });

  sheets.push({
    title: "The idea",
    html: `<h2>The idea</h2><p class="big">Every Halvarre product names every ingredient, and the number of ingredients is the largest thing on the pack.</p>
<p>Halvarre (fictional) makes skincare in small batches through the cold months. The identity is built like its formulas: few parts, each one visible. Light is cold and low; materials are frosted glass, uncoated paper and birch; colour is one ink, one paper, one red.</p>
<h3>Voice</h3><ul class="rules">${VOICE.principles.map((v) => `<li><b>${esc(v.name)}.</b> ${esc(v.text)}</li>`).join("")}</ul>
<h3>Sample lines</h3><ul class="lines">${VOICE.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`,
  });

  sheets.push({
    title: "Wordmark and mark",
    html: `<h2>Wordmark and mark</h2><div class="pair"><div class="tile" style="background:${p.paper}">${wm(12, p.ink)}</div><div class="tile" style="background:${p.night}">${wm(12, p.onNight)}</div></div>
<div class="pair"><div class="tile" style="background:${p.paper}">${svgDoc(100, 100, markGroup(0, 0, 100, p.ink), { title: "Mark on Snow", width: "28mm", height: "28mm" })}</div><div class="tile" style="background:${p.night}">${svgDoc(100, 100, markGroup(0, 0, 100, p.onNight), { title: "Mark on Polar night", width: "28mm", height: "28mm" })}</div></div>
<ul class="rules"><li><b>Clear space.</b> One H (the cap height of the wordmark) on every side; a quarter of the diameter around the mark.</li>
<li><b>Minimum size.</b> Display cut ${MIN.displayMm} mm wide in print, ${MIN.displayPx} px on screen. Below that use the small cut (heavier hairlines), down to ${MIN.smallMm} mm or ${MIN.smallPx} px. Mark ${MIN.markMm} mm, ${MIN.markPx} px.</li>
<li><b>Colour.</b> Spruce on Snow, Snow on Polar night, Birch ink on Birch. Never Lingonberry for the wordmark.</li>
<li><b>Do not</b> add a crossbar to the As, stretch, outline, shadow, or set the name in a typeface instead of using the drawing.</li></ul>`,
  });

  sheets.push({
    title: "Colour",
    html: `<h2>Colour</h2><div class="swatches">${p.roles.map((r) => `<div class="sw"><span style="background:${r.hex}"></span><b>${esc(r.name)}</b><em>${esc(r.role)}</em><code>${r.hex}</code><code>RGB ${rgbCss(r.hex)}</code><code>${oklchCss(r.hex)}</code></div>`).join("")}</div>
<h3>Contrast pairs (WCAG 2)</h3><table><thead><tr><th>Text</th><th>On</th><th>Ratio</th><th>Grade</th><th>Use</th></tr></thead><tbody>${pairs.map((x) => `<tr><td>${esc(x.fgName)}</td><td>${esc(x.bgName)}</td><td>${x.ratio.toFixed(2)}:1</td><td>${grade(x.ratio)}</td><td>${esc(x.use)}</td></tr>`).join("")}</tbody></table>`,
  });

  sheets.push({
    title: "Type",
    html: `<h2>Type</h2><p class="spec-d" style="font-family:${f.display};font-weight:${cfg.dw};font-variation-settings:${f.displayVar}">Few ingredients, named.</p>
<p class="spec-l" style="font-family:${f.sans};font-weight:${cfg.lg};font-variation-settings:'wdth' ${cfg.lw};letter-spacing:${cfg.lt / 100}em">Ingredients · Batch · Volume · Example data</p>
<p>Newsreader for text and display (weight ${cfg.dw} for display). Archivo for labels: capitals, weight ${cfg.lg}, width ${cfg.lw}, tracking ${(cfg.lt / 100).toFixed(2)} em. Both SIL OFL 1.1.</p>
<table><thead><tr><th>Step</th><th>Size</th><th>rem</th><th>Use</th></tr></thead><tbody>${scale.map((s) => `<tr><td>${s.id}</td><td>${s.px} px</td><td>${s.rem}</td><td>${esc(s.use)}</td></tr>`).join("")}</tbody></table><p class="note">Scale ratio ${cfg.ratio} from a ${cfg.base} px base.</p>`,
  });

  const labelBig = svgDoc(LABEL.w, LABEL.h, labelArtwork(c) + labelGridOverlay(p.accent, p.accent), { title: "Label on its grid", width: "80mm", height: "128mm" });
  sheets.push({
    title: "Label grid",
    html: `<h2>The label grid</h2><div class="grid2"><div>${labelBig}</div><div><p>${LABEL.w} × ${LABEL.h} mm, ${LABEL.margin} mm margins, ${LABEL.cols} columns, ${LABEL.gutter} mm gutters, ${LABEL.bleed} mm bleed. Shown at twice size.</p><ol class="zones">${LABEL_ZONES.map((z) => `<li><b>${z.id} · ${esc(z.name)}.</b> ${esc(z.rule)}</li>`).join("")}</ol></div></div>`,
  });

  sheets.push({
    title: "Packaging",
    html: `<h2>Packaging dielines</h2><div class="die">${labelDielineSvg(c)}</div><div class="die">${cartonDielineSvg(c)}</div><p class="note">Cut in magenta, fold and safe in cyan, bleed dotted. Type is live; outline it before sending files to a printer.</p>`,
  });

  sheets.push({
    title: "Printed matter",
    html: `<h2>Printed matter</h2><div class="pair">${frame(85, 55, cardFront(c), "Business card, front")}${frame(85, 55, cardBack(c), "Business card, back")}</div><div class="shelf">${frame(148, 105, shelfCard(c, birch({ ink: p.ink, accent: p.accent })), "Shelf card")}</div>`,
  });

  sheets.push({
    title: "Licence",
    html: `<h2>Licence and use</h2><ul class="rules"><li><b>Kit artwork and guidelines:</b> use and adapt them, including commercially; credit appreciated: "Halvarre kit by Ascervon Labs (fictional brand)".</li><li><b>Tokens and CSS:</b> MIT.</li><li><b>Not licensed:</b> the Halvarre name, wordmark or mark as the identity of a real business, product or service.</li><li><b>Allowed:</b> commercial use of what you learn from the kit. <b>Not allowed:</b> redistributing or reselling the unchanged kit assets as a kit or template.</li><li><b>Example data:</b> products, formulas, batch numbers and addresses are fictional. Nothing here is a product or a skincare claim.</li></ul><p class="note">Proposed terms, pending review by counsel. Not legal advice.</p>`,
  });

  const total = sheets.length;
  const body = sheets
    .map(
      (s, i) =>
        `<section class="page" aria-label="${esc(s.title)}"><div class="inner">${s.html}</div><footer class="foot"><span>Halvarre guidelines · v${KIT_VERSION}</span><span>${esc(FICTIONAL_LINE)}</span><span>${String(i + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span></footer></section>`,
    )
    .join("");

  const css = `
.hvg{--ink:${p.ink};--ink2:${p.ink2};--paper:${p.paper};--line:${p.line};--accent:${p.accent};color:var(--ink);font-family:${f.serif};}
.hvg .page{width:210mm;height:297mm;margin:0 auto 10mm;background:var(--paper);position:relative;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.25);break-after:page;page-break-after:always;}
.hvg .inner{position:absolute;inset:18mm 18mm 22mm;}
.hvg .page:last-child{break-after:auto;page-break-after:auto;}
.hvg p{margin:0 0 3.5mm;}
.hvg .foot{position:absolute;left:18mm;right:18mm;bottom:10mm;display:flex;justify-content:space-between;gap:6mm;white-space:nowrap;font:${cfg.lg} 6.2pt/1.2 ${f.sans};font-variation-settings:'wdth' ${cfg.lw};letter-spacing:${cfg.lt / 100}em;text-transform:uppercase;color:var(--ink2);border-top:.2mm solid var(--line);padding-top:2.5mm;}
.hvg h1{font-family:${f.display};font-weight:${cfg.dw};font-variation-settings:${f.displayVar};font-size:30pt;line-height:1.05;margin:10mm 0 4mm;}
.hvg h2{font-family:${f.display};font-weight:${cfg.dw};font-variation-settings:${f.displayVar};font-size:24pt;line-height:1.05;margin:0 0 8mm;}
.hvg h3{font:${cfg.lg} 8pt/1.2 ${f.sans};font-variation-settings:'wdth' ${cfg.lw};letter-spacing:${cfg.lt / 100}em;text-transform:uppercase;margin:8mm 0 3mm;color:var(--ink2);}
.hvg p,.hvg li,.hvg td,.hvg th,.hvg dd,.hvg dt{font-size:10pt;line-height:1.45;}
.hvg .big{font-family:${f.display};font-weight:${cfg.dw};font-size:17pt;line-height:1.25;max-width:150mm;}
.hvg .lede{font-size:13pt;max-width:120mm;}
.hvg .cover{display:flex;flex-direction:column;height:257mm;}
.hvg .cover-wm{margin-top:auto;}
.hvg .meta{display:grid;grid-template-columns:26mm 1fr;gap:2mm 4mm;margin:8mm 0 0;border-top:.2mm solid var(--line);padding-top:4mm;}
.hvg .meta dt,.hvg th{font:${cfg.lg} 7.5pt/1.4 ${f.sans};font-variation-settings:'wdth' ${cfg.lw};letter-spacing:${cfg.lt / 100}em;text-transform:uppercase;color:var(--ink2);text-align:left;}
.hvg .meta dd{margin:0;}
.hvg .rules{padding-left:0;list-style:none;}.hvg .rules li{border-top:.2mm solid var(--line);padding:2mm 0;}
.hvg .lines{padding:0;list-style:none;}.hvg .lines li{font-family:${f.display};font-weight:${cfg.dw};font-size:15pt;line-height:1.25;padding:2mm 0;border-top:.2mm solid var(--line);}
.hvg .pair{display:grid;grid-template-columns:1fr 1fr;gap:6mm;margin-bottom:6mm;align-items:start;}
.hvg .pair svg{width:84mm;height:auto;display:block;}
.hvg .tile{display:flex;align-items:center;justify-content:center;height:44mm;outline:.2mm solid var(--line);}
.hvg .tile svg{width:auto;max-width:68mm;height:auto;}
.hvg .swatches{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm 5mm;}
.hvg .sw{display:grid;gap:.6mm;font-size:8pt;}
.hvg .sw span{display:block;height:20mm;outline:.2mm solid var(--line);margin-bottom:1.5mm;}
.hvg .sw em{font-style:normal;color:var(--ink2);}
.hvg code{font-family:ui-monospace,Menlo,monospace;font-size:7.5pt;}
.hvg table{width:174mm;border-collapse:collapse;margin-top:2mm;}
.hvg td,.hvg th{border-top:.2mm solid var(--line);padding:1.6mm 2mm 1.6mm 0;vertical-align:top;}
.hvg .spec-d{font-size:34pt;line-height:1.05;margin:0 0 4mm;}
.hvg .spec-l{font-size:10pt;text-transform:uppercase;margin:0 0 6mm;}
.hvg .grid2{display:grid;grid-template-columns:82mm 1fr;gap:8mm;}
.hvg .zones{padding-left:5mm;}.hvg .zones li{margin-bottom:2mm;}
.hvg .die svg{width:auto;max-width:174mm;height:auto;max-height:112mm;display:block;margin:0 auto 4mm;}
.hvg .shelf svg{width:120mm;height:auto;display:block;}
.hvg .note{color:var(--ink2);font-size:8.5pt;}
@page{size:A4;margin:0;}
@media print{.hvg .page{margin:0;box-shadow:none;}.hvg-toolbar{display:none !important;}html,body,.labs-root{background:#fff !important;}}
`;
  return { css, body, pages: total };
}

export function guidelinesHtml(cfg: KitConfig): string {
  const { css, body } = guidelinesParts(cfg, "file");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Halvarre identity guidelines · ${esc(FICTIONAL_LINE)}</title>
<style>body{margin:0;background:#d9d9d6;padding:10mm 0;}${css}</style></head>
<body><main class="hvg">${body}</main></body></html>
`;
}
