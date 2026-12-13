# Labs builder brief (Founding Collection)

For anyone building a Labs resource, human or agent. Read this first, then:

- `AGENTS.md`: this Next.js (16) differs from your training data, so read
  `node_modules/next/dist/docs/` before using an unfamiliar API;
- `docs/labs/DECISIONS.md` and `docs/labs/12-ROADMAP.md` (what the founder approved);
- `docs/handoff/CREATIVE-STANDARDS.md` (Phase II direction, banned patterns and banned copy);
- `docs/labs/03-RESOURCE-ARCHITECTURE.md` §3 (division identities) and `docs/labs/09-COMPONENTS.md`.

**Reference implementation:**

- the component: `src/labs/ui/width-axis-headline/`;
- its page: `src/app/preview/labs/ui/width-axis-headline/`;
- the shared page template: `src/app/preview/labs/_site/ComponentPage.tsx`.

Copy their structure.

## Hard rules

1. **Never touch the Phase II flagships.** That means nothing under
   `src/components/stage3/` and nothing directly in `src/app/preview/`. Labs files
   live only in:
   - `src/labs/`
   - `src/app/preview/labs/`
   - `src/content/labs/`
   - `public/labs/`
2. **Shipped component source imports only** React, sibling files (`./x`) and
   `@/labs/lib/ascervon-*`. You may add a new lib file
   (`src/labs/lib/ascervon-<name>.ts`), but do not edit the existing ones. No npm
   dependencies in the Founding Collection. Every shipped file starts with a comment
   containing `MIT licence · Copyright (c) 2026 Ascervon`. The registry build refuses
   anything else.
3. **No copying.** Nothing from shadcn/ui, React Bits, Magic UI, Aceternity, 21st.dev,
   Shadertoy, the Book of Shaders or anyone else. Shaders are written from first
   principles, with a provenance comment naming the published techniques used.
4. **Banned copy**, in UI text, docs and comments:
   - the per-cent sign and the word "percent";
   - "3x" (any number followed by x);
   - "guarantee";
   - trusted by, award-winning, industry-leading, best-in-class, world-class,
     cutting-edge, state-of-the-art, revolutionize, game-changing, our clients,
     we've helped, proven results, track record, studies show, according to;
   - also avoid unlock, leverage, supercharge, seamless.

   Keep the per-cent sign out of CSS too where an alternative exists, because source is
   shown on the page. No fabricated metrics, users, testimonials or results. No real
   people's names. Fictional businesses are always labelled fictional. Synthetic data is
   labelled "Example data".
5. **Design.**
   - Follow the Phase II direction: obsidian, black chrome, optical glass, paper and
     titanium; Archivo (use its width axis), Newsreader, Schibsted Grotesk; Plex Mono
     for code and values only.
   - Square corners. Labels that carry real metadata.
   - Never use: generic card grids as the main composition, purple or blue glows,
     frosted-glass cards as default surfaces, marquees, announcement pills, gradient
     headlines, italic accent words, fake dashboards or invented charts.
   - Content is visible at load. Phones get their own composition at 390 px; don't just
     shrink the desktop.
   - Site tokens are in `src/app/preview/labs/_site/labs.css` (`--l-*`).
6. **Accessibility and motion.**
   - Native elements first. Full keyboard support. Visible focus.
   - Live regions only where they help.
   - Reduced motion is a designed still state, not "off". Show it in the demo.
   - WebGL goes through `@/labs/lib/ascervon-gpu` (poster first, paused off screen,
     one still frame under reduced motion).
7. **Shareable configurations.** Demo and tool settings live in the URL, using
   `useUrlState` from `_site/url-state.ts`. Nothing is stored on a server, and nothing
   is uploaded.
8. **Don't commit, push, deploy or publish.** Don't start or stop dev servers: one is
   already running at `http://localhost:3000` (Labs pages are under `/preview/labs/...`).

## Files for a component `<slug>`

```
src/labs/ui/<slug>/item.json            manifest (copy the width-axis-headline schema; collection "C0")
src/labs/ui/<slug>/<Component>.tsx      shipped
src/labs/ui/<slug>/<slug>.module.css    shipped (CSS custom properties --a-* for theming, with fallbacks)
src/labs/ui/<slug>/example.tsx          NOT shipped: default-export example used by the clean-app verifier;
                                        imports the component as "@/labs/ui/<slug>/<Component>"
src/app/preview/labs/ui/<slug>/page.tsx      uses ComponentPage with the generated registry JSON
src/app/preview/labs/ui/<slug>/Demo.tsx      live demo + real-time controls (+ reduced-motion state)
src/app/preview/labs/ui/<slug>/Tutorial.tsx  a short, genuinely useful tutorial (how it works, how to use it)
src/app/preview/labs/ui/<slug>/demo.module.css
```

The `meta` in `item.json` needs: `budget` (`jsKbGzipDeclared`, `gpu`,
`animationLibrary`), `accessibility`, `keyboard`, `reducedMotion`, `responsive`,
`browsers`, `theming` and, if relevant, `fonts`. Write them honestly, and only claim what
you have checked.

## Tools, playgrounds, kits and sites

- **Tools:**
  - `src/labs/tools/<slug>/item.json` (fields: name, title, description, collection
    `"C0"`, version, license, status, tags, href `/preview/labs/tools/<slug>`);
  - pure logic in `src/labs/tools/<slug>/*.ts`;
  - the page in `src/app/preview/labs/tools/<slug>/`, wrapped in
    `<LabsChrome division="tools">`.
- **Playgrounds:** the same pattern under `playgrounds`.
- **Kits:**
  - `src/labs/kits/<slug>/item.json` (`"fictional": true`);
  - assets in `public/labs/kits/<slug>/`;
  - pages in `src/app/preview/labs/kits/<slug>/`.
- **Sites:**
  - `src/labs/sites/<slug>/` holds the complete site source, which imports nothing from
    this repository (React and Next only);
  - the preview route is in `src/app/preview/labs/sites/<slug>/`.

After changing a manifest, run `node scripts/labs-registry.mjs`.

## Checks before you report

```bash
npx tsc --noEmit -p .
npx eslint src/labs src/app/preview/labs
node scripts/labs-registry.mjs --check
```

Load your pages at desktop 1440, phone 390 and reduced motion with Playwright: Node can
`require('playwright')` from the scratchpad directory, and the browsers are already
installed. Fix console errors and overflow, and look at your screenshots critically.
Don't run `scripts/labs-verify.mjs`; the lead runs it centrally because it resets a shared
clean app.

## Report

List:

- the files you created;
- design decisions;
- what you verified, and how;
- known gaps;
- screenshot paths.

Be honest about anything unfinished.
