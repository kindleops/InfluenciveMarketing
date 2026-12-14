"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { FontSource } from "@/labs/composer/Hero";
import { longestWordEm } from "@/labs/composer/registry";
import { finalProps, groundOf, type Composition } from "@/labs/composer/schema";
import { deriveTokens, tokenVars } from "@/labs/composer/tokens";

/* Measures the headline as it will be set at each device width, so the
   Checks list can say where a word would be cut off. Three hidden copies of
   the section's type, with the same stylesheet, tokens and fonts as the
   preview (the stylesheet is already on the page through the preview), each
   at its device's logical width. Words are measured at their final width and
   weight, which is the box the width-axis headline reserves for them. */

export const PROBE_WIDTHS = [
  { v: "desktop", label: "desktop", w: 1280 },
  { v: "tablet", label: "tablet", w: 834 },
  { v: "phone", label: "phone", w: 390 },
] as const;

export type Clipped = { device: string; words: string[] }[];

export function HeadlineProbe({ doc, fonts, onMeasure }: { doc: Composition; fonts: FontSource; onMeasure: (c: Clipped) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const report = useRef(onMeasure);
  useEffect(() => {
    report.current = onMeasure;
  });

  const h = finalProps("headline", doc.parts.headline);
  const ground = groundOf(doc);
  const tokens = deriveTokens(doc.tokens.pair, doc.tokens.accent, doc.tokens.width, ground);
  const words = String(h.text).split(/\s+/).filter(Boolean);
  const glass = doc.parts.glass.type === "optical";

  useEffect(() => {
    let alive = true;
    const measure = () => {
      const root = ref.current;
      if (!alive || !root) return;
      const out: Clipped = [];
      root.querySelectorAll<HTMLElement>("[data-probe]").forEach((section) => {
        const s = section.getBoundingClientRect();
        const cut = [...section.querySelectorAll<HTMLElement>("[data-word]")]
          .filter((w) => {
            const r = w.getBoundingClientRect();
            return r.left < s.left - 0.5 || r.right > s.right + 0.5;
          })
          .map((w) => w.textContent ?? "");
        if (cut.length) out.push({ device: section.dataset.probe ?? "", words: cut });
      });
      report.current(out);
    };
    const raf = requestAnimationFrame(measure);
    document.fonts?.ready.then(() => requestAnimationFrame(measure));
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [doc, fonts]);

  const vars = {
    ...tokenVars(tokens),
    ...(fonts === "google" ? { "--ac-archivo": "var(--l-archivo)", "--ac-serif": "var(--l-newsreader)" } : {}),
    "--ac-min-h": "0px",
  } as CSSProperties;
  const copyVars = {
    "--ac-lead": h.leading as number,
    "--ac-track": `${h.tracking as number}em`,
    "--ac-word": longestWordEm(String(h.text), h.toWidth as number, h.toWeight as number, h.tracking as number),
  } as CSSProperties;
  const axes = { fontVariationSettings: `"wdth" ${h.toWidth}, "wght" ${h.toWeight}` };

  return (
    <div ref={ref} aria-hidden="true" inert style={{ position: "fixed", left: -20000, top: 0, visibility: "hidden", pointerEvents: "none", contain: "layout" }}>
      {PROBE_WIDTHS.map((d) => (
        <section key={d.v} className="ac-hero" data-probe={d.label} data-layout={doc.parts.layout.type} data-ground={ground} style={{ ...vars, width: d.w }}>
          <div className="ac-body">
            <div className="ac-copy" data-size={String(h.size)} data-case={String(h.case)} style={copyVars}>
              <div className="ac-head">
                {words.map((w, i) => (
                  <span key={i}>
                    <span data-word="" style={{ ...axes, display: "inline-block", whiteSpace: "nowrap" }}>
                      {w}
                    </span>{" "}
                  </span>
                ))}
              </div>
            </div>
            {glass ? <div className="ac-glass" /> : null}
          </div>
        </section>
      ))}
    </div>
  );
}
