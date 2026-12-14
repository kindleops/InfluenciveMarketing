# Counsel brief: Ascervon Labs licensing and fictional names

Prepared 14 Dec 2026 for legal counsel. Two pages at most. Background is in
`18-LICENSING.md` (proposed architecture), `19-THIRD-PARTY.md` (inventory) and
`20-FICTIONAL-NAMES.md` (preliminary name research). Nothing has been published; all terms are
marked "proposed". We are asking for advice, and make no claim that any proposed clause is
enforceable.

## Context in five lines

Ascervon Labs is a free collection of web resources: ten React components installed by copying
source into the user's project (shadcn registry model), two fictional brand identity kits, one
complete example website for a fictional architecture practice, three browser tools, a material
playground, and Composer, which exports a React file from selected parts. Code is MIT (founder
decision D2). The founder wants kits and templates usable commercially but not redistributed or
resold unchanged (D3). Paid collections may follow; none exist.

## Decisions needed

| # | Decision | Our proposal |
|---|---|---|
| D-1 | Licence for the kits' creative assets (marks, artwork, layouts, guidelines, voice) | One custom asset licence: use and adapt, commercial use of work made with it, no redistribution or resale of the unchanged assets, no use of the fictional names or marks as a real identity. CC BY, CC BY-ND and CC BY-NC each fail D3 (doc 18 §6.1). |
| D-2 | Whether the same text covers standalone artwork and template content | Yes, one asset licence, with a template variant for paid templates |
| D-3 | How to separate MIT code from asset data in the same files | Today the files holding marks, artwork and site copy carry MIT headers, and the site ZIP ships them under an MIT `LICENSE`. Proposal: move asset data into separately headed files (doc 18 §6.3). |
| D-4 | Licence for Composer output | MIT-0 for the generated file, stated in its header; the user's own text stays theirs |
| D-5 | Licence for code snippets in documentation | MIT-0 |
| D-6 | Structure of a future commercial component licence | Per seat or per project; unlimited end products; no redistribution as a library, kit or template; separate files and headers from MIT code |
| D-7 | Whether to keep MIT alone or offer MIT OR Apache-2.0 | Keep MIT unless you see patent exposure in the shipped techniques |
| D-8 | Handling of IBM Plex Mono (Reserved Font Name "Plex") | Your view on C9 below, then either keep, switch to unmodified upstream files, or replace the family |
| D-9 | Which fictional names to rename | Seven names flagged in the first pass have been renamed or removed. Doc 20 now recommends renaming Fallowmere and Solid Wall Retrofit Group, clarifying "Field 4", and, subject to the founder, renaming Fenwright |
| D-10 | Legal entity name for copyright lines | Pending in founder decisions; "Copyright (c) 2026 Ascervon" is a placeholder |

## Questions

**Licences**

- **C1.** Can a licence that allows commercial use of derived work but forbids redistribution or
  resale of unchanged assets be drafted clearly enough for a free download, and what threshold
  of change should separate "unchanged" from "adapted"?
- **C2.** Should the asset licence be a plain notice or require acceptance? (The founder has ruled
  out forced registration for free resources.)
- **C3.** Under MIT, must the notice appear in minified production bundles, or is the header in
  the copied source sufficient?
- **C4.** Tutorials mix prose and code. CC BY 4.0 for prose with MIT-0 for code, or one licence?
- **C5.** For Composer output: who is the author, under UK CDPA s9(3) and US human-authorship
  rules, of a file generated from a fixed template plus a visitor's selections and short text?
  Does releasing it under MIT-0 make the question moot in practice?
- **C6.** If a paid part is ever offered in Composer, what must the export say, and can a free tool
  emit code that depends on paid code?
- **C7.** For a future commercial licence: what is a workable definition of "end product" for UI
  components (for example inside a site builder used by third parties)?
- **C8.** Any consumer-law or distance-selling duties if paid collections are sold to individuals?

**Third-party material**

- **C9.** Labs serves Latin-subset WOFF2 files of IBM Plex Mono whose internal name is "IBM Plex
  Mono". The OFL bars Reserved Font Names on modified versions, and the OFL FAQ treats
  subsetting and conversion to WOFF as modification. Is this a breach risk, and what is the
  cleanest fix?
- **C10.** Do numeric constants taken from published papers (colour-vision matrices, OKLab
  matrices released into the public domain) need anything beyond citation?
- **C11.** The Fenwright kit ZIP bundles OFL fonts with non-software assets for free. Anything to
  change if a kit is ever sold (OFL FAQ 1.22 allows sale only as part of a software bundle)?
- **C12.** Do we need a generated third-party notices file for Labs pages and downloads, given that
  client bundles may include Apache-2.0 compiler helpers?

**Fictional names and marks**

- **C13.** Is "Fenwright" (fictional UK architecture practice) too close to Fenn Wright LLP
  (UK chartered surveyors and property consultants) to use, given identical pronunciation and
  adjacent services?
- **C14.** For names kept, which registers, classes and territories should the professional
  search cover, given that Labs will be visible worldwide but the fictional businesses are
  UK-flavoured?
- **C15.** Is a disclaimer beyond "Fictional brand · example by Ascervon Labs" advisable, and
  should the asset licence state that no trademark rights are granted in the fictional names?
- **C16.** The citation demo attributes quoted passages to fictional publishers. Is there any
  risk beyond confusion if a name later matches a real organisation, and how should the demo
  label the passages?

## What we are not asking

We are not asking for approval to publish anything, for a trademark clearance opinion on the
basis of our web searches, or for review of commercial prices. Those come later and separately.
