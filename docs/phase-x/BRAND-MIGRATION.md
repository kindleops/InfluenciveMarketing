# Brand migration package — ascndix → Ascervon

**Status: prepared, not executed. Unapproved.** Nothing in this package changes
what the site shows today. It replaces the Phase VII inventory
(`../phase-vii/BRAND-MIGRATION.md`), which predates Phases VIII–IX. Inventory
taken 2026-12-12. Line numbers drift as other work lands; the migration script
matches on text, not line numbers.

| Part | Where |
| --- | --- |
| Migration script (dry run by default) | `scripts/brand-migrate.mjs` |
| Guard that keeps the brand a config switch | `e2e/brand-consistency.spec.ts` (no browser) |
| Production deployment (domain, TLS, email DNS) | `DEPLOYMENT-RUNBOOK.md` §7–8 in this folder; brand-specific additions in §8 below |

## 1. Prerequisites (all four, before `--apply`)

| # | Gate | Evidence the script checks |
| --- | --- | --- |
| P1 | **Founder approval** of the definitive identity assets from the identity engagement | `BRAND_MIGRATION_APPROVED=yes` in the shell that runs `--apply` |
| P2 | **Trademark clearance** for "Ascervon" in the classes and markets the company trades in (services: advertising/marketing, software design and development, AI services) | Same switch; it is set only when P1 and P2 are both on record |
| P3 | **Registered legal entity name**, exactly as on the formation documents (with its suffix, e.g. Ltd, LLC, Inc.) | `--legal-name="…"` or `BRAND_LEGAL_NAME`; refused if missing, a placeholder, the old name, or the bare brand name without `--legal-name-equals-brand` |
| P4 | **`ascervon.com` in the Cloudflare account** (zone active, nameservers switched) and a mailbox on it | Not checked by the script; the domain switch is an operator step (§8) |

The legal name is never guessed. It appears in the footer copyright, the
privacy and terms pages, and every agreement drafted after the switch
("Between {legalName} ("the Studio") and …", `src/server/agreements.ts:57`).

## 2. What changes automatically and what does not

**Automatically, from `src/config/brand.ts`** (110 references in 49 files, §3a):
every page title and title template, Open Graph `siteName`, OG image alt and
wordmark, JSON-LD `Organization`, `llms.txt`, header and footer wordmark and
aria-labels, footer copyright (legal name), privacy and terms (legal name),
the solutions consultant ("Ask {name} Intelligence", the panel title, the
`/intelligence` eyebrow, its greeting and pricing lines, the AI prompt's
`Brand:` line), proposals (screen and print), agreements (legal name), all ten
transactional email templates (header, footer, text signature, invitation
subject), the client portal (sidebar, overview, team, help, welcome,
invitations, the system author name in updates), the workspace shell and
login, and the MFA issuer shown in authenticator apps for new enrolments.

**Automatically, from the environment** (operator sets them, §8):
canonical origin (`metadataBase`, canonical tags, sitemap, robots `Sitemap:`
line, JSON-LD `@id`, emailed links, proposal and invitation links) from
`NEXT_PUBLIC_SITE_URL`; contact links from `NEXT_PUBLIC_CONTACT_EMAIL`; senders
from `OUTBOUND_FROM_EMAIL` and `INQUIRY_FROM_EMAIL`.

**By the script** (`--apply`): `brand.ts` name, legal name and description;
the three staff-facing hardcoded strings; README name and logo links; the
four `public/brand` files (replaced and renamed `ascervon-*`); the favicon;
the mark geometry if delivered as `mark-paths.json`; optionally the storage
keys and internal identifiers.

**By hand** (the script lists these as MANUAL or "Not automated"):
- Mark geometry in `src/components/brand/mark.ts` if the new mark is not two
  paths on a 24×24 box (then also `BrandMark.tsx`, `apple-icon.tsx`,
  `opengraph-image.tsx`, which draw `MARK_PATHS.rear` / `.front`).
- The wordmark's lowercase rule (`src/components/brand/BrandMark.module.css:21`,
  `text-transform: lowercase`): with it, "Ascervon" renders as "ascervon" in the
  header, footer and portal. Keep or drop it per the approved wordmark.
- The Ascent motif (`Ascent.tsx`, `ascent-geometry.ts`, also drawn in the OG
  image): it is the site's visual motif, not the logo. Keep unless the identity
  engagement replaces it.
- `brand.positioning`, `brand.tagline`, and the OG image headline, which
  hardcodes the tagline in two spans (`src/app/opengraph-image.tsx:61-62`).
- `brand.social`: the `@ascervon` profile URLs once the profiles exist.
- The README mark description (`README.md:21`, "The mark is the apex …").
- Re-capture `public/images/portal-command.webp` (the home page's portal
  screenshot shows the current apex mark in the portal sidebar). It is taken
  by `e2e/lifecycle.spec.ts:424` ("10b-client-portal-command").
- `npm run env:manifest` to regenerate `docs/phase-iv/ENVIRONMENT.md` from
  `src/server/config.ts`.
- Domain, DNS, email authentication and redirects (§8).

## 3. Inventory

Search: `ascndix|ASCNDIX|Ascndix|influencive|Influencive` (and `Ascervon`,
which already appears in two source files) across tracked files: `src`,
`public`, `scripts`, `e2e`, `tests`, config files and `docs`.

| Class | Meaning | Lines | Files |
| --- | --- | --- | --- |
| a | Visitor-facing via `brand` (changes automatically) | 110 `brand.*` references + 3 values in `brand.ts` | 49 + `brand.ts` |
| b | Hardcoded, must change | 0 visitor-facing; 3 staff-facing; 3 repository/developer-facing | 5 |
| c | Assets | 4 named files + 6 unnamed brand surfaces | 10 |
| d | Internal identifiers | 31 (30 "ascndix" + 1 "Ascervon" comment) | 17 |
| e | Historical docs (leave) | 31 | 8 |

`scripts/`, `tests/` and config files (`wrangler.jsonc`, `next.config.ts`,
`package.json`, `open-next.config.ts`, `vercel.json`) contain no brand name.
Untracked or git-excluded copies are not shipped: `.data/domain-build*/`
(compiled test output), `.private-portfolio/` (excluded) and the local
`.pw-*.config.ts` files (absolute paths containing the repository name).

### 3a. Visitor-facing via `brand` (automatic; visual check only)

The source: `src/config/brand.ts:12` (`name`), `:14` (`legalName`), `:19`
(`description`).

| Surface | References (file:line) |
| --- | --- |
| Metadata, titles, Open Graph | `src/app/layout.tsx:55,57,58,60,63,64,65`; `src/seo/site.ts:4,38`; `src/app/opengraph-image.tsx:6,32,65`; `src/app/p/layout.tsx:14,30`; `src/app/workspace/layout.tsx:7`; `src/app/(site)/about/page.tsx:14` |
| Structured data (JSON-LD) | `src/seo/jsonld.ts:11` (Organization name; `url`/`@id` from `SITE`); `src/app/(site)/insights/[slug]/page.tsx:40,41`; `src/app/(site)/locations/[slug]/page.tsx:46` |
| Sitemap, robots, canonical origin | `src/seo/site.ts:4` (`SITE`, used by `src/app/sitemap.ts`); `src/app/robots.ts:19`; `src/app/layout.tsx:55` (`metadataBase`) |
| `llms.txt` | `src/app/llms.txt/route.ts:19,21` |
| Header, footer, wordmark | `src/components/brand/BrandMark.tsx:28`; `src/components/layout/SiteHeader.tsx:141,317,324,325,326`; `src/components/layout/SiteFooter.tsx:12,36,37,38,49,52,88` (88 = legal name) |
| Page copy | `src/app/(site)/page.tsx:68,141`; `src/app/(site)/about/page.tsx:43,45`; `src/app/(site)/research/page.tsx:49`; `src/app/(site)/start/page.tsx:42,45,46`; `src/app/(site)/insights/[slug]/page.tsx:94`; `src/components/editorial/Article.tsx:207,227`; `src/components/home/IntelligenceEngine.tsx:171`; `src/components/home/ProductMoment.tsx:63`; `src/components/intake/IntakeFlow.tsx:553,632,635,636,644,1042,1044`; `src/components/layout/PageHero.tsx:77,84` (currently unused) |
| Legal pages (legal name) | `src/app/(site)/privacy/page.tsx:11,33`; `src/app/(site)/terms/page.tsx:11,15,28` |
| AI consultant identity ("{name} Intelligence") | `src/components/layout/SiteHeader.tsx:317`; `src/components/consultant/ConsultantChat.tsx:184`; `src/app/(site)/intelligence/page.tsx:27`; `src/app/api/consultant/route.ts:57,80` → `src/server/consultant/engine.ts` (greeting, pricing via `ctx.brand`) and `src/server/ai/prompts/consultant.ts:52`; knowledge `src/server/next/consultant-knowledge.ts:76,77,78`. Footer label "Ask Intelligence" (`src/config/navigation.ts:111`) has no name |
| Email | `src/server/email/layout.ts:47` (link origin), `:77,101,109,122` (header, footer, text signature); `src/server/email/templates/client-invitation.ts:13`; `src/server/email/templates/inquiry-received.ts:17`; `src/server/comms.ts:125` (signature); `src/app/api/inquiry/route.ts:236` (fallback sender name) |
| Proposals | `src/components/proposals/ProposalDocument.tsx:69,135,215`; `src/app/p/[token]/page.tsx:39,55,57,58,78,80,81,140`; `src/app/p/layout.tsx:14,30` |
| Agreements (legal entity, not brand) | `src/server/agreements.ts:57`; `src/app/workspace/(app)/agreements/[id]/page.tsx:120` |
| Client portal | `src/components/portal/shell/Sidebar.tsx:113`; `src/components/portal/overview/AccountOverview.tsx:124,288`; `src/app/portal/(app)/page.tsx:158`; `src/app/portal/(app)/team/page.tsx:15,19`; `src/app/portal/(app)/help/page.tsx:33`; `src/app/portal/welcome/page.tsx:112`; `src/app/portal/invite/[token]/page.tsx:36,43,44,45,53`; `src/portal/source/db.ts:227`; `src/components/account/SignInScreen.tsx:33,100` |
| Workspace | `src/components/workspace/Shell.tsx:32`; `src/app/workspace/login/page.tsx:27`; `src/app/workspace/security-actions.ts:51` (MFA issuer) |

Side effects of the switch in this class:
- **Agreements store their text when drafted** (`src/server/agreements.ts:136-144`).
  Drafts made before the switch keep "Between ascndix …". Re-draft any unsigned
  agreement after the switch; never edit a signed one.
- **Proposals render live**, so an old proposal link shows the new name. That
  is fine for open proposals; accepted ones are recorded in the database.
- **MFA**: existing authenticator entries keep the label "ascndix" (the codes
  keep working; the secret is unchanged). New enrolments show the new name.
  Staff can rename the entry in their app.
- **Social caches**: LinkedIn, X and Slack cache OG images and titles. Use their
  inspectors to refresh after the switch.

### 3b. Hardcoded (must change)

**Visitor-facing: none.** No public page, portal page, email, proposal or
agreement hardcodes the name. `e2e/brand-consistency.spec.ts` keeps it so.

| file:line | Text | Audience | Action (script) |
| --- | --- | --- | --- |
| `src/app/workspace/(app)/commercial/page.tsx:45` | "The single register of what **Ascervon** sells, …" | Staff (workspace) | Read `brand.name` (adds the import). Today it already says the new name while everything else says ascndix; converting it now would change its output, so it waits for the switch |
| `src/server/readiness.ts:120` | "No **ASCNDIX** Anthropic key; …" | Staff (readiness) | Read `brand.name` (relative import, as the domain tests compile `src/server` without aliases) |
| `src/server/config.ts:85` | "(**ASCNDIX**'s own key, not another product's)" | Staff (Integrations screen) | Replace with the new name; then `npm run env:manifest` |
| `README.md:21` | "The company is **ascndix**, always set in lowercase." | Public repository | Replace; rewrite the mark description by hand |
| `README.md:32` | `public/brand/ascndix-logo.svg`, … | Public repository | Follow the renamed files |
| `.env.example:54` | "Intelligence layer — **ASCNDIX**'s own key only." | Developers | Replace |

### 3c. Assets

| Asset | file:line | Contains | Action |
| --- | --- | --- | --- |
| Logo, dark backgrounds | `public/brand/ascndix-logo.svg:1` | Name in file name and `aria-label`; outlined wordmark | Replace from `logo.svg`, rename `ascervon-logo.svg` |
| Logo, light backgrounds | `public/brand/ascndix-logo-dark.svg:1` | Same | Replace from `logo-dark.svg`, rename |
| Mark, dark backgrounds | `public/brand/ascndix-mark.svg:1` | Name in file name and `aria-label` | Replace from `mark.svg`, rename |
| Mark, light backgrounds | `public/brand/ascndix-mark-dark.svg:1` | Same | Replace from `mark-dark.svg`, rename |
| Favicon | `src/app/icon.svg:1-7` | Apex mark (no name) | Replace from `favicon.svg` |
| Mark geometry (header, footer, portal, sign-in, apple icon, OG image) | `src/components/brand/mark.ts:5-8` | `MARK_PATHS.rear/front` | From `mark-paths.json` if delivered, else by hand |
| Touch icon | `src/app/apple-icon.tsx:22-23` | Renders `MARK_PATHS` at 180×180 | Follows `mark.ts` |
| Social image | `src/app/opengraph-image.tsx:29-32,61-65` | Mark, `brand.name`, tagline, Ascent motif | Follows `mark.ts` and `brand`; review the composition |
| Portal screenshot | `public/images/portal-command.webp` | Current apex mark in the portal sidebar | Re-capture after the switch |
| Email header | `src/server/email/layout.ts:101` | Text only (`brand.name`), no image | None needed; an image header is optional (asset spec) |

The downloadable logo URLs change (`/brand/ascndix-*.svg` → `/brand/ascervon-*.svg`).
Nothing in the app links to them; only the README does.

### 3d. Internal identifiers (never shown to visitors)

Default: **keep** (the script leaves them unless asked). Each has a side effect
if renamed.

| Identifier | file:line | If renamed (`--storage-keys=rename` / `--internal=rename`) |
| --- | --- | --- |
| `ascndix:architect-ai` | `src/components/architect/AiArchitect.tsx:22` | These four are **sessionStorage** keys (per tab, cleared when the tab closes). Only a tab left open across the deploy loses its in-progress draft or the Architect→intake hand-off. A dual-read is not worth adding (see below). The persistent intake draft uses `intake-draft-v2` in localStorage, already brand-neutral |
| `ascndix:architect` | `src/components/architect/ProjectArchitect.tsx:38` | as above |
| `ascndix:attribution` | `src/components/intake/IntakeFlow.tsx:80` | as above |
| `ascndix:blueprint` | `src/content/intake.ts:112` | as above |
| Dev MFA key seed `ascndix-development-only-mfa-key` | `src/server/auth/mfa.ts:85` | Used only without `APP_ENCRYPTION_KEY` (local and local e2e). Local MFA enrolments stop decrypting; re-enrol |
| Local SQLite file `.data/ascndix.sqlite` | `src/server/db/index.ts:15,26`; `src/server/config.ts:55`; `.env.example:16` | A fresh empty local database; the old file stays on disk |
| Test accounts `*@ascndix-dev.invalid` | `src/app/api/internal/dev/seed/route.ts:24-28`; `e2e/account-security.spec.ts:50,69,93,94,105,106`; `e2e/architect-ai.spec.ts:20`; `e2e/commercial.spec.ts:13`; `e2e/conversion.spec.ts:81`; `e2e/lifecycle.spec.ts:56,298`; `e2e/security.spec.ts:34,43,50,56` | Seed and specs must change together (the script does both). A seeded preview database keeps the old accounts and gains new ones; re-seed or ignore |
| Code comments | `src/server/workforce.ts:12` ("ASCNDIX is …"); `src/server/commercial/register.ts:2` ("what Ascervon sells") | None. The script updates the first; the second is already right |
| Repository name `InfluenciveMarketing` | GitHub; referenced in `docs/phase-iv/RUNBOOK.md:27`, `docs/phase-vi/DEPLOY-CLOUDFLARE.md:48` | Optional. If renamed, reconnect Workers Builds to the new name; GitHub redirects old clone URLs |
| Brand-neutral already | `studio:consultant` (consultant transcript), package `brand-platform` | No change |
| Named for Ascervon on purpose | workers `ascervon-staging` / `ascervon-production` (dedicated, scoped resources in a shared Cloudflare account) | A rename means new Workers and re-attaching the domain; done only if the launch name changes |

**Dual-read helper: described, not implemented.** All four keys are
sessionStorage, so the exposure is one tab across one deploy, and adding a
helper would mean editing four client components for no visible benefit. If
the founder wants zero loss anyway, the pattern for one release is:

```ts
// read new, fall back to old once, then migrate
function readSession(key: string, legacy: string): string | null {
  try {
    const v = sessionStorage.getItem(key);
    if (v !== null) return v;
    const old = sessionStorage.getItem(legacy);
    if (old !== null) { sessionStorage.setItem(key, old); sessionStorage.removeItem(legacy); }
    return old;
  } catch { return null; }
}
```

Use it at the four `getItem` sites (`AiArchitect.tsx:56`, `ProjectArchitect.tsx:58`,
`IntakeFlow.tsx:254,264`), and remove the `legacy` argument one release later.

### 3e. Historical docs (leave as written)

`docs/phase-iv/ENVIRONMENT.md:12,73` (generated; refreshed by `npm run env:manifest`
after the switch); `docs/phase-iv/RUNBOOK.md:27,63,71,72,73,74`;
`docs/phase-iv/TRACKER.md:87,167,173,176`; `docs/phase-v/BRAND-AND-DOMAIN.md:3,24,31,32,33`;
`docs/phase-vi/DEPLOY-CLOUDFLARE.md:48`; `docs/phase-vii/BRAND-MIGRATION.md:1,22,32,33,34,35,39,45,48,79`
(superseded by this document); `docs/phase-viii/REPORT.md:70`;
`docs/phase-ix/REPORT.md:340,372`. The runbook's backup file names
(`ascndix-YYYY-MM-DD.dump`, `ascndix_restore`) are examples; any name works.

## 4. Asset specification for the identity engagement

Deliver to `brand-assets/ascervon/` (create the folder; the script reads it).
Everything vector must be outlined (no live `<text>`, no embedded raster, no
scripts or external references); the script validates this.

| File | Required | Spec | Used for |
| --- | --- | --- | --- |
| `logo.svg` | yes | Wordmark + mark lockup, light ink for **dark** backgrounds. Tight `viewBox`, no padding beyond optical overshoot. Name and casing exactly as approved | `public/brand/ascervon-logo.svg` |
| `logo-dark.svg` | yes | Same lockup, dark ink for **light** backgrounds | `public/brand/ascervon-logo-dark.svg` |
| `mark.svg` | yes | Mark alone, square `viewBox`, light ink | `public/brand/ascervon-mark.svg` |
| `mark-dark.svg` | yes | Mark alone, square `viewBox`, dark ink | `public/brand/ascervon-mark-dark.svg` |
| `favicon.svg` | yes | Square `viewBox` (32×32 artboard), mark on its own background tile, legible at 16 px (simplify detail if needed) | `src/app/icon.svg` |
| `mark-paths.json` | strongly preferred | `{"rear":"<path d>","front":"<path d>"}` drawn on a 24×24 box, baseline near y=21. The UI animates the two parts separately (rear first). If the mark is not two parts, say so: the code change is manual | `src/components/brand/mark.ts` → header, footer, portal, sign-in, apple icon, OG image |
| `logo-mono.svg` | yes (for print) | Single-colour lockup, `currentColor` or pure black | `public/brand/ascervon-logo-mono.svg` |
| `icon-32.png` | yes | 32×32, transparent or tiled as the favicon | Raster fallback, press kit |
| `icon-180.png` | yes | 180×180, opaque, safe area 80% | Reference for `apple-icon.tsx` (which renders from `mark.ts`) |
| `icon-512.png` | yes | 512×512, opaque, safe area 80% | JSON-LD `Organization.logo` (optional addition), press kit, PWA if ever added |
| `og-base.png` | yes | 1200×630, under 1 MB, no text closer than 64 px to an edge; the name and headline are set in code on top | Reference for `src/app/opengraph-image.tsx` (code-generated so title and name stay in config) |
| `email-header.png` | optional | 1200 px wide (600 px at 2×), ≤ 120 px tall at 1×, on white **and** checked on dark mode clients; under 60 KB | Only if the founder wants an image header; today's header is text (`brand.name`), which never breaks in clients that block images |
| Colour and type notes | yes | Hex values for ink on light/dark, the wordmark typeface (for the lowercase decision) and clear-space rule | Manual review of `src/styles/tokens.css` and `BrandMark.module.css` |

Required by the script's `--apply` gate: the first five. The others are
validated when present (PNG sizes are read from the file header).
Plus, for the record: the approved name's **casing** ("Ascervon" in running
text vs a lowercase wordmark), and written confirmation of trademark clearance.

## 5. Order of operations

1. **Gates.** P1–P4 on record (§1). Fictional example names cleared (§10).
2. **Drop the assets** in `brand-assets/ascervon/`; commit them on a branch.
3. **Dry run** and review: `node scripts/brand-migrate.mjs --legal-name="<registered entity>"`.
   All gates but approval should read `ok`; "Not matched" should be empty.
4. **Apply** on that branch:
   `BRAND_MIGRATION_APPROVED=yes node scripts/brand-migrate.mjs --apply --legal-name="<registered entity>"`
   (add `--storage-keys=rename` / `--internal=rename` only if wanted).
5. **Manual items** from §2 (mark geometry if no JSON, lowercase rule,
   positioning/tagline, OG composition, social URLs, README mark text,
   `npm run env:manifest`).
6. **Verify locally** (§7, steps 1–3), commit as **one** commit.
7. **Preview**: deploy to `ascervon-staging`, run the deployed acceptance suite,
   do the visual review (§7, steps 4–9).
8. **Domain** (founder authorization: DNS change): production build variables,
   custom domains, redirects, email DNS (§8). Rebuild production so the new
   `NEXT_PUBLIC_*` values are inlined.
9. **Production deploy**, post-deploy checks (§7, step 10), social cache refresh,
   Search Console property for `https://ascervon.com` and sitemap submission
   (change-of-address if an interim domain was live).
10. **One release later**: remove any dual-read, re-capture the portal
    screenshot if not done, retire `brand-assets/` if it should not stay in a
    public repository (the files are public anyway once deployed).

## 6. Migration script

`scripts/brand-migrate.mjs` (Node, no dependencies). `--help` prints the usage.

- **Dry run (default):** prints the gates, asset status, file operations and a
  line diff of every source edit, then what would still mention the old name,
  then the operator steps it does not automate. Writes nothing.
- **`--apply`:** refuses unless every gate passes, all checked before anything
  is written: `BRAND_MIGRATION_APPROVED=yes`, the five required assets present
  and valid, a valid legal name, every required edit still matching the code,
  and a clean git tree for the touched files (`--allow-dirty` overrides only
  the last). It then copies the assets (normalising the logos' `aria-label` to
  the new name, and stripping it from the favicon), deletes the old
  `ascndix-*` files and writes the edits.
- **Never:** `wrangler.jsonc`, DNS, secrets, environment variables, historical
  docs.

Verified on a disposable copy of the repository (scratch directory, not this
working tree) with placeholder assets and a placeholder entity name: refusals
fire as designed; after `--apply` (all options) `tsc --noEmit` passes, all 17
domain test files pass, and `e2e/brand-consistency.spec.ts` passes. It has
**not** been applied to this repository.

### Dry-run output today (summary)

```
Brand migration ascndix -> Ascervon   mode: dry run (nothing is written)
legal name: <REGISTERED LEGAL NAME REQUIRED>   storage keys: keep   internal identifiers: keep
asset drop: brand-assets/ascervon (folder does not exist yet)

== Gates
  [--] BRAND_MIGRATION_APPROVED=yes — not set
  [--] required assets present and valid — missing logo.svg, logo-dark.svg, mark.svg, mark-dark.svg, favicon.svg
  [--] registered legal name — missing: pass --legal-name="<registered entity>" or set BRAND_LEGAL_NAME
  [ok] required source edits still match

== File operations
  RENAME  public/brand/ascndix-logo.svg       ->  public/brand/ascervon-logo.svg       (awaiting asset)
  RENAME  public/brand/ascndix-logo-dark.svg  ->  public/brand/ascervon-logo-dark.svg  (awaiting asset)
  RENAME  public/brand/ascndix-mark.svg       ->  public/brand/ascervon-mark.svg       (awaiting asset)
  RENAME  public/brand/ascndix-mark-dark.svg  ->  public/brand/ascervon-mark-dark.svg  (awaiting asset)
  REPLACE src/app/icon.svg  <-  brand-assets/ascervon/favicon.svg                     (awaiting asset)
  MANUAL  src/components/brand/mark.ts — no mark-paths.json delivered

== Source edits (7 files)
  src/config/brand.ts            name "ascndix" -> "Ascervon"; legalName -> <registered entity>;
                                 description "ascndix designs …" -> "Ascervon designs …"; name comment
  src/app/workspace/(app)/commercial/page.tsx   lead="… Ascervon sells …" -> {`… ${brand.name} sells …`} + import
  src/server/readiness.ts        "No ASCNDIX Anthropic key …" -> `No ${brand.name} Anthropic key …` + import
  src/server/config.ts           "ASCNDIX's own key" -> "Ascervon's own key"
  src/server/workforce.ts        comment "ASCNDIX is …" -> "Ascervon is …"
  .env.example                   comment "ASCNDIX's own key only" -> "Ascervon's own key only"
  README.md                      identity line; logo file links -> ascervon-*

== Remaining "ascndix" after the plan (14, all class d, kept by default)
  storage keys (4), dev MFA seed (1), SQLite file name (4), seed accounts (5)

Dry run: 7 files would be edited, 5 asset files written (4 renamed). Nothing was written.
```

With `--storage-keys=rename --internal=rename`: 20 files (14 plus 6 e2e
specs), and nothing named "ascndix" remains in `src/`, `public/`, the README or
`.env.example`.

## 7. Verification after the migration

1. **Script and guard.** `node scripts/brand-migrate.mjs` now reports the
   brand.ts rules as "already migrated?" and lists only the class-d identifiers
   you chose to keep. `npx playwright test e2e/brand-consistency.spec.ts` passes.
2. **Regression suite.** `npx tsc --noEmit -p .`, `npm run lint`,
   `npm run test:domain`, `npm run build`, `npm run test:e2e` (includes
   `seo.spec.ts`, `portal.spec.ts`, `lifecycle.spec.ts`, `commercial.spec.ts`),
   `npm run cf:build`. With `--internal=rename`, re-seed before e2e.
3. **No old name in rendered output.** Against a local production build or the
   preview, fetch every sitemap URL plus the private pages below and grep for
   `ascndix` (case-insensitive); expect zero hits outside sessionStorage keys
   in JS chunks (if kept).
   ```sh
   BASE=http://localhost:3000
   curl -s $BASE/sitemap.xml | grep -o '<loc>[^<]*' | cut -c6- | sed "s#^https\?://[^/]*#$BASE#" \
     | while read u; do curl -s "$u" | grep -qi ascndix && echo "HIT $u"; done
   ```
4. **SEO.** On `/`, a service page, an insight and a location page:
   `<title>` ends "— Ascervon"; `og:site_name` = Ascervon; `og:image` and its
   alt; `<link rel="canonical">` on the configured origin; JSON-LD
   `Organization` name, `url` and `@id`; `/sitemap.xml` hosts; `/robots.txt`
   `Sitemap:` line (production only; preview disallows all); `/llms.txt` heading
   and description; `/icon.svg`, `/apple-icon`, `/opengraph-image`.
5. **Wordmark on every hero.** The header wordmark sits over each hero's art
   direction, so check it (desktop, mobile menu open, light and dark heroes) on
   every page that renders a hero with `HeroCrumbs` (none of the crumbs
   contain the name; the wordmark and the mobile menu's "Ask … Intelligence"
   do):
   - Route heroes (`src/components/heroes/routes/`): industry-b2b-saas,
     industry-dental-medical-practices, industry-ecommerce, industry-fintech,
     industry-healthcare, industry-home-services, industry-hospitality-luxury,
     industry-law-firms, industry-multi-location, industry-professional-services,
     industry-real-estate, service-ai-agent-development, service-ai-automation,
     service-backend-development, service-branding, service-content-marketing,
     service-cro, service-custom-ai-development, service-email-marketing,
     service-frontend-development, service-local-seo,
     service-marketing-analytics, service-marketing-automation,
     service-paid-media, service-seo, service-social-media,
     service-web-app-development, service-web-design,
     service-workflow-automation; the fallback `heroes/Stub.tsx`.
   - Landing heroes (`src/components/landing/heroes/`): Answers, Architect,
     Consult, Flows, Market, Pair, Plan, Story, Versus.
   - Hub heroes (`src/components/hubs/`): CaseFile, Industries, Services, Work;
     `src/components/seo/HubHero.tsx`.
   - Page heroes (`src/components/pages/`): About, Approach, Capabilities,
     Insights, Locations, Research; `src/components/pillars/PillarHero.tsx`.
   - Offerings: `CommandCenter.tsx`, `SystemsArchitecture.tsx`.
   - Home page hero, the header's first-paint animation (`<Wordmark animate />`,
     `SiteHeader.tsx:142`), the 404 page.
6. **Site chrome and consultant.** Header (wordmark, aria-label "Ascervon — home",
   "Ask Ascervon Intelligence" in the menu), footer (wordmark, description,
   "© {year} {legal name}"), consultant panel title, greeting and pricing line,
   `/intelligence` eyebrow, `/about`, `/privacy`, `/terms` (legal name), `/start`.
7. **Emails.** Render all ten templates (`src/server/email/templates/`:
   agreement-status, approval-requested, client-invitation,
   deliverable-available, discovery-confirmation, inquiry-received,
   invoice-available, onboarding-progress, project-update, proposal-available):
   header name, footer "Ascervon · {positioning}", text signature "— Ascervon",
   invitation subject, links on the canonical origin. On the real sender: one
   test message each to Gmail and Outlook; headers show `spf=pass`,
   `dkim=pass` (d=ascervon.com) and `dmarc=pass`; light and dark mode.
8. **Proposals and agreements.** `/p/[token]` on screen and printed (the
   "Prepared by" field, the "prepared by … for …" line, the footer column
   title, expired and accepted states, "Contact …" link); a newly drafted
   agreement reads "Between {legal name} ("the Studio")"; the workspace
   agreement page subtitle.
9. **Portal and workspace.** Portal sign-in screen and invitation page
   wordmarks (`SignInScreen.tsx:34`, `portal/invite/[token]/page.tsx:28`), sidebar mark and
   aria-label, overview ("Operated by", "Your team at"), team ("Your Ascervon
   team"), help, welcome ("Welcome to Ascervon."), invitation page (valid and
   expired); workspace login title, shell organisation name, Commercial model
   lead, readiness evidence, Integrations purpose text, MFA enrolment issuer.
   Re-capture `public/images/portal-command.webp`.
10. **Production, after the domain switch.** `curl -sI https://www.ascervon.com/x?y=1`
    → `301` to `https://ascervon.com/x?y=1`; `http://` → `https://`;
    `https://ascervon.com/api/health` reports `environment: "production"` and the
    commit; no `X-Robots-Tag` on public pages, `noindex` on `/workspace`,
    `/portal`, `/p/`; `Strict-Transport-Security` present;
    `ascervon-production.<subdomain>.workers.dev` no longer answers; the
    Integrations screen's Resend check reports the sender domain verified.

## 8. Production domain preparation (inactive)

Nothing below is active. `wrangler.jsonc` is unchanged: its `env.production`
section is prepared-not-deployed, and this snippet is applied together with
the production launch in `DEPLOYMENT-RUNBOOK.md` §7, not by the migration
script. No account IDs, zone IDs or secrets are needed or included (Custom
Domains resolve the zone by name within the account).

### 8.1 `wrangler.jsonc`, `env.production` (ready to apply)

```jsonc
"production": {
  "name": "ascervon-production",
  // Serve only on the custom domains: no duplicate site on *.workers.dev.
  // (Today env.production would inherit "workers_dev": true from the top level.)
  "workers_dev": false,
  "routes": [
    { "pattern": "ascervon.com", "custom_domain": true },
    { "pattern": "www.ascervon.com", "custom_domain": true }
  ],
  "services": [{ "binding": "WORKER_SELF_REFERENCE", "service": "ascervon-production" }],
  "triggers": { "crons": ["*/5 * * * *"] },
  "vars": {
    "DEPLOY_ENV": "production",
    // Runtime copy for server code; the build variable below is what counts.
    "NEXT_PUBLIC_SITE_URL": "https://ascervon.com"
  }
  // "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "<production hyperdrive id>" }]
}
```

### 8.2 Build variables (the part that is easy to miss)

`NEXT_PUBLIC_*` values are **inlined at build time** and the public pages are
prerendered, so canonical tags, the sitemap, OG URLs and contact links come
from the value present **when `next build` runs**. Setting them only as
runtime `vars` leaves the old origin baked into every static page. On the
production worker's Workers Builds settings (or the shell that runs the
deploy), set as **build variables**:

| Build variable | Value |
| --- | --- |
| `DEPLOY_ENV` | `production` (also decides the build-time `X-Robots-Tag`; `next.config.ts`) |
| `NEXT_PUBLIC_SITE_URL` | `https://ascervon.com` (no trailing slash; the config manifest rejects other forms) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | the verified public mailbox, e.g. `hello@ascervon.com` (founder's choice) |

Changing any of them needs a rebuild and redeploy, not just a variable edit.

### 8.3 Redirects

| From | To | How |
| --- | --- | --- |
| `www.ascervon.com/*` | `https://ascervon.com/$1`, 301, query kept | Cloudflare Redirect Rule (Single Redirect) on the `ascervon.com` zone; rules run before the Worker |
| `http://` | `https://` | "Always Use HTTPS" on the zone |
| `ascervon-production.<subdomain>.workers.dev` | none (disabled) | `"workers_dev": false` above |
| An interim production domain, if launched before the switch (the runbook allows it) | `https://ascervon.com/$1`, 301, path and query kept | Redirect Rule or Bulk Redirect on the interim zone; keep the interim domain registered and redirecting for at least 12 months; Search Console change of address |
| `ascervon-staging.<subdomain>.workers.dev` | none | Stays the Access-protected, noindex preview with its own database. Do not redirect it |
| A legacy Vercel deployment, if one still exists (`vercel.json`, `NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL` fallback in `brand.ts:28`) | `https://ascervon.com` | Remove the Vercel project, or set its domain to redirect; otherwise it is an indexable duplicate (`VERCEL_ENV=production`) |
| Old logo URLs `/brand/ascndix-*.svg` | none | Never linked from the site; 404 is acceptable |

No ascndix domain was ever bought (`docs/phase-v/BRAND-AND-DOMAIN.md:3`), so
there is no old brand domain to redirect.

### 8.4 Canonical, sitemap and robots behaviour

All derive from `brand.url` (`NEXT_PUBLIC_SITE_URL`): `metadataBase`
(`src/app/layout.tsx:55`) turns relative canonicals into
`https://ascervon.com/...`; `SITE` (`src/seo/site.ts:4`) builds every sitemap
`<loc>` and JSON-LD `url`/`@id`; `robots.ts:19` writes the `Sitemap:` line.
Robots allows crawling only when the runtime environment is production
(`DEPLOY_ENV`); preview and development disallow everything and send
`X-Robots-Tag: noindex`. Without `NEXT_PUBLIC_SITE_URL` the origin falls back
to `https://example.com`, which the config manifest flags as a launch blocker.

### 8.5 Email sending domain

Provider in code: Resend (`RESEND_API_KEY`). Verify `ascervon.com` in Resend
and copy the exact values it shows; the shapes are:

| Record | Host | Type | Value |
| --- | --- | --- | --- |
| DKIM | `resend._domainkey.ascervon.com` | TXT | public key from Resend |
| SPF (return path) | `send.ascervon.com` | TXT | `v=spf1 include:amazonses.com ~all` (as shown by Resend) |
| Bounce/feedback | `send.ascervon.com` | MX | `feedback-smtp.<region>.amazonses.com`, priority 10 (as shown by Resend) |
| DMARC | `_dmarc.ascervon.com` | TXT | `v=DMARC1; p=none; rua=mailto:<reports mailbox>; adkim=r; aspf=r` → `p=quarantine` after two clean weeks → `p=reject` when stable |
| Apex SPF (only if the mailbox provider sends as `@ascervon.com`) | `ascervon.com` | TXT | one record: `v=spf1 include:<mailbox provider> ~all` |
| Inbound mail | `ascervon.com` | MX | the mailbox provider's, or Cloudflare Email Routing |

All DNS-only (grey cloud). Then set (secrets and vars per the runbook):
`OUTBOUND_FROM_EMAIL="Ascervon <…@ascervon.com>"`,
`INQUIRY_FROM_EMAIL` on the same domain, `INQUIRY_TO_EMAIL` (the founder's
inbox), `NEXT_PUBLIC_CONTACT_EMAIL` (build variable). The Integrations screen
checks that the sender's domain is verified in Resend
(`src/server/config.ts:314`). HSTS is sent with `includeSubDomains`, so every
subdomain that serves HTTP must also serve HTTPS; mail-only hosts are
unaffected.

## 9. Rollback

| Layer | Rollback |
| --- | --- |
| Code and assets | The migration is one commit: `git revert <commit>`, rebuild, redeploy (preview first). Restores `brand.ts`, the old `public/brand` files, the favicon and mark |
| Build variables | Restore the previous `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_CONTACT_EMAIL` and **rebuild** |
| Domain | Remove the custom domains from the worker and the Redirect Rule; re-enable `workers_dev` only if that address must serve again |
| Email DNS | Harmless to leave; set the sender variables back |
| Data | No schema change. Agreements drafted after the switch keep the new legal name (they are records; do not rewrite them). Old proposal links show whichever name is live |
| Browser | With renamed storage keys, a revert costs at most one open tab's draft |
| Social caches | Re-scrape with the platform inspectors |

## 10. Pre-launch clearance check: fictional example names

Every hero, industry world and service demo uses invented businesses,
products and places, each labelled fictional or example on screen. Before
launch, run a quick trademark and web search on each (same market as the
company's) and rename any that collides with a real business; renaming one is
a text change in the files listed. "Hero" = above the fold on a service or
industry page (highest exposure); "industry world" = the in-page experience on
an industry page; "service demo" = the interactive demo on a service page.
Person names (e.g. Mara Ellison, Dana Reyes) and street names are generic and
not listed. Generic placeholders ("Example Co.", "Example & Co.",
"Example Studio", `*.example.com`) need no check.

Line numbers as of 2026-12-12 (some files are being edited in parallel).

| # | Name | Surface | What it is in the example | Where (under `src/components/`) |
|---|---|---|---|---|
| 1 | Alder Health | hero | customer (invoice list) | `heroes/routes/service-frontend-development.tsx:61` |
| 2 | Ashwater | hero | place (rail destination) | `heroes/routes/service-branding.tsx:110,126,144` |
| 3 | Fernhill | hero, industry world, service demo | town; also Fernhill Heating, Fernhill Flowers, Fernhill Studio, Fernhill Cold Storage, Fernhill School | `demo/demos/ExperimentLab.tsx:162`; `demo/demos/LifecycleStudio.tsx:738`; `demo/demos/WorkflowEngine.tsx:131`; `heroes/routes/industry-real-estate.tsx:8,169,239`; `heroes/routes/service-local-seo.tsx:147`; `industry/worlds/RealEstateWorld.tsx:9,198,202,359,387,481,563` |
| 4 | Finch Row Bakeries | hero, industry world | bakery business (prospective client) | `heroes/routes/industry-professional-services.tsx:78,97`; `industry/worlds/ProfessionalWorld.tsx:46,81,1027,1042` |
| 5 | Harbor Supply | hero | customer (invoice list) | `heroes/routes/service-frontend-development.tsx:56` |
| 6 | Hollin Bridge | hero | town | `heroes/routes/service-local-seo.tsx:82,156` |
| 7 | Hollowfield | hero, industry world | homewares brand (e-commerce) | `heroes/routes/industry-ecommerce.tsx:87`; `industry/worlds/CommerceWorld.tsx:188,190,263,405,497,667` |
| 8 | Kelby Junction | hero | station / place | `heroes/routes/service-branding.tsx:107,124,144` |
| 9 | Kestrel Labs | hero | B2B software company | `heroes/routes/industry-b2b-saas.tsx:198`; `heroes/routes/service-frontend-development.tsx:57` |
| 10 | Mesa Foods | hero | customer (invoice list) | `heroes/routes/service-frontend-development.tsx:58` |
| 11 | Norrow Line | hero | regional rail line (identity specimen) | `heroes/routes/service-branding.tsx:11,56,101,105,141` |
| 12 | Orbit Freight | hero | customer (invoice list) | `heroes/routes/service-frontend-development.tsx:59` |
| 13 | Pine & Co | hero | customer (invoice list) | `heroes/routes/service-frontend-development.tsx:60` |
| 14 | Wrenmoor House | hero, industry world | hotel | `heroes/routes/industry-hospitality-luxury.tsx:8,97,148,168`; `industry/worlds/HospitalityWorld.tsx:10,97,100,243,246,403,759,762` |
| 15 | Alder & Finch | industry world | SaaS customer | `industry/worlds/SaasWorld.tsx:951` |
| 16 | Alder & Pike | industry world | heating and plumbing company | `industry/worlds/HomeServicesWorld.tsx:143,147,500,515` |
| 17 | Brookmere Capital | industry world | conflict-check party | `industry/worlds/ProfessionalWorld.tsx:1044` |
| 18 | Calder Marine | industry world | Calder Marine Supply, client | `industry/worlds/ProfessionalWorld.tsx:1062,1067,1082` |
| 19 | Fernbrook Planner | industry world | SaaS product | `industry/worlds/SaasWorld.tsx:11,568` |
| 20 | Harbor Lane Studio | industry world | SaaS customer | `industry/worlds/SaasWorld.tsx:895` |
| 21 | Harbour Line Credit | industry world | conflict-check party | `industry/worlds/ProfessionalWorld.tsx:1084` |
| 22 | Harrow & Pine | industry world | Harrow & Pine Studio, client | `industry/worlds/ProfessionalWorld.tsx:1015` |
| 23 | Norland Freight | industry world | client | `industry/worlds/ProfessionalWorld.tsx:1016` |
| 24 | Ostrander Group | industry world | client | `industry/worlds/ProfessionalWorld.tsx:1106,1121` |
| 25 | Pellam Holdings | industry world | conflict-check party | `industry/worlds/ProfessionalWorld.tsx:1110,1123` |
| 26 | Pinecrest | industry world, service demo | Pinecrest Labs / Schools Trust / Survey Co., customers | `demo/demos/FrontendStudio.tsx:80`; `demo/demos/LifecycleStudio.tsx:739`; `industry/worlds/SaasWorld.tsx:923` |
| 27 | Wexley Dental Group | industry world | client | `industry/worlds/ProfessionalWorld.tsx:1014` |
| 28 | Altamar Travel | service demo | customer | `demo/demos/LifecycleStudio.tsx:746` |
| 29 | Birchway Books | service demo | customer | `demo/demos/LifecycleStudio.tsx:744` |
| 30 | Blue Fen Utilities | service demo | customer | `demo/demos/FrontendStudio.tsx:77` |
| 31 | Brightwater Property Services | service demo | lead | `demo/demos/LeadEngine.tsx:826` |
| 32 | Brindlemoor | service demo | town (branch) | `demo/demos/LocalVisibility.tsx:810,822,823,831` |
| 33 | Calder Ridge Mechanical | service demo | HVAC business (AI search demo) | `demo/demos/AnswerEngine.tsx:14,78,106,128,150,151,168,182,196,204,250,317,350,614` |
| 34 | Cinder Lane Bakery | service demo | customer | `demo/demos/FullStackTrace.tsx:106` |
| 35 | Cobalt Bay Clinics | service demo | customer | `demo/demos/LifecycleStudio.tsx:742` |
| 36 | Copperleaf Dental | service demo | customer | `demo/demos/FrontendStudio.tsx:83` |
| 37 | Corrandale | service demo | town (branch) | `demo/demos/LocalVisibility.tsx:778,791,792,800` |
| 38 | Fennick Cross | service demo | town (branch) | `demo/demos/LocalVisibility.tsx:840,854,856,863` |
| 39 | Fieldstone Clinics | service demo | customer | `demo/demos/FullStackTrace.tsx:107` |
| 40 | Glacier Point Storage | service demo | lead | `demo/demos/LeadEngine.tsx:872` |
| 41 | Granite Bay Hotels | service demo | customer | `demo/demos/FrontendStudio.tsx:82` |
| 42 | Greyfield Studio | service demo | customer | `demo/demos/LifecycleStudio.tsx:747` |
| 43 | Harbor Test Logistics | service demo | freight company | `demo/demos/AIPipeline.tsx:12,837,858,936`; `demo/demos/AgentWorkforce.tsx:139,142,158,160,167`; `demo/demos/FrontendStudio.tsx:75`; `demo/demos/FullStackTrace.tsx:105,490`; `demo/demos/IntegrationLab.tsx:83,84`; `demo/demos/WorkflowEngine.tsx:124` |
| 44 | Harborline Freight | service demo | customer | `demo/demos/LifecycleStudio.tsx:740` |
| 45 | Kestrel Freight | service demo | lead | `demo/demos/LeadEngine.tsx:871` |
| 46 | Kestrel Works | service demo | customer | `demo/demos/LifecycleStudio.tsx:743` |
| 47 | Kestrel Yard | service demo | Kestrel Yard Storage / Services, customer | `demo/demos/FrontendStudio.tsx:78`; `demo/demos/FullStackTrace.tsx:100` |
| 48 | Larkhaven | service demo | town (branch) | `demo/demos/LocalVisibility.tsx:749,761,769,795,858` |
| 49 | Larkspur Dental Group | service demo | dental group | `demo/demos/AgentWorkforce.tsx:185,188,192,203` |
| 50 | Linden Row | service demo | Linden Row (Clinics), customer | `demo/demos/LifecycleStudio.tsx:748`; `demo/demos/WorkflowEngine.tsx:138` |
| 51 | Lumen Dental Group | service demo | dental group (also the portal demo client) | `demo/demos/FullStackTrace.tsx:101` |
| 52 | Marlow Street Clinics | service demo | lead | `demo/demos/LeadEngine.tsx:873` |
| 53 | Northgate Facilities | service demo | facilities-management company | `demo/demos/AgentWorkforce.tsx:96,99`; `demo/demos/CampaignIntelligence.tsx:11,239,699`; `demo/demos/FrontendStudio.tsx:554`; `demo/demos/FullStackTrace.tsx:159`; `demo/demos/IntegrationLab.tsx:53`; `demo/demos/LifecycleStudio.tsx:741`; `demo/demos/SearchAudit.tsx:121,222`; `demo/demos/SocialIntelligence.tsx:208,492,718`; `demo/demos/WorkflowEngine.tsx:117` |
| 54 | Northgate Home Services | service demo | field-service company | `demo/demos/DesignStudio.tsx:13`; `demo/demos/LocalVisibility.tsx:57` |
| 55 | Northgate Plumbing | service demo | plumbing business | `demo/demos/LocalVisibility.tsx:790,851` |
| 56 | Orchard Row Clinics | service demo | customer | `demo/demos/FrontendStudio.tsx:76` |
| 57 | Orrin & Vale | service demo | marine instruments company (identity demo) | `demo/demos/BrandSystem.tsx:11,312,417,476,511,535,596,613,712` |
| 58 | Pike Street Bakery | service demo | lead | `demo/demos/LeadEngine.tsx:874` |
| 59 | Quarry Hill Studio | service demo | customer | `demo/demos/FullStackTrace.tsx:108` |
| 60 | Quarry Lane Schools | service demo | lead | `demo/demos/LeadEngine.tsx:875` |
| 61 | Quillstack | service demo | subscription docs app | `demo/demos/LifecycleStudio.tsx:11,568,830,853,867` |
| 62 | Redwater Marine | service demo | customer | `demo/demos/FrontendStudio.tsx:81` |
| 63 | Ridgeline Supply | service demo | customer | `demo/demos/LifecycleStudio.tsx:745` |
| 64 | Saltmarsh Foods | service demo | customer | `demo/demos/FrontendStudio.tsx:79` |
| 65 | Valemar Foods | service demo | customer | `demo/demos/LifecycleStudio.tsx:749` |
| 66 | Westvale Transit | service demo | customer | `demo/demos/FrontendStudio.tsx:84` |

### Also in the client portal demo data

The portal's demo data set (`PORTAL_DATA=fixtures` on the preview, and the
home page screenshot) uses **Halden Light Co.** (`src/portal/source/fixture/halden.ts:43`,
shown in `public/images/portal-command.webp`) and **Lumen Dental Group**
(`src/portal/source/fixture/lumen.ts:13`). Check both as well.

## 11. Founder decisions

1. **Approve the assets** delivered to the §4 spec, and record trademark
   clearance for "Ascervon" (then, and only then, `BRAND_MIGRATION_APPROVED=yes`).
2. **Registered legal entity name**, exactly as on the formation documents.
3. **Casing**: "Ascervon" in running text (default) or all lowercase; and
   whether the header wordmark keeps its CSS lowercase rule.
4. **Positioning and tagline** for the new identity (`brand.positioning`,
   `brand.tagline`, the OG headline).
5. **Mark structure**: two-part (drop-in via `mark-paths.json`) or different
   (manual code change in four files).
6. **Internal identifiers**: keep (default, no visible effect) or rename
   (`--storage-keys=rename`, `--internal=rename`).
7. **Email**: mailbox provider for the public address and DMARC reports
   mailbox; whether emails get an image header (default: text).
8. **Domain timing**: launch production directly on `ascervon.com`, or on an
   interim domain first (then a 301 plan and Search Console change of address).
9. **Fictional names**: clearance check on the list in §10; rename collisions.
10. **Repository rename** (optional) and whether `brand-assets/` stays in the
    public repository after the switch.
