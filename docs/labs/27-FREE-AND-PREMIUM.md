# 27 · Free and premium, by resource type (proposed)

Status: **proposal for founder review**, written 15 Dec 2026 for the founder's commercial
directive F-17D (product side, §04) and the founder's follow-up the same day (commercialise
existing work first; fastest paths to launch, sections 5 and 6). It plans; it builds nothing. The Founding Collection stays
as it is and the catalogue does not grow because of this document: every type below that has
no Founding Collection item today is a plan for a later, separately approved release.

**Pricing: proposed privately to the founder; not approved.** This repository is public, so
it holds no Ascervon prices, price ranges, margins or revenue figures (HANDOFF §3). Nothing
here is offered to anyone, and no payment, account or email flow is switched on.

Read with: [doc 21](21-COMMERCIAL.md) (the commercial rules and offer evaluations this
document builds on), [doc 18](18-LICENSING.md) (licences), [doc 28](28-RECURRING-REVENUE.md)
(recurring models), [doc 29](29-RESOURCE-PAGES.md) (the public page every resource gets) and
[doc 25](25-COMMERCIAL-ECOSYSTEM.md) and [doc 26](26-ACCOUNTS-AND-EMAIL.md) (the shared
platform, access tiers, accounts and email, written in parallel by the platform lane).

## 1. The rule for every type

Three relationships are defined for each resource type, and they must hold together:

1. **Free is useful on its own.** Someone who never pays can install, use, adapt and ship the
   free resource in commercial work. It is complete for its job, documented, and not a demo
   of something else.
2. **Premium adds substance.** A premium offer is a different, larger piece of work: more
   scope, production hardening, source files, a broader licence, a maintenance commitment,
   support. It is never the free item with parts removed, locked or watermarked (doc 21 §1,
   rules 1 and 2).
3. **The service is the step after both.** When a visitor needs the thing built into their
   own product, with their data and operations, the one contextual line on the page names the
   matching Ascervon service (doc 04 §8, doc 21 §3.8). Labs points only to published,
   verified services (SERVICE-ARCHITECTURE §10, rule 4, on the Phase II branch).

The three columns that close every row below:

- **Licence** points to doc 18. "Commercial licence" means doc 18 §5 option A, which counsel
  has not drafted; it would be sold in the scopes of doc 28 §2.1 (personal, commercial, team,
  agency, enterprise), which follow decision D-6 of [`COUNSEL-BRIEF.md`](COUNSEL-BRIEF.md).
  "Kit licence" and "template licence" are doc 18 §6 and §8 (brief decisions D-1 and D-2),
  also undrafted. Nothing here is a legal conclusion.
- **Gate** uses the access tiers of doc 25 §8 (its fourth tier, engagement, covers client
  teams and does not appear here), applied as doc 26 §2 proposes under
  the founder's decision E13 (`DECISIONS.md`, F-17D). **Public**: indexable, no account, no
  email, no form. **Verified email**: free, but delivered only to a verified account,
  because the server delivers or keeps it (a packaged file, a complete personalised report,
  a saved resource). **Paid**: a purchase or subscription held by an account. Previews,
  demonstrations, documentation and explanations are always public (E13).
- **Founding Collection fit** names the existing items the type already contains, or says
  there are none. Existing items keep their licence and stay free (doc 18 §3.3: code
  released as MIT is never relicensed).

## 2. The fifteen types

"Consulting" and "Studio" are the Ascervon divisions a conversion would reach; the exact
service names come from the Phase II service architecture (doc 23 §5 lists today's mapping).

| # | Type | Free offering (useful on its own) | Premium offering (substantial additional value) | Service conversion | Licence | Gate | Founding Collection fit |
|---|---|---|---|---|---|---|---|
| 1 | **Free UI components** | Each component in full: source, registry install, Experience and Developer modes, six documentation tabs, tutorial, measured size, limitations list | None. The free component is the whole offer. Premium value appears as types 2 and 3, as separate work | Studio: front-end development; Consulting for AI interfaces (agent run log, approval gate, citation answer) | MIT (doc 18 §3 and §4) | Public: page, demo, source, registry install. Verified email only for optional extras (library, update notices) | All ten components (U2, U3, U7, U12, U16, U17, U22, U24, U27, U35) |
| 2 | **Premium UI components** | The public page of each premium component: live demo, full API documentation, accessibility notes, measured size and limitations, so a visitor can judge it fully before paying. Its free relatives stay free | New components with application-grade scope a free item does not have: virtualisation for very large data, server adapters, internationalisation, more states and variants, typed test suites, a written maintenance window and support | Studio: front-end development | Commercial licence (doc 18 §5) | Page public; source paid, through a private registry token (doc 21 §3.2) | None. A premium relative of a free item (for example a virtualised trace explorer) is new work in new files; the free trace waterfall is not changed |
| 3 | **Complete component collections** | The free collections, complete (C0 today; the planned C1 to C6 in doc 12 stay free as planned) | Composed collections: application sections and flows built from many parts, token themes, page-level examples, release notes and updates for a stated period | Studio: front-end development and web design | Commercial licence | Page public; source paid | C0 is the free collection; no premium collection exists |
| 4 | **Motion libraries** | The width-axis headline, the shared motion runtime, the easing and spring editor with its MIT-0 exports; each motion component ships a designed reduced-motion still state | A curated set of choreographed sequences and scroll-linked stages, each with a still state, a measured cost on real devices and documentation of when not to use it | Studio: interactive digital experiences, only once that service is published (doc 23 §5) | MIT (free); commercial licence (premium) | Free items public; premium source paid | U7 width-axis headline; T3 easing editor |
| 5 | **Optical glass and advanced material systems** | The optical glass component with its three honest tiers, the caustic field and the optical glass playground, all MIT | A material system: further materials (for example metal, liquid, paper), a preset library, per-device quality tiers chosen from measurements on real GPUs, and documentation of fallbacks. Not before real-GPU testing exists (HANDOFF §7.9) | Studio: interactive digital experiences | MIT (free); commercial licence (premium) | Free items public; premium source paid | U2 optical glass, U3 caustic field, P1 optical glass playground |
| 6 | **Branding kits** | The fictional kits as complete reference systems: guidelines, tokens (MIT), applications, downloads | A mark-free **brand system template**: guideline document source, token architecture and application layouts with no fictional marks, for a team's own identity (doc 21 §3.5). Never a fictional brand's identity for adoption | Studio: branding | Kit licence (doc 18 §6); tokens MIT | Public: kit book, films, previews, copyable tokens, licence. Verified email: the complete kit package. Template paid | K3 Fenholm, K5 Halvarre (both stay free) |
| 7 | **Website templates** | Complete example websites for fictional brands, with downloadable source | A production template: more page types, a content model and CMS adapter, deployment guide, dependency updates for a stated period, labelled as a template and never as client work (doc 21 §3.3) | Studio: web design | Code MIT and content under the kit licence (free); template licence (premium, doc 18 §8) | Public: live preview, walkthrough, source readable on the page. Verified email: the packaged app. Premium paid | W1 Fenholm example website (stays free) |
| 8 | **Software starter kits** | The planned free Next.js starter (M3, doc 03 §6): tokens, fonts, the GPU runtime, the reduced-motion contract and three components | Application starters for common product shapes (authenticated dashboard, content site, commerce front end), written fresh for Labs, with a stated security model and a patch commitment (doc 21 §3.6) | Consulting or Studio: web application and back-end engineering | MIT (free); commercial licence (premium) | Public if the free starter is published in the distribution repository (D5); otherwise its packaged ZIP needs a verified email. Premium paid | None (M3 is planned, not built) |
| 9 | **AI agent architectures** | The three agent-interface components, plus written reference patterns (human approval before consequential actions, a readable run log, cited answers) with diagrams and plain-language trade-offs | A reference implementation repository: an agent loop with approval gates, tracing, evaluation fixtures and redaction, written fresh (never extracted from Ascervon's portal, workspace or CRM, doc 14), using the buyer's own model accounts | Consulting: AI agent development | MIT and CC BY 4.0 for prose (free); commercial licence (premium) | Public; premium repository paid | U16 approval gate, U22 agent run log, U24 citation answer |
| 10 | **Automation kits** | The planned automation planning workbook (M4) and ROI tool (T7): process inventory, approval-gate mapping, stated assumptions | Workflow packs with runbooks, test data, failure handling and approval points, each documented for the platforms it targets | Consulting: automation | Template licence (workbook); MIT for code; commercial licence (premium packs) | Public: workbook preview, the ROI tool's on-screen result. Verified email: the editable workbook and the complete report. Premium paid | None today; the approval gate is the matching interface piece |
| 11 | **MCP integrations** | Discovery through the shadcn registry and its MCP server, which already works with no extra code from Labs (doc 22 §12); later, an open-source, local, read-only server for Labs documentation | Integration templates for teams writing their own MCP servers: authentication patterns, permission scoping, tests, logging. **No hosted server** (doc 06 §2 excludes hosted MCP servers: they carry running cost and security exposure) | Consulting: AI agent development and integrations | MIT (free); commercial licence (premium) | Public; premium paid | None (the registry route works today without one) |
| 12 | **Digital documents** | Editable source documents with a worked fictional example: the planned project brief kit (M1), brand guidelines source (M2), pitch and proposal deck source (M5) | Extended document systems: more variants, the source files in several formats, printable layouts, a usage guide and updates | Consulting (briefs, proposals); Studio (guidelines, decks) | Template licence (doc 18 §8, D3) | Public: description, a rendered preview of every page, contents, licence. Verified email: the editable files. Premium paid | None (M1, M2, M5 are planned, not built) |
| 13 | **Business playbooks** | Labs does not duplicate the site's existing guides and playbooks (doc 03 §1). A Labs playbook exists only where it is tied to a Labs resource, as its method in plain words | Implementation packs that pair a playbook with its working templates, checklists and worksheets | Consulting: the matching engagement | CC BY 4.0 (prose); template licence (worksheets) | Public: the playbook text. Verified email: worksheet files. Premium paid | None |
| 14 | **Interactive creative tools** | Every browser tool in full: no limits on exports, no watermark, settings shared by URL, nothing stored on a server | Only capabilities that cost money to provide on a server (for example batch rendering or saved libraries across devices). Browser-only features are never gated: a client-side gate is unenforceable and would be the crippleware section 3 rules out (doc 21 §3.7) | Studio: branding, web design; SEO for the share-ready head | MIT (tool source); exports MIT-0 where doc 18 sets it (easing snippets §9, Composer output §10); other tool exports' licence not yet set (proposed MIT-0, for counsel) | Public: every tool and every export made in the browser; Composer entirely, including export (doc 17). Verified email: saved configurations across devices. Server-backed capability paid | T1 OKLCH palette, T3 easing editor, T8 share-ready head, P1 playground, P2 Composer (experimental beta) |
| 15 | **Educational resources** | One tutorial per resource (D9) and technical write-ups (doc 22 §11), all indexable | Professional education: live workshops, cohort courses or team training. Needs a founder decision, because D9 defers the Academy and doc 21 §1 rule 7 currently rules out paid education (doc 28 §3.10) | Consulting: team training as an engagement | CC BY 4.0 (prose), MIT-0 (snippets) (doc 18 §4) | Public (tutorials, write-ups); paid courses | A tutorial on every component page today |

### Notes on particular rows

- **Rows 2 and 3 compared.** A premium *component* is one larger part; a premium
  *collection* is a composed set. Doc 21 §3.2 recommends one collection as the first direct
  offer, and this document keeps that order.
- **Row 5 needs evidence first.** Material systems sell on visual quality across devices.
  None of the GPU resources has been seen on a real GPU (doc 24 summary). A premium material
  system before that testing would sell claims Labs cannot back.
- **Row 6 never sells a fictional identity.** Selling Fenholm or Halvarre marks for a real
  business would invite trademark conflict for the buyer and contradict the kit licence
  (doc 18 §6.2, "Identity use").
- **Rows 8, 9, 10 and 11 carry liability.** Code that handles authentication, payments,
  agents acting on systems, or tool access ships risk to every buyer. Each needs a named
  maintainer, a security review per release and a written patch policy before it is sold.
- **Row 14 and Composer.** Doc 17 rules out accounts and server-side storage of compositions
  permanently. A paid Composer tier would need the founder to reverse that ruling first (doc
  28 §3.3). Until then, Composer stays free and complete.

## 3. Anti-patterns Labs does not use

Each is a way of making free worse so that paid looks better, or of pressuring a decision.
All are ruled out, in free and premium alike.

| Anti-pattern | What it looks like | Why it is out | Rule |
|---|---|---|---|
| **Crippleware** | A free component without keyboard support, a free tool that exports at low resolution, a free kit missing its tokens | Free must be useful on its own; a broken free item damages the brand more than none | Doc 21 §1 rules 1 and 2 |
| **Retroactive paywall** | Moving something free behind payment, or shortening its licence | Breaks trust with everyone who adopted it; MIT code cannot be withdrawn anyway | Doc 18 §3.3 |
| **Usage caps on free** | Copies a day, exports a month, "three free downloads" | Exactly the restriction doc 21 §4 notes in one competitor and rules out for Labs; E13 changes who registers, not how much they may take | Doc 21 §1 rule 3 |
| **Watermarks and forced credit** | A logo burned into exports, required links in code | Exports may carry a small, removable credit only, never inside code or tokens | Doc 04 §6, doc 22 §13 |
| **Fake scarcity and urgency** | Countdown timers, "only 10 left" on digital goods, "price goes up tonight" unless it is true and dated | Digital goods are not scarce; manufactured urgency is a dark pattern | Doc 21 §1 rule 5 |
| **Fabricated social proof** | Download counts, "used by", testimonials or ratings that are not measured and real | Never fabricate (HANDOFF §3); structured data never invents ratings (doc 22 §7) | D6 |
| **Email walls on public content** | An email form in front of a preview, demo, documentation page, source on the page, a registry install or a browser export | E13 keeps all of these public and indexable; a gate on them would also break search and the shadcn CLI | E13; doc 26 §2 |
| **Gate before value** | Asking for an email before the visitor can see what the download contains, or a gate that opens as a pop-up | The page is complete without the download; the request appears only on the download or save action, inline, labelled "free, needs a verified email" | Doc 26 §2.3 |
| **Undisclosed enrolment** | Registering for a free download silently subscribes the person to promotional email | Transactional delivery and promotion are separate; promotion needs its own consent | E13; doc 26 §6 and §7 |
| **Pro badges through the free catalogue** | Locked cards and "Pro" ribbons mixed into free listings | Turns a free library into an advertisement; premium items have their own clearly marked pages | Doc 21 §3.2 |
| **Early access as a waiting room** | Free resources released to paying members first | Turns free releases into a paid queue | Doc 21 §3.9 |
| **Hard cancellation** | Cancellation by email only, retention mazes, hidden renewal | Cancelling must be as easy as joining; renewal dates stated before purchase | Doc 21 §1 rule 5 |
| **Confusable licences** | A premium file importing an MIT file so it looks paid, or a page that does not say which licence a part is under | Paid code lives in separate files with its own header; each part's licence is shown before it is added | Doc 18 §5 |
| **Upgrade interruptions** | Pop-ups, modals or banners offering premium while someone uses a free resource | The upgrade path is one quiet, labelled section on the page (doc 29 §5) | Doc 04 §8 |

## 4. Registration gates

The founder's decision E13 (F-17D §05, recorded in `DECISIONS.md`) changes F-13D-LABS §03:
email registration is intended for **valuable downloads, exports, complete personalised
reports and saved resources**, while public previews, demonstrations, documentation and
explanatory content stay accessible and indexable. Doc 26 §2 proposes the mechanism and
reads the four categories narrowly, as things the server delivers or keeps. This document
follows that reading, and the gate column in section 2 applies it type by type.

What that means for free and premium:

1. **The free value is in the public part.** Every free resource is useful from its public
   page alone: a component can be read, installed and shipped; a kit's book teaches the
   system and its tokens can be copied; a document's every page can be read in the preview.
   The verified email opens the *packaged* form, not the value itself. This is what keeps
   "free provides genuine value" true under E13.
2. **A verified email is not a payment.** A registered-tier resource is free, carries its
   free licence, and never becomes paid (doc 25 §7 rule 5).
3. **Nothing that runs in the browser is gated.** Tool exports, Composer exports and source on
   the page stay public: a browser-side gate is unenforceable and would be crippleware
   (doc 21 §3.7).
4. **Registration is not consent to promotion.** Delivering what was asked for is
   transactional; any promotional email needs separate, recorded consent, and outbound
   communication stays off (E13; doc 26 §13).

Two points for the founder's settlement of doc 26's decision CE1:

- **Packaged files that are also public elsewhere.** If the distribution repository (D5)
  carries the packaged example site or a free starter, a gate on the same files in Labs is
  cosmetic. Either the repository omits the package or the Labs gate is dropped for it.
- **Gated pages still rank on their public part.** A document or kit is discoverable through
  its public preview and explanation (doc 29 §2); the gated file itself is never linked as a
  crawlable URL (doc 26 §2.3), so nothing is cloaked.

## 5. Commercialising the existing Founding Collection first

The founder's instruction of 15 Dec (second message): sell what already exists before the
catalogue grows. The constraint that shapes every row: **what is free stays free.** The ten
components are MIT and cannot be withdrawn or relicensed (doc 18 §3.3); the kits, the site
and the tools stay free in their current form. What can be sold is **additional work built
on them**: larger scope, production editions, packaged source files, broader licences,
updates and support. Defects in a free item (for example the command palette's IME issue) are
fixed in the free item, never held back for a paid one.

**Gaps common to every row** (not repeated below): a counsel-drafted commercial licence
(`COUNSEL-BRIEF.md` D-6, questions C7 and C8); checkout, entitlements and delivery on the
shared platform (doc 25 §7 and §9, doc 31 step LS3); premium source kept outside every public
repository (doc 21 G4; founder decision E9 intends a private repository); a written support
and refund policy (G6); premium documentation and verification to the doc 15 standard; prices
set privately (G7). Effort figures are **estimates** in person-hours for the Labs work only,
excluding the platform work in doc 31 and counsel's time.

| Item | Stays free | What a premium version adds | Gaps before sale (beyond the common ones) | Effort (estimate) |
|---|---|---|---|---|
| U12 Mega-menu | The component, both modes, docs | Composed navigation sections for a premium collection: header, footer and mobile sheet sets wired to a content adapter, more panel layouts | None specific | 30 to 50 h |
| U16 Approval gate | As above | Server finalisation patterns (the free component holds the decision in the browser only, doc 24 item 2), multi-approver and audit-log adapters, composed into an agent console section | The `mode` parameter collision on its page (HANDOFF §4) | 40 to 70 h |
| U17 Wipe comparator | As above | Multi-pane and synchronised video comparison, annotations | Touch-scroll low fixed in the free item first | 30 to 50 h |
| U2 Optical glass | As above | The material system of section 2 row 5 | Real-GPU testing (E10); patent question in doc 18 §3.4 | 80 to 140 h |
| U22 Agent run log | As above | Paging and virtualisation for long runs, adapters for common agent event shapes, composed agent console | None specific | 40 to 70 h |
| U24 Citation answer | As above | Composed answer surfaces (sources panel, comparison of sources) within the agent console; it must not claim to verify that a passage supports a sentence (doc 24 item 6) | Fictional publisher names in the demo (C16) | 30 to 50 h |
| U27 Trace waterfall | As above | A virtualised trace explorer for thousands of spans, as new work in new files (section 2 row 2) | None specific | 60 to 100 h |
| U3 Caustic field | As above | Preset library and per-device quality tiers inside the material system | Real-GPU testing | Included in U2's range |
| U35 Command palette | As above | Asynchronous and server search adapters, composed app-shell section | IME and contrast fixes land in the free item first | 30 to 50 h |
| U7 Width-axis headline | As above | A motion library of choreographed type sequences with still states (section 2 row 4) | Real-device testing; free GSAP lowers the value of motion code alone (doc 28 §5) | 60 to 120 h |
| **The ten together** | All ten | **A composed premium collection** built from the ten: marketing site sections (navigation, glass and caustic heroes, comparison), and an agent console (run log, approval gate, citation answer, trace waterfall, command palette) | As above | 200 to 280 h for the first collection |
| K3 Fenholm kit (renamed 15 Dec, E4) | Kit book, films, tokens, the kit package (registered tier) | A **production edition**: print-ready application files, an extended application set, editable layered source in open formats; and a **mark-free brand system template** derived from its structure (doc 21 §3.5) | Professional name search (C13); asset licence and file split (D-1 to D-3); OFL fonts in a sold bundle (C11); phone first screen (doc 24 item 16) | 60 to 120 h |
| K5 Halvarre kit | As above | As K3: production edition (packaging dielines prepared for print, extended applications) and its share of the brand system template | No static kit package today; fonts not bundled (doc 24 item 17); asset licence | 60 to 120 h |
| W1 Fenholm website | The example site, live and as a registered-tier package | A **production website template**: neutral placeholder content in place of the fictional brand, more page types, content model with a CMS adapter, deployment guide, updates for a stated period (section 2 row 7) | Professional name search (C13); licence split of `marks.ts` and `content.ts` (doc 18 §8, D-3); template licence variant (D-2) | 100 to 180 h |
| T1, T3, T8 Tools | Every tool and every browser export | Only server-backed capabilities: saved palettes and curves across devices, team libraries (section 2 row 14); offered inside Labs Pro rather than sold alone | Review of the round-two redesign and measurement (doc 24 §3); a doc 06 cost line; accounts (doc 26) | 40 to 80 h per capability |
| P1 Optical glass playground | Everything | Nothing sold directly; it is the showcase for the material system | Limitations list on the page (doc 24 item 14) | n/a |
| P2 Composer | Everything, including export | **Composer Pro**: saved compositions, more section types, multi-section pages, premium parts labelled and licensed separately (doc 28 §3.3) | Doc 17's permanent exclusion of accounts must be reversed by the founder; independent review (doc 24 summary); C5 and C6 | 160 to 300 h |

## 6. Fastest path to launch: five offers

Each path below assumes the platform work in doc 31 (step LS2 for accounts and gated
downloads, LS3 for purchases, LS5 for subscriptions, inside Phase II's commerce phases). This document does not design
that infrastructure. "Weeks" are **estimates** of elapsed Labs work for one person, beside the
platform work, and assume founder decisions arrive when needed. Doc 21's gates G1 and G2
(free collections public and maintained for a set period; measured signals) also apply
before any paid offer; their thresholds are the founder's (doc 21 §7 item 6).

| Offer | Fastest honest form | Built from | Critical path | Labs effort (estimate) | Position |
|---|---|---|---|---|---|
| **Premium components** | One composed collection from the ten existing components, one-time licence with an update period | Section 5, "the ten together" | Counsel D-6; doc 31 step LS3; private registry (optional at first: a packaged download can be the first delivery) | 6 to 8 weeks | **First** |
| **Website templates** | The Fenholm site as a production template | W1 | Professional name search (C13); licence split (D-2, D-3); doc 31 step LS3 | 3 to 5 weeks | Second |
| **Branding kits** | Production editions of the two kits, then the mark-free brand system template | K3, K5 | Asset licence D-1 is the blocker; name decision; C11 for bundled fonts | 3 to 6 weeks | Third, gated by counsel |
| **Labs Pro** | Before subscription billing exists: a one-time **all-access pass with a year of releases and updates**, sold on step LS3's purchase path; it becomes the Labs Pro subscription when step LS5 exists (doc 28 §3.1) | All premium items above | At least two premium products and a funded release cadence (doc 21 §3.9); step LS5 for true recurrence | 1 to 2 weeks beyond the products | Fourth |
| **Software starter kits** | A fresh starter that implements proven patterns, never an extraction (below) | Patterns in `src/server/` | Named maintainer; security review per release; doc 21 §3.6 | 4 to 8 weeks per starter, plus review | Last |

**What existing code could become a starter kit (checked, 15 Dec 2026).** Read only, in
`src/server/`:

| Module | What it does | Size |
|---|---|---|
| `auth/password.ts` | scrypt hashing with self-describing parameters; constant work for unknown users | 36 lines |
| `auth/mfa.ts`, `auth/recovery.ts` | TOTP (RFC 6238) with secrets encrypted at rest (AES-256-GCM), single-use hashed recovery codes, replay protection | 174 and 95 lines |
| `auth/roles.ts`, `auth/users.ts` | Staff roles and user records | 77 and 152 lines |
| `ratelimit.ts` | Fixed-window rate limiting in the database, holding across serverless instances | 29 lines |
| `webhooks.ts` | Signature verification for Stripe and Svix-signed providers, timestamp tolerance, a replay ledger | 167 lines |
| `payments/stripe.ts` | Stripe over REST with idempotency keys; refuses live keys without an explicit switch | 202 lines |
| `policy.ts`, `audit.ts` | Action classes (auto, draft only, approval, deny) and an audit trail | 109 and 264 lines |
| `db/` | One interface over SQLite and Postgres | — |

`src/app/portal` and `src/app/workspace` are Ascervon's client portal and staff workspace:
business systems, not starter material.

Assessment:

- **The patterns are starter-grade.** Hardened passwords, MFA with recovery, rate limiting,
  verified webhooks with a replay ledger, idempotent payments with a live-mode guard and an
  approval policy are exactly what a "secure SaaS" or "payments and entitlements" starter
  needs, and they pair naturally with the approval gate and agent run log.
- **Extraction is not recommended.** The modules are coupled to Ascervon's schema, staff roles
  and environment guards; they are the live system's security code, so selling copies
  publishes its design to every buyer and creates two codebases to patch; doc 14 §1 and doc
  21 §3.6 rule out exposing internal software; and the files are shared infrastructure owned
  with the Phase II owner. (They are readable today only because this repository is public,
  which E9 intends to change.)
- **Recommended:** write each starter fresh, implementing the same patterns against its own
  schema, with an independent security review before each release. Candidates, in order:
  an approval-gated agent console starter (uses three Founding Collection components), a
  payments-and-entitlements starter, a secure accounts starter.

## 7. Which types are viable first

Ranked by what already exists, what each would cost to support, and the liability it
carries. "First" still means after doc 21 §5's gates G1 to G8.

| Order | Types | Why |
|---|---|---|
| **Now (free, already built)** | 1, 4, 5, 6, 7, 14, 15 | Founding Collection items exist for each. The work is publishing them well (doc 29), not adding to them |
| **First free additions, after approval** | 12 (M1, M2), 9 (reference patterns as write-ups around the existing three components) | Low running cost, no server, strong service adjacency, and they build on what exists |
| **First premium** | 3 (one composed collection), then 7 (one production template) | Doc 21 §6 stages 2 and 3; one-time licence; support load is bounded; the payment and support path gets tested on the lowest-liability products |
| **Next premium** | 12 (extended document systems), 6 (mark-free brand system template), 2 | Low liability and low running cost; each depends on a counsel-drafted licence |
| **Later, with conditions** | 4 and 5 premium (after real-device and real-GPU testing); 10 (after M4 and T7 exist free); 15 premium (after a D9 decision) | Each needs evidence or a founder decision that does not exist yet |
| **Last** | 8, 9 premium, 11 premium | Highest liability: authentication, agents, tool access. Only with a named maintainer and a security review per release |
| **Never** | Selling fictional identities; paid Composer features while doc 17's ruling stands; gates on public content (previews, demos, documentation, source, browser exports); hosted MCP servers in release 1 | Doc 21 §6 "never" row, doc 17, doc 06 |

## 8. Open founder decisions

1. Confirm doc 26's narrow reading of E13 (its decision CE1), including the packaged
   files that are also public in the distribution repository (section 4).
2. The first premium type (recommended: one composed collection, then one template).
3. Whether professional education (row 15) should be evaluated against D9 now or left
   deferred.
4. Whether Composer's permanent exclusion of accounts (doc 17) stands, which decides
   whether Composer Pro can exist (row 14, section 5, doc 28 §3.3).
5. Approve the order of the five launch offers (section 6), and the rule that starter kits
   are written fresh rather than extracted from `src/server/`.
6. Pricing, entitlements by tier and margins: proposed privately to the founder; not
   approved.
