# Creative standards (approved direction as amended 13 Dec 2026)

## Approved
- **Six worlds** sharing identity, not compositions: Engineering, Intelligence, Luxury,
  Creative, Commercial, Editorial (PHASE-II-DIRECTIVE §B02).
- **Working set** (sheets, leader lines, schedules, honest labels such as "Plate II ·
  fictional property · Example data") used where it fits: engineering, documentation,
  planning. It is not the universal composition.
- **Type** (exploration, to be decided in rendered flagships):
  - Archivo (variable width 62–125 plus weight), self-hosted as `src/fonts/archivo-latin-var.woff2`;
  - Schibsted Grotesk as the alternative;
  - Newsreader for editorial and luxury;
  - IBM Plex Mono for machine text only.

  In Stage 3 these are exposed as `--s3-sans`, `--s3-grotesk`, `--s3-serif` and `--s3-mono`
  (`src/components/stage3/tokens.css`).
- **Colour:**
  - ultramarine / electric cobalt as the provisional corporate accent (`--s3-accent`
    `#2f5bff`), aligned with the Lumen identity engagement (black chrome, titanium,
    electric cobalt);
  - vermilion for alarms and revision states, signal green for operational health;
  - each product world and industry has its own palette.
- **Materials:** obsidian, black chrome, titanium, platinum, optical crystal, liquid glass,
  architectural white, paper, machined metal, controlled lighting, real reflections and
  dimensionality.
- **Motion:** individually choreographed and purposeful. Scroll-linked storytelling is
  allowed without hijacking. Reduced-motion support. Content visible at load.
- **Product worlds:** nineteen distinct products (see `docs/creative-phase-ii/PRODUCT-WORLDS.md`
  for verbs, primitives, layouts and phone compositions). Keep each demo's deterministic
  engine; remove the shared chrome; open populated. Working names (Traceline, Foreman,
  Crawl…) stay internal.

## Rejected or retired (do not reintroduce)
- **The AI-startup hero kit:** announcement pill, centred tight headline, purple or blue
  radial glow, tilted dashboard.
- **Typographic tics:**
  - the italic-serif accent line ("So should the service.");
  - white-to-grey two-tone or gradient headlines;
  - "X. Not Y." headline formulas;
  - tracked monospace eyebrows, with mono used as decoration.
- **The shared lower template:**
  - six glass icon cards with the same icons;
  - glowing numbered steppers;
  - "what we measure" panels with empty bars;
  - gradient CTA cards;
  - the rising-chart pre-footer;
  - marquees;
  - related-card walls;
  - duplicate CTA blocks.
- **Shared demo chrome:**
  - traffic-light window dots and the `name / path` breadcrumb;
  - "Step N of M" pills and the scenario rail;
  - shared tab bars and the playback footer;
  - the "TRY IT" block;
  - the "SEE THE WORK" eyebrow.
- **Surfaces and motion:**
  - frosted glass cards and blur containers as default surfaces;
  - fade-up on every block;
  - hidden-until-scroll content;
  - looping fake cursors as the only proof.
- **Charts and claims:** fake upward charts, KPI tiles with invented figures, and
  "variant doubles control" style claims.
- **Overcorrections the founder rejected:**
  - sterile Swiss editorial everywhere;
  - architectural white sheets everywhere;
  - static engineering documents as heroes;
  - one-cinematic-moment-per-page limits;
  - a three-section lower-page limit.

## Zero-AI-slop checklist (apply to every page)
- One governing idea per page; real product shown at legible scale.
- Labels carry real metadata (index, date, unit, status), never "WHY US".
- No repeated section pattern across pages; length follows the subject.
- No two demos share a primary interface primitive.
- Every claim is checkable; synthetic data is labelled. No invented metrics, clients,
  testimonials, prices or results.
- **Banned copy:**
  - "%" or "percent" in site prose;
  - "3x";
  - "guarantee" (except when refusing);
  - trusted by, award-winning, industry-leading, best-in-class, world-class, cutting-edge,
    state-of-the-art, revolutionize, game-changing, our clients, we've helped, proven
    results, track record, studies show, according to;
  - also avoid unlock, leverage, supercharge, seamless.
- **Mobile is recomposed, not shrunk:** 360, 390, 430 and 768.

## Engineering guardrails
- Keep lab LCP under about 2 s, CLS 0, and JS per route at or below about 255 KB on
  non-WebGL routes.
- three.js loads only lazily, with posters and fallbacks, offscreen pause and a DPR cap.
- Static CSP on public pages and nonce CSP on private ones: no CDNs and no remote assets at
  runtime.
- The brand-consistency, banned-copy and e2e suites must stay green.

## Identity boundary
- The definitive logo comes from the separate **Lumen** identity engagement ("Ray" and
  "Axis" directions; black chrome, titanium, electric cobalt).
- Until it is approved:
  - set the wordmark as type ("Ascervon");
  - keep the accent as one replaceable token;
  - follow `docs/phase-x/BRAND-MIGRATION.md` for the asset swap (`BRAND_MIGRATION_APPROVED=yes`).
- No trademark-clearance claims.
