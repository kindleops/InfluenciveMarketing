# 20 · Fictional names: preliminary similarity research

Status: **preliminary research, not trademark clearance** (F-16D §8). It records what a general
web search found on 14 Dec 2026 for every fictional brand, company and product name used in Labs
examples, and recommends keeping or renaming each one. It makes no clearance claim of any kind.
**A professional search (trademark registers, company registers and common-law use, in every
market where Labs will be visible) is needed before any of these names is used publicly.**

Every fictional name stays labelled as it is today ("Fictional brand · example by Ascervon
Labs", "fictional company", "Example data"). Nothing here changes that disclosure, and any
replacement name carries the same label.

## 1. Method and its limits

- **Inventory.** A search of `src/labs`, `src/app/preview/labs` and
  `src/content/labs/collections.ts` for capitalised words not used elsewhere in lower case, for
  strings next to "fictional" or "Example data", and for company-like endings (Press, Works,
  Baths, Guild, School, Studio, "&"). Planned kit names in doc 10 are included.
- **Search.** One general web search engine (US-based), standard mode, one to three queries per
  name: the exact name in quotes, and the name with its fictional industry. Results that the
  engine surfaced from the UK company register, USPTO records on Justia and app stores are
  reported where they appeared.
- **Not done.** No search of the USPTO, UKIPO, EUIPO or WIPO databases directly; no systematic
  Companies House or other company-register search; no domain or social-handle check; no
  search in languages other than English; **no image search for visual similarity of marks**.
  Our marks are drawn from geometry by Ascervon (doc 10 §3), but no comparison with other
  marks has been made. A professional search should include figurative marks.
- **Risk ratings** describe the chance that a reader confuses the fictional example with a
  real business, or that a real business objects. Low: no exact match and no close match in a
  related field. Medium: a close match in a related field, or an exact match in an unrelated
  or unclear field. High: an exact or near-exact match in the same or an adjacent field.
- **Citation demos.** The citation answer demo quotes passages and attributes them to fictional
  publishers. A name that matches a real organisation there risks looking like a false quote,
  so those names are rated more cautiously.

## 2. Summary

| Name | Used for (fictional) | Where | Risk | Recommendation |
|---|---|---|---|---|
| Fenwright | Architecture practice (kit K3, site W1) | `src/labs/kits/fenwright`, `src/labs/sites/fenwright`, kit and site pages | **Medium** | Rename before public use, subject to the founder; preferred alternative Fenholm |
| Halvarre | Small-batch skincare (kit K5) | `src/labs/kits/halvarre`, kit page | Low | Keep |
| Northfold | Studio (Composer default brand, carried into exported code); a baking school in the citation demo | `src/labs/composer/registry.ts`, `Composer.tsx`, citation `content.ts` | **Medium** | Rename; preferred Fallowmere; give the baking school a different name |
| Northline | Building-survey software company and its app (mega-menu, approval gate) | mega-menu demo and example, `GateLive.tsx`, `MegaLive.tsx` | **High** | Rename; preferred Datumvale |
| Larkspur & Vane | Stoneware tableware shop | share-ready head tool, tools directory | Low | Keep |
| Saltglass Baths / Saltgate Baths | Bathhouse (the same demo, spelled two ways) | caustic field demo; home discovery card | **Medium** | Use one name; rename to Brinehall Baths |
| Halyard Works, Halyard 40 desk lamp | Lamp maker and product | wipe comparator demo | **Medium to high** | Rename; preferred Cleatwell Works |
| Kiln Log | Pottery app (structured data example) | share-ready head tool | **High** | Rename to a brand-prefixed description, for example "Larkspur & Vane firing diary" |
| Halden Press | Publisher (citation demo; Composer "Gallery" preset) | citation `content.ts`, `src/labs/composer/schema.ts` | Low to medium | Keep pending the professional search; alternatives ready |
| The Rye Ledger | Baking journal (citation demo) | citation `content.ts` | Low | Keep |
| Millbrook Bakers' Guild | Bakers' association quoted in the citation demo | citation `content.ts` | Medium | Rename; preferred Sorrelby Bakers' Guild |
| Coastal Kitchen Safety Collective | Kitchen safety group quoted in the citation demo | citation `content.ts` | Low to medium | Rename; preferred Galleyward Kitchen Safety Collective |
| Acme | Placeholder brand in a code sample | mega-menu `Tutorial.tsx` | Low to medium | Replace with the mega-menu's fictional company name |
| Example Press, Example Guild | Placeholder publishers | citation `example.tsx` (verification only) | Low | Keep |
| Four Yards, The Weighhouse, Long Room | Fenwright's fictional projects | Fenwright site and kit | Low | Keep |
| Teskwell, Marrowby, Quillmere | Planned kits (doc 10), not in code | doc 10 | Low | Keep; search again before building |

## 3. The names in detail

### 3.1 Fenwright

**Fictional use.** An architecture practice; the identity is built from drawing conventions. The
copy is set in a UK context (planning authority, quantity surveyor). A founder benchmark under
F-15D §1.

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
fictional practice appears to be in. A reader hearing the name, or searching it, could connect
the two. The clothing marks are a different field. "Wright" is a common surname among UK
practices, which adds a little noise but is not the main concern.

**Risk: medium.** The similarity is aural rather than visual, and the services differ, but the
fields are adjacent and the market is the same. That is material enough to recommend a rename.

**Recommendation.** Rename before any public use, subject to the founder's view, since Fenwright
is a benchmark. The identity itself (drawing conventions, section marker, palette, type) does
not depend on the name; the lettered wordmark and lockups would be redrawn, and the slug would
change. Alternatives, each given a first search:

| Alternative | First search | Note |
|---|---|---|
| **Fenholm** (preferred) | No exact match. Near: [FC Holm](https://architizer.com/firms/fc-holm-1) (architects, South Africa), "Fen Architecture" on Houzz | Keeps the "Fen" opening, so part of the lettered wordmark survives |
| Marlwright | No exact match | Keeps the "maker" ending, but "-wright" still sits near Wright & Wright and Fenn Wright |
| Ordmoor | No exact match. Near: [Fordmoor](https://britishplacenames.uk/fordmoor-devon-st057031/maps), a Devon hamlet | Further from the current identity |

### 3.2 Halvarre

**Fictional use.** Small-batch skincare from the north.

**Found.** No exact match for "Halvarre", or for "Halvar" or "Halvarr" as a skincare brand.
Nearest: [Halwey Skincare](https://reviews.femaledaily.com/brands/product/halwey-skincare). Halvar is
a Nordic given name. Nordic skincare brands in results (Mantle, Verso, Froya Organics, Nörre
Nordic) share no element with the name.

**Risk: low.** No match in the field; the nearest name differs in spelling and sound.
**Recommendation: keep.**

### 3.3 Northfold

**Fictional use.** The default brand in Composer ("A fictional studio"), which is written into
the user's exported React file unless changed; and "Northfold Baking School" in the citation
demo.

**Found.**
- **NORTHFOLD LIMITED**, a UK private company incorporated 3 Feb 2025, active, "other business
  support service activities" ([Companies House 16224313](https://find-and-update.company-information.service.gov.uk/company/16224313)).
- **NORTHFOLK**, US registered marks of Northfolk LLC for education and entertainment services
  and for class 9 goods ([90447190](https://www.trademarkelite.com/trademark/trademark-detail/90447190/NORTHFOLK),
  [90447188](https://www.trademarkelite.com/trademark/trademark-detail/90447188/NORTHFOLK)).
- [Northforge](https://lbbonline.com/news/Getting-To-Know-Northforge?edition=europe), an animation
  studio in Leeds.
- No baking school of that name.

**Assessment.** An exact-name company exists in the UK in an unspecified services field, and a
one-letter variant is registered in the US with a software class. Because Composer puts the name
into code that users ship, the cost of a clash would fall on users.

**Risk: medium. Recommendation: rename**, and stop using one name for two unrelated fictional
organisations.

| Alternative | First search | Note |
|---|---|---|
| **Fallowmere** (preferred) | No exact match. Near: [Fowlmere](https://en.wikipedia.org/wiki/Fowlmere), a Cambridgeshire village | Place-like, calm, distinct |
| Wrenmoor | No exact match | |
| Harrowfield | No exact match for "Harrowfield Studio"; Harewood Studio (an architecture project) appeared | Could suggest Harrow |

### 3.4 Northline

**Fictional use.** A software platform for building surveys ("One record for every building
you survey, model and hand over"), its navigation in the mega-menu demo, a developer-tools
company in the mega-menu example, and "the fictional Northline app" whose live site is replaced
in the approval gate card.

**Found.**
- **Northline**, an Australian freight and logistics company founded in 1983
  ([northline.com.au](https://www.northline.com.au/?p=9026)).
- **Northline Software**, a custom software development agency (web, mobile, SaaS)
  ([site](https://custom-software-development-company.pages.dev/)).
- **Northline Capture**, an iOS field app for fire-safety consultants who record a building's
  layout and deficiencies on site ([listing](https://iphoneaddict.fr/apps/utilitaires/northline-capture-719.html)).
- A seller trading as Northline offering a "Full Website Stack" ([Whop](https://whop.com/joined/northlinewebsites/products/revenue-machine-pro-73/)).
- **NORTHLINE**, a registered US word mark for executive search services
  ([Justia 86599045](https://trademark.justia.com/865/99/northline-86599045.html)), and Northline
  Systems, Inc., owner of a software mark ([Justia](https://trademark.justia.com/owners/northline-systems-inc-933912)).

**Assessment.** The name is in active use by several businesses, two of them in software, and
one is a building-survey field app, which is close to the fictional product.

**Risk: high. Recommendation: rename.**

| Alternative | First search | Note |
|---|---|---|
| **Datumvale** (preferred) | No exact match (results were about "datum" and DATEVALUE) | "Datum" fits surveying |
| Corbelry | No exact match (results were about corbels) | Architectural, harder to say |
| Quoinfield | No exact match. Near: [CoinField](https://www.cbinsights.com/company/coinfield), a crypto platform, which sounds the same | Least preferred |

The approval gate card and the mega-menu example (developer tools) can use the same replacement,
so Labs keeps one fictional software company.

### 3.5 Larkspur & Vane

**Fictional use.** A small studio making stoneware tableware; its domain is
`larkspur-vane.example`.

**Found.** No business named "Larkspur & Vane" or "Larkspur and Vane". Nearest:
[Larkspur Botanicals](https://thevendry.com/pro/4774/larkspur-botanicals), a florals and event
design firm in New York and New Jersey. No stoneware brand called Larkspur appeared.

**Risk: low.** The pairing is distinctive and the nearest name is in another field.
**Recommendation: keep.**

### 3.6 Saltglass Baths and Saltgate Baths

**Fictional use.** A bathhouse, in the caustic field demo (`ui/caustic-field/Demo.tsx`:
"Saltglass Baths") and in the home discovery card (`_site/discovery/live/CausticLive.tsx`:
"Saltgate Baths"). The two spellings refer to the same example.

**Found.**
- No business named "Saltglass". **Saltgrass**, a spa at Hotel Bardo in Savannah, Georgia
  ([Leading Hotels](https://www.lhw.com/hotel/hotel-bardo-savannah-savannah-usa/services-amenities/spa),
  [Spa and Beauty Today](https://spaandbeautytoday.com/articles/spa-profile-saltgrass-spa-at-hotel-bardo-savannah?format=amp)),
  differs by one letter and is in the same field.
- [SALT Glass Studios](https://www.jarrold.co.uk/brands/salt-glass-studios), a glass studio in
  Norwich; salt glaze is also a pottery term.
- No business named "Saltgate". Salt-prefixed spa names are common (Salt & Ivy, Saltmoore,
  Salthouse Spa, Saltus Spa).

**Risk: medium** for Saltglass (one letter from a spa); low for Saltgate on its own, though the
"Salt" opening is crowded in spas. **Recommendation:** use one name in both places, and move away
from "Salt".

| Alternative | First search | Note |
|---|---|---|
| **Brinehall Baths** (preferred) | No exact match | Keeps the mineral-water idea |
| Tidewell Baths | No exact match | |
| Saltgate Baths | No exact match | Already in the code, but in the crowded "Salt" group |

### 3.7 Halyard Works and the Halyard 40 desk lamp

**Fictional use.** A lamp maker and its desk lamp, shown in two treatments in the wipe
comparator demo.

**Found.** No company named "Halyard Works". Two lighting products named **Halyard**: a linear
lighting system by Nemo Lighting ([nemolighting.com](https://www.nemolighting.com/product/halyard/))
and a rope-wrapped lamp base sold in Australia
([product sheet](https://cdn.shopify.com/s/files/1/0237/5801/2480/files/Print_HALYARD_Base.pdf)).

**Risk: medium to high.** The product name matches real lighting products in the same category.
**Recommendation: rename the maker and the product.**

| Alternative | First search | Note |
|---|---|---|
| **Cleatwell Works** (preferred) | No exact match | Keeps a nautical, made-object feel |
| Ottermill Works | No exact match; but "Ott" opens [OttLite](https://www.target.com/c/lamps-lighting-home-decor/ottlite/-/N-5xttmZ68w1b), a task-lamp brand | Backup only |
| Spindrel | Rejected: close to "Spindle" lamps ([Monologue London](https://monologuelondon.com/products/spindle-table-lamp)) | |

The product could be named by type and number only ("Model 40 desk lamp").

### 3.8 Kiln Log

**Fictional use.** The example `SoftwareApplication` in the share-ready head tool, a utilities app
from Larkspur & Vane.

**Found.** **Kiln Log: Pottery & Ceramics**, an Android app for potters
([CoddyKit](https://www.coddykit.com/apps/kiln-log)), and **KilnLog**, a browser-based firing log
([site](https://alexeysamosadov.github.io/kilnlog/kiln-firing-log-app.html)). The field is crowded
with similar names: [Kilnbook](https://apps.apple.com/app/id6829310012),
[PotteryNotes](https://apps.apple.com/us/app/potterynotes/id537451083), Coneglow, ClayNote.

**Risk: high.** Exact matches in the same category.
**Recommendation: rename** to a description that carries the fictional brand, so it is not a
free-standing product name: "Larkspur & Vane firing diary". First searches on coined options,
"Saggar Notes" and "Conebook", found no exact match, but both sit close to existing pottery apps
(PotteryNotes, Kilnbook), so they are not recommended.

### 3.9 Halden Press

**Fictional use.** A publisher quoted in the citation demo, and the brand in Composer's "Gallery"
preset ("Editions, catalogues and the type that sets them. A fictional press.").

**Found.** No publisher named "Halden Press". Halden is a Norwegian town with local newspapers
(Halden Arbeiderblad). [Halden Bookworks](https://kursagenten.no/skole/Halden-Bookworks), a book
arts centre with a letterpress shop in Halden. [Hallen House Publishing](https://bookroo.com/publishers/hallen-house-publishing).

**Risk: low to medium.** No exact match, but the distinctive word is a town name shared with a
letterpress studio, close to the fictional field, and the citation demo attributes quotations to
it. **Recommendation:** keep pending the professional search; if the founder prefers caution,
first searches for **Quernhill Press** and **Lathmere Press** found no exact match.

### 3.10 The Rye Ledger

**Fictional use.** A baking journal quoted in the citation demo.

**Found.** No journal of that name; related titles are different ("The Rye Baker", a cookbook).
**Risk: low. Recommendation: keep.**

### 3.11 Millbrook Bakers' Guild

**Fictional use.** A bakers' association quoted in the citation demo.

**Found.** No guild of that name. [Millbrooks Bakery](https://www.yellow.co.nz/pukekohe/bpp/millbrooks-bakery-579373795)
in Pukekohe, New Zealand; a cancelled US mark MILLBROOK BAKERY BREADS
([Justia](https://trademark.justia.com/736/79/millbrook-bakery-breads-73679183.html)); bakeries in
towns called Millbrook.

**Risk: medium**, mainly because the demo quotes it: a passage attributed to a name that
matches a real bakery could read as a false quotation. **Recommendation: rename.** First search for
**Sorrelby Bakers' Guild** found no match.

### 3.12 Coastal Kitchen Safety Collective

**Fictional use.** A kitchen safety group quoted in the citation demo.

**Found.** No safety collective of that name. "Coastal Kitchen" is used by several restaurants
([Jacksonville](https://www.visitjacksonville.com/directory/coastal-kitchen),
[Dana Point](https://visitdanapoint.com/?p=6714), a Seattle restaurant that closed in 2024).

**Risk: low to medium.** The full name differs, but its first two words name real restaurants
and the demo quotes it on food safety. **Recommendation: rename.** First search for
**Galleyward Kitchen Safety Collective** found no match.

### 3.13 Acme

**Fictional use.** The brand in the mega-menu tutorial's code sample.

**Found.** A long-standing placeholder name, and also a real name for many businesses with
registered marks (for example [Acme Staple Company](https://trademark.justia.com/owners/acme-staple-company-inc-2917701),
[Acme Printing Ink Company](https://trademarks.justia.com/owners/acme-printing-ink-company-168580/)).

**Risk: low to medium.** **Recommendation:** use the mega-menu demo's fictional company (the
Northline replacement), so the tutorial and the demo agree.

### 3.14 Placeholders and project names

- **Example Press, Example Guild** (verification example only): no publisher of that name found;
  clearly placeholders. Low; keep.
- **Four Yards, The Weighhouse, Long Room** (Fenwright's projects): descriptive building names.
  "Weigh house" is a historic building type ([overview](https://wikiwand.com/en/Weigh_house));
  no gallery of that name appeared. Each is already labelled fictional, with fictional clients.
  Low; keep.
- **Product names** such as Ash Glaze Mug and Halvarre's Facial oil, Night balm and Hand cream
  are plain descriptions. Low; keep.

### 3.15 Planned kits (not in code)

| Name | Industry (doc 10) | First search | Risk |
|---|---|---|---|
| Teskwell | Grid battery storage | No exact match. Near: [Taswell](https://en.wikipedia.org/wiki/Taswell) (place, sailboats), Tessl (software) | Low |
| Marrowby | Bakery and café group | No exact match | Low |
| Quillmere | Treasury software | No exact match. Near: [Quilldenfox](https://www.crunchbase.com/organization/quilldenfox-ltd), QuillPayments, Qualco | Low |

Keep; search again, with registers, before any of these kits is built.

## 4. What renaming would touch (for the lead to route)

This lane writes documents only. If the founder accepts the recommendations, the owners are:

| Name | Owning lane | Files |
|---|---|---|
| Fenwright | L9 | `src/labs/kits/fenwright/**`, `src/labs/sites/fenwright/**`, `labs-static/kits/fenwright/**`, `labs-static/sites/fenwright/**`, kit and site pages; slugs, registry and catalogue entries; doc 10 |
| Northfold (Composer) | L7 | `src/labs/composer/registry.ts`, `Composer.tsx`, `docs/labs/17-COMPOSER.md` |
| Northfold Baking School, Millbrook, Coastal Kitchen, Halden Press (citation) | L4 | `src/app/preview/labs/ui/citation-answer/content.ts` |
| Halden Press (Composer preset) | L7 | `src/labs/composer/schema.ts` |
| Northline, Acme | L5 and L2 | mega-menu `Demo.tsx`, `Tutorial.tsx`, `src/labs/ui/mega-menu/example.tsx`; `_site/discovery/live/GateLive.tsx`, `MegaLive.tsx` |
| Saltglass / Saltgate | L6 and L2 | `ui/caustic-field/Demo.tsx`; `_site/discovery/live/CausticLive.tsx` |
| Halyard Works | L5 | `ui/wipe-comparator/Demo.tsx` |
| Kiln Log | L8 | `tools/share-ready-head/Tool.tsx` |

Any name introduced by a lane in this round should be added here and searched the same way
before the round closes.

## 5. Before public use

1. A professional search by a trademark adviser for each kept or new name, covering word and
   figurative marks in the UK, EU and US registers and company registers, in the classes that
   match each fictional industry.
2. A visual comparison of the Fenwright and Halvarre marks (or their replacements) with marks
   found in that search.
3. The fictional disclosure stays on every surface, as now.
4. No name is described as cleared, unique or available anywhere in Labs.
