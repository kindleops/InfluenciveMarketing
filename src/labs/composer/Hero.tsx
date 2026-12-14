"use client";

/*
 * Ascervon Composer · live renderer · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Renders a validated composition with the shipped components, using the same
 * stylesheet, tokens and markup as the exported source (./export). Only the
 * parts in the composition are mounted, so an unused GPU background never
 * runs. Preview-only differences: the headline is an h2 (the page already
 * has its h1), the navigation has a distinct landmark name, `still` forces
 * every part's reduced-motion state, and `fonts` mirrors the export's font
 * choice (Labs serves Archivo and Newsreader locally; "system" leaves them
 * out, as the system-font export does).
 */

import type { CSSProperties } from "react";
import { CausticField } from "@/labs/ui/caustic-field/CausticField";
import { MegaMenu, type MegaSection } from "@/labs/ui/mega-menu/MegaMenu";
import { OpticalGlass, type GlassResolution } from "@/labs/ui/optical-glass/OpticalGlass";
import { WidthAxisHeadline } from "@/labs/ui/width-axis-headline/WidthAxisHeadline";
import { longestWordEm, NAV_SECTIONS, SLOTS, type Props, type SlotId } from "./registry";
import { finalProps, groundOf, type Composition } from "./schema";
import { SECTION_CSS } from "./section-css";
import { deriveTokens, tokenVars } from "./tokens";

const SECTIONS = NAV_SECTIONS as unknown as MegaSection[];

export type FontSource = "google" | "system";

export type HeroProps = {
  doc: Composition;
  /** Force the reduced-motion state of every part. */
  still?: boolean;
  /** Change to replay the headline's entry. */
  replayKey?: number;
  /** Minimum height, CSS length (the stage passes its frame height). */
  minHeight?: string;
  /** Landmark name for the composed navigation. */
  navLabel?: string;
  /** Which fonts the export will load; the preview shows the same. */
  fonts?: FontSource;
  /** Reports the glass tier this browser draws (refract, frost or solid). */
  onGlassResolve?: (r: GlassResolution) => void;
};

export function Hero({ doc, still = false, replayKey = 0, minHeight, navLabel = "Composed section", fonts = "google", onGlassResolve }: HeroProps) {
  const ground = groundOf(doc);
  const tokens = deriveTokens(doc.tokens.pair, doc.tokens.accent, doc.tokens.width, ground);
  const p = Object.fromEntries(SLOTS.map((s) => [s.id, finalProps(s.id, doc.parts[s.id])])) as Record<SlotId, Props>;
  const type = (s: SlotId) => doc.parts[s].type;
  const style = {
    ...tokenVars(tokens),
    ...(fonts === "google" ? { "--ac-archivo": "var(--l-archivo)", "--ac-serif": "var(--l-newsreader)" } : {}),
    ...(minHeight ? { "--ac-min-h": minHeight } : {}),
  } as CSSProperties;
  const texture = type("background") !== "caustic" ? String(p.background.texture ?? "none") : "none";
  const g = p.glass;
  const h = p.headline;
  const inverted = g.tone === "ink";

  return (
    <section
      className="ac-hero"
      data-background={type("background")}
      data-layout={type("layout")}
      data-ground={ground}
      data-texture={texture !== "none" ? texture : undefined}
      data-face={doc.tokens.face !== "archivo" ? doc.tokens.face : undefined}
      style={style}
      data-slot="section"
    >
      <style>{SECTION_CSS}</style>
      {type("background") === "caustic" ? (
        <CausticField
          ink={tokens.ground}
          light={p.background.light === "accent" ? tokens.accent : tokens.ink}
          intensity={p.background.intensity as number}
          focus={p.background.focus as number}
          speed={p.background.speed as number}
          seed={p.background.seed as number}
          still={still}
        />
      ) : null}
      {texture !== "none" ? <div className="ac-texture" aria-hidden="true" /> : null}
      {type("navigation") === "mega-menu" ? (
        <header className="ac-nav" data-slot="navigation">
          <MegaMenu
            label={navLabel}
            brand={
              <a href="#top" className="ac-brand">
                {String(p.navigation.brand)}
              </a>
            }
            sections={SECTIONS}
            renderPreview={(link) => <p className="ac-preview">{link.note ?? link.label}</p>}
            utilities={
              <a href="#contact" className="ac-util">
                Contact
              </a>
            }
          />
        </header>
      ) : null}
      <div className="ac-body">
        <div
          className="ac-copy"
          data-size={String(h.size)}
          data-case={String(h.case)}
          data-slot="headline"
          style={
            {
              "--ac-lead": h.leading as number,
              "--ac-track": `${h.tracking as number}em`,
              "--ac-word": longestWordEm(String(h.text), h.toWidth as number, h.toWeight as number, h.tracking as number),
            } as CSSProperties
          }
        >
          <WidthAxisHeadline
            key={`${h.text}|${h.motion}`}
            as="h2"
            className="ac-head"
            text={String(h.text)}
            from={{ width: h.fromWidth as number, weight: h.fromWeight as number }}
            to={{ width: h.toWidth as number, weight: h.toWeight as number }}
            trigger={h.motion as "enter" | "pointer" | "none"}
            replayKey={replayKey}
            forceReducedMotion={still}
          />
        </div>
        {type("glass") === "optical" ? (
          <OpticalGlass
            className="ac-glass"
            tint={inverted ? tokens.ink : tokens.ground}
            ink={inverted ? tokens.ground : tokens.ink}
            opacity={0.22}
            refraction={g.refraction as number}
            blur={g.blur as number}
            bezel={g.bezel as number}
            dispersion={g.dispersion as number}
            thickness={g.thickness as number}
            profile={g.profile as "convex" | "squircle" | "chamfer"}
            radius={g.radius as number}
            sheen={g.sheen as number}
            forceReducedMotion={still}
            onResolve={onGlassResolve}
            data-slot="glass"
          >
            {String(g.line) ? <p className="ac-line">{String(g.line)}</p> : null}
            {g.button ? (
              <a className="ac-cta" href={String(g.href)}>
                {String(g.label)}
                <span aria-hidden="true">→</span>
              </a>
            ) : null}
          </OpticalGlass>
        ) : null}
      </div>
    </section>
  );
}
