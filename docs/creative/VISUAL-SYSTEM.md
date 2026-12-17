# Visual system (benchmark draft, 15 Dec 2026)

Source: the founder creative directive of 15 Dec (`docs/handoff/PHASE-II-DIRECTIVE.md` §J).
Status: **draft, applied to the four benchmark pages only.** It becomes the site standard
when the founder confirms the benchmarks. Nothing else is restyled before then.

The aim is taste: precision, restraint, clarity and confidence. Complicated technology
should feel effortless. The internal quality bar is Labs (`/preview/labs` on
`claude/ascervon-labs`).

## What the measurements say

| Page | Desktop screens (1440×900) | Phone screens (390×844) | Words |
|---|---|---|---|
| Labs home | 5.1 | 6.0 | about 450 |
| Homepage (original) | 19.6 | 25.0 | 2,100 |
| Homepage (Phase II redesign) | 26.4 | 40.4 | |
| /services/seo before | 14.9 | 27.5 | 3,600 |
| /services/paid-media before | 13.7 | 19.7 | 2,300 |
| /industries/hospitality-luxury before | 16.8 | 25.0 | 2,800 |

Labs earns its quality with a fifth of the length, small confident type, one real image,
flat surfaces, hairlines, text links, and four artefacts that each look like a different
real thing.

## Page budget (service and industry pages)

- Desktop: at most 6 screens. Phone: at most 9 screens.
- At most 700 words visible in `<main>` (closed FAQ answers do not count).
- The product demonstration is in the hero and visible without scrolling at 1440×900; on a
  phone its top is in the first screen and all of it fits in one screen (at most 560px).
- One label above a heading at most, usually none. No section numbers.

## Typography

- Faces: Inter (headings, interface, body), Newsreader (one editorial line per section at
  most, roman or italic), Geist Mono (real code only, never as decoration).
- Scale (min at 320px, max at 1440px):
  - H1: 40 to 68px, weight 580, tracking -0.035em, line height 1.0. At most 8 words.
  - H2: 26 to 40px, weight 560, tracking -0.03em, line height 1.08.
  - H3: 18 to 20px, weight 560.
  - Lead: 18 to 19px, line height 1.5, at most 24 words in a hero.
  - Body: 16px, line height 1.6. Small: 13px. Nothing a reader needs below 12px.
- The two-tone line (white, then grey) is the homepage's signature. One per page, in the H1.
- No gradient text, no shimmer, no tracked uppercase mono labels.

## Space and proportion

- 8px base. Container 1200px, gutter 24px (phone 20px).
- Section padding: 56 to 104px. A section never exists to hold a single sentence.
- A demonstration is at most 560px tall on desktop and never fills the viewport just to
  be large. Cards are as tall as their content.

## Shape, surface, depth

- Radii: 8px (controls, small surfaces), 14px (product frames), full (buttons and chips
  only). No other values in new work.
- Lines: 1px hairlines. Dark: white at 8 percent. Paper: ink at 10 percent.
- One shadow, for product frames only: `0 24px 60px -28px rgb(0 0 0 / 0.6)`. No coloured
  glow, no glowing borders.
- Grounds: page `#08090a`; paper `#f4f1ea` with ink `#15161a`. A page may set one section on
  paper. Glass belongs to the homepage hero and the header; it is not a card style.

## Colour

- Neutral first. The brand cobalt (`--brand-bright`) is for links and focus rings.
- A demonstrated product carries its own palette, chosen for what it is (a search tool, an
  ad platform, a hotel). Colour there must mean something or belong to that product.
- Status colours only with a text label, and never as decoration. No status-dot pills.

## Motion

- Interface transitions: 140 to 220ms, `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- A demonstration shows a complete, meaningful first frame at load. Its sequence makes its
  point in 1 to 2 seconds, plays once when seen, then rests and is user-controlled.
- No typing effects, no fake loading, no endless loops, no theatrical delays.
- Scroll reveal: opacity and 8px, 320ms, once. Reduced motion shows the final state.

## Demonstrations

Each one must pass for a real, professionally designed product of its kind. Light
interfaces, warm neutrals and editorial compositions are welcome.

Never: fake window chrome with three dots; a "Step 1 of N" pill; scenario rails and tab
bars around a demo; dashboards made of identical stat cards; flow diagrams of rounded boxes
and dotted arrows; decorative identifiers (`run 2187`, `01`, `b.2`); terminal clutter.

## Depth, motion and ambition (founder feedback, 17 Dec; PHASE-II-DIRECTIVE §K)

Restraint removes noise; it must not remove ambition. A page that is merely clean, flat and
white has failed as surely as one full of neon.

- **Dimensionality.** Product frames sit in space: layered surfaces, real material (glass on
  dark, paper with weight, tinted product chrome), light that has a source, and the one frame
  shadow used with intent. Perspective, parallax or staging are welcome where they show how a
  product works; never as decoration on every card.
- **A product, not a panel.** Each demonstration is an exquisitely designed product of its kind,
  with its own identity, typographic hierarchy, data visualisation and state changes. A plain
  results list or table on white is not enough on its own.
- **Premium motion.** Purposeful, physical transitions between states (eased position, scale,
  opacity and colour together; shared-element moves; staggered reveals of 30 to 60ms), hover
  and press states that respond, numbers and charts that animate to their new value. Fast:
  a state change completes within about 400ms; a demonstration makes its point in 1 to 2 s.
- **Art-directed lower sections.** Each lower section is composed: scale contrast, layering,
  a staged artefact with entry motion and at least one interaction or living detail. Not a
  static screenshot of a document beside a column of text.
- **Cinematic character.** The dark ground, atmosphere and glass of the original homepage are
  the house character. Light grounds are for products and editorial moments inside it.
- **Phone.** Compact but readable: body at least 15px, nothing a reader needs under 12px;
  compress by removing and re-composing, not by shrinking type.
- **No unapproved commitments.** No minimum terms, retainer lengths, prices, timelines or
  guarantees in public copy unless the founder has approved them.

## Copy

- A visitor needs: what we do, why it matters, what we can build, how it helps their
  business, why to trust us, how to start. Cut everything else.
- Plain, confident, human sentences. No internal jargon, no filler.
- One unobtrusive disclosure per page where fictional data could be mistaken for evidence:
  "Example data. {name} is a fictional company." Never repeated.
- The standing rules still apply: nothing fabricated, no banned words, the company name
  only through `brand.name`.

## Phone

Designed, not stacked. Review at 320, 375, 390 and 430px. No horizontal overflow. Targets
at least 44px. Drop supporting content before shrinking type. Controls within thumb reach.

## Acceptance (directive §12)

A page is unfinished unless every answer is yes: independently art-directed; the interface
looks like real designed software; proportionate; copy natural and necessary; exceptional on
a phone; motion immediate; expertise without trying too hard; at home on the site of a
globally respected technology company.
