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

.ac-hero[data-texture="rules"]::before,
.ac-hero[data-texture="grid"]::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: repeating-linear-gradient(180deg, var(--ac-line) 0 1px, transparent 1px 30px);
  -webkit-mask-image: linear-gradient(170deg, #000, transparent);
  mask-image: linear-gradient(170deg, #000, transparent);
}

.ac-hero[data-texture="grid"]::before {
  background:
    repeating-linear-gradient(180deg, var(--ac-line) 0 1px, transparent 1px 60px),
    repeating-linear-gradient(90deg, var(--ac-line) 0 1px, transparent 1px 60px);
}

/* Over the caustic field, a scrim of the ground rises behind the copy and a
   veil sits behind the navigation, so the brightest lines never run
   directly under text. */
.ac-hero[data-background="caustic"] .ac-body {
  background: linear-gradient(to top, var(--ac-ground) 60px, transparent 540px);
}

.ac-hero[data-background="caustic"][data-layout="centre"] .ac-body {
  background: radial-gradient(ellipse 860px 480px at center, var(--ac-veil), transparent);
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
  padding: 0 clamp(20px, 5cqi, 72px);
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
  padding: clamp(40px, 9cqi, 128px) clamp(20px, 5cqi, 72px) clamp(32px, 6cqi, 88px);
}

.ac-copy {
  --ac-head-k: 1;
  min-inline-size: 0;
}

.ac-head {
  font-size: calc(clamp(46px, 10cqi, 164px) * var(--ac-head-k));
  font-weight: 760;
  line-height: 0.9;
  letter-spacing: -0.035em;
  text-wrap: balance;
  max-inline-size: 11em;
}

.ac-copy[data-size="m"] .ac-head {
  font-size: calc(clamp(38px, 7cqi, 112px) * var(--ac-head-k));
}

.ac-copy[data-size="xl"] .ac-head {
  font-size: calc(clamp(52px, 13cqi, 216px) * var(--ac-head-k));
}

.ac-glass {
  max-inline-size: 31rem;
  display: grid;
  justify-items: start;
  gap: 20px;
}

.ac-line {
  margin: 0;
  font-size: 17px;
  line-height: 1.5;
  text-wrap: pretty;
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

.ac-cta:focus-visible {
  outline: 2px solid var(--ac-ink);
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

@container (min-width: 880px) {
  .ac-hero[data-layout="split"] .ac-body {
    grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.7fr);
    align-items: end;
    column-gap: clamp(32px, 5cqi, 96px);
  }

  .ac-hero[data-layout="split"] .ac-copy {
    --ac-head-k: 0.8;
  }

  .ac-hero[data-layout="split"] .ac-glass {
    justify-self: end;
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
}
`;
