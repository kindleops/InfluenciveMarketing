# Fix briefs after the 16 Dec independent review

Three independent reviewers inspected the rendered benchmark pages on 16 Dec 2026
(`../reviews/2026-12-16-*.md`). All three hero demonstrations passed and must keep their
design. All three pages failed on the same things: the lower page is plain stacked text on
one shared skeleton, and on a phone the demonstration's controls fall below the first
screen. Verdicts: SEO `send back`; paid media and hospitality `pass with fixes`.

The shared findings are fixed in `140c04e` (related links as a compact index that collapses
on a phone, closing heading and padding, the gap above the footer, the header over light
sections and its clipped button, phone menu numbering, footer labels and marquee, the page
curtain). **The page-specific fixes below are open.** One fix builder per page was started
and stopped by a usage limit before producing anything usable; the SEO and paid media
builders had changed nothing. The hospitality builder's partial work is in
`../../handoff/wip/hospitality-fix-wip.patch` (unreviewed, unbuilt, untested: read it, use
it or discard it).

## For every fix builder

- Read, in full: `docs/handoff/PHASE-II-DIRECTIVE.md` section J (the directive; it governs),
  `BENCHMARK-BUILDER-BRIEF.md` (its Keep, Environment, Look at your own work, Tests and
  Commits sections apply), the page's review, `../VISUAL-SYSTEM.md`, and `AGENTS.md`.
- Look at the page as it renders, and at the original it replaced (a build of `a5fa288`
  serves the originals at the same paths) and at Labs (`/preview/labs` on
  `claude/ascervon-labs`, dev server with `STAGE3_PREVIEW=on`), before changing anything.
- Scope is the page's own files and its spec. Do not edit `src/components/kit/*`, the
  header, the footer or `src/styles/*`; if the page needs a layout the kit lacks, build it
  in the page's folder.
- The lower page must be its own composition with at least one designed artefact from the
  same fictional world as the hero, at a believable size: a real document or product
  surface, not a diagram, not a dashboard, no status dots, no captions explaining it. The
  three pages must not look like one template with the words changed. Remove any
  back-to-back repeated shape (three columns of heading plus paragraph, then three rows of
  the same).
- Budget: at most 6 desktop screens at 1440x900, 9 phone screens at 390x844, 700 visible
  words. One disclosure per page. No invented clients, results, testimonials or real names.
- On a phone, at 320, 375, 390 and 430, the demonstration and its controls sit inside the
  first 844px screen. Add test assertions for it.
- Do not weaken or delete tests; update assertions to the new UI.
- Before finishing: screenshot screen by screen at 1440 and 390 and the first screen at 320,
  375 and 430; read the images; check each review item against them.

## `/services/seo`

Files: `src/app/(site)/services/seo/page.tsx`, `src/components/bench/seo/*`,
`e2e/seo-flagship.spec.ts`. Review `must` items 1, 2, 4, 5, 7 (3 and 6 were shared and are
done).

- Design the lower page: for example the engagement on the paper ground beside a designed
  first-month audit plan or quarterly report page for the fictional client (Pennoway). The
  demonstration's third step (earning citations in AI answers) must be explained somewhere.
  The system allows one Newsreader line; use it if it earns its place.
- An honest reason to trust the page: the original had a point of view and a "not the right
  fit" list. Bring one back in compact form if it fits the budget.
- Phone: demonstration and step controls in the first screen; the traffic visualisation
  must read as a chart (full width, about 64 to 72px tall, a "before" reference). 320 needs
  its own treatment.
- No default tap highlight on the step buttons.
- Also: the H1 must not break into four lines at 1440 with "And in" alone on a line; with
  reduced motion the demonstration rests on its final state; step 3's note must not wrap to
  three lines; the chart axis must cover the value shown; the citation must not be announced
  four times in one frame; titles must not truncate at 320; the hero button's capitalisation
  should match the header's.
- Keep `id="demo-aeo"`.

## `/services/paid-media`

Files: `src/app/(site)/services/paid-media/page.tsx`,
`src/components/benchmarks/paid-media/*`, `e2e/paid-media.spec.ts`.

- Lower page: one designed editorial moment from the Hesper world in the board's warm
  language, for example the first cut and the recut of the story ad as a pair, or a two-line
  ledger of platform-claimed against order data. Not a second demo.
- Phone: the whole board with its stage control and caption inside the first screen at all
  four widths; 320 and 375 need more taken out than 390 and 430.
- Also: relabel "Launch / Learn / Scale" as weeks so it reads as a date control; show the
  budget shift with one stacked bar; with reduced motion the board rests on the result; the
  search-ad thumbnail on the phone should look like a search ad, not a lone magnifier icon.

## `/industries/hospitality-luxury`

Files: `src/components/hospitality/*`,
`src/app/(site)/industries/hospitality-luxury/page.tsx`, `e2e/hospitality.spec.ts`, images
under `public/stage3/hospitality/`. All five `must` items and `should` items 6, 8 and 13.

1. Phone card: no collisions in any state at 320, 360, 375, 390 and 430, including a
   seven-night stay. Add a test for it.
2. No auto-reserve. The card rests on the booking state and the visitor presses Reserve; on
   a phone the button is reachable without hunting.
3. Remove the house-at-night image. Do not generate or draw a replacement "photograph":
   there is no licensed photography, and a render reads as fake. (Real photography is an
   open founder decision.)
4. Merge "What you get" and "What we build for a house" and give the lower page a second
   designed artefact from Wrenmoor House in the card's light language: the guest record
   ("Late supper, no shellfish... noted once, carried to every stay" was the original page's
   best idea) or the guest message drafted for the team's approval.
5. Hero from 768 to about 1100 wide: no empty third of the screen; the booking panel in the
   first screen at 1024x768 and 768x1024.
6. Make the hero belong to hospitality and not only the card: the house serif in part of the
   H1, or a warm paper ground. Try both; keep the better.
8. Remove the "Choose / Reserve / Arrive" tabs as a scenario rail; the in-flow buttons carry
   the sequence, on a phone as well ("Change dates", "Book another stay").
13. Recompose the key image; "an open fire" must match the picture; British spelling; 8px
    inside the card, not 7px.

## After the fixes

Re-review each page with a reviewer who did not build or fix it (`REVIEWER-BRIEF.md`), and
give the homepage its first independent review (it has had none). Only then record desktop
and phone videos for the founder.
