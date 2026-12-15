# 20 · Fictional names: preliminary similarity research

> **Note (15 Dec 2026):** Fenwright was renamed Fenholm on 15 Dec (section 6). Older records (reviews, directives, refinement lanes, decisions and dated checks) keep the old name; sections 2.2, 3.1 and 4 below keep it because they are the research on that name.

Status: **preliminary research, not trademark clearance** (F-16D §8). It records what a general
web search found on 14 Dec 2026 for every fictional brand, company, place and product name used
in Labs examples, and recommends keeping or renaming each one. It makes no clearance claim of
any kind. **A professional search (trademark registers, company registers and common-law use, in
every market where Labs will be visible) is needed before any of these names is used publicly.**

Every fictional name stays labelled as it is today ("Fictional brand · example by Ascervon
Labs", "fictional company", "Example data"). Nothing here changes that disclosure, and any
replacement name carries the same label.

**Revision 2 (14 Dec 2026, after the round-two renames).** The lanes renamed or removed the
names this document first flagged; section 2.2 records what happened to each. The names the
round introduced were searched the same way and are in sections 2.1 and 3. Fenwright is **not**
renamed: that remains a founder decision.

## 1. Method and its limits

- **Inventory.** Two passes (before and after the round-two changes) over `src/labs`,
  `src/app/preview/labs` and `src/content/labs`: capitalised words not used elsewhere in lower
  case, strings next to "fictional" or "Example data", company-like endings (Press, Works,
  Baths, Guild, School, Studio, Library, Group, Journal, Quarterly, "&"), place words (Lake,
  Street, valley) and named colour sets. Planned kit names in doc 10 are included. No real
  people's names were found in demo data.
- **Search.** One general web search engine (US-based), standard mode, one to three queries per
  name: the exact name in quotes, and the name with its fictional field. Results that the
  engine surfaced from the UK company register, USPTO records on Justia and app stores are
  reported where they appeared.
- **Not done.** No search of the USPTO, UKIPO, EUIPO or WIPO databases directly; no systematic
  Companies House or other company-register search; no domain or social-handle check; no search
  in languages other than English; **no image search for visual similarity of marks**. Our
  marks are drawn from geometry by Ascervon (doc 10 §3), but no comparison with other marks has
  been made. A professional search should include figurative marks.
- **Risk ratings** describe the chance that a reader confuses the fictional example with a real
  business, or that a real business objects. Low: no exact match and no close match in a related
  field. Medium: a close match in a related field, an exact match in an unrelated or unclear
  field, or the same name already used as a fictional example by another design resource.
  High: an exact or near-exact match in the same or an adjacent field.
- **Citation demo.** The citation answer quotes passages and attributes them to fictional
  sources. A name that matches a real organisation there risks looking like a false quote, so
  those names are rated more cautiously.

## 2. Summary

### 2.1 Names in use now

| Name | Used for (fictional) | Where | Risk | Recommendation |
|---|---|---|---|---|
| Fenholm (also "Fenholm Journal", "Fenholm site record"); formerly Fenwright | Architecture practice (kit K3, site W1); its journal and survey record as citation sources | `src/labs/kits/fenholm`, `src/labs/sites/fenholm`, citation `content.ts` | Low to medium | Renamed 15 Dec (section 6). Keep pending the professional search, which should include Fenholme Limited and Holme Fen. Fenwright itself stays rated medium. |
| Halvarre | Small-batch skincare (kit K5) | `src/labs/kits/halvarre`, kit page | Low | Keep |
| Halvarre colour names (Night spruce, Rosehip, Meltwater, Peat and the rest) | Palette names in the kit | `src/labs/kits/halvarre/brand.ts` | Low | Keep |
| Datumvale, Datumvale Plan | Building-records company; its drawing app and survey-to-handover platform | mega-menu, command palette, approval gate, discovery cards, Composer "Launch" preset, mega-menu example | Low to medium | Keep pending the professional search; note Datvale (below) |
| Fallowmere | Composer's default studio, written into exported code | `src/labs/composer/registry.ts`, `schema.ts`, `Composer.tsx` | **Medium** | Rename: another UI template vendor uses "Fallowmere Interiors" as its fictional studio. Preferred Wrenmoor. |
| Ferrowick | Brand in the mega-menu tutorial's code sample | mega-menu `Tutorial.tsx` | Low | Keep |
| Larkspur & Vane, "Larkspur & Vane firing diary" | Stoneware studio; its firing records app (structured data example) and a data source in the agent run log | share-ready head tool, tools directory, agent run log | Low | Keep |
| Brinehall Baths, "Brinehall mineral bath salt" | Bathhouse and its retail product | caustic field, wipe comparator, discovery card | Low | Keep |
| Harbour Street Library | A surveyed library building | command palette, wipe comparator | Low | Keep |
| Lake Imbery, the Imbery valley ("Sheet 14") | A mapped landscape | wipe comparator | Low | Keep |
| Field 4 | "A fictional instrument" in Composer's Launch copy | `src/labs/composer/schema.ts` | Low to medium | Say what it is and tie it to the brand, for example "the Datumvale model 4 survey scanner" |
| Halden Press | Publisher: citation source, Composer "Gallery" preset, and the archive search in the trace waterfall | citation `content.ts`, `schema.ts`, trace waterfall | Low to medium | Keep pending the professional search |
| Building Fabric Quarterly | Journal quoted in the citation demo | citation `content.ts` | Low | Keep |
| Solid Wall Retrofit Group | Group quoted in the citation demo | citation `content.ts` | **Medium** | Rename: close to the NIA Solid Wall Group and other UK "Retrofit Group"s in the same subject. Preferred Lathbrook Masonry Circle. |
| Example Press, Example Guild | Placeholder publishers | citation `example.tsx` (verification only) | Low | Keep |
| Four Yards, The Weighhouse, Long Room | Fenwright's fictional projects | site, kit, citation demo | Low | Keep |
| Ash Glaze Mug and other product descriptions | Products | share-ready head, agent run log, Halvarre | Low | Keep |
| Teskwell, Marrowby, Quillmere | Planned kits (doc 10), not in code | doc 10 | Low | Keep; search again before building |

### 2.2 Names retired in round two

| First-pass name | First-pass risk | What happened | Replacement and its risk |
|---|---|---|---|
| Northline | High | Renamed | Datumvale: low to medium (section 3.3) |
| Northfold (Composer studio; baking school) | Medium | Renamed; the baking school was removed with the old citation story | Fallowmere: medium (section 3.4), rename recommended again |
| Saltglass Baths / Saltgate Baths | Medium | Renamed, one spelling everywhere | Brinehall Baths: low |
| Halyard Works, Halyard 40 desk lamp | Medium to high | Removed: the wipe comparator now shows Brinehall Baths, Harbour Street Library and the Imbery valley | "Cleatwell" was not used; none needed |
| Kiln Log | High | Renamed | "Larkspur & Vane firing diary": low |
| Millbrook Bakers' Guild | Medium | Removed with the old citation story | "Sorrelby" was not used |
| Coastal Kitchen Safety Collective | Low to medium | Removed with the old citation story | "Galleyward" was not used |
| The Rye Ledger, Northfold Baking School | Low; medium | Removed with the old citation story | Building Fabric Quarterly, Solid Wall Retrofit Group and the Fenwright sources replace them |
| Acme | Low to medium | Renamed | Ferrowick: low |

Cleatwell, Sorrelby and Galleyward appear nowhere in the code, so they had only the first search
recorded in revision 1 (no exact match for each) and were not searched again.

## 3. The names in detail

### 3.1 Fenwright, Fenwright Journal and the Fenwright site record

**Fictional use.** An architecture practice whose identity is built from drawing conventions;
UK context (planning authority, quantity surveyor). A founder benchmark under F-15D §1. In round
two the citation demo also quotes "Fenwright Journal (fictional practice)" and "Fenwright site
record (fictional practice)".

**Found.**
- No business named "Fenwright" in the results.
- **Fenn Wright LLP**, chartered surveyors and property consultants regulated by RICS, with
  offices across Essex and Suffolk; services include building surveying, valuation and
  commercial agency. Sources: [RICS firm listing](https://ricsfirms.com/office/739546/Fenn-Wright-LLP),
  [fennwright.co.uk](https://www.fennwright.co.uk/?p=76577).
- **Fenn Wright Manson**, clothing marks held by Fenn, Wright and Manson Limited
  ([Justia](https://trademarks.justia.com/owners/fenn-wright-and-manson-limited-221362)).
- Architects with similar elements: [Wright & Wright Architects](https://www.wrightandwright.co.uk/studio/team)
  (London), [Corstorphine & Wright](https://www.corstorphine-wright.com/practice),
  [Fenwick Iribarren Architects](https://www.archdaily.com/office/fenwick-iribarren-architects).

**Assessment.** "Fenwright" sounds the same as "Fenn Wright". The real firm works in the built
environment (building surveying and property), next to architecture, in the same country the
fictional practice appears to be in. The round-two citation demo makes the overlap closer: it
quotes a Fenwright "condition survey", which is the kind of document a building surveyor
produces. The clothing marks are a different field.

**Risk: medium.** **Status: renamed Fenholm on 15 Dec 2026 (section 6).** Recorded below as it stood on 14 Dec. The research recommendation is
unchanged: rename before public use. The identity does not depend on the name; the lettered
wordmark and lockups would be redrawn, and the slug would change. Alternatives, each given a
first search:

| Alternative | First search | Note |
|---|---|---|
| **Fenholm** (preferred) | No exact match. Near: [FC Holm](https://architizer.com/firms/fc-holm-1) (architects, South Africa), "Fen Architecture" on Houzz | Keeps the "Fen" opening, so part of the lettered wordmark survives |
| Marlwright | No exact match | Keeps the "maker" ending, but "-wright" still sits near Wright & Wright and Fenn Wright |
| Ordmoor | No exact match. Near: [Fordmoor](https://britishplacenames.uk/fordmoor-devon-st057031/maps), a Devon hamlet | Further from the current identity |

Until the founder decides, the citation demo's "site record" source could be named something a
practice, not a surveyor, would publish (for example "Fenwright project notes").

### 3.2 Halvarre and its colour names

**Fictional use.** Small-batch skincare from the north. The kit names its colours Snow, Spruce,
Lingonberry, Birch, Lichen, Frost and Polar night, with edition palettes using Night spruce,
Rosehip, Meltwater, Peat and similar names.

**Found.** No exact match for "Halvarre", or for "Halvar" or "Halvarr" as a skincare brand.
Nearest: [Halwey Skincare](https://reviews.femaledaily.com/brands/product/halwey-skincare). Halvar is
a Nordic given name. Of the colour names, **Meltwater** is the name of a large media
intelligence company ([meltwater.com](https://www.meltwater.com/en/company)); the others are
plain words.

**Risk: low.** No match for the brand in its field. The colour names are descriptive words used
as colour labels inside a fictional kit, not as brands, and the one company name among them is
in an unrelated field. **Recommendation: keep.**

### 3.3 Datumvale and Datumvale Plan

**Fictional use.** A building-records company ("survey to handover"), its home page and
navigation (mega-menu), its drawing app Datumvale Plan (command palette), a release sign-off in
its product (approval gate), the brand in Composer's "Launch" preset, and the mega-menu
verification example.

**Found.**
- No exact match for "Datumvale", "Datum Plan" or "Datumplan".
- **Datvale**, a free iPhone and iPad app that estimates renovation and construction materials
  and costs ([App Store](https://apps.apple.com/be/app/datvale/id6740435663)).
- Construction software with a "Datum" element: [DATUM+ Field OS](https://www.producthunt.com/products/datum-construction)
  (construction field management), Datum Hub, Datumate.

**Assessment.** No exact match. "Datvale" is the nearest name and sits in a neighbouring field
(construction estimating), but differs by two letters and the "datum" word; the "Datum" prefix
is common across construction technology, which makes the prefix weak rather than risky.

**Risk: low to medium. Recommendation: keep** pending the professional search, which should
include Datvale and the Datum-prefixed construction marks.

### 3.4 Fallowmere

**Fictional use.** Composer's default studio ("A fictional studio"), written into the user's
exported React file unless they change it, and the brand in Composer's "Elevation" preset.

**Found.**
- No business named Fallowmere. Nearest place name: [Fowlmere](https://en.wikipedia.org/wiki/Fowlmere),
  a Cambridgeshire village.
- **"Fallowmere Interiors"**, a fictional interior design studio used as sample content in a
  website template published by another design resource, Made Good Designs ("MGD UI screens"):
  its footer says it "is a fictional interior design studio created for this template"
  ([template page](https://madegooddesigns.com/inspiration/ui/raw/508ab18755e5.html)).

**Assessment.** Not a trademark conflict: the other use is fictional too. But it is the same
kind of name used for the same purpose (a fictional design studio in a published UI resource),
so a visitor who has seen both could assume one copied the other, which cuts against the Labs
originality rule. Because Composer writes the name into users' code, a change later costs users
more than a change now.

**Risk: medium. Recommendation: rename.**

| Alternative | Searches | Note |
|---|---|---|
| **Wrenmoor** (preferred) | Two searches, no exact match. Near: Warren Moor (a Welsh field name), Wrenbury (a Cheshire village) | Short, place-like |
| Harrowfield | Two searches, no exact match. Near: Harris & Harris, Harp & Harp (design studios) | Could suggest Harrow |

### 3.5 Ferrowick

**Fictional use.** The brand in the mega-menu tutorial's code sample.

**Found.** No exact match. Near: Y Ferwig (Verwick), a Welsh village; Ferryden, a Scottish
village; Ferrières, French place names.

**Risk: low. Recommendation: keep.**

### 3.6 Larkspur & Vane and the firing diary

**Fictional use.** A small studio making stoneware tableware (`larkspur-vane.example`); its
"firing diary" app as the structured-data example; the firing diary as a data source in the
agent run log.

**Found.** No business named "Larkspur & Vane" or "Larkspur and Vane". Nearest:
[Larkspur Botanicals](https://thevendry.com/pro/4774/larkspur-botanicals), a florals and event
design firm. The replaced name "Kiln Log" matched real pottery apps; the new name is a
description carrying the fictional brand, not a free-standing product name.

**Risk: low. Recommendation: keep.**

### 3.7 Brinehall Baths and "Brinehall mineral bath salt"

**Fictional use.** A bathhouse (caustic field, wipe comparator, discovery card) and a jar of
mineral bath salt sold under its name (caustic field Experience).

**Found.** Two searches: no business, bathhouse or bath-salt product named "Brinehall" or "Brine
Hall". Bath-salt results were other brands (for example Blue Lagoon's mineral bath salt) with no
shared name element.

**Risk: low. Recommendation: keep.**

### 3.8 Harbour Street Library

**Fictional use.** A library building, drawn as a survey plan (command palette) and a point
cloud (wipe comparator).

**Found.** No library of that name. "Harbour Street" is a common street name (for example
[1 Harbour Street, Peterhead](https://en.wikipedia.org/wiki/1_Harbour_Street,_Peterhead), a listed
building); libraries named after harbours exist in other forms (Sheet Harbour, West Harbour).

**Risk: low.** A generic street-and-building name, labelled fictional. **Recommendation: keep.**

### 3.9 Lake Imbery and the Imbery valley

**Fictional use.** A mapped valley with a lake, "Sheet 14" (wipe comparator).

**Found.** No place called Imbery. Nearest: Imbil, a town in Queensland; Valley Lake, Mount
Gambier.

**Risk: low. Recommendation: keep.**

### 3.10 Field 4

**Fictional use.** "Field 4, a fictional instrument, ships in spring. Example launch copy." in
Composer's Launch preset, beside the Datumvale brand.

**Found.** "Field" names several music instruments: Teenage Engineering's OP-1 Field
([listing](https://www.zzounds.com/item--TEEOP1FIELD)), Electro-Smith's Field
([electro-smith.com](https://electro-smith.com/products/field)), Cinematique's FIELD. No product
called "Field 4" appeared.

**Assessment.** No exact match, but "instrument" with "Field" reads as a music product, where
"Field" is already used by known makers.

**Risk: low to medium. Recommendation:** make it clearly a survey instrument tied to the
fictional brand, for example "the Datumvale model 4 survey scanner".

### 3.11 Halden Press

**Fictional use.** A publisher: a citation source ("Retrofit for Solid Walls, second edition"),
the brand in Composer's "Gallery" preset, and the publisher whose archive search the trace
waterfall follows.

**Found.** Two searches: no publisher named "Halden Press". Halden is a Norwegian town with local
newspapers. [Halden Bookworks](https://kursagenten.no/skole/Halden-Bookworks), a book arts centre
with a letterpress shop in Halden. [Hallen House Publishing](https://bookroo.com/publishers/hallen-house-publishing).

**Risk: low to medium.** No exact match, but the distinctive word is a town name shared with a
letterpress studio, close to the fictional field, and the name now appears in three resources.
**Recommendation:** keep pending the professional search. If the founder prefers caution, first
searches for **Quernhill Press** and **Lathmere Press** found no exact match.

### 3.12 Building Fabric Quarterly

**Fictional use.** A journal quoted in the citation demo ("Moisture in solid brick walls after
internal insulation").

**Found.** No publication of that name. "Building fabric" is a standard term
([Designing Buildings](https://www.designingbuildings.co.uk/wiki/Building_fabric)). Real
quarterlies nearby in name or field: arq, Architectural Research Quarterly
([Cambridge](https://cambridge.org/core/journals/arq-architectural-research-quarterly/information/about-this-journal)),
and the Journal of Building Survey, Appraisal & Valuation.

**Risk: low.** Descriptive, no exact match, different titles. **Recommendation: keep.**

### 3.13 Solid Wall Retrofit Group

**Fictional use.** A group quoted in the citation demo on vapour-open boards on brick walls.

**Found.**
- No organisation of that exact name.
- The **NIA Solid Wall Group**, set up by the National Insulation Association for solid wall
  insulation ([Specification Online](https://specificationonline.co.uk/articles/2016-03-22/national-insulation-association-establishes-new-industry-group-to-lead-the-expansion-of-the-solid-wall-insulation-market)).
- UK groups named "Retrofit Group": the Supply Chain Sustainability School's
  [Retrofit Group](https://www.supplychainschool.co.uk/partners/leadership-groups/retrofit-group/)
  and CIBSE's [Heritage and Retrofit Group](https://www.cibse.org/get-involved/special-interest-groups/heritage-and-retrofit-group/).

**Assessment.** The name combines the two descriptive phrases real UK bodies use, on the same
technical subject, and the demo attributes a quoted finding to it. A reader could take the quote
as coming from one of those bodies.

**Risk: medium. Recommendation: rename** to a name with a coined element and without "Retrofit
Group".

| Alternative | First search | Note |
|---|---|---|
| **Lathbrook Masonry Circle** (preferred) | No exact match for "Lathbrook"; results were general retrofit groups | Coined place-like element |
| Quoinstone Circle | No exact match for "Quoinstone"; results were about quoins | Ties to masonry |

### 3.14 Placeholders, projects and products

- **Example Press, Example Guild** (verification example only): no publisher of that name found;
  clearly placeholders. Low; keep.
- **Four Yards, The Weighhouse, Long Room** (Fenwright's projects, now also in the citation
  demo): descriptive building names. "Weigh house" is a historic building type
  ([overview](https://wikiwand.com/en/Weigh_house)); no gallery of that name appeared. Each is
  labelled fictional, with fictional clients. Low; keep.
- **Product names** such as Ash Glaze Mug and Halvarre's Facial oil, Night balm and Hand cream
  are plain descriptions. Low; keep.

### 3.15 Planned kits (not in code)

| Name | Industry (doc 10) | First search | Risk |
|---|---|---|---|
| Teskwell | Grid battery storage | No exact match. Near: [Taswell](https://en.wikipedia.org/wiki/Taswell) (place, sailboats), Tessl (software) | Low |
| Marrowby | Bakery and café group | No exact match | Low |
| Quillmere | Treasury software | No exact match. Near: [Quilldenfox](https://www.crunchbase.com/organization/quilldenfox-ltd), QuillPayments, Qualco | Low |

Keep; search again, with registers, before any of these kits is built.

### 3.16 Retired names (revision 1 findings, kept for the record)

- **Northline.** An Australian freight company ([northline.com.au](https://www.northline.com.au/?p=9026)),
  Northline Software, a Northline building-survey field app, and a registered US NORTHLINE mark
  ([Justia 86599045](https://trademark.justia.com/865/99/northline-86599045.html)). High; renamed.
- **Northfold.** NORTHFOLD LIMITED, a UK company ([Companies House 16224313](https://find-and-update.company-information.service.gov.uk/company/16224313));
  NORTHFOLK US marks. Medium; renamed.
- **Saltglass Baths.** One letter from the Saltgrass spa at Hotel Bardo, Savannah
  ([Leading Hotels](https://www.lhw.com/hotel/hotel-bardo-savannah-savannah-usa/services-amenities/spa)). Medium; renamed.
- **Halyard.** Lighting products named Halyard ([Nemo Lighting](https://www.nemolighting.com/product/halyard/)). Medium to high; removed.
- **Kiln Log.** Pottery apps of that name ([CoddyKit](https://www.coddykit.com/apps/kiln-log)). High; renamed.
- **Millbrook Bakers' Guild.** Millbrooks Bakery, New Zealand ([listing](https://www.yellow.co.nz/pukekohe/bpp/millbrooks-bakery-579373795)). Medium; removed.
- **Coastal Kitchen Safety Collective.** Restaurants named Coastal Kitchen ([Jacksonville](https://www.visitjacksonville.com/directory/coastal-kitchen)). Low to medium; removed.
- **Acme.** A placeholder that is also a real name for many businesses
  ([Acme Staple Company](https://trademark.justia.com/owners/acme-staple-company-inc-2917701)). Low to medium; renamed.

## 4. What the open recommendations would touch (for the lead to route)

This lane writes documents only. If the founder accepts the open recommendations, the owners are:

| Name | Owning lane | Files |
|---|---|---|
| Fenwright (done 15 Dec: renamed Fenholm, section 6) | L9, and L4 for the citation sources | `src/labs/kits/fenwright/**`, `src/labs/sites/fenwright/**`, `labs-static/kits/fenwright/**`, `labs-static/sites/fenwright/**`, kit and site pages, slugs, registry and catalogue entries, doc 10; `ui/citation-answer/content.ts` |
| Fallowmere | L7 | `src/labs/composer/registry.ts`, `schema.ts`, `src/app/preview/labs/playgrounds/composer/Composer.tsx`, `docs/labs/17-COMPOSER.md` |
| Field 4 | L7 | `src/labs/composer/schema.ts` |
| Solid Wall Retrofit Group | L4 | `src/app/preview/labs/ui/citation-answer/content.ts` (and its `[swrg]` key if renamed) |

Any further name introduced before the round closes should be added here and searched the same
way.

## 5. Before public use

1. A professional search by a trademark adviser for each kept or new name, covering word and
   figurative marks in the UK, EU and US registers and company registers, in the classes that
   match each fictional field.
2. A visual comparison of the Fenwright and Halvarre marks (or their replacements) with marks
   found in that search.
3. The fictional disclosure stays on every surface, as now.
4. No name is described as cleared, unique or available anywhere in Labs.

## Applied after revision 2 (lead, 14 Dec)

- Fallowmere is renamed **Wrenmoor** in the Composer (default brand, Elevation preset, export).
- Solid Wall Retrofit Group is renamed **Lathbrook Masonry Circle** in the citation demo.
- "Field 4, a fictional instrument" now reads "The Datumvale model 4 survey scanner, a fictional product".
- Fenwright is unchanged: the founder's decision (until 15 Dec; see the last item).
- Wrenmoor was then replaced by **Harrowfield**, the research's second alternative, because the
  main Ascervon site already uses "Wrenmoor House" as a fictional hotel in its hospitality
  pages (`src/components/stage3/hospitality/*`), and the Composer's studio should not share it.
- Fenwright was renamed **Fenholm** on 15 Dec, after the research in section 6: kit, site, slugs and
  paths, registry and catalogue, marks (the lettered wordmark redrawn; the mark unchanged), ZIPs,
  posters, the citation sources ("Fenholm Journal", "Fenholm site record"), and the token
  prefix (`--fw-*` became `--fh-*`). Old kit, site (subpages included) and collection paths
  redirect to the new ones with their query string, the site's old `fw-*` customiser keys
  becoming `fh-*` (`src/app/preview/labs/_site/legacy.ts`); the site also still reads `fw-*`
  keys directly; favourites saved under the old paths are rewritten when read.

## 6. Revision 3 (15 Dec 2026): Fenholm against Fenwright

Status: **preliminary research, not clearance.** Written for the founder directive of 15 Dec
("Prefer Fenholm over Fenwright if preliminary name and visual similarity research supports the
change. Do not claim trademark clearance."). Nothing below says Fenholm is cleared, unique,
registrable or available.

### 6.1 Method and what could not be checked

- **Web search.** One general web search engine (US-based), standard mode, about twenty
  queries on 15 Dec 2026: "Fenholm" exact; Fenholm with architecture, design, surveyor,
  company, brand, studio, journal, publishing, property, app and shop; spelling variants
  (Fenholme, Fennholm, Fenholmen, Fenholt, "Fen Holm", "Holme Fen"); Fenholm with trademark,
  and the same search limited to Justia, Trademarkia, USPTO-derived sites, the UK IPO and
  trademark aggregators; "Fenwright" exact and "Fenwright" with trademark, again, for
  comparison; logo searches for the nearest names.
- **Registers: none could be queried directly.** This session's network refused every register
  host tried on 15 Dec: USPTO trademark search (tmsearch.uspto.gov), Justia Trademarks,
  EUIPO eSearch, TMview (tmdn.org), WIPO Global Brand Database (branddb.wipo.int), UK IPO
  (trademarks.ipo.gov.uk), Companies House (find-and-update.company-information.service.gov.uk),
  Trademarkia and OpenCorporates. Register entries below are what the search engine returned
  from those registers or from third-party copies of them, and are marked as such.
- **Visual: no logo of a real business could be viewed.** The firms' own sites (fennwright.co.uk,
  architizer.com, archello.com) were refused by the same network, and the search engine
  returns text, not images. The visual comparison in 6.4 is therefore structural (letters,
  drawing method, mark geometry) and records which comparisons remain open.
- Not done: domain and social-handle checks, non-English searches beyond the spelling variants,
  any figurative-mark search.

### 6.2 Fenholm: what was found (seen 15 Dec 2026)

| Name found | What it is | Field | Distance from "Fenholm" | Source |
|---|---|---|---|---|
| (none) | No business, practice, product, publication or brand named exactly "Fenholm" in any query | n/a | n/a | general search |
| (none) | No trademark record for FENHOLM in the results, including the searches limited to Justia, Trademarkia, USPTO-derived sites and the UK IPO | n/a | n/a | general search |
| FENHOLME LIMITED, Companies House 06957280 | Romford company incorporated 2009; register snippet shows "Active proposal to strike off"; a third-party copy lists SIC 68209 (letting and operating of own or leased real estate) and overdue accounts; no website or trading brand found | Property letting | One added letter, same sound | [Companies House (via search snippet)](https://find-and-update.company-information.service.gov.uk/company/06957280), [Bringo](https://bringo.co.uk/company/8393540), [Global Database](https://uk.globaldatabase.com/company/fenholme-limited) |
| FENHOM LTD, Companies House 14164151 | Newcastle company incorporated 2022; third-party copy lists SIC 47910 (retail via mail order or internet) | Online retail | One letter missing | [Companies House (via search snippet)](https://find-and-update.company-information.service.gov.uk/company/14164151), [Tinytax](https://tinytax.co.uk/company/fenhom-14164151) |
| FC Holm | Architectural practice in George, Western Cape, South Africa, since 2002 | Architecture | Shares "Holm" only; different first element | [Architizer](https://architizer.com/firms/fc-holm-1) |
| HAO / Holm Architecture Office | Design collective in Copenhagen, founded 2010 | Architecture | Shares "Holm" only | [Archello](https://archello.com/brand/hao-holm-architecture-office), [ArchDaily tag](https://www.archdaily.com/tag/holm-architecture-office) |
| Fen Architecture | Practice in Thebarton, South Australia | Architecture | Shares "Fen" only | [Houzz](https://www.houzz.com/profesionales/arquitectos-y-disenadores-de-edificios/fen-architecture-pfvwus-pf~1670675218) |
| Holme Fen; HOLME FEN LIMITED (12475169) | National nature reserve and SSSI in Cambridgeshire; a company of the same name (activity not shown) | Place; unknown | Same two elements, reversed order | [Wikipedia](https://en.wikipedia.org/wiki/Holme_Fen), [Companies House (via search snippet)](https://find-and-update.company-information.service.gov.uk/company/12475169) |
| Holmen AB | Swedish forest, paper and board group; blue "Holmen" logotype | Paper and board (supplies print) | Shares "Holm" only | [holmen.com newsroom](https://www.holmen.com/en/Newsroom/nature-and-technology-in-harmony/) |
| Fensholt (Denmark), MJ Fensholt AS (Norway) | Consultancy; a company coded for building-project development | Consulting; construction | "Fens-holt", not "Fen-holm" | [danskcvrapi.dk](https://danskcvrapi.dk/en/news/35953094-navneskift-2019-10-29), [Brønnøysund register](https://virksomhet.brreg.no/en/oppslag/enheter/915846254) |
| Fiholm Castle; the surname Fernholm | A Swedish manor; a Swedish surname | Place; surname | Different letters; one letter added | [Wikipedia: Fiholm Castle](https://en.wikipedia.org/wiki/Fiholm_Castle) |

Nearest marks the trademark-limited searches returned, none sharing "holm" after "Fen":
FENMOOR (US 79128670, clothing, [Markinton](https://markinton.com/trademark/fenmoor-79128670)),
FENWORKS (US, advertising and business, [Trademarkdir](https://trademarkdir.com/owner/fenworks-inc)),
FENKS (EU, [Trademark Elite](https://www.trademarkelite.com/europe/trademark/trademark-detail/019285814/FENKS)),
FENLO (US 88898016, [Justia](https://trademarks.justia.com/888/98/fenlo-88898016.html)).

### 6.3 Fenwright: what was found again (seen 15 Dec 2026)

- Still no business, mark or product named exactly "Fenwright".
- **Fenn Wright LLP**: an independent partnership of chartered surveyors, estate and letting
  agents and commercial property advisers across Essex and Suffolk, regulated by RICS, tracing
  its roots to 1768, with several RICS-listed offices. Same sound as "Fenwright", same country,
  built-environment field (building surveying is the closest profession to the fictional
  practice's condition survey). Sources: [RICS firms](https://ricsfirms.com/office/739546/Fenn-Wright-LLP),
  [Propertymark](https://www.propertymark.co.uk/company/fenn-wright-4.html),
  [fennwright.co.uk](https://www.fennwright.co.uk/?p=300222).
- **FENN WRIGHT MANSON**: registered US marks of Fenn, Wright and Manson Limited (Leicester),
  mostly class 25 clothing. Sources: [Justia owner page](https://trademark.justia.com/owners/fenn-wright-manson-limited-2399493),
  [Justia 79181287](https://trademark.justia.com/791/81/fenn-wright-79181287.html).
- Architects with a shared element, as in revision 2: Wright & Wright, Corstorphine & Wright
  (which launched a refreshed identity in October 2025,
  [news](https://www.corstorphine-wright.com/news-insights/unveiling-our-refreshed-brand-identity/)),
  Fenwick Iribarren.

### 6.4 Visual similarity

**What the kit draws.** The Fenwright wordmark (`labs-static/kits/fenwright/*-wordmark-*.svg`, now `kits/fenholm`)
is a set of monoline capitals drawn as single strokes on a 10-unit cap height: square stroke
ends, mitred joins, no contrast, no serifs, open spacing, the G drawn from two half-ellipses.
The mark is a circle crossed by a horizontal datum line that runs past it to the right, with a
small filled right-angled triangle (in the accent red) sitting on the line at its right end: a
section or level marker. **The mark contains no letters**, so a rename leaves its geometry
unchanged. The lockup sets the mark to the left of the wordmark.

**The proposed FENHOLM wordmark.** The same drawing method. F, E and N are kept stroke for
stroke; H is the H already in the current wordmark; O, L and M are new, drawn to the same
stroke, cap height and joins (O from the same half-ellipse construction as the G; M as two
uprights with a centre vee). Seven letters instead of nine, so the wordmark gets shorter and
the lockup narrower.

**Comparison with the nearest real names.**

| Real name | Logo seen? | Comparison possible here |
|---|---|---|
| Fenholme Limited, Fenhom Ltd | No logo, website or trading brand found for either | Nothing to compare. The risk is the word, not a picture |
| FC Holm, HAO Holm Architecture Office | Not viewable (sites refused by the network) | Shared letters are only H-O-L-M, at the end of our word. **Open: compare the logos in the professional search** |
| Holmen AB | File named "Holmen logotype" (blue and white versions) on its site; not viewable | Shares H-O-L-M. Our word is in a dark ink and a warm red with no blue; Holmen's field (forestry, paper) is not ours. **Open** |
| Fenn Wright LLP (Fenwright's nearest) | Not viewable | **Open** for Fenwright, and it becomes moot if the rename happens |

**Well-known marks with "Fen" or "Holm" letterforms.** Fender's flowing script wordmark (general
knowledge, not re-viewed in this session) shares nothing with a monoline geometric capital
setting beyond the three letters. Fenwick (department store; also a fishing-rod brand and two
law firms) and Holmen appear in the results as names with official logo files, but none could be
viewed here. No mark found in the searches pairs a circle-and-datum symbol with either word.

**Visual verdict: undecided.** No logo of any real business named here could be viewed, so
visual similarity was not assessed either way, for Fenholm or for Fenwright. What can be said is
structural: FENHOLM in this drawing style shares its first three letters with FENWRIGHT, so the
kit's identity carries over; against the nearest real names it shares only the letters "HOLM"
(architecture practices abroad, a Swedish paper group) or a near-identical word for which no
website or trading brand was found (Fenholme Limited). A professional figurative search must
compare the actual logos; that is not done.

### 6.5 Verdict on the decision rule

The rule: rename to Fenholm if its nearest matches are weaker (fewer, further from architecture
and design, less visually similar) than Fenwright's. Of the three tests, the count does not
favour Fenholm (section 6.2 lists more near names for it than section 6.3 does for Fenwright),
distance from the field does, and the visual test is undecided (section 6.4).

| Test | Fenwright | Fenholm |
|---|---|---|
| Nearest name | Fenn Wright LLP: identical sound | Fenholme Limited: one added letter, same sound |
| How established | A trading brand with roots in 1768, several RICS-listed offices, a public website | A company record with no website or brand found; register snippet shows a strike-off proposal |
| Field | Chartered surveying and property in the UK: next to the fictional practice and its survey record | Letting its own property: further from architecture, but still property |
| Registered marks sharing the name | FENN WRIGHT MANSON (US, clothing) | None found |
| Architecture names sharing an element | Wright & Wright, Corstorphine & Wright, Fenwick Iribarren (UK and Spain) | FC Holm (South Africa), HAO Holm Architecture Office (Denmark), Fen Architecture (Australia) |
| Visual | Undecided: no logo viewable | Undecided: no logo viewable; mark unchanged; wordmark shares only H-O-L-M with the Holm names |

**Verdict: the research supports the rename, on the name evidence.** Fenholm's nearest matches
are weaker and further from the field: none is an established trading brand in architecture or
surveying, while Fenwright's nearest match is a same-sounding UK surveying firm with a public
brand. The visual leg is undecided, because no logo could be viewed. Fenholm is not risk-free: Fenholme Limited (property letting)
and Holme Fen (place and company) should be in the professional search's list, with the Holm
architecture practices. **Fenholm risk: low to medium** (Fenwright stays rated medium).

**Carried into the rename.** "Fenwright Journal" becomes "Fenholm Journal" and "Fenwright site
record" becomes "Fenholm site record". The kit's mark is unchanged; the lettered wordmark and
lockups are redrawn for the new letters. "Wrenmoor House" belongs to Phase II and is not used.
