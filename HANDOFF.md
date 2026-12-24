# HANDOFF — Ascervon identity (final) · 16 December 2026

> **24 December 2026: start with [`docs/handoff/WORKSTREAMS.md`](docs/handoff/WORKSTREAMS.md).** It says which branch to use and who owns which folders. The branch names and next steps below are out of date.

Read this first if you are a new Claude account or a new agent. It is self-contained: you do not need the previous conversation.

**The brand is locked.** The founder approved the final identity on 16 Dec 2026 and closed creative exploration. Do **not** start a Round IV, propose alternative marks, or redesign the symbol or wordmark. Work from here is execution only.

---

## 1. Final approved decisions

| Decision | Value |
|---|---|
| Primary symbol | **Lumen Ray**: a solid, flat-crowned A; one ray enters as a hairline inside the form and exits, widening, through the right edge; open portal beneath. |
| Primary wordmark | **Axis**: constructed extended capitals, broad-nib contrast (thin left / thick right diagonal in A, reversed in V). |
| Small-scale cut | **Axis Text**: same skeleton, heavier thin strokes. Used whenever Axis would fall under its minimum (the site switches below a 40 px symbol). |
| Corporate expression | Flat, one colour: ivory `#F4F5F7` on obsidian `#08090A`, obsidian on white, or pure black/white for single-colour production. |
| Cinematic expression (secondary) | Black metal, machined titanium, cobalt `#5B7CFF` light in the ray and portal. Campaign and motion only, never in place of the logo. |
| Division architecture | Branded house. **Ascervon Labs** = parent lockup + vertical rule + LABS in the same cut. No separate symbols, colours or fonts for divisions. |
| Tagline | BUILD. AUTOMATE. GROW. (never inside the lockup) |

Changes made while finalising (all within "optical and vector-quality corrections only"):

1. The 0.5-unit stub where the ray begins was closed to a single point.
2. In lockups, the wordmark sits 2% of symbol height below the geometric centre (the triangle's visual mass sits low).
3. Kerning pairs LA and BS were added for LABS; the letters L and B were constructed on the existing Axis rules.
4. The Labs division rule runs past cap height and baseline so it cannot read as a letter I.

The Axis and Axis Text outlines for ASCERVON are byte-identical to the approved Round III drawings (checked in the generator).

Full rules: **`brand/GUIDELINES.md`** (colours, typography, geometry, minimum sizes, clear space, acceptable treatments, prohibited modifications, division architecture).

## 2. Where everything is

Repository: **`kindleops/influencivemarketing`** (GitHub).

| Branch | Purpose |
|---|---|
| `claude/website-elite-redesign-ser92e` | **The website working branch. Now includes this work** (fast-forwarded from `a3002fd` to the identity commits on 16 Dec 2026, with founder approval). Continue here. Not deployed to production. |
| `claude/ascervon-identity-final` | The branch this work was built on. Identical to the redesign branch as of the merge; kept for reference. |
| `claude/ascervon-labs` | Ascervon Labs build (other agents; last commit `3a9ecff`, its own handoff in `docs/labs/`). Still carries the old apex mark. |
| `main` | Production line. Untouched. |

Commits on `claude/ascervon-identity-final` (newest last):

- `0dcb2e7` Brand: final identity masters and production package (`brand/`)
- `2a34119` Brand: approved identity on the site and portal, plus `brand/GUIDELINES.md`
- the commit that adds this file (see `git log -1`)

### Asset package: `brand/`

```
brand/GUIDELINES.md        final brand guidelines (replaces Round I "Aperture" guidelines)
brand/source/              MASTERS. symbol.json, wordmark_axis.py, build_identity.py, identity.json, tagline.json
brand/logo/{svg,pdf,png}/  symbol · wordmark · wordmark-small · horizontal · horizontal-small · stacked
                           × black · white · obsidian · ivory (+ reversed, positive framed versions)
brand/labs/{svg,pdf,png}/  Ascervon Labs: horizontal · horizontal-small · stacked, same variants
brand/web/                 favicon.svg/.ico/16/32/48, apple-touch-icon, icon-192/512, maskable-512,
                           site.webmanifest, nav-logo-*, footer-logo-*, og-image-1200x630
brand/app-icons/           iOS 1024 (dark + light), macOS 1024, Android Play 512, adaptive foreground 432
brand/social/              profile 1080/400 (Ascervon + Labs), LinkedIn cover, X header, OG images
brand/cinematic/renders/   approved Lumen Ray renders (2048 px hero, 800 px material studies,
                           sample HQ signage and black metal card; samples, not real objects)
brand/cinematic/motion/    brand reveal MP4 (6.5 s, 1280x720 from 640x360 frames), poster, storyboard
brand/cinematic/source/    Blender Cycles script (render3.py), geometry (r3_polys.json, key "l6"), compositing (motion.py)
```

Naming: `ascervon-<configuration>-<colour>[-<width>w].<ext>`. SVGs are true vector outlines (no embedded rasters). PDFs are vector RGB. PNGs are transparent unless framed.

Regenerate everything from the masters:

```bash
pip install shapely pillow --break-system-packages   # plus librsvg (rsvg-convert)
cd brand/source
python3 wordmark_axis.py wordmarks.json   # rebuilds Axis / Axis Text / LABS outlines
python3 build_identity.py ..              # rebuilds every export + identity.json
```

The site's paths in `src/components/brand/mark.ts` are generated from `brand/source/identity.json`. If the masters ever change (they should not), regenerate both, then copy `brand/web/favicon.svg` to `src/app/icon.svg`, `favicon.ico` to `src/app/`, `apple-touch-icon.png` to `src/app/apple-icon.png`, and the icon PNGs to `public/`.

The cinematic scripts hard-code `/home/claude/ascervon/...` paths from the original workspace and need Blender's Python (`bpy` 5.x). They are kept as a record of how the renders were made; re-rendering needs path edits.

### Also outside the repository (not required)

- Private review studio with Rounds I–III (claude.ai artifact, owner-only): https://claude.ai/artifact/37ea33bMDNv7K9rgXkDBD3
- Round I guidelines doc (claude.ai Docs): https://claude.ai/artifact/YB2oEmDFRVsHfj5M6n5Py4. **Superseded** by `brand/GUIDELINES.md`.
- Round III review pack zip, delivered in chat. Its contents are reproduced or superseded by `brand/`.

## 3. Website implementation status (branch `claude/ascervon-identity-final`)

Done and verified locally (`next dev`, screenshots of each surface; no runtime errors; ESLint 0 errors on changed files):

- `src/components/brand/mark.ts`: SYMBOL, LOCKUP (Axis), LOCKUP_SMALL (Axis Text), WORDMARK_SMALL paths.
- `src/components/brand/BrandMark.tsx`: `BrandMark` (symbol) and `Wordmark` (lockup; switches to Axis Text under 40 px). Same component names and props as before, plus `className`.
- Header and mobile menu (`SiteHeader`), footer (`SiteFooter`), sign-in (`SignInScreen`), portal sidebar, portal welcome and invite, workspace shell, workspace login and setup, proposal layout and document: all render the new mark. The old `Ascent variant="mark"` logo placements were replaced; the decorative Ascent graphics (hero, pillar, divider) are unchanged.
- Favicon: `src/app/icon.svg` + `src/app/favicon.ico`; `src/app/apple-icon.png` (static, replaces `apple-icon.tsx`); `src/app/manifest.ts` + `public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`.
- `src/app/opengraph-image.tsx`: the header now draws the lockup outline instead of typed text and the old mark.
- `public/brand/`: old `ascndix-*.svg` (unreferenced) removed; `ascervon-symbol|horizontal|horizontal-small-{ivory,obsidian}.svg` added.
- `src/config/brand.ts`: comments updated. No values changed.

Not done or deliberately left:

- **Merged** into `claude/website-elite-redesign-ser92e` (fast-forward, founder-approved). Before merging: `npx eslint .` 0 errors, `npx next build` succeeded. **Not deployed to production.** Pushing the branch may create a preview build if hosting is connected to branches; nothing was promoted.
- `npx tsc --noEmit` reports missing module types for `@/assets/plates/*.jpg`. This existed before this work and comes from `next-env.d.ts` not being present until `next dev`/`next build` generates it.
- Internal identifiers still say `ascndix` (`localStorage` keys `ascndix:architect`, `ascndix:attribution`, SQLite file `.data/ascndix.sqlite`, the development MFA seed, dev seed emails). These are not branding. Renaming them would drop users' saved drafts and invalidate development MFA secrets, so plan a migration before changing them.
- The site's typography (Inter, Geist Mono, serif accents) is unchanged and matches the guidelines.

## 4. Ascervon Labs status

- Identity: **delivered.** Labs lockups (horizontal, small, stacked; all colours; SVG/PDF/PNG), Labs avatar and Labs OG image are in `brand/labs/` and `brand/social/`.
- Code: the Labs product lives on `claude/ascervon-labs` and **still uses the old apex mark** (`MARK_PATHS` in its `src/components/brand/mark.ts`). It has not been touched here.
- To apply: on the Labs branch, take `src/components/brand/{mark.ts,BrandMark.tsx,BrandMark.module.css}`, `src/app/{icon.svg,favicon.ico,apple-icon.png,manifest.ts}` and `public/icon-*.png` from `claude/ascervon-identity-final`, delete `apple-icon.tsx`, and fix any call sites that pass the old props. Where Labs needs its own lockup, add a `LABS_LOCKUP` entry to `mark.ts` from `identity.json` → `paths["labs-horizontal-small"]` / `["labs-horizontal"]`.

## 5. Remaining work

**Design**
- Type designer's finishing pass on Axis / Axis Text (S curve, overshoot, spacing) before signage or engraving. Refinement only, no redesign.
- CMYK and Pantone specifications for Obsidian, Ivory and Cobalt (printer proof). Black is 100K.
- Email signature, letterhead, document and slide templates (the slide deck can use the Slides artifact type).
- Re-render the cinematic hero at campaign quality on a GPU (current renders: CPU, 64 samples, procedural materials). Reveal film at full resolution with sound.

**Engineering**
- Done: merged into `claude/website-elite-redesign-ser92e`; lint and production build pass. Next: apply to the Labs branch as above.
- Run the full test suite on the merged branch (only lint and build were run).
- Optional: plan the `ascndix` → `ascervon` internal-identifier migration (see §3).

**Content and SEO**
- Check the social image (`/opengraph-image`) and the manifest in production previews; set `NEXT_PUBLIC_SITE_URL` so OG URLs are absolute.
- Upload the profile images and covers in `brand/social/` to Instagram (@ascervon), LinkedIn and X **only when the founder says so** (no social publishing has been authorised).

**Testing**
- Visual check of every logo placement on real devices (iOS Safari favicon and home-screen icon, Android adaptive icon, Windows tab).
- Contrast and reduced-motion checks (the mark's first-paint rise honours `prefers-reduced-motion`).

**Deployment**
- Deployment is on Cloudflare (Workers preview per the repo docs). Production deploy needs the founder's explicit approval. Not done.

## 6. Outstanding issues and dependencies

- **Trademark clearance: not done.** Only preliminary desk research was done. Nearest visual references: NASA's Artemis programme mark (an A whose crossbar is a rising red trajectory line) and Alpine's A-arrow badge. Name: **Ascendion**, an AI-native software engineering company that marks its name as registered, is similar in sound and field. Trademark counsel should review the name first, then the mark, before filing or launch. Do not describe the logo as cleared.
- **Typography:** Axis is custom outlines, not a font. There is no licence issue (constructed in code; the tagline outline uses Inter, OFL 1.1), but there is also no installable font: the name can only be set from the files.
- **Legal entity name** (`brand.legalName`) is still a placeholder ("Ascervon"); the founder must supply the registered name before any agreement is signed.
- The reference image of the founder's original logo concept never reached the design sessions; the final mark was developed from the written description. This no longer blocks anything.

## 7. Exact instructions for the next agent

```bash
git clone --depth 50 -b claude/website-elite-redesign-ser92e https://github.com/kindleops/influencivemarketing
cd influencivemarketing
cat HANDOFF.md brand/GUIDELINES.md      # this file and the rules
ls brand/*                              # the asset package
npm ci
NEXT_TELEMETRY_DISABLED=1 npx next dev -p 3000   # check header, menu, footer, /sign-in, /portal, /workspace/login
npx eslint src/components/brand         # expect 0 errors
```

Then, in order:

1. The identity is already on `claude/website-elite-redesign-ser92e`. Run the test suite there. Do not deploy to production without explicit approval.
2. Apply the identity to `claude/ascervon-labs` (see §4).
3. Work through §5. Treat `brand/GUIDELINES.md` as binding. Do not alter the symbol or the wordmark; if something looks wrong, raise it with the founder rather than redrawing.

Standing boundaries from the founder: no production deployment, no publishing to social media, no purchases or subscriptions, no trademark registration, no changes to production branding without approval, no claims of legal clearance.
