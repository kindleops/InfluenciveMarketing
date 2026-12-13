# 07 · Licensing framework

Status: proposal. Every licence choice below is subject to founder approval (directive §02)
and, before public release, to review by counsel. This document is not legal advice.

## 1. What we license, and how

| What | Proposed licence | Why |
|---|---|---|
| Ascervon UI component source, tool source we open, registry JSON | **MIT** | Short, permissive, allows commercial use, and is the norm in the ecosystem developers will install into (doc 01 lists the licences of comparable libraries). One copyright line: "Copyright (c) 2026 Ascervon". |
| Shader and playground presets we author | **MIT** (as code) | Shaders are code. Avoids the non-commercial default widely reported for Shadertoy content (doc 01). |
| Brand Studio fictional kits (artwork, tokens, layouts) | **CC BY 4.0** for the kits as reference material; tokens and CSS under MIT | Attribution keeps the fictional kits identifiable as Ascervon examples when shared. Tokens are code, so MIT. |
| Templates (proposals, briefs, decks, plans) | **Template licence**: use, edit and use commercially for your own work or work you do for others; do not resell or redistribute the template itself as a template | Templates are the resources most often scraped and resold. This is the one place a custom licence is worth its cost. Needs counsel's drafting. Alternative: CC BY 4.0 (simpler, allows resale). Decision D3. |
| Academy text and guides | **CC BY 4.0** (text) with code samples under MIT | Teaching material should travel with credit. |
| Premium collections (later) | Commercial licence per seat or per project | Terms and prices are commercial decisions and stay out of this public repository. |

Every resource page states its licence in plain words next to the download, links the full
text at `/labs/licences/<id>`, and the downloaded files include a `LICENSE` file.

## 2. What we may not ship

- **No copied code, artwork or assets** from shadcn/ui, React Bits, Magic UI, Aceternity UI,
  21st.dev or anyone else, even where their licence would allow it. Original work only
  (directive §02). We may depend on permissively licensed *libraries* (section 3).
- **No Shadertoy or Book of Shaders derivatives.** Shadertoy's default is widely reported
  as non-commercial and share-alike, and the Book of Shaders reserves all rights (doc 01).
  We write our shaders from first principles and cite the
  published techniques (for example a noise function's paper) in a provenance note on every shader.
- **No stock photography or AI-generated imagery presented as real.** Brand kit imagery is
  either drawn or rendered by us (procedural, 3D or typographic), or omitted.
- **No real company names, logos or trademarks** in fictional kits, previews or mockups.
  Mockup targets (business cards, packaging) are generic objects we model ourselves.
- **No device imagery from manufacturers.** Device frames are built in CSS (as in the Biluxr
  flagship) and are generic.

## 3. Dependency policy

| Allowed without review | Allowed with review | Not allowed |
|---|---|---|
| MIT, ISC, BSD-2-Clause, BSD-3-Clause, Apache-2.0, 0BSD, Unlicense, CC0 | MPL-2.0 (file-level copyleft), OFL 1.1 for fonts, CC BY 4.0 for data | GPL, AGPL, LGPL in shipped browser code; any "non-commercial" or "Commons Clause" licence; licences with field-of-use restrictions; unlicensed code |

- Each component manifest lists its runtime dependencies with their licences; CI rejects a
  manifest whose dependency licence is not in the first column (or approved in the second).
- **Fonts.** Labs and every exported kit use OFL 1.1 fonts only. The OFL allows embedding in
  documents (including PDFs) and bundling with software, and forbids selling the fonts on
  their own; exported ZIPs include the font licence when they include the font files.
- **Attribution file.** `/labs/licences/third-party` lists every library and font shipped in
  any Labs page or download, generated from the manifests.

## 4. Community submissions (later)

If submissions open (doc 04 §7):

- contributors certify origin with a Developer Certificate of Origin sign-off;
- submissions are accepted only under the licence of the division they enter;
- every submission is reviewed against section 2 before publication;
- credit is given by the name the contributor chooses; nobody's name is published without
  their consent.

## 5. Fictional-example rules (Brand Studio, templates, demos)

- Every fictional kit carries "Fictional brand · example by Ascervon Labs" on its cover, on
  every page of its guideline PDF and in its token file's `$description`.
- Names are checked against public company registers and a web search before use (doc 10
  records the checks), and none may match or closely imitate a real firm in the same
  sector.
- No fictional kit may be presented as client work, a case study or a testimonial.
- Synthetic data in demos is labelled "Example data" in the interface, as the Stage 3
  flagships do.

## 6. Open questions for counsel

0. **Kits licence and D3.** CC BY 4.0 allows unchanged copies to be resold, so it cannot meet
   D3. Kits need a counsel-drafted licence: use and adapt, commercial use of derived work
   allowed, no redistribution or resale of the unchanged assets. See `DECISIONS.md`.

1. Template licence wording (section 1) and whether a non-resale clause is enforceable as
   drafted.
2. Whether CC BY 4.0 for kits needs a trademark disclaimer for the fictional names.
3. Whether any repeat-visit measurement (doc 05 §7) needs consent under the rules that apply
   to the audience.
4. The legal entity name for copyright lines (`brand.legalName` is still the written name;
   FOUNDER-DECISIONS lists the registered entity name as pending).
