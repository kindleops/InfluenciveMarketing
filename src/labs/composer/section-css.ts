/*
 * Ascervon Composer · section stylesheet · MIT licence · Copyright (c) 2026 Ascervon
 *
 * One static stylesheet, shared verbatim by the live preview and every
 * exported file, so what you see is what you copy. It contains no visitor
 * values: tokens arrive as custom properties on the section's style, which
 * React sets as properties (never as markup). Layout responds to the
 * section's own width through container queries, so the preview stage and
 * a real page behave alike. Every class is prefixed "ac-".
 */

export const SECTION_CSS = `.ac-hero {
  --ac-font: var(--ac-archivo, ui-sans-serif, system-ui, sans-serif);
  --ac-text-font: var(--ac-font);
  --ac-gutter: clamp(20px, 5cqi, 72px);
  --a-display-font: var(--ac-font);
  --a-font: var(--ac-font);
  --a-ink: var(--ac-ink);
  --a-ink-2: var(--ac-ink-2);
  --a-field: var(--ac-ground);
  --a-line: var(--ac-line);
  --a-accent: var(--ac-accent);
  --a-glass-pad: 26px;
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  min-block-size: var(--ac-min-h, 100svh);
  overflow: clip;
  container-type: inline-size;
  color: var(--ac-ink);
  background: radial-gradient(ellipse 980px 720px at 0 0, var(--ac-glow), transparent), var(--ac-ground);
  font-family: var(--ac-font);
  font-variation-settings: "wdth" var(--ac-wdth, 100);
}

.ac-hero[data-face="newsreader"] {
  --ac-text-font: var(--ac-serif, "Iowan Old Style", Georgia, serif);
}

/* Textures: drawn in CSS on solid grounds, so the glass has something to bend. */
.ac-texture,
.ac-texture::before,
.ac-texture::after {
  position: absolute;
  pointer-events: none;
}

.ac-texture {
  inset: 0;
  z-index: 0;
}

.ac-texture::before,
.ac-texture::after {
  content: "";
}

.ac-hero[data-texture="rules"] .ac-texture {
  background: repeating-linear-gradient(180deg, var(--ac-line) 0 1px, transparent 1px 30px);
  -webkit-mask-image: linear-gradient(170deg, #000 30%, rgb(0 0 0 / 0.5));
  mask-image: linear-gradient(170deg, #000 30%, rgb(0 0 0 / 0.5));
}

.ac-hero[data-texture="grid"] .ac-texture {
  background:
    repeating-linear-gradient(180deg, var(--ac-line) 0 1px, transparent 1px 60px),
    repeating-linear-gradient(90deg, var(--ac-line) 0 1px, transparent 1px 60px);
  -webkit-mask-image: linear-gradient(170deg, #000 30%, rgb(0 0 0 / 0.5));
  mask-image: linear-gradient(170deg, #000 30%, rgb(0 0 0 / 0.5));
}

/* Columns: twelve columns inside the gutters, and a faint 24 px baseline. */
.ac-hero[data-texture="columns"] .ac-texture {
  inset: 0 var(--ac-gutter);
  border-inline: 1px solid var(--ac-line);
  background: repeating-linear-gradient(90deg, transparent 0 calc((100cqi - 2 * var(--ac-gutter)) / 12 - 1px), var(--ac-line) 0 calc((100cqi - 2 * var(--ac-gutter)) / 12));
}

.ac-hero[data-texture="columns"] .ac-texture::after {
  inset: 0;
  opacity: 0.55;
  background: repeating-linear-gradient(180deg, transparent 0 23px, var(--ac-line) 23px 24px);
}

/* Elevation: a facade drawn in hairlines, standing on a hatched ground line. */
.ac-hero[data-texture="elevation"] .ac-texture {
  background: linear-gradient(var(--ac-ink-2), var(--ac-ink-2)) 0 80% / 100% 1px no-repeat;
}

.ac-hero[data-texture="elevation"] .ac-texture::before {
  left: max(52cqi, 200px);
  right: var(--ac-gutter);
  top: 24%;
  bottom: 20%;
  border: 1px solid var(--ac-ink-2);
  border-bottom: 0;
  background:
    repeating-linear-gradient(90deg, transparent 0 calc(5cqi - 1px), var(--ac-line) 0 5cqi),
    repeating-linear-gradient(180deg, transparent 0 calc(9cqi - 1px), var(--ac-line) 0 9cqi);
}

.ac-hero[data-texture="elevation"] .ac-texture::after {
  left: 0;
  right: 0;
  top: 80%;
  height: 28px;
  background: repeating-linear-gradient(-45deg, var(--ac-line) 0 1px, transparent 1px 7px);
}

/* Halo: one ring of the accent, a bloom inside it and a floor line beneath. */
.ac-hero[data-texture="halo"] .ac-texture {
  background: radial-gradient(circle at 50% 46%, color-mix(in srgb, var(--ac-accent) 18%, transparent), transparent min(40cqi, 520px));
}

.ac-hero[data-texture="halo"] .ac-texture::before {
  left: 50%;
  top: 46%;
  inline-size: min(66cqi, 760px);
  aspect-ratio: 1;
  translate: -50% -50%;
  border-radius: 50%;
  background: conic-gradient(from 200deg, var(--ac-accent), var(--ac-ink) 90deg, var(--ac-accent) 180deg, transparent 230deg, transparent 290deg, var(--ac-accent));
  -webkit-mask-image: radial-gradient(closest-side, transparent calc(100% - 3px), #000 calc(100% - 2px));
  mask-image: radial-gradient(closest-side, transparent calc(100% - 3px), #000 calc(100% - 2px));
}

.ac-hero[data-texture="halo"] .ac-texture::after {
  left: 0;
  right: 0;
  top: calc(46% + min(33cqi, 380px));
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--ac-line) 20%, var(--ac-line) 80%, transparent);
}

/* Over the caustic field, a veil of the ground sits behind the headline and
   the navigation, so the brightest lines never run directly under text. The
   glass panel is left over the open field: it brings its own contrast floor,
   and the light bends through it. */
.ac-hero[data-background="caustic"] .ac-copy::before {
  content: "";
  position: absolute;
  inset: -22% -10%;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(farthest-side, var(--ac-veil) 55%, transparent);
}

.ac-hero[data-background="caustic"] .ac-nav {
  background: var(--ac-veil);
}

/* A lighter shadow under glass on a light ground. */
.ac-hero[data-ground="light"] {
  --a-glass-shadow: 0 26px 50px -34px rgb(24 22 18 / 0.4);
}

.ac-nav {
  position: relative;
  z-index: 3;
  padding: 0 var(--ac-gutter);
  border-block-end: 1px solid var(--ac-line);
}

.ac-brand {
  color: inherit;
  text-decoration: none;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.01em;
  font-variation-settings: "wdth" 125;
}

.ac-util {
  color: inherit;
  font-size: 14px;
  text-underline-offset: 4px;
}

.ac-preview {
  margin: 0;
  font-size: 22px;
  line-height: 1.2;
  font-weight: 620;
  font-variation-settings: "wdth" 112;
}

.ac-brand:focus-visible,
.ac-util:focus-visible {
  outline: 2px solid var(--ac-accent);
  outline-offset: 4px;
}

.ac-body {
  position: relative;
  z-index: 2;
  flex: 1 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: end;
  justify-items: start;
  gap: clamp(28px, 4cqi, 56px);
  padding: clamp(40px, 9cqi, 128px) var(--ac-gutter) clamp(32px, 6cqi, 88px);
}

.ac-copy {
  --ac-head-k: 1;
  --ac-head-size: clamp(46px, 10cqi, 164px);
  position: relative;
  min-inline-size: 0;
}

.ac-copy[data-size="m"] {
  --ac-head-size: clamp(38px, 7cqi, 112px);
}

.ac-copy[data-size="xl"] {
  --ac-head-size: clamp(52px, 13cqi, 216px);
}

/* The size is capped so the longest word (--ac-word, in em, written by the
   Composer) fits the headline's column: a long word steps the size down
   instead of running past the section's edges. */
.ac-head {
  font-size: min(calc(var(--ac-head-size) * var(--ac-head-k)), calc((100cqi - 2 * var(--ac-gutter)) * var(--ac-col, 1) / var(--ac-word, 1)));
  font-weight: 760;
  line-height: var(--ac-lead, 0.9);
  letter-spacing: var(--ac-track, -0.035em);
  text-wrap: balance;
  overflow-wrap: anywhere;
  max-inline-size: max(11em, calc(var(--ac-word, 0) * 1em));
}

.ac-copy[data-case="upper"] .ac-head {
  text-transform: uppercase;
}

.ac-glass {
  max-inline-size: 31rem;
  display: grid;
  justify-items: start;
  gap: 20px;
}

.ac-line {
  margin: 0;
  font-family: var(--ac-text-font);
  font-size: 17px;
  line-height: 1.5;
  text-wrap: pretty;
}

.ac-hero[data-face="newsreader"] .ac-line {
  font-size: 19px;
  line-height: 1.42;
}

.ac-cta {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-block-size: 44px;
  padding: 11px 20px;
  border-radius: 2px;
  color: var(--ac-on-accent);
  background: var(--ac-accent);
  font-size: 15px;
  font-weight: 650;
  font-variation-settings: "wdth" 104;
  text-decoration: none;
  transition: gap 240ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ac-cta:hover {
  gap: 18px;
}

/* The ring takes the glass's own text colour, which always contrasts with the panel. */
.ac-cta:focus-visible {
  outline: 2px solid var(--og-ink, var(--ac-ink));
  outline-offset: 3px;
}

.ac-hero[data-layout="centre"] .ac-body {
  align-content: center;
  justify-items: center;
  text-align: center;
}

.ac-hero[data-layout="centre"] .ac-head {
  margin-inline: auto;
}

.ac-hero[data-layout="centre"] .ac-glass {
  justify-items: center;
}

/* Editorial: the headline runs the full measure between a double rule and a
   hairline; the panel takes the last five of twelve columns. */
.ac-hero[data-layout="editorial"] .ac-body {
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: clamp(12px, 1.6cqi, 24px);
  align-content: space-between;
  padding-top: clamp(20px, 3cqi, 44px);
}

.ac-hero[data-layout="editorial"] .ac-copy {
  grid-column: 1 / -1;
  justify-self: stretch;
  padding-block: clamp(12px, 1.6cqi, 22px) clamp(18px, 2.4cqi, 34px);
  border-block-start: 5px double var(--ac-ink);
  border-block-end: 1px solid var(--ac-ink);
}

.ac-hero[data-layout="editorial"] .ac-head {
  max-inline-size: none;
}

.ac-hero[data-layout="editorial"] .ac-glass {
  grid-column: 1 / -1;
  justify-self: stretch;
  max-inline-size: none;
}

/* Overlap: everything on the centre line; the glass rises over the foot of
   the headline, so its last line is seen through the panel and bent at the
   edge. */
.ac-hero[data-layout="overlap"] .ac-body {
  align-content: center;
  justify-items: center;
  row-gap: 0;
  text-align: center;
}

.ac-hero[data-layout="overlap"] .ac-head {
  margin-inline: auto;
  max-inline-size: 12em;
}

.ac-hero[data-layout="overlap"] .ac-glass {
  position: relative;
  z-index: 1;
  margin-block-start: calc(clamp(46px, 10cqi, 164px) * -0.42);
  justify-items: center;
  max-inline-size: 34rem;
}

.ac-hero[data-layout="overlap"] .ac-copy[data-size="m"] + .ac-glass {
  margin-block-start: calc(clamp(38px, 7cqi, 112px) * -0.42);
}

.ac-hero[data-layout="overlap"] .ac-copy[data-size="xl"] + .ac-glass {
  margin-block-start: calc(clamp(52px, 13cqi, 216px) * -0.42);
}

@container (min-width: 880px) {
  .ac-hero[data-layout="split"] .ac-body {
    grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.7fr);
    align-items: end;
    column-gap: clamp(32px, 5cqi, 96px);
  }

  .ac-hero[data-layout="split"] .ac-copy {
    --ac-head-k: 0.8;
    --ac-col: 0.6;
  }

  .ac-hero[data-layout="split"] .ac-glass {
    justify-self: end;
  }

  .ac-hero[data-layout="editorial"] .ac-glass {
    grid-column: 8 / -1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ac-cta {
    transition: none;
  }
}

@media (forced-colors: active) {
  .ac-cta {
    border: 1px solid ButtonText;
  }

  .ac-texture {
    display: none;
  }
}
`;
