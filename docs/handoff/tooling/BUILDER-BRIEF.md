# Stage 3 builder brief (shared by all six flagship builders)

You are one of six senior creative technologists, each building one flagship prototype
for Ascervon (an engineering, AI and growth firm: BUILD. AUTOMATE. GROW.). The founder
reviewed a full audit (average creative score 54/100) and authorised six prototypes. They
want a DRAMATICALLY higher standard: more expensive, cinematic, immersive, interactive,
visually sophisticated, original, technically credible and memorable. Restraint is one tool,
not the philosophy. Do not confuse minimalism with luxury, or technical documents with
cinematic experiences.

## Read first
- `docs/creative-phase-ii/AUDIT.md` (what is wrong today) and the founder amendments below.
- `docs/creative-phase-ii/CREATIVE-DIRECTION.md` and `PRODUCT-WORLDS.md` are the v1 direction;
  the founder AMENDED them (below wins where they differ).
- `AGENTS.md`: this is Next.js 16 (App Router, React 19). Read the relevant guide in
  `node_modules/next/dist/docs/` before using an unfamiliar Next API.
- Current page you replace (look at it running): see your flagship brief.
- Audit captures of the current page: `/tmp/claude-0/s/113331520387/scratchpad/p2/shots/<slug>__desktop.top.jpg`,
  `seg/<slug>__desktop/NN.jpg`, and pod scorecards in `p2/score/*.json` (search your route).

## Founder amendments (binding)
- Six complementary visual WORLDS share Ascervon's identity without sharing compositions:
  Engineering (architectural precision, authentic dev environments, instruments, interactive
  system construction); Intelligence (immersive orchestration, spatial environments, connected
  systems, sophisticated operational interfaces); Luxury (exceptional editorial typography,
  cinematic imagery, architectural materials, lighting, restrained elegance); Creative
  (expressive type, original assets, dimensional compositions, motion); Commercial (premium
  product interfaces, clear outcomes, believable operational environments); Editorial.
- The "working set" (drawing sheets, leader lines, schedules) is ONE component, not the
  universal composition. Not for luxury, creative, AI intelligence, commerce or portfolio.
- Typography: explore Archivo (variable width 62–125 + weight; CSS var `--s3-sans`) and the
  alternative Schibsted Grotesk (`--s3-grotesk`), Newsreader (`--s3-serif`, optical sizes),
  IBM Plex Mono (`--s3-mono`, machine text ONLY: code, hashes, timestamps, units, never
  eyebrows/buttons/decoration). Monumental display type, architectural letterforms, luxury
  editorial type, exceptional optical spacing, variation by subject. BANNED: the italic-serif
  accent line, white-to-grey gradient headlines, and inventing a new repetitive formula.
- Colour: corporate accent is ultramarine / electric cobalt (`--s3-accent`), provisional,
  aligned with the identity engagement (black chrome, titanium, electric cobalt). Vermilion
  only for technical alarms/revision marks/meaningful states; signal green for operational
  health. Product worlds and industries develop their OWN palettes; do not force the
  corporate accent everywhere.
- Materials: obsidian, black chrome, titanium, platinum, optical crystal, liquid glass,
  architectural white, paper, precision-machined metal, controlled illumination, physically
  convincing reflections, real dimensionality. BANNED: repetitive frosted-glass cards and
  generic blur containers (sophisticated optical glass IS allowed). Use the right technology:
  SVG, Canvas, WebGL/three.js (installed: `three@0.181.2`), procedural graphics, CSS, or
  pre-rendered media you generate yourself. The visual result matters more than the method.
- Motion: individually choreographed. Explore architectural assembly, system activation,
  interface construction, spatial transformation, camera movement, material transitions,
  optical refraction, synchronized application behaviour, product reveals, meaningful
  scroll-linked storytelling, interactive responses, controlled type animation. Every motion
  serves a purpose. BANNED: repetitive fade-up on every block, decorative motion instead of
  composition, scroll hijacking, smooth-scroll libraries that take over touch scroll.
  Content must be visible and usable WITHOUT animation (server-rendered, readable at load,
  nothing waiting for a scroll trigger to become visible). Support prefers-reduced-motion.
- Lower page: no shared template. No six glass icon cards, glowing steppers, empty measure
  bars, generic charts, marquees, duplicate CTA blocks. Length follows the subject; the
  direction set at the top continues to the very end of the page.
- Demonstrations: each must look like an exceptional product engineered by a different
  specialist team: its own interface architecture, identity, interaction model, layout,
  hierarchy, controls, sequence, mobile experience and motion. Open in a meaningful,
  visually POPULATED state (never an empty editor or a table of dashes). Synthetic data,
  coherent simulation. Removed everywhere: traffic-light window dots, `name / path`
  breadcrumb chrome, "Step N of M" pills, shared scenario rail, shared tab bars.
- Internal working names (Traceline, Foreman, Crawl, Gridmap, etc.) stay internal. Public
  copy uses plain service language.

## Hard content rules (repository policy; a test enforces some)
- Never fabricate metrics, clients, testimonials, prices or results. No invented customer
  numbers, no "we've helped", no upward hockey-stick charts. Synthetic demo data is fine if
  plainly labelled ("Simulated", "Example data", "Fictional property").
- Banned copy: the characters "%" and the word "percent" in visible prose (use "in ten", a
  fraction, or a ratio instead; inside synthetic UI data, prefer ratios or bars with labels);
  "3x"; "guarantee"; trusted by, award-winning, industry-leading, best-in-class, world-class,
  cutting-edge, state-of-the-art, revolutionize, game-changing, our clients, we've helped,
  proven results, track record, studies show, according to. Also avoid "unlock", "leverage",
  "supercharge", "seamless".
- No prices or margin values. No real people's names. No secrets, no internal file paths
  or environment variable names in visible copy.
- Brand name in copy: "Ascervon". Do not draw a final logo: use the wordmark text "Ascervon"
  set in type (the identity engagement owns the mark).

## Where you may write (strict)
- `src/app/preview/<your-slug>/` (page.tsx, CSS modules, route-local files)
- `src/components/stage3/<your-slug>/` (components, engines, data, shaders)
- `public/stage3/<your-slug>/` (assets you generate: images, posters, video; keep total
  under ~6 MB; AVIF/WebP/JPEG; video H.264 MP4 with poster, muted, playsinline)
- The HOME builder alone also owns `src/components/stage3/nav/` and
  `src/components/stage3/footer/` (keep the exported names and props of the placeholders).
- Do NOT edit anything else: no existing site components, no `src/styles`, no root layout,
  no package.json (ask the lead in your final report if you truly need a dependency), no
  `src/components/stage3/tokens.css` or `fonts.ts` (read-only shared tokens; you may define
  your own variables in your own CSS modules).
- You may READ and import from existing code (e.g. demo engines in
  `src/components/demo/demos/*.tsx`, content in `src/content/**`), but prefer copying the
  pure data/logic you need into your own directory so you never change shared files.

## Page skeleton
- `src/app/preview/<slug>/page.tsx` renders your flagship. Use `<Stage3Nav tone=… current=…/>`
  from `@/components/stage3/nav` and `<Stage3Footer tone=…/>` from
  `@/components/stage3/footer` (home builder is redesigning them; render whatever they are).
- Export `metadata = { title: "<Flagship name>" }`.
- Client components (`"use client"`) for interactive parts; keep the server-rendered HTML
  meaningful (headings, copy, populated UI states) so content is visible without JS.
- three.js: import it only inside client components loaded with `next/dynamic` (ssr: false)
  or a dynamic `import("three")` in an effect, so it never weighs on other routes. Always
  render a poster/fallback (CSS/SVG/image) first, fade the canvas in, pause when off screen
  (IntersectionObserver) and when the tab is hidden, cap devicePixelRatio at 1.75, handle a
  missing WebGL context gracefully, and give canvases an accessible label.
- No external network requests at runtime (CSP is self-only): no CDNs, no remote images,
  no Google Fonts. Everything is self-hosted.

## Mobile
Recompose for 360, 390, 430 and 768 px, not shrink. Touch equivalents for every hover.
No horizontal page overflow. Type re-set for phone (display 40–60 px). Demos get a phone
composition of their own.

## Verify (you must actually look)
A shared dev server is ALREADY running at http://localhost:3600 (Turbopack, hot reload,
`STAGE3_PREVIEW=on`). Do not start another server, do not run `next build`, do not commit.
Your page: `http://localhost:3600/preview/<slug>`. First compile of a route can take a
minute; wait for it.

Take screenshots with Playwright (Chromium is pre-installed; `require('playwright')` works
from any directory; launch with
`chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })`
so WebGL renders headless). Save them under
`/tmp/claude-0/s/113331520387/scratchpad/p2/stage3/<slug>/shots/`. Capture 1440×900 and
390×844 first viewports, a full-page capture, and states after your key interactions.
Open and LOOK at every screenshot. Critique it like an executive creative director, as
harshly as the audit did, and iterate. At least three full build → look → critique → fix
rounds. Check the browser console for errors.

Static checks, limited to your files (others are editing in parallel):
- `npx tsc --noEmit -p . 2>&1 | grep -E "preview/<slug>|stage3/<slug>"` must print nothing.
- `npx eslint src/app/preview/<slug> src/components/stage3/<slug>` must be clean.
- `grep -rnE '%|percent|3x|guarantee' src/app/preview/<slug> src/components/stage3/<slug>`:
  inspect every hit in visible copy (CSS values like `100%` are fine).

## Final report (your last message)
Concise: what you built (concept, sections, interactions, technologies), the route,
the screenshot paths of your best final captures (desktop, phone, full page, key states),
known gaps or risks, performance notes (JS weight of your route if you can tell, WebGL
fallbacks), and anything you need from the lead.
