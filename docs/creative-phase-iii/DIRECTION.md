# Creative direction, Phase III

What the public pages look like, how they move, how they speak, and why. The code lives in `src/components/optic`; `optic.module.css` holds every token named here. Beside this file, `AUDIT.md` holds the evidence and `ROLLOUT.md` says what each family of pages got.

## The problem in one line

The site had remarkable working instruments and buried each one in the same generic page. The direction is to take the generic page away.

## Six ideas

1. **The instrument is the page.** Each page has one thing that works. It appears within the first two screens, at life size, and may run off the edge of the screen. It is never shrunk into a small window on a glowing rectangle.
2. **One headline voice.** Inter at its display cut, one color, one weight for each size. No label above it, no second line in gray, no period unless it is two real sentences.
3. **Three grounds.** Void, porcelain and sky. Neighbors never share one, so every section starts with a change of light instead of a divider.
4. **One light.** It arrives from the upper left, lavender, and returns from the lower right, peach. Edges, reflections and shadows all agree with it.
5. **Glass is a tool.** It appears where something is read through it, held in it or decided on it. Everything else is solid.
6. **Things move because something happened.** A film has a beginning, a development and an outcome, then it stops. Nothing loops for company.

## Type

Inter for everything. A serif (Newsreader or Instrument Serif) only where a real document is being quoted or read. Geist Mono only for machine text: code, keys, requests, times inside an instrument.

| Name | Size | Weight | Tracking | Line | Where |
| --- | --- | --- | --- | --- | --- |
| Monument | 64 to 208 px | 460 | -0.058em | 0.88 | A word or a figure that is itself the picture. Once a page at most |
| Display | 42 to 96 px | 480 | -0.047em | 0.98 | The page title and the closing line |
| Headline | 34 to 68 px | 490 | -0.04em | 1.02 | A section's one statement |
| Title | 24 to 36 px | 510 | -0.028em | 1.12 | A part of a section |
| Sub | 18 to 22 px | 530 | -0.017em | 1.3 | Questions, tabs, names |
| Lede | 18 to 22 px | 400 | -0.013em | 1.46 | One paragraph under a title |
| Body | 17 px | 400 | -0.006em | 1.6 | Everything read at length |
| Small | 15 px | 400 | 0 | 1.5 | Links, notes, facts in an instrument |
| Fine | 13 px | 400 | 0 | 1.5 | The smallest text on a page |

- Nine sizes. An instrument may add one, never below 12 px. The app screens inside a demonstration keep the same floor.
- Weight eases as size grows, so every size has the same color on the page.
- Headlines balance; paragraphs use `pretty`. No `<br>` in a headline. Set the break with a measure in `ch`.
- Paragraphs hold 40 to 62 characters.
- No heading on a page is larger than its title.
- A page title is one plain sentence or phrase that says what the page is about, about eight words at most. It never has two halves.
- While the web font loads, a stand-in measured against it holds its place: one for the display sizes, one for text (`src/styles/base.css`). Titles keep their lines. If the font files change, measure both again.
- Descenders are never clipped. Gradient-filled text is retired, because that is what clipped them.

## Space

- Twelve columns, as wide as the header (`--container`, 1480 px), with an edge of 20 to 56 px. A page's first word starts under the logo at every size. An instrument may ignore the columns and use the whole screen.
- A section has 88 to 176 px above and below it. Space inside a group is always smaller than space around it.
- The headline changes place from section to section: left, right, low beside the picture, or inside the instrument. Two neighbors never open the same way.
- Every screen is composed at 1440 x 900, 820 x 1180 and 390 x 844. A phone gets its own order and its own picture, not a stack.
- A commercial page is six to ten screens on a desktop, and about twelve on a phone.
- What a visitor looks up rather than reads waits behind its own heading on a phone: the details of an offer, the links to further pages, a second instrument. The words are in the HTML either way, and a link to such a part opens it.

## Ground and light

| Ground | Color | What it is for |
| --- | --- | --- |
| Void | #08080b | Instruments, questions, links. Almost monochrome |
| Porcelain | #f2f1f6 | Anything read or compared. Solid ink, no gradient at all |
| Sky | Indigo to lavender to peach | One or two moments a page: an arrival and the close |

The signature gradient is one sky in four lights (dusk, nightfall, daybreak, porcelain), described in `src/components/decisions/material/environments.module.css`. It is always a sky: indigo above, lavender through the middle, peach where the sun has just been. It is never a blob, a border or a letter's fill.

## Materials

- **Glass** (`.pane`): the hue of what is behind it, a lip that is lavender where light arrives and peach where it leaves, three black shadows. No colored halo.
- **Obsidian** (`.slab`): the body of a dark instrument. Opaque and slightly lit from the upper left.
- **Porcelain**: a lit white surface with a cool shadow. Each instrument draws its own.
- **Paper**: a document. Square corners, thin, close to the table.
- **Rendered glass.** Where glass is the subject, it is rendered with real light transport in Blender and shipped as pictures. The lights are rendered as separate passes and added together in the browser, so a visitor can move real light across real glass without a 3D engine. `src/components/optic/backend/Architecture.tsx` is the first.
- Corners follow what a thing is: control 12, pane 20, stage 28, paper 4.
- One surface at a time. A box never sits inside a box; a rule or space does that work.

## Photographs

A page opens on one object: the thing its headline is about, taken literally. A button for interfaces, a post tube for workflows, a river gauge for traffic that fell. All of them are one series, rendered in Blender the way a product is photographed, so pages about roofing and about fintech come from one house.

- **Two studios.** Night runs out into the void, morning into porcelain. The quiet side of a picture is the page's own ground, so there is no edge where the picture ends.
- **The ground decides the foot.** When the next room has the ground of the picture, the picture runs out into it over the last few lines. When the ground changes, the picture ends on the room's own edge.
- **The object is enormous and cut by the frame.** In the wide picture the left 38 of its 100 parts belong to the words; in the tall one, the upper fifth.
- **One long highlight, one material nobody could mistake, one peach detail.** Peach marks what a person decides.
- **Words in a picture are the page's own**: its invented business, its amounts. They agree with the instrument further down.
- Nothing floats, nothing glows by itself, and no picture is an icon made solid. A picture that does not reach the others is left out.
- **The words never touch the object.** `shift` and `drop` in `optic/series.ts` move one picture to the right or down on a wide screen; `measure` on the opening breaks its title. A tablet and a phone on their side set the tall frame beside the words.
- **On a phone the object comes up to the words.** `rise` in `optic/series.ts` says how much of the tall frame is bare above the object. The words stand on that part, the object begins right under them, and it is on the first screen.
- The services menu shows a small cut of the same picture for each name (`public/optic/menu`, `layout/MenuPeek.tsx`).
- **It comes into focus.** `optic/soft.ts` holds every picture out of focus, a few hundred bytes each. It is written into the page and stands there until the photograph arrives, so nobody waits in front of an empty ground. A new picture needs its soft one.
- A shared link shows the same object with the logo in its quiet corner (`public/optic/share`, `src/seo/share.ts`).
- Files are `public/optic/still/<id>-wide` (2000 x 1200) and `<id>-tall` (1000 x 1200, with a camera of its own), 30 to 75 KB. `optic/series.ts` says what each one shows and which studio it was shot in. A page asks `photograph(id)` for it and hands it to `Opening`. The scenes themselves are in `scenes` beside this file, with a note on how to render one again.
- **Places are not in the series.** A market page shows its own city from the air at dusk, drawn from public survey data (`optic/market`).

## Motion

| Name | Length | Curve | For |
| --- | --- | --- | --- |
| Micro | 150 ms | fade | Hover, press, focus |
| Interface | 340 ms | settle | A control's own change of state |
| Transform | 760 ms | camera or settle | A thing becoming another thing |
| Cinematic | 1400 ms | camera | Light crossing a scene, once |

- Arrive, carry, turn, settle, hold. A film rests on its outcome.
- A film starts when most of it is on screen, plays once, stops off screen, and gives way the moment a visitor touches it. Pause and replay are one 44 px control. This holds for every demonstration on a page, on the home page too; only the approved hero runs on.
- `optic/film.tsx` does this for a scene: `useFilm` holds the acts and their lengths, `Transport` is the control. `starts` says how much of the scene must be seen first.
- The first frame is complete. Nothing on a page waits for scrolling to become visible.
- Sections do not fade up. Paragraphs do not animate.
- A part that opens grows to its height, and the page below moves with it. The technique is a grid row from `0fr` to `1fr`, which every browser can animate; `Fold`, `Scope`, the questions and the footer use it.
- With reduced motion every film shows its finished picture, the same words and the same controls.

## The hand

A premium object answers when it is touched. The site does too, in the same way everywhere.

- **Hover says what a press will do.** A row's rule turns to full ink and its sign steps forward. A photograph that is a link comes slightly closer. A control that is not chosen shows a glimpse of the chosen state. Only on devices that hover.
- **A press is felt at once**, within 150 ms: a segment sinks a little, a slider's bead grows, a row dims.
- **Bars stay out of the way.** The header leaves when the page moves down and comes back when it moves up, but never onto a control that somebody is using. It waits until that control has left.
- **Nothing is chosen by a mouse at rest.** Not a film, not a row in the search.
- **What closes gives the focus back**, and a button that disappears when it is pressed hands the focus to what it brought.

## Shared parts

In `src/components/optic`, so that a repair is made once:

- `Optic` (the page), `Room` (a section and its ground), `Sky`, `Crumbs`.
- `Opening` and `Still`: the first screen, a photograph with the words in its quiet part. `FilmOpening`: the first screen where the working film is the picture.
- `ServicePage` and `bench/eng/EngPage`: a service page's order, from the opening to the close.
- `controls.tsx`: `Segments`, `Slider`, `Choice`, `Field`, `Select` and `Switch`. One hand for every tool.
- `Plates` (in `components/decisions/page`): an index whose pages are photographs. Pointing at a name brings up its picture, and the room takes the light the picture was shot in.
- `Scope`: what the work covers. As a table, beside its title, or in pairs; folded into rows on a phone.
- `Questions`, `Fold` and `Plus`: one way to open a line of text.
- `Onward`: the links that keep a page connected, two lines of them and the rest behind one word. `Close`: the end of a page. With an object of its own it takes a whole screen under a sky. Without one it takes half: a horizon, the words at the left, the button at the right.
- `film.tsx`: see Motion.
- `IndustryPage`, `Way`, `Market`, `Work`, `Plan`, `Worth` and `Asks` (in `optic/industry`): the rooms of an industry page. A page gives them their order, their setting and their headings.
- `ReadingPage`, `Masthead`, `Prose`, `Plate` and `Next` (in `components/reading`): everything that is read at length.
- `FlowRoute` (in `components/flows`): an automation as a line with stations, one window at a time at life size.

A new page takes these for its quiet parts and builds its own instrument. It never copies another page's instrument.

## Demonstrations

1. A tool stands on the page's own plain ground, at reading size, from edge to edge or at page width with its foot cut by the end of the room. It never stands in a window on a gradient. Its scenes are words under a line that fills.
2. One story, one invented business, one outcome a person would care about: a customer charged once, an invoice paid correctly.
3. Show the detail that proves it, large: the line of code, the clause, the disagreeing figure.
4. The visitor can do the important thing. The page works out what follows; it is not a recording.
5. Say once, plainly, that it is an example. Never imply a client, an integration partner or a result.
6. On a phone it keeps the story and the control, and drops the scenery.

Each discipline has its own treatment, so no two look alike:

| Discipline | Treatment |
| --- | --- |
| Back end | A stack of glass with one order falling through it; code beside its consequence; a running service you can break |
| AI and automation | Paper on a desk: a document is read through a lens, checked against others, and stops at a person |
| Web design | The client's own site at full size, edited in the open |
| Brand | Photography. The mark on steel, glazed tile and letterpress before a word about method |
| Work | The product itself, close enough to read |
| Growth systems | One lead, followed from its first word to a booked hour |
| Places | The real city at night, drawn from public survey data |
| Research and reading | A magazine feature: type, one figure at a time, a wide margin |
| Front end | One screen of a product taken apart by hand: its width, its tokens, its checks |
| Web apps | One record changed on four screens at once |
| Search | A card pulled from a drawer; a search console that runs from the first crawl to a booking |
| Local search | A model town at night with one window lit; a map read street by street |
| Paid media | A lit poster in a wet street; a season of spending, the last weeks of it yours |
| Conversion | A crowd before a low step; a test that needs its full number of people |
| Analytics | A prism over a ledger; three systems that disagree about one month |
| Email | A pile of unopened envelopes and one letter; a reader's year of your mail |
| Social | A contact sheet from one day of shooting, and the month it fills |
| Content | A manuscript under an editor's pencil |
| Marketing automation | A cabinet of pigeonholes; last month replayed under new rules |
| An industry | An object from the trade, then the trade's own instrument |
| A decision | One object taken literally, then the arithmetic on real paper |
| An idea inside a page | Printed matter: a slip, a chart, a timetable, a set of cards, drawn at reading size (`components/decisions/chapters`) |

## Words

Write like a firm that knows its subject and is not trying to impress anyone.

- Say what we build, how it works and why it matters, in that order.
- Prefer a fact to an adjective, a verb to a noun, a sentence to a fragment.
- One idea per headline, nine words at most.
- Retired: "Not X. Y.", "Built for", "Designed to", "Where X meets Y", "From X to Y", "One system. Every", "The future of", pairs of clipped sentences, rhetorical questions, and any explanation of a control that explains itself.
- Never claim a client, a result, a partnership or a size we cannot show.

## What leaves, and what stays

| Leaves | Unless it |
| --- | --- |
| Eyebrow labels, tracked capitals, monospaced captions | names a file, a time or a key inside an instrument |
| Numbers on sections, cards and steps | count something in a real order |
| Pills, tags and badges | are controls, or a state the visitor just changed |
| Window chrome, traffic-light dots, status dots | belong to a product that really has them |
| Boxes around text | hold an object that could be picked up |
| Icons beside headings | are the control's only label |
| Glows, blobs, grids, particles | are the light of the scene itself |
| Two-tone and gradient headings | never |
| A second heading or paragraph that repeats the first | never |

What stays without question: the home page's structure and hero, the logo, the signature light, the optical glass, and the instruments listed in `AUDIT.md` under "Protect".

## A reader's own settings

A page is composed for the default settings and stays whole when a reader changes them.

- **A larger default text size.** Width conditions are written in `em`: the width in pixels divided by 16. Large text then gets the layout of a narrower screen before its columns become too tight. At the default size nothing changes.
- **Wider letters and words.** `Optic` ends with two invisible letters (`Spacing.tsx`). When a reader's style sheet spreads them, the page gets `data-spaced` and a value for `--loose`. A line fitted to its place multiplies its size by `var(--loose, 1)`, and a line that is kept whole may break under `[data-spaced]`.
- **A phone that enlarges the text.** Type already fitted to the screen, such as a title or a figure that fills the width, holds its size (`text-size-adjust: 100%`). Everything meant for reading grows.
- **A contrast theme.** Whatever carries meaning by color alone gets a system color in `forced-colors`. A picture keeps the dark it was made for.
- **Less motion.** See Motion.

## Limits every page keeps

- One `h1`, the same title, description, canonical address, structured data and internal links it had before, or better.
- No sideways scrolling from 320 px up. Touch targets of 44 px. Contrast of 4.5 to 1 for text.
- Largest paint under two seconds in the lab, no layout shift, no third-party requests.
- Three.js only where it already is, loaded late, with a still picture in its place.
