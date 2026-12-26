# How the direction reached every page, Phase III

Every public page now follows `DIRECTION.md`. It began with nine pages that were compared with the original side by side: the home page and the eight in the table at the end of `AUDIT.md`. The founder then asked for the whole site to look more expensive, with premium parts throughout, and the direction was carried to every other page. This file says what each family got, and what a builder has to know before changing one.

## What each family got

| Family | Pages | What it opens on | What comes next | Code |
| --- | --- | --- | --- | --- |
| Home | 1 | The approved hero, unchanged in structure and character | The same story and the same demonstrations, each repaired and redrawn in one light | `components/home` |
| Services | 18 and their index | One photographed object. Six pages keep a working film on the first screen as well: the object stands beside it, and above it on a phone | An instrument of its own on each page, then what the work covers | `decisions/flagship`, `growth`, `optic/{backend,ai,brand}` |
| Service by industry | 62 | The object of the industry and a plain title: the service, for whom | The software of that trade, four chapters drawn as printed matter, both halves of the advice | `decisions/{page,chapters,material}` |
| Industries | 11 and their index | An object from the trade: a vase, a safe's dial, a street of shops | The trade's own instrument, its problems in its own words, ninety days, a calculator where leads are bought by the click | `optic/industry`, `industry-hub` |
| Solutions, use cases, comparisons, alternatives | 22 and their indexes | One object taken literally: a river gauge, a knife switch, a row of keys | The question worked through once, with real arithmetic | `decisions/page`, `optic/leads` |
| Build, Automate, Grow, capabilities | 4 | A joint before it closes, a chain of cards, a lens, a wall of gauges | Every service beside its own photograph | `optic/pillar` |
| Work | 9 and their index | The product itself, close enough to read | What it does, how it is built, where it stands, what is not verified | `optic/work`, `optic/cases` |
| Places | 18 cities and their index | The real city at dusk, drawn from public survey data | An album or an essay about that market, with its own local facts | `optic/market` |
| Research, guides, playbooks, essays, answers | 88 and their indexes | One title and one figure at full width; the answer comes first | Text at a calm measure; the answers index is one large search field | `components/reading`, `optic/research` |
| About, approach | 2 | A piece of type, a plan chest | Our own products from both sides; the seven stages at full size | `optic/company` |
| Managed services, automations | 2 | A watchman's clock; one automation at life size | A month on one dial; fifteen flows as rows that open | `optic/operations`, `components/flows` |
| Start, Project Architect, Intelligence | 3 | The tool itself | One set of controls for all of them and for the search | `optic/tools`, `components/intake`, `components/architect` |
| Privacy, terms, error page | 3 | Text, set like the reading pages; the error page is a search field under a night sky | | `components/reading` |
| Sign-in | 1 | The site's own type and fields under the same sky | | `app/sign-in` (app folder: presentation only, in a commit of its own) |

The header, the footer and the logo keep their identity. They were repaired, not redrawn. The services menu is new inside: names only, and beside them the photograph of the page pointed at.

## What a builder has to know

**The object comes first.** Every refined page has one thing the visitor remembers: plates of glass, an invoice under a lens, a city at dusk. Settle that before any section is laid out. If the page has a strong instrument already, the instrument is the object.

**Take away before adding.** A label above a heading, a second color in it, a box around text and a light behind a frame are removed first. What the page then needs is usually space.

**Shared defaults weigh nothing.** The framework joins the style files of a page in an order that changes from build to build. When a shared part and a page set the same property with the same weight, that order decides, and nobody notices until a corner or a tint is wrong. A shared part puts its defaults in `:where(.root)`, as `optic.module.css` and `controls.module.css` do. A page that overrides a shared class writes its own class twice (`.note.note`) or names its parent as well. Then the order of the files no longer matters. A headline on two lines instead of one, a room that lost its padding and a jump of the page on phones all came from such ties.

**The first frame is complete.** A film's first frame is in the HTML and says what the film is about. It starts when most of it is in view, plays once, holds while it is off the screen, rests on the outcome and gives way to the visitor's hand. `optic/film.tsx` does this. With reduced motion the outcome stands there from the start.

**A film and a photograph can share a first screen.** `optic/FilmOpening.tsx` takes the page's `photo`. On a laptop the film stands to its left, so everything inside a film answers to the width of the film (`@container`), never to the width of the window. On a phone the photograph comes first, as tall as the screen allows; `at` and `atPhone` name the part of it that stays in view, and `--foot` asks for more room for the film's head.

**A resting mouse is not a hand.** The browser reports a pointer when a page scrolls under it. Only a mouse that moved may stop a film: `byHand` in `optic/film.tsx`.

**Measure text in `em`.** The unit `ch` changes when the web font arrives, and a first screen measured in `ch` jumps. Width conditions are in `em` too; `DIRECTION.md` says why under "A reader's own settings".

**What stands first on a phone comes first in the code.** A slow page is painted piece by piece. A picture that comes before the words in the HTML and stands under them on the screen appears at the top and is then pushed down. Put the words first and place the picture with the grid. A part placed by `:last-child` changes its place when the parent is complete: name it instead.

**A first paragraph is one piece of text.** `keepWhole` in `optic/whole.tsx` holds a word such as "in-house" on one line in titles and in rooms further down. In the large first paragraph of a page it cuts the text into pieces, and they jump when the web font arrives.

**A film's height is measured.** `decisions/stage/heights.ts` holds the height of every film at five widths. When a window or its words change, measure it again: no line, card or button may end at the film's edge.

**The last word is as large as the title.** Where a page sets its title smaller (beside a photograph, or a long one), its closing title follows: `optic.module.css` does it for long titles, and a page with a size of its own names `[data-page-close] h2` in the same rule. `e2e/last-word.spec.ts` checks it.

**A typeface is never preloaded by a page.** A link brings the preloads of the page it leads to, so one `preload: true` behind a header link reaches the whole site. Set `preload: false` and give the stand-in the measures of the face with `adjustFontFallback`. An `<i>` that is not meant to be italic says `font-style: normal`.

**Press and drag everything.** The worst defects of this round looked right in every picture: a light that lay over two buttons, a row that covered the line above it, a chart that took a scrolling thumb for a choice. After a change of layout each control is pressed and dragged, with a mouse and with a finger. A light or a texture that reaches past its own box gets `pointer-events: none`. `e2e/pressable.spec.ts` watches the first screens.

**Move with `transform`.** A label or a marker that follows data moves by `translate`, in units of its chart (`cqw`, `cqh`). Moved by `left` and `top` it counts as a jump of the page.

**Look at a built page.** The development server can go on showing an old copy of a data file, and it loads styles in another order. Judge a page from a production build.

**A picture switches itself on.** `photograph(id)` answers while the page is built: it returns a picture once both frames are in `public/optic/still` and the picture is described in `optic/series.ts`. A page that asks for one works without it. After a picture is added, the development server has to be started again, because it keeps the old answer.

**Look at four shapes.** 1440 x 900, 820 x 1180, 390 x 844 and a phone on its side. A title that runs into its picture is moved with the picture's `shift` or `drop`, or broken differently with the opening's `measure`, never with a line break.

**A photograph also hangs in the menu.** When a service gets a new opening picture, cut a new small one into `public/optic/menu` (600 x 780) and name it in `config/navigation.ts`.

**Copy.** One idea for a heading and no period. A paragraph says what is built, how it works and why it matters. An example says once that it is an example.

## Claims to check again in 2027

These were right on December 24, 2026 and have a date in them.

| When | What changes | Pages that mention it |
| --- | --- | --- |
| January 1, 2027 | An advertised price in Illinois has to include mandatory fees | Chicago |
| During 2027 | Local Services Ads move into Performance Max on Google's schedule | Home services, law firms, Phoenix, the industry answers |
| During 2027 | Hotel campaigns move into Search campaigns for Travel | Paid media for hospitality |
| Early 2027 | Google asks financial advertisers in the United States to verify themselves | Fintech, and paid media for fintech |
| Open | A Texas proposal of November 18, 2026 to stop taxing hosted software as data processing | Austin |
| Each year | New York, Florida, Texas and California rules on lawyer advertising | Law firms and their services, New York, Miami |

## Kept for later

- The capabilities page names twelve kinds of work. Back end, front end and AI agents are services and are not among them by name. One list should serve both.
- Two products have captures from an earlier version of their screens. Their pages need new pictures.
- About thirty posters in the season tool of the paid media pages are still drawings. The other accounts have rendered product pictures.
- The object on a service by industry page is seen from one side. A second view further down the page would tell more, as on the industry pages.
- The framework can split style files by page instead of joining them (`experimental.cssChunking: "graph"`). In a trial build the styles a page has to load before it can be drawn fell to about a third. It is a change to `next.config.ts`, which belongs to the app workstream, and it should be tested with the full suite.
