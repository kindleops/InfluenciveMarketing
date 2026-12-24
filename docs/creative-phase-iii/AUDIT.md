# Audit, Phase III

What was measured across the public site before any of it was changed, what must survive the work, and what the work changes. `DIRECTION.md` beside this file says how a refined page looks and why.

Measured on commit `aa054322`, 24 December 2026, from a production build, in Chromium at 1440 x 900 and 390 x 844. Every address in the sitemap was opened: 255 of them, and the page for a missing address.

## What was measured

| | Count |
| --- | --- |
| Pages | 256 |
| Screens of page, all together, at 1440 | 2,014 |
| Screens per page | 6.6 in the middle, 14.9 at the most, 19.9 on the home page |
| Headings set in two tones | 399 |
| Headings that end in a period | 680 |
| Small labels above or beside a heading | 4,498 |
| Decorative numbers | 962 |
| Pills and tags | 798 |
| Bordered boxes | 2,506 |
| Boxes inside boxes | 728 |
| Text filled with a gradient | 505 |
| Font sizes on one page | 18 in the middle, 44 at the most |
| Text set under 12 px | 3,769 pieces |
| Words | 301,821 |

The counts are made by a script that reads the finished page, so they are the same for everyone who runs it. They say where to look, not what is wrong: a number that counts something real, or a label that names a file, is counted here too.

## What the numbers mean

The site has working instruments that few studios could build, and it repeats one page around them: a label, a headline in two tones, a gray sentence, a grid of boxes. The work is to take that page away and let the instruments be seen.

## Protect

These parts are kept as they are. Their type may be cleaned (one color for a heading, no text under 12 px); their idea, content and behavior may not change.

**Home page.** The order of its sections and its story. The hero and its run. The team queue. The automation canvas. The flows, with their tool screens. The back-end panel that can be broken. One cast of invented people and companies across all of them.

**Engineering and AI.** The orders service on a tape (`decisions/flagship/backend`). The agent examination (`exam`). Four screens on one freight record (`record`). The wall of websites (`web`). The two limits on the glass (`ai/Day`). The bill at true size (`passage`). The shelf that refuses when it cannot cite (`shelf`). The front-end layers, their Arabic layout and live checks (`frontend`).

**Growth.** The search instruments (`organic`) and the map that stays while a sheet passes over it (`local`). A season of ads sized by the money behind them (`paid`). The contact sheets and the month they fill (`social`). A year of one reader's mail (`inbox`). The crowd (`crowd`). The prism (`prism`). The manuscript with a competitor's name on it (`content`). Last month, replayed under two sets of rules (`automation`). The brand studio (`brand/Studio`).

**Industries.** The hotel (`industry-hub`). The industry heroes, each of which is an argument in one object (`heroes/routes/industry-*`). The specimen wall. Every sentence that names a rule of the trade.

**Decisions.** The comparison an agency loses. The calculators that use the reader's own figures. The edited documents that carry a decision. The plain sentences that say when not to hire us.

**Reading pages.** The column (Newsreader, about 62 characters, on warm paper). The plates that carry information. The tables, which stack on a phone and never scroll sideways. The sentences that say what a report is not.

**Work.** Real screens of real software, the exact kind and status of every entry, and the counted facts behind each claim.

**Under all of it.** The approved symbol and wordmark. The signature sky. Structured data, canonical addresses, internal links, accessibility, reduced motion, and the tests that hold them.

## What repeats, and what replaces it

| Repeats today | Replaced by |
| --- | --- |
| The same opening on every section | A heading that changes place with what it introduces |
| Two tones in one heading | One ink |
| Labels above headings | Nothing; the heading says it |
| A product shrunk into a frame on a gradient | The product at life size, cut by the edge of the screen |
| Boxes that hold text | Space, or one hairline |
| Blue and violet light behind every frame | One light on a page, from the signature sky |
| Films that loop | Films that play once, rest on the outcome and hand over |
| Figures that could belong to anyone | One named example with sums that can be checked |

## Defects

Each audit listed what is broken, with the page, the line and a repair that was tried in a browser: letters cut at the foot of large headings, paragraphs cut to their first sentence, layouts that spill on a phone, films that show an empty frame, controls whose result is off the screen, links and search that miss. The confirmed ones are repaired in this phase without changing a page's design, and the commit messages name them.

## The eight refined pages

| | Page | Idea |
| --- | --- | --- |
| 1 | `/services/backend-development` | One order falls through a stack of glass, and a running service can be broken |
| 2 | `/services/ai-automation` | One invoice is read through a lens and stops at a person |
| 3 | `/services/branding` | Three brands photographed as things before a word about method |
| 4 | `/services/web-design/law-firms` | A firm's own site at life size: its clients use it at night, the firm runs it by day |
| 5 | `/work/signpro` | The product, close enough to read |
| 6 | `/solutions/lead-generation` | One sentence from a buyer, followed from form to calendar |
| 7 | `/locations/austin` | The real city at night, drawn from public survey data |
| 8 | `/research/paid-search-economics-high-ticket-services` | A magazine feature around one sum |

They are examples to be judged beside the originals before the same ideas reach other pages.

## What was not checked

Safari and a physical iPhone, a screen reader by ear, and Windows. Everything here comes from Chromium on Linux, with phones emulated.
