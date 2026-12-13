# Brand migration inventory — ascndix → Ascervon

**Status: prepared, not executed.** The name, domain and handle are secured, but
definitive visual assets, founder approval and trademark clearance are still
outstanding. No production rebrand happens before all three. No temporary logo
has been introduced.

## How the brand is wired

The visible identity flows from a few places only. 75 references in `src/`
read the name, URL or legal name through `brand`; none of them hardcodes it.

| Surface | Source | Change at migration |
|---|---|---|
| Name, legal name, positioning, tagline, description | `src/config/brand.ts` | `name`, `legalName` (registered entity), `description`; review `positioning` and `tagline` |
| Canonical origin (metadata, sitemap, JSON-LD, emailed links) | `NEXT_PUBLIC_SITE_URL` | Set to `https://ascervon.com` on the production worker when the domain is attached |
| Contact address | `NEXT_PUBLIC_CONTACT_EMAIL` | A verified Ascervon mailbox |
| Outbound email sender | `OUTBOUND_FROM_EMAIL` (and the email provider's domain verification) | A sender on the verified Ascervon domain |
| Social links | `brand.social` (empty entries are hidden) | Add the `@ascervon` profile URLs once live |
| Mark (header, footer, workspace, portal, proposals) | `src/components/brand/BrandMark.tsx`, `Ascent.tsx`, `ascent-geometry.ts`, `mark.ts` | Replace with the definitive Ascervon geometry |
| Favicon, touch icon, social image | `src/app/icon.svg`, `src/app/apple-icon.tsx`, `src/app/opengraph-image.tsx` | Regenerate from the final mark |
| Downloadable logo files | `public/brand/ascndix-logo.svg`, `-logo-dark.svg`, `ascndix-mark.svg`, `-mark-dark.svg` | Replace and rename (`ascervon-*`); update README links |
| Consultant name ("… Intelligence" in the header, panel, `/intelligence`, footer "Ask Intelligence") | Derived from `brand.name`; footer label in `src/config/navigation.ts` | Follows `brand.name` automatically |

## Internal identifiers (no visitor impact)

These names aren't visible to visitors. Changing them is optional. Two of them
have side effects:

| Identifier | Where | Note |
|---|---|---|
| Browser storage keys `ascndix:architect`, `ascndix:architect-ai`, `ascndix:attribution`, `ascndix:blueprint` | `ProjectArchitect.tsx`, `AiArchitect.tsx`, `IntakeFlow.tsx`, `content/intake.ts` | Renaming drops any in-progress drafts visitors saved. Keep these keys, or migrate (read old, write new) for one release. |
| Development MFA key seed `ascndix-development-only-mfa-key` | `src/server/auth/mfa.ts` | Development only. Renaming invalidates local MFA enrolments; harmless. |
| Local SQLite file `.data/ascndix.sqlite` | `src/server/db/index.ts`, `.env.example` | Local only. Renaming starts a fresh local database. |
| Test accounts `*@ascndix-dev.invalid` | `src/app/api/internal/dev/seed/route.ts`, `e2e/*.spec.ts` | Test fixtures on a reserved domain. Rename together, or leave as is. |
| Consultant transcript key `studio:consultant` | `ConsultantChat.tsx` | Already brand-neutral; no change needed. |
| Package name `brand-platform` | `package.json` | Neutral; no change needed. |
| Worker names (now `ascervon-staging`, `ascervon-production`) | `wrangler.jsonc` | Renamed in Phase X for scoping inside a shared Cloudflare account. |
| Repository name `InfluenciveMarketing` | GitHub | Optional rename. Update the Workers Builds connection afterwards. |

## Copy and documentation

| Item | Where |
|---|---|
| Comments naming "ASCNDIX" as the system | `src/server/workforce.ts`, `src/server/config.ts` (ANTHROPIC_API_KEY purpose), `.env.example` |
| README identity section and logo links | `README.md` |
| Historical phase documents | `docs/phase-iv`, `docs/phase-v`, `docs/phase-vi` (historical record; leave as written) |
| "Influencive" mentions | `docs/phase-iv/RUNBOOK.md`, `docs/phase-vi/DEPLOY-CLOUDFLARE.md` (repository name only) |

## Order of operations when approved

1. Founder approves the final assets and trademark clearance is complete.
2. Replace the mark geometry and icon sources; regenerate the favicon and social
   image; replace `public/brand` files.
3. Update `src/config/brand.ts`.
4. Production worker: set `NEXT_PUBLIC_SITE_URL=https://ascervon.com`, the contact
   email and the email sender. Attach the domain in Cloudflare; TLS is issued
   automatically.
5. Run the full regression suite and the SEO checks (canonical, sitemap and
   JSON-LD origins), then visually review the header, footer, workspace, portal,
   proposals and emails.
6. Optionally migrate the browser storage keys (dual read for one release).

## Phase VIII additions: commercial documents, client surfaces, metadata

These follow `src/config/brand.ts` automatically once it changes; each still
needs a visual check after the switch.

| Surface | Reads | Check after the switch |
| --- | --- | --- |
| Proposals (secure link and printed) | `brand.name` in `src/components/proposals/ProposalDocument.tsx`, `src/app/p/` | Header, footer and print layout |
| Agreements | `brand.legalName` in `src/server/agreements.ts` | **The legal entity name must be the registered entity**, not the brand; set `legalName` from the company's formation documents |
| Transactional emails | `brand.name`, `brand.url`, `brand.positioning` in `src/server/email/layout.ts` and `templates/*` | Sender name (`OUTBOUND_FROM_EMAIL`), sending domain DNS (SPF, DKIM, DMARC) on the new domain |
| Client portal and invitations | `brand.name` across `src/app/portal/*` | Welcome, team, help and invitation pages |
| Solutions consultant | "… Intelligence" from `brand.name` | Header button, panel title, `/intelligence` |
| Metadata and Open Graph | `src/seo/site.ts`, `src/app/opengraph-image.tsx`, `src/app/icon.svg`, `src/app/apple-icon.tsx` | Regenerate images from the approved mark |
| Social profiles | `brand.social` | Handles secured (@ascervon) before linking |
| Domain references | `NEXT_PUBLIC_SITE_URL`, `wrangler.jsonc` routes, Cloudflare zone | Canonical URLs, sitemap host, robots, redirects from any old domain |
| Internal terminology | Comments naming "ASCNDIX" in `src/server/workforce.ts`, `src/server/config.ts` (ANTHROPIC_API_KEY purpose) | Optional; no visitor impact |

Order: approval and trademark clearance → `brand.ts` (name, legal name,
positioning) → mark and images → domain, DNS and email authentication →
visual check of every surface above → redirects. Cloudflare stays the
infrastructure standard; nothing in this list needs a different host.
