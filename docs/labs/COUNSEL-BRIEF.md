# Counsel brief: Ascervon Labs licensing, fictional names and downloads

Prepared for legal counsel. First version 14 Dec 2026; revised for review 15 Dec 2026.

**What this is.** A request for advice. Nothing described here has been published, sold or
offered to anyone; every term below is marked "proposed". We make no claim that any proposed
clause is enforceable, and **we claim no trademark or legal clearance for any name or mark**: the
name research so far is a general web search only. This document holds no prices, margins or
commercial terms; if a question needs them, the founder will provide them to you separately.

## 1. Context

Ascervon Labs is a free collection of web resources, planned for ascervon.com/labs and today
running only as a local preview:

- ten React components that users install by copying source into their own project (the shadcn
  registry model);
- two fictional brand identity kits, **Fenholm** (an architecture practice) and **Halvarre**
  (small-batch skincare), each downloadable as a ZIP of marks, artwork, tokens and guidelines;
- one complete example website for the fictional practice, downloadable as a Next.js project;
- three browser tools and a material playground, which export snippets, tokens and images;
- **Composer**, an experimental beta that exports one React file from parts the visitor selects.

Founder decisions that frame the questions: code is MIT (D2, approved); kits and templates may be
used commercially but not redistributed or resold unchanged (D3, approved in direction, subject
to you); paid collections may follow, and the commercial structure is proposed in
[doc 27](27-FREE-AND-PREMIUM.md) and [doc 28](28-RECURRING-REVENUE.md) (see section G); no
pricing is approved.

Every Labs file now has a recorded licence in a machine-readable manifest, checked by a script
(doc 32 and `licences.manifest.json`). The counts there are produced by the script.

## 2. Our proposals at a glance

These are the proposals from the first version of this brief (D-1 to D-10), updated to 15 Dec.
Section 3 asks the questions behind them.

| # | Decision | Our proposal | Questions |
|---|---|---|---|
| D-1 | Licence for the kits' creative assets (marks, artwork, layouts, guidelines, voice) | One custom asset licence: use and adapt, commercial use of work made with it, no redistribution or resale of the unchanged assets, no use of the fictional names or marks as a real identity. CC BY, CC BY-ND and CC BY-NC each fail D3 (doc 18 §6.1) | C1, C2, C15 |
| D-2 | Whether the same text covers standalone artwork and template content | Yes, one asset licence, with a template variant for paid templates | C1 |
| D-3 | How to separate MIT code from asset data | Split by file: asset files carry a brand-asset header and the site package `LICENSE` names them (done for twelve files); move remaining brand copy out of MIT-headed files (doc 32, L5 and L12) | C20 |
| D-4 | Licence for Composer output | MIT-0, already stated in the export header as proposed; the user's own text stays theirs | C5, C6 |
| D-5 | Licence for code snippets in documentation and tool exports | MIT-0 | C4, C19 |
| D-6 | Structure of a future commercial component licence | Per seat or per project; unlimited end products; no redistribution as a library, kit or template; paid code in separate files with its own header. Five licence scopes are proposed for paid items: personal, commercial, team, agency and enterprise ([doc 28 §2.1](28-RECURRING-REVENUE.md)); paid kits and templates use the template variant of D-1 in the same scopes | C7, C8, C11, C18 |
| D-7 | Whether to keep MIT alone or offer MIT OR Apache-2.0 | Keep MIT unless you see patent exposure in the shipped techniques | C3, C7b |
| D-8 | Handling of IBM Plex Mono (Reserved Font Name "Plex") | Your view on C9, then keep, switch to unmodified upstream files, or replace the family | C9, C9b, C9c, C11 |
| D-9 | Which fictional names to rename | Earlier flagged names have been renamed (Fallowmere to Harrowfield, Solid Wall Retrofit Group to Lathbrook Masonry Circle, "Field 4" removed). The architecture practice was renamed Fenholm on 15 Dec, after preliminary name and visual-similarity research (doc 20 section 6); no clearance is claimed for any name | C13, C14, C16 |
| D-10 | Legal entity name for copyright lines | Pending; "Copyright (c) 2026 Ascervon" is a placeholder | Section C |

## 3. Questions

Each topic gives the context, our proposal and the questions. Question numbers C1 to C16 are
unchanged from the first version; C17 to C21 are new.

### A. The kit licence (brand assets, artwork, template content)

**Context.** D3 needs a licence that allows commercial use of work made with the assets but
forbids redistributing or reselling the assets unchanged. No Creative Commons licence does this:
CC BY allows resale of unchanged copies, CC BY-ND forbids adaptations, CC BY-NC forbids
commercial use (doc 18 §6.1). The kit ZIPs and pages today state **proposed** terms: use and
adapt, commercial use of what you make, no redistribution or resale of the unchanged assets, no
use of the fictional name or marks as a real identity, fictional notice kept on shared copies.
Tokens and CSS inside the kits are MIT; fonts stay under their own OFL licence.

**Proposal.** One custom asset licence for kits, standalone artwork and the content of example
websites, with a template variant if templates are ever sold.

- **C1.** Can such a licence be drafted clearly enough for a free download, and what threshold of
  change should separate "unchanged" from "adapted"?
- **C2.** Plain notice, or acceptance? The first directive said free resources need no
  registration, email or payment. The founder's decision E13 (15 Dec, DECISIONS.md) changes that:
  email registration is now intended for valuable downloads, exports, complete personalised
  reports and saved resources, while previews, demos, documentation and explanations stay public.
  Kit ZIPs and exports may therefore sit behind registration. Should the kit licence then be
  accepted at registration, or stay a notice that travels with the files? C17 covers the rest.
- **C15.** Is a disclaimer beyond "Fictional brand · example by Ascervon Labs" advisable, and
  should the licence state that no trademark rights are granted in the fictional names?

### B. Assets that are not under MIT, inside a codebase that is

**Context.** Marks, artwork, site copy and voice lines are generated by source files. Twelve such
files carry a header saying they are fictional demonstration brand assets, not licensed under
MIT, terms proposed and pending legal review. The rest of the Labs code is not uniform: most
component, tool, kit-builder, site and Composer files carry the MIT header, but 206 code files
carry no licence header at all (196 Labs page files, compiled into pages and not offered as
source, and 10 verification examples that are not distributed; doc 32 §2.1). The
example-website package's `LICENSE` says MIT covers the code and lists the asset files it does
not cover (on 15 Dec the list was extended to the public mark file, which it had missed).
Brand material still sits in some MIT-headed files: two Halvarre files hold identity data or
write the guidelines document (doc 32, L5), and several of the example website's page and
component files hold literal brand copy, such as the footer line and the practice, contact and
projects text (L12). Single kit files downloaded one at a time carry the fictional notice but no
licence statement (L3).

**Proposal.** Keep the split by file (doc 18 §6.3 option 1) and put a one-line terms notice in
every asset file a visitor can download singly.

- **C20.** Is a per-file split, with the carve-out list in the package `LICENSE`, a clear enough
  boundary, provided the remaining brand copy moves out of MIT-headed files? Or should generators
  stay MIT and only their rendered outputs carry the asset licence (option 3), accepting that
  anyone can rerun MIT code to reproduce the artwork? Until you answer, the brand copy in
  MIT-headed files is recorded as open, not as settled MIT.

### C. MIT for components and code

**Context.** Component, runtime, tool and site source is MIT, one header per file:
"MIT licence · Copyright (c) 2026 Ascervon". Installed components bring no npm packages.
"Ascervon" is a placeholder until the legal entity name for copyright lines is decided (D-10).

- **C3.** Must the MIT notice appear in minified production bundles, or is the header in the
  copied source sufficient?
- **C7b.** Keep MIT alone, or offer "MIT OR Apache-2.0" for the express patent grant? We know of
  no patent exposure in the shipped techniques and ask whether you see any.
- **D-10.** Which legal entity name should the copyright lines carry?

### D. Fonts: IBM Plex Mono and webfont notices

**Context.** All Labs fonts are SIL OFL 1.1 (Archivo, Newsreader, Schibsted Grotesk, IBM Plex
Mono, Inter, Instrument Serif, Geist Mono). Only IBM Plex Mono declares a Reserved Font Name,
"Plex". Labs serves Latin-subset WOFF2 files whose internal name is still "IBM Plex Mono"; the
OFL FAQ treats subsetting (2.6) and conversion to WOFF (2.2) as modification, and the OFL bars a
Reserved Font Name on modified versions without the holder's permission. The two Fenholm ZIPs
bundle Archivo and Newsreader with the full `OFL.txt`; the served webfonts in `src/fonts` have a
licence summary beside them, not the full text.

- **C9.** Is serving the Plex subsets under their original name a breach risk, and what is the
  cleanest fix: unmodified upstream files, a renamed build, or another family?
- **C9b.** For webfonts served with pages, do the copyright and licence fields embedded in each
  font file meet OFL condition 2, or should the full licence text be served alongside?
- **C9c.** The kit's font notice calls the Archivo and Newsreader subsets "unmodified". Neither
  family declares a Reserved Font Name. Should the wording change to "subset"?
- **C11.** If a kit were ever sold, does bundling OFL fonts with it need any change (OFL FAQ 1.22
  allows sale only as part of a software bundle)?

### E. Fictional names: Fenholm and Halvarre

**Context.** Every fictional brand is labelled fictional wherever it appears. Doc 20 records
preliminary web research only, not a trademark, company-register or figurative-mark search. **No
clearance is claimed for any name.**

- **Fenholm** (fictional UK architecture practice): renamed on 15 Dec from a name that sounded
  the same as a UK chartered surveying firm, under the founder's directive to prefer Fenholm if
  preliminary name and visual-similarity research supported it. That research (doc 20 section 6)
  found no exact match; the nearest are **Fenholme Limited** (a UK company; a third-party copy of
  its record lists property letting, and the register entry seen through a search engine shows a
  proposal to strike it off; no website or trading brand was found), **Holme Fen** (a nature
  reserve, and a company of that name) and architecture practices named Holm abroad. Rated low to
  medium. Visual similarity is undecided: no logo of these businesses could be viewed.
- **Halvarre** (fictional skincare brand): rated low risk; no exact match found.
- Other names in use (Datumvale, Harrowfield, Halden Press, Lathbrook Masonry Circle and the
  rest) are listed with their ratings in doc 20.

Questions:

- **C13.** Is Fenholm far enough from Fenholme Limited, Holme Fen and the Holm-named
  architecture practices in doc 20 section 6, and what search would you want before it is used
  publicly?
- **C14.** For names kept (including Halvarre), which registers, classes and territories should a
  professional search cover, given worldwide visibility and UK-flavoured fictional businesses?
  Should it include figurative marks (our marks are drawn from geometry, but no comparison has
  been made)?
- **C16.** The citation demo attributes quoted passages to fictional publishers. Any risk beyond
  confusion if a name later matches a real organisation, and how should the passages be labelled?

### F. Composer exports and other generated output

**Context.** Composer is deterministic, not generative AI: it emits one React file from a fixed
template plus the parts, settings and short text the visitor chooses. The export header now
states: the generated file is provided under MIT-0; the components it imports are MIT; fonts are
OFL 1.1 via `next/font/google`. The tools export palette CSS, tokens, easing snippets, head tags
and a PNG social card; component pages export an example `.tsx` file; the playground exports a
PNG. None of those state a licence today (doc 32, L4).

- **C5.** Who is the author of a Composer export, under UK CDPA s9(3) and US human-authorship
  rules? Does releasing it under MIT-0, with the visitor's own text stated as theirs, make the
  question moot in practice?
- **C6.** If a paid part is ever offered in Composer, what must the export say, and can a free tool
  emit code that depends on paid code?
- **C19.** Is MIT-0 right for tool exports and example files, and should images made from the
  visitor's own settings (the playground PNG, the social card) carry any statement at all?
- **C4.** Tutorials mix prose and code: CC BY 4.0 for prose with MIT-0 for code, or one licence?

### G. Commercial licence scopes (docs 27 and 28)

**Context.** Labs is to become an acquisition and digital-commerce engine inside one Ascervon
ecosystem with shared accounts, entitlements and billing (decision E12). Which resource types
stay free and which may be premium is proposed in [doc 27](27-FREE-AND-PREMIUM.md). The licence
scopes for paid items are proposed in [doc 28 §2.1](28-RECURRING-REVENUE.md), as the structure
we ask you to draft under D-6:

| Scope | Who | Proposed use |
|---|---|---|
| Personal | One named person | Their own projects, including their own business; not work delivered to clients |
| Commercial | One named person | As personal, plus client work and products for sale (end products) |
| Team | A set number of named seats in one organisation | As commercial, for each seat |
| Agency | Seats in a studio or agency | As commercial, plus handing the source to each client inside the client's project |
| Enterprise | An organisation, by agreement | Negotiated |

Note that the proposed **personal** scope is narrower than option A in doc 18 §5, which allows
use in client products for every buyer; doc 28 leaves open whether a personal scope is worth
offering at all, since every free Labs licence already allows commercial use. No payments are
active and no price is approved; none is in this brief.

- **C7.** What is a workable definition of "end product" for UI components, for example inside a
  site builder used by third parties? Is a seat or a project the better unit? Are the five
  scopes above workable as drafted, and is a separate personal scope advisable?
- **C8.** Consumer-law and distance-selling duties if collections are sold to individuals.
- **C18.** How should the free MIT line and paid tiers be kept apart so that nothing released
  under MIT is, or appears to be, relicensed, and a paid component never makes an MIT file look
  paid? Can source delivered for copying practically carry a no-redistribution condition?

### H. Registration-gated downloads and consent records (doc 26)

**Context.** Founder decision E13 (15 Dec) intends email registration for valuable downloads,
exports, complete personalised reports and saved resources. Previews, demos, documentation and
explanations stay public and indexable. Transactional and promotional messages are to be kept
separate, with no undisclosed enrolment, and outbound communications stay off for now.
[Doc 26](26-ACCOUNTS-AND-EMAIL.md) proposes the registration gate rules (§2), the verified email
flow (§3), download entitlement delivery (§5) and consent records (§6), with its own questions
for counsel; [doc 27 §4](27-FREE-AND-PREMIUM.md) sets out gates by resource type. All are
proposals; none is built or switched on. We draw no legal conclusion here.

- **C17.** If a download requires registration, does accepting terms at registration turn the kit
  or commercial licence into a contract, and is that desirable? Can an MIT-licensed resource be
  placed behind registration without conflict with the MIT grant to anyone who receives a copy?
  What consent records, notices and retention rules apply (UK GDPR and PECR, EU equivalents, US
  state privacy laws) to the email address, download events and any separate marketing opt-in,
  and does registration change the analysis under D6 (aggregate, privacy-preserving analytics
  only)?

### I. Third-party material and the repository

- **C10.** Do numeric constants taken from published papers (colour-vision matrices, OKLab
  matrices released into the public domain) need anything beyond citation?
- **C12.** Do we need a generated third-party notices file for Labs pages and downloads, given
  that compiled pages may include Apache-2.0 compiler helpers (doc 19, G1)? No download bundles
  npm code; the example-website package declares its packages for the user to install.
- **C21.** The repository is public today; the founder intends to make it private
  ([doc 33](33-REPOSITORY-VISIBILITY.md)). Does public
  visibility of source files without a licence header, or of the brand-asset files, create any
  implied licence or other issue we should address before or after the change?

## 4. What your answers unblock

| Answer | Decision it unblocks | What changes afterwards |
|---|---|---|
| C1, C2, C15, C20 | Final kit and asset licence text; how assets are separated from MIT code | Licence text replaces "proposed" in kit ZIPs, kit pages and the site package; asset headers settled; brand copy moved out of MIT-headed files; a terms line added to single-file downloads (L3, L5, L12) |
| C3, C7b, D-10 | MIT notice form and copyright holder | One-line change to every MIT header and the package `LICENSE`, made by script |
| C9, C9b, C9c, C11 | Keep, replace or rebuild IBM Plex Mono; font notice wording | Font files and notices replaced before any publication (L1, L2, L6) |
| C13, C14, C16 | Whether Fenholm stands; which names go to a professional search | Search commissioned; nothing is used publicly before it |
| C5, C6, C19, C4 | Licence lines for Composer, tool and example exports | MIT-0 lines added to exports (L4); Composer per-part licence labels |
| C7, C8, C18 | Structure of the commercial licence | Docs 27 and 28 finalised; counsel drafts the commercial licence; no sale before |
| C2, C17 | Which downloads sit behind registration (E13) and how the licence is presented there | Doc 26 finalised; registration and consent flows built only after the founder approves them; outbound communications stay off |
| C10, C12, C21 | Notices file and repository visibility | A generated third-party notices page; repository made private by the founder |

## 5. Documents to attach

All paths are in `docs/labs/` unless stated.

1. This brief.
2. `18-LICENSING.md`: proposed licensing architecture (supersedes parts of `07-LICENSING.md`; its
   §1 row on Composer output predates the MIT-0 header).
3. `19-THIRD-PARTY.md`: third-party inventory (packages, fonts, cited methods).
4. `32-LICENCE-INVENTORY.md` and `licences.manifest.json`: every file, its licence and status,
   counts by asset class, and the gaps found.
5. `20-FICTIONAL-NAMES.md`: preliminary name research (no clearance claimed), with the Fenholm
   research in section 6.
6. `DECISIONS.md`: decisions D2, D3, D5, D6, E4, E8, E9, E12 and E13, and the CC BY finding.
7. The licence texts as shipped: `LICENSE.txt` in `labs-static/kits/fenholm/fenholm-kit.zip`,
   `LICENSE` in `labs-static/sites/fenholm/fenholm-site.zip`, and the Halvarre kit's
   `LICENSE.txt` (`LICENSE_TEXT` in `src/labs/kits/halvarre/exports.ts`).
8. A sample Composer export (download one from the Composer page, or see `17-COMPOSER.md`).
9. [`21-COMMERCIAL.md`](21-COMMERCIAL.md), [`26-ACCOUNTS-AND-EMAIL.md`](26-ACCOUNTS-AND-EMAIL.md),
   [`27-FREE-AND-PREMIUM.md`](27-FREE-AND-PREMIUM.md) and
   [`28-RECURRING-REVENUE.md`](28-RECURRING-REVENUE.md) (licence scopes in §2.1).
10. [`33-REPOSITORY-VISIBILITY.md`](33-REPOSITORY-VISIBILITY.md): the founder action to make the
    repository private.
11. Upstream licence texts: OFL 1.1 and its FAQ; the IBM Plex licence
    (<https://raw.githubusercontent.com/IBM/plex/master/LICENSE.txt>).

## 6. What we are not asking

Approval to publish anything; a trademark clearance opinion based on our web searches; review of
prices or margins. Those come later and separately.
