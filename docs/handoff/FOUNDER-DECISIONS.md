# Founder decisions (attributed)

Attribution key:
- **F-12D**: founder message, 12 Dec 2026, "Founder Commercial & Infrastructure Decisions".
- **F-13D-infra**: founder message, 13 Dec 2026, on the existing Cloudflare account.
- **F-13D-P2**: founder message, 13 Dec 2026, Phase II brief.
- **F-13D-S3**: founder message, 13 Dec 2026, "Creative Direction Review & Stage 3
  Flagship Authorization".
- **F-13D-HO**: founder message, 13 Dec 2026, archive and handoff request.
- **F-14D-P2A**: founder message, 14 Dec 2026, "Phase II: Stage 3 Creative Approval, Service
  Expansion & Comprehensive Implementation".
- **F-14D-HOME**: founder message, 14 Dec 2026, "Critical Homepage Creative Direction Revision".
- **F-14D-ECR**: founder message, 14 Dec 2026, "Homepage Executive Creative Review".
- **F-14D-CORR**: founder message, 14 Dec 2026, "PHASE II CREATIVE DIRECTION CORRECTION" (governing; verbatim in PHASE-II-DIRECTIVE §G).
- **F-15D-FOUND**: founder message, 15 Dec 2026, a recording of `/preview/home` (Hero A), captioned "Now the newest one you built before. This one".
- **F-15D-APPROVE**: founder message, 15 Dec 2026, "Homepage Approval & Comprehensive Website Refinement" (governing; PHASE-II-DIRECTIVE §I).
- **F-15D-CREATIVE**: founder message, 15 Dec 2026, "Founder Creative Directive" (governing for creative direction; verbatim in PHASE-II-DIRECTIVE §J), with a same-day clarification on the homepage.
- **F-13D-LABS**: founder message, 13 Dec 2026, "Ascervon Labs" (worked on branch `claude/ascervon-labs`).

Values (prices, margins) are deliberately omitted here: the repository is public. They live
in the private commercial desk, the private launch desk and the app's settings.

## Phase II creative (stored in the Creative Audit Studio; exported in `ascervon-private-handoff.zip` → `p2/studio-export/creative-studio-export.json`)

All 18 records below were entered by Claude from the founder's written instruction F-13D-S3.
They were not clicked by the founder in the studio, and each record carries that attribution.

| Key | Decision | Status |
|---|---|---|
| idea | Working set: one component, not universal; six worlds | Changes requested |
| type | Explore Archivo/Newsreader/Plex **and** Schibsted; decide in rendered flagships; remove italic accent and gradient headline | Changes requested |
| accent | Ultramarine as provisional corporate accent; vermilion for technical states, green for operations; product palettes | **Approved** (choice: ultramarine) |
| fields | Do not overcorrect into white sheets or technical documents everywhere | Changes requested |
| materials | Approved, with broader palette (chrome, platinum, crystal, liquid glass…) | **Approved** |
| motion | v1 too restrictive; choreographed, purposeful, no hijack | Changes requested |
| demos | Nineteen distinct product worlds | **Approved** |
| names | Working names stay internal | **Approved** (choice: internal) |
| tail | Remove shared lower template; no three-section limit | **Approved** (amended) |
| nav | Premium navigation with clear commercial access | Changes requested |
| home | Rebuild as cinematic institution introduction | Changes requested |
| flagship_industry | Hospitality & luxury | **Approved** |
| flagship_portfolio | Biluxr | **Approved** |
| stage3 | Six flagships authorised; no propagation before review | **Approved** |
| fixes | Seven immediate correctness fixes | **Approved** |
| expansion | Service architecture reconciliation (plan now) | Changes requested (work item) |
| evidence | Stage 3 review evidence requirements | **Approved** |
| studio | Persistence verification and Stage 3 review area | Changes requested (work item) |

Stage 1: the founder's studio export contained zero decisions, flags and audit entries. The
database was confirmed empty, so their earlier selections were never stored. The save path
was later verified to work in the artifact viewer.

## Infrastructure and commercial (earlier; full records on the private launch desk, 48 decision keys)

| Area | Decision | Source |
|---|---|---|
| Cloudflare | Use the existing paid account. No new account and no second Workers Paid subscription. Dedicated Ascervon Workers (`ascervon-staging`, `ascervon-production`), Hyperdrive, secrets and per-Worker scoped tokens. Data isolated from other businesses. | F-13D-infra (`arch.cloudflare_account` approved, `spend.workers_paid` approved: existing subscription) |
| Database | Moved from "approved in principle" (Neon) to **changes requested**. Plan recommends a new Supabase Micro project in the existing Pro organisation, with Neon as the alternative. Rejected: D1 (no interactive transactions), the shared real-estate project, free tiers for production. **Not provisioned.** | F-12D, F-13D-infra (`arch.database` v2 changes_requested) |
| Email | Existing Workspace, one primary mailbox plus aliases, Resend, SPF/DKIM/DMARC. Plan only. | F-12D |
| Commercial policies | Approved in principle: five classifications, milestones, retainers with allowances, three-month managed terms, monthly advance billing, founder-only execution, minimum and target margin (values private), authority boundaries, business-hours support. Discounts never bypass the minimum margin. No automatic authorisation of price ranges. | F-12D |
| AGNTEI | Spec and draft phase approved, with an autonomy pathway documented | F-12D |
| Acquisition pilot | Plan and budget documented (private) | F-12D |
| Boundaries | No deploy, purchases, DNS changes, payment activation, unapproved pricing or outbound communications without authorisation | F-12D, F-13D-infra, F-13D-P2 §40, F-13D-S3 §16 |

## Stage 3 review outcome (F-14D-P2A, F-14D-HOME)

Recorded from the founder's written messages. Nothing here was clicked in a studio.

| Decision | Detail | Source |
|---|---|---|
| Phase II direction | **Approved** overall, after review of the actual captures, recordings and reviews. Next controlled implementation stage authorised, in eight reviewable waves. | F-14D-P2A §00, §05 |
| Homepage | **Reversed in part.** The Stage 3 homepage overcorrected toward minimalism. Rebuild from the pre-Stage-3 homepage structure (Illustrative Runs, Flows in Motion, engineering showcases, Product Transformation, Production not demos, the six agent safeguards, integrations, Straight Answers), every visual alive, plus three new hero alternatives. Other five flagships keep their approved directions. | F-14D-HOME |
| Biluxr demo values | Booking values may stay only when unmistakably labelled synthetic. Uncalibrated AI confidence figures removed. Done: the confidence reading is masked in the published capture, and the two Duet steps showing options carry a synthetic-booking note. | F-14D-P2A §01.1 |
| Fictional SEO client | "Northgate Facilities" replaced by **Varnholt Facilities** (web search found no firm of that name), reserved `.example` domains kept. Every Northgate variant in demos was renamed. | F-14D-P2A §01.2 |
| Portal demo person | The founder's name replaced by a fictional engagement lead ("Morgan Ellery", id `t-lead`). | F-14D-P2A §01.3 |
| Handoff branch | May be moved to the latest authoritative work after preserving its original revision, verifying history, without destructive force-pushes. Done 14 Dec: 3acd93e preserved as branch `claude/handoff-original-3acd93e` (tag pushes are refused by the session proxy); 3acd93e verified as an ancestor of a3002fd (22 commits ahead, none behind); `claude/website-elite-redesign-ser92e` fast-forwarded to the verified baseline a3002fd. | F-14D-P2A §01.4 |
| Creative Audit Studio | Restore from the supplied old-account archive; reconcile with written directives; do not invent historical approvals. **The archive has not reached this session.** | F-14D-P2A §01.5, §10 |
| Service expansion | Addendum text received (F-14D-P2A §06–§08). Evaluate a target of about 50 to 60 capabilities without forcing page counts, an Ascervon Creative practice, and 13 candidate industries. No invented prices, capacity or results; no activation of unverified services. | F-14D-P2A §06–§08 |
| Performance | The 3D regressions on Home, AI agents and Biluxr must be engineered before public activation, without removing the cinematic direction. Reduced motion must not initialise expensive scenes. Software-rendered results kept separate from real-device measurements. | F-14D-P2A §04 |
| Labs | Established parallel initiative; coordinate shared techniques; no flagship code in the public registry before publication and licensing rights are approved. | F-14D-P2A §09 |
| Lint | Founder asked to resolve "four warnings". Correction: the baseline has **217** warnings; four were the auto-fixable unused directives (now removed). The rest are mostly React Compiler hook rules and are tracked for a planned pass. | F-14D-P2A §11 |
| Boundaries | No production deployment, DNS changes, additional Cloudflare accounts, subscriptions, paid APIs, public publication, unapproved pricing, customer communications, real transactions or publication of confidential assets. | F-14D-P2A §12 |

## Homepage direction (F-14D-ECR, F-14D-CORR, F-15D-FOUND)

| Decision | Detail | Source |
|---|---|---|
| Three hero concepts | Built and reviewed (A, B, C). **Not adopted**: "the original homepage remains the stronger creative and technological direction". Kept privately for future use. | F-14D-ECR, F-14D-CORR §01 |
| Homepage storyboard (nine chapters) | **Superseded**. The section merges and reordering are rejected; the craft notes still apply. | F-14D-CORR |
| Governing rule | "EVOLUTION, NOT REPLACEMENT." Preserve the structure, the hero, live interfaces, glass, depth and motion. Make each example interface a distinct product. Reject any change that is less impressive than the original. Keep a restoration path. | F-14D-CORR §01 to §06 |
| Foundation to evolve | `/preview/home` with Hero A, as built before the concepts. The live `/` is not it. | F-15D-FOUND |
| Homepage evolution | **Done, awaiting founder review** (CURRENT-STATE; `docs/phase-ii/HOMEPAGE-EVOLUTION.md`). Restoration baseline `d9c89b6`. | F-14D-CORR |
| §05: every other page | **Approved to proceed, 15 Dec.** Same section-by-section method on every remaining page, with the homepage as the quality benchmark. Every page audited as preserve / refine / reconstruct / remove. No silent exclusions. | F-14D-CORR §05, F-15D-APPROVE §01, §03 |
| Homepage evolution | **Approved** as the authoritative creative direction. No further homepage concepts. | F-15D-APPROVE |
| Headline typography | Review the recurring white-and-grey sentence treatment; more intentional variation without losing the identity. No broad global redesign. | F-15D-APPROVE §05 |
| Confidential engineering item | **Approved to commit** if technically sound, independently verified and consistent with existing authorization boundaries, as its own commit with regression coverage. Details stay in the private note. | F-15D-APPROVE §06 |
| Commerce ecosystem | New planning workstream: one account, entitlement, subscription, catalog, billing and CRM architecture for Consulting, Labs, Studio, Intelligence, Marketplace and Academy; consent-based capture; phased, without delaying the services launch; not six platforms. | F-15D-APPROVE §07 |
| Labs | Coordinate the outstanding Labs decisions with the Phase II owner; protect unpublished Labs assets from public access. | F-15D-APPROVE §06 |

## Creative reset (F-15D-CREATIVE, 15 Dec)

| Decision | Detail |
|---|---|
| Rollout | **Stopped.** The present visual direction is rejected sitewide: generic interface patterns, oversized everything, slow motion, long phone pages, too much text. |
| Homepage | **Restore the original** (the homepage live until 15 Dec), then refine it: more expensive, polished, compact and sophisticated, without replacing its personality. Engineering improvements are kept. Supersedes the 15 Dec approval of the Phase II homepage. |
| Standard | A cohesive visual system (`docs/creative/VISUAL-SYSTEM.md`). Labs is the internal quality benchmark. |
| Demonstrations | Kept, but each redesigned as a real, distinct product. No shared dark dashboard shell. |
| Copy, proportion, phone, motion | Cut filler and repeated disclaimers; compact compositions; dedicated phone layouts reviewed at 320, 375, 390 and 430px; sequences that make their point in one to two seconds. |
| Method | Four benchmarks first (homepage, SEO, paid media, hospitality), independent reviewers looking at renders and recordings, founder review of recordings **before** propagation. |
| Boundaries | Functionality, SEO architecture, security, CRM, accessibility and Cloudflare compatibility preserved; changes isolated and reversible; no deployment; no interference with the Labs commercial branch. |

## 17 Dec 2026 (after the account switch)
| Topic | Decision |
|---|---|
| Visual direction | "Linear and Cursor style": a modern, elite, premium feel. Implemented as an opt-in premium layer in `src/components/premium/` (first applied on `prop/decisions`, commit a7d4974). |
| Glow | **Allowed.** This reverses the "no neon, glow, blur glow" rule in directives L/M and the builder briefs for the premium layer. Demonstrations keep their light, realistic app windows. |
| Component source | 21st.dev, used as a reference library; take structure and behavior, keep the site's own type, colors and identity. The free plan allows 2 component downloads a day; any paid plan needs the founder's approval. |
| Service × industry pages | Every service gets its own page for every industry (11 × 18), tailored to the niche, built most-searched first in batches. Priority is judged from known query demand; no keyword tool or paid data is used. |

## Pending or awaiting the founder
- Review of the four benchmark recordings (F-15D-CREATIVE §10), and confirmation that the restored homepage is the right original.
- The old-account Creative Audit Studio archive (not received in this session).
- One confidential item, covered in the private handoff note and not in this repository.
- Ascervon Labs decisions still open: see "Open founder decisions" in `docs/labs/HANDOFF.md` on `claude/ascervon-labs`.
- Final typography (after rendered comparison).
- Final palette and logo (Lumen identity engagement).
- Named people for `/about`.
- Counsel-reviewed legal text.
- Database provisioning authorisation.
- Credential-incident remediation (security desk).
