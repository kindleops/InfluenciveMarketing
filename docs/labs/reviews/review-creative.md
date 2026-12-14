# Ascervon Labs · Founding Collection · creative director review

Reviewer: independent creative director (did not build any of it). Date: 14 Dec 2026.
Method: Playwright + Chromium (SwiftShader WebGL), 1440×900 and 390×844, first viewport and full page,
plus interaction (Labs header menus, mega-menu demo, Ctrl+K, demo palette, playground lens drag and
presets, Halvarre product and palette presets, width-axis replay). I scanned the rendered text of 29 routes
for banned copy. Screenshots: `/tmp/claude-0/s/331450893377/scratchpad/review-creative/`. The `i-*.png`
files are interaction captures.

## Verdict in one paragraph

The individual pieces are good, and some are excellent: the optical glass playground, Halvarre and
Fenwright would hold their own next to the best studio work. The layer that has to make Labs a
*destination* is the weakest part. That layer is the homepage, the UI index, the Labs header menus and the
component-page shell. It is a well-typeset directory: a three-word slogan, then four lists of the same
17 items (Founding Collection ledger, The index, Tutorials, footer), with no live work above the fold.
The featured spreads that should carry the imagery render as empty grey boxes. The founder asked for
"a destination, not a generic resource directory". Right now the best work sits one click deep and
the front door does not show it. Fix the destination layer before the founder sees it. Most leaf pages
need polish only.

Copy is clean: zero banned-word hits across 29 routes. Honesty labelling ("fictional", "example data",
"nothing is sent") is thorough and well written.

---

## MUST FIX before founder review

**M1 · Homepage featured spreads are empty boxes.** `/preview/labs`, the three spreads under the hero
(Fenwright, Optical glass, OKLCH palette). `Featured.tsx` points to `/labs/previews/*.webp`, but
`public/labs/previews/` does not exist, so every image returns 404. The result is three 780×420 grey
voids on the most important scroll of the site (`home-feat-0.png`, `home-feat-1.png`).
*Fix:* capture the three resources (the Fenwright axonometric hero, the diamond-on-obsidian glass, the
OKLCH grid plus contrast matrix) as WebP at 2× and commit them. Better still, render a live poster:
the glass lens on a static plate, or the Fenwright SVG axonometric inline, which costs no image.

**M2 · The homepage hero shows no work. It is a slogan plus a list.** "Create. Explore. Build." is a
generic stacked-imperative tagline in the same family as the banned headline formulas. It says nothing
Ascervon-specific, and the "p" of Explore collides with the "u" of Build at this leading (`home-d.png`).
The right column is a search box (a duplicate of the header search) plus counts that advertise how thin
the collection is ("1 Templates", "1 Playgrounds").
*Fix:* make the first viewport a live stage built from your strongest assets. Option A: the optical
glass lens drifting slowly over "Labs" set in Archivo at width 125, on obsidian, with the lens draggable.
It is the playground's own engine and it says "we make things like this" in one second. Option B: a
specimen wall of 4–5 live miniatures (glass lens, caustic tile, Halvarre label, Fenwright axonometric,
trace waterfall strip), each one a link. Keep the plain-language lede ("Components, brand systems, tools
and experiments… Free to use, with the source"), which is good. Drop the hero search box, since the header
has one. Move the counts into the index heading.

**M3 · Ctrl+K on the command-palette page opens the wrong palette.** `/preview/labs/ui/command-palette`.
The demo trigger shows a "Ctrl K" hint, but pressing Ctrl+K opens the Labs site search
(`i-cmd-ctrlk.png`), and typing "inv" returns "Nothing matches". The founder will try exactly this.
*Fix:* on this page, let the demo own Ctrl+K: scope the Labs shortcut off, or have the site search yield
when a demo palette is mounted. Alternatively, change the demo hint to a different chord and say so.

**M4 · The mega-menu demo opens closed and breaks on phones.** `/preview/labs/ui/mega-menu`. At first
load the stage is an empty dark box with an instruction headline ("Open a section above. Narrow the stage
below 900 px…") (`ui_mega-menu-d.png`). That contradicts "open populated". At 390 px the stage width
defaults to 1180 px, so the demo overflows: page scrollWidth is 523, the copy is clipped ("Na…") and the
phone sheet is never shown (`i-mega-m.png`).
*Fix:* open with "Platform" expanded and a link focused, so the preview is visible. Clamp the default
stage width to the container, so phones get the accordion sheet automatically. Replace the instruction
headline with real fictional page content for Northline.

**M5 · Kit licence labels contradict the recorded D3 finding.** DECISIONS.md says that until counsel
decides, kit pages show the terms as **proposed** and say plainly that CC BY alone does not prevent
resale. Current state:
- `/kits/fenwright`: the meta row says "CC BY 4.0 · tokens MIT"; the hero notice and closing panel say
  "Use the kit… under CC BY 4.0… The name and marks may not be used as the identity of a real business"
  with no "proposed" and no caveat. CC BY cannot impose that restriction.
- `/kits/halvarre`: the sticky meta bar says "KIT CC BY 4.0 · TOKENS MIT". The body licence table is
  honest ("Proposed terms, pending review by counsel") but cites "founder decision D3", an internal
  reference that does not belong on a public page.
- Homepage "Terms of Labs › Licensed": "Brand kits under CC BY 4.0". The index preview pane says
  "CC BY 4.0 (tokens MIT)".

*Fix:* use one string everywhere, for example "Kit: proposed licence, pending counsel · tokens MIT", and
link it to the licence section. Remove the "D3" reference from the public copy.

**M6 · No visual previews anywhere in the navigation or index.** The Labs header "UI" menu is a wall
of full-paragraph descriptions, about 830 px tall, running past the fold (`i-labsnav-ui.png`). The
"preview" column in the menu, and the sticky preview pane on the homepage index and `/ui`, show only the
item code in spectral **gradient text** ("U12", "U2", "K3"). That is a gradient-text trope standing in
for the component (`ui-d.png`, `i-labsnav-brand.png`). D4 asked for "sophisticated menus and previews".
*Fix:* give each entry a one-line description (about 8 words) in menus. Put a real poster in the
preview pane: a still capture or a live mini-render of the component on hover or focus. Keep the code
in solid ink, small, as metadata.

---

## SHOULD FIX

**S1 · One shell for every division; D8 identities are not visible.** UI, Tools and Playgrounds all use
the same obsidian ground, the same 96 px Archivo-expanded H1, the same meta row and the same footer with
a giant ghost "Ascervon Labs" wordmark (a common landing-page trope). Doc 03 §3 promises black chrome and
spectral edges for UI, titanium and Schibsted with tabular figures for Tools, and a frameless stage for
Playgrounds. Only Brand Studio actually changes material (paper, registration marks).
*Fix (cheap):* Tools get a titanium-grey field (about #1d1f22 with a lighter bench panel) and Schibsted
Grotesk headings. UI pages get the spectral ramp on the demo frame and focus rings only. Playground pages
drop the footer entirely.

**S2 · Component pages put the title before the work.** On every `/ui/<slug>` page the 96 px title plus
a three-line lede take about 390 px. The demo starts at y≈395 and is cut by the fold, so on most pages
the first viewport is mostly a heading (`ui_approval-gate-d.png`, `ui_agent-run-log-d.png`). The
display size also competes with demos that are themselves typographic: on width-axis there are two
giant headlines stacked.
*Fix:* drop the title to about 48–56 px on one line, with the lede at measure 60ch beside it rather than
under it. The demo should then fill about 75 of the first viewport.

**S3 · The command-palette demo is an empty box, and the palette is generic.** It opens as a lone input
in a 420 px empty stage (`i-cmd-0.png`). Opened, it is visually the same as cmdk/Raycast and the Labs
search (`i-cmd-demo.png`), so nothing signals Ascervon craft.
*Fix:* open populated with "rev" typed and marks visible. Give it one signature: for example, a right-hand
consequence preview ("Issue revision → creates Rev C on FW-02-01"), or the ranking scores from the side
panel inline as a subtle bar. Also, the input focus ring is clipped at the top edge of the dialog.

**S4 · The wipe comparator uses a straw-man "before".** The left side is unstyled Times New Roman with a
blue "Click here to find…" link, which reads as a joke at the visitor's expense. At the default split,
the right side shows a cropped "rd 40", so neither half reads (`ui_wipe-comparator-d-full.demo.jpg`).
*Fix:* compare two credible states of one artefact: the Fenwright section in pencil versus inked,
Halvarre carton in daylight versus blue hour (renders exist), or Caustic field off versus on behind the
same type. Set the default split where both halves show a complete composition.

**S5 · The mega-menu panel is competent but not premium.** The live preview is three nested outline
rectangles (`i-mega-open.png`), and about 160 px of dead space sits below the panel in the stage.
*Fix:* draw a small specific picture per link (a point-cloud scatter for "Site survey", a plan fragment
for "Plan editor", a door schedule for "Schedules") and crossfade on focus. Tighten the stage height to
the panel. Also cut "Premium" from the description: let the component show it.

**S6 · The homepage repeats itself.** The same 17 items appear as the Founding Collection ledger, then
The index, then a Tutorials list, then in the footer. *Fix:* keep the Index (it filters and has the
pane). Fold "Founding Collection" into its heading ("Collection C0 · 17 items · local preview"). Turn
Tutorials into two or three featured tutorials with a figure each, not a link list.

**S7 · Versions disagree.** Fenwright kit and website are v1.0.0, while the collection says "version
0.1 · not yet released" and everything else is v0.1.x. *Fix:* use v0.1.0 for all pre-release items.

**S8 · The Fenwright "Fictional example by Ascervon Labs" badge overlaps content.** It is fixed
bottom-right and sits over the hero caption "Project 01…" (`sites_fenwright-d.png`), the Weighhouse
elevation on /projects, and the contact form textarea. *Fix:* make it sticky inside the footer band, or
put it in the header bar's right edge. The footer "Note 1" already carries the honesty statement.

**S9 · Fenwright drawing credibility.** On /projects the Weighhouse "south elevation" is hatched as
horizontal timber cladding, but the copy says "a brick shed". The same Section A–A appears three times:
home "Move the cut", the project page and the essay Fig. 1. The essay talks about "the joint between the
old brick and the new steel". *Fix:* hatch brick coursing on the Weighhouse elevation. Give the essay
its own figure, a 1:5 detail of that joint, and the essay gains a drawing nobody has seen yet. The
Weighhouse gallery plan plate (Plate 03) is a near-empty rectangle at full width: show the columns,
stair and balustrade, or halve the plate.

**S10 · Halvarre imagery drawings are below the bar of the rest of the book.** The spruce, birch and
lingonberry sprigs read as simple clip-art line drawings next to the excellent label grid and dielines.
*Fix:* two larger botanical plates with varied hairline weights and annotation, or remove the tiles
and let the light studies carry the imagery section.

**S11 · OKLCH palette default seeds are generic.** The defaults are Tailwind-like blue, green, amber and
red, so the first impression is "another palette generator". *Fix:* open on an Ascervon-grade palette
(ultramarine #2f5bff with a titanium neutral, or a kit palette such as Fenwright survey red), and add a
one-click "Load from Halvarre / Fenwright" to tie Tools to Brand Studio.

**S12 · Mobile defects.**
- `/ui/command-palette` at 390 px: page scrollWidth is 767 because one code block
  (`const [open, setOpen]…`) is not inside a scrolling `pre`.
- `/ui/caustic-field` mobile: the "Compiling…" pill sits on top of the headline "The pools". Move it to
  a corner, or show it only after 600 ms.

**S13 · The three Intelligence demos feel like one product.** Approval gate, agent run log and (in
part) trace waterfall share the same grey-on-black table language, and the first two share the same
T-2093 refund story. Coherence is good, but the standard says no two demos should share a primary
primitive. *Fix:* give the approval gate a different subject (for example a deploy-to-production gate
with a diff summary) and a more physical hold interaction: a filling ring or bar, set large.

---

## NICE TO HAVE

- Width-axis headline: the default state is the settled frame, so the effect is invisible until
  Replay. The mid-flight frame (`i-wax-120.png`) is the beautiful part. Add a scrubber or a three-frame
  filmstrip beside the stage.
- Halvarre: "Night balm" is shown in the oil bottle (a balm wants a jar). With Polar night selected, the
  role labels still read "Snow surface" over a dark swatch. The Polar-night light shaft becomes a flat
  grey parallelogram.
- Index pane install command `npx shadcn@latest add ./mega-menu.json` is a relative path. Show the
  planned registry URL, with the "planned" note, as the component pages do.
- Tools pages: uppercase tracked section labels ("PAGE", "SHARING (OPEN GRAPH)", "SEEDS") drift towards
  the banned eyebrow tic. Use sentence-case labels at 13 px medium.
- Homepage "Terms of Labs" is strong content, but it is the fifth text list. Set it as a single
  two-column statement band.

---

## The three strongest things (protect these)

1. **Optical glass playground and component** (`i-play-0.png`, `i-play-diamond.png`). Real refraction
   from a bezel profile over a Siemens star, a resolution bar set and an Archivo width ladder. Diamond
   on obsidian with dispersion is genuinely memorable. The copy teaches physics plainly ("Water 1.333,
   crown glass 1.52, diamond 2.42"). This is the Labs signature, so use it on the homepage (M2).
2. **Halvarre identity book.** The open-A wordmark with construction lines, the "count larger than
   anything" label grid, dielines and cartons generated from the same settings, and the customiser that
   carries product and palette through every application (`i-halv-polar3.png`, `i-halv-polar-apps.png`).
   The voice ("Count, don't claim") is exactly the brand's own standard. Do not dilute it.
3. **Fenwright website and kit.** One building model drives the plans, sections, axonometrics and
   elevations. "Red is new" runs from drawing convention to identity to essay. The "Move the cut"
   section-line slider, the "At one scale" comparison and the title-block footer are original and
   technically credible. The kit-as-book-spreads format is the most "expensive"-feeling page in Labs.

Also worth protecting: the tool pages' "How it works / Limitations" pairs (honest and specific), the
agent run log's redaction chips and retry handling, and the trace waterfall's detail drawer. They are
technically credible and they are the bookmark reason.

---

## Per-page scorecard (1–5; 5 = ready for founder)

| Page | Impact | Type | Colour/material | Originality | Mobile | Notes |
|---|---|---|---|---|---|---|
| /labs home | 2 | 3 | 2 | 2 | 3 | M1, M2, M6, S6 |
| /labs/ui | 2 | 3 | 2 | 2 | 3 | No component is visible on the UI landing page; M6 |
| width-axis-headline | 3 | 4 | 3 | 4 | 4 | Animation hidden at rest |
| optical-glass | 4 | 4 | 4 | 5 | 4 | Strong |
| caustic-field | 5 | 4 | 5 | 4 | 3 | Compiling pill on mobile |
| mega-menu | 2 | 3 | 3 | 2 | 1 | M4, S5 |
| command-palette | 2 | 3 | 3 | 2 | 2 | M3, S3, S12 |
| wipe-comparator | 2 | 3 | 3 | 2 | 3 | S4 |
| approval-gate | 3 | 4 | 3 | 3 | 4 | S13 |
| agent-run-log | 4 | 4 | 3 | 4 | 4 | Credible |
| citation-answer | 4 | 5 | 4 | 4 | 4 | Newsreader setting is lovely |
| trace-waterfall | 4 | 4 | 4 | 4 | 4 | Credible |
| tools/oklch-palette | 4 | 4 | 3 | 3 | 4 | S11 |
| tools/easing-editor | 4 | 4 | 3 | 4 | 4 | The interface preview is a good idea |
| tools/share-ready-head | 4 | 4 | 3 | 3 | 4 | Genuinely bookmarkable |
| playgrounds/optical-glass | 5 | 5 | 5 | 5 | 4 | Flagship |
| kits/halvarre (+guidelines) | 5 | 5 | 5 | 5 | 4 | M5, S10 |
| kits/fenwright | 5 | 5 | 4 | 5 | 4 | M5, S7 |
| sites/fenwright (+5 subpages) | 4 | 5 | 4 | 5 | 4 | S8, S9; Journal index thin with one essay |

## Suggested order of work (roughly a day)

M1 (images), then M3 (shortcut), M4 (mega-menu state and width) and M5 (licence strings): each is under an
hour. Then M2 and M6 together: a hero stage built on the glass engine, and posters in the index pane and
menus. After that come S2 (component header), S8 (badge) and S12 (mobile overflow). Everything else can
follow the founder's first look.
