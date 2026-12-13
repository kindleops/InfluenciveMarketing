# Founder decisions (attributed)

Attribution key:
- **F-12D**: founder message, 12 Dec 2026, "Founder Commercial & Infrastructure Decisions".
- **F-13D-infra**: founder message, 13 Dec 2026, on the existing Cloudflare account.
- **F-13D-P2**: founder message, 13 Dec 2026, Phase II brief.
- **F-13D-S3**: founder message, 13 Dec 2026, "Creative Direction Review & Stage 3
  Flagship Authorization".
- **F-13D-HO**: founder message, 13 Dec 2026, archive and handoff request.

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

## Pending or awaiting the founder
- Stage 3 flagship review (not yet built).
- The service expansion addendum's full text (not received).
- Final typography (after rendered comparison).
- Final palette and logo (Lumen identity engagement).
- Named people for `/about`.
- Counsel-reviewed legal text.
- Database provisioning authorisation.
- Credential-incident remediation (security desk).
