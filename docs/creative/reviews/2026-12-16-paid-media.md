> Independent creative review, 16 Dec 2026, of the page as it stood at commit `ce4dbff`.
> The reviewer inspected rendered pages and recordings, not source. The screenshot and frame
> files it cites were in a session container that has been discarded; recapture as in
> `../briefs/REVIEWER-BRIEF.md` if you need them. Shared-part findings (related links, closing
> heading, header, footer, page curtain) were fixed in `140c04e`; the page-specific ones are
> open, see `../briefs/FIX-BRIEFS.md`.

# Independent creative review: /services/paid-media

Reviewed 16 Dec 2026 from rendered captures only (Playwright, Chromium). New page on :3690, original on :3642,
Labs on :3670. All files named below are in this folder.

## 1. Verdict: pass with fixes

The hero is the real thing. The Hesper board is a believable creative-performance product with its own brand,
palette and typography, three correct ad formats, numbers that add up, and a sequence that makes its point in
under two seconds. It is the first thing on this site that looks made by an art director rather than assembled.
Keep it and do not redesign it.

The page is not finished, because everything under the hero stops being designed. Screens two to five are two
three-item text lists, an accordion and 22 text links, and that skeleton is section-for-section the same one the
new SEO page uses. Three of the eight acceptance answers are no, and by the directive's own rule that means
unfinished. There is also one visible defect (the header over the cream section) that a founder will see in the
first scroll. None of the fixes needs a rethink, which is why this is not a send back.

## 2. The eight answers

1. **Independently art-directed? No.** The hero, yes: an invented drinks brand with a condensed display face, a
   sunset palette and three ads that belong to one campaign (`states/detail-d-learn.png`). Below it there is no art
   direction at all, and the lower page is the same composition as /services/seo (`sheet-new-vs-seo-1440.png`).
2. **Real, professionally designed software? Yes.** Story 9:16, feed 4:5 and a search ad with display URL,
   sitelinks and a "Sponsored" label are what a media buyer works with daily. Budgets sum ($400×3 = $1,200;
   $160+$640+$400 = $1,200; $520+$860+$420 = $1,800) and the blended cost per purchase is consistent with the rows.
3. **Proportionate? Yes.** 5.2 desktop screens and 7.5 phone screens against 15.2 and 24.4 before; H1 60px; board
   506px tall and fully above the fold at 1440×900. Exceptions listed in the send-backs: a 56px closing heading and
   about 350px of nothing between the last button and the footer.
4. **Copy natural and necessary? Yes.** 567 visible words, one disclosure, no labels above headings, no numbering.
   "Ads people stop for", "Move the money" and "someone senior, not a sales sequence" sound like a person. Three
   small lapses are listed below.
5. **Phone exceptional at 320, 375, 390 and 430? No.** The board has a proper phone layout and nothing overflows
   at any width, but the stage control starts 31 to 80px under the first screen at all four widths, 3.4 of the 7.5
   screens are link lists, and the header turns into a grey slab over the cream section.
6. **Motion immediate and purposeful? Yes.** The board loads complete, plays Launch to Learn once, starting about
   1.2s after navigation and settled by 1.7s, then rests. Stage changes finish in 250 to 600ms with figures counting
   and budget bars sliding. Caveat: the sitewide entry curtain hides the H1 until about 0.7s.
7. **Expertise without trying too hard? Yes.** The board shows a judgement (the story ad cost twice the feed ad,
   so its budget moved and it was recut; budget rose only once the recut held) instead of claiming one.
8. **Would it belong on a globally respected company's website? No.** The first screen would. A lower page that is
   text lists followed by 68 links, a header that breaks on the page's own light section, and a footer with a
   looping ghost marquee about "Agents · Automation · Software" would not.

## 3. Failure patterns (directive section 1)

| Pattern | Present? | Evidence |
|---|---|---|
| Repetitive bluish-gray application interfaces | No | Board is warm paper, `scr-new-1440-00.png`. |
| Excessive neon blue, green, yellow | No in the page | Colour is Hesper's own. Residue in shared chrome: bluish glow band at the top of the footer (`scr-new-1440-04.png`, top third), glowing "Ask" orb in the header, blue tap flash on the phone controls (`motion/sheet-m390-click.png`, first two frames of each row). |
| Oversized headings, panels, components | Minor | Closing "Show us the account." is 56px against an H1 of 60px and an H2 scale that stops at 40px (`scr-new-1440-03.png`). Footer ghost marquee type is over 100px (`scr-new-1440-05.png`, bottom). |
| Fake browser windows with three dots | No | |
| Repetitive dashboards, flow diagrams, command centers | No | |
| Excessive technical terminology | Minor | "holdouts where volume allows", "Fix the signal" (`scr-new-1440-01.png`); "marginal cost", "acquisition economics" in the first FAQ answer (`states/detail-d-faq-open.png`). |
| Unnecessary numerical identifiers | No | |
| Decorative section numbering | No | |
| Artificial shimmer effects | No | A sitewide film-grain overlay animates forever at 4.5% opacity over everything, including the board. Not shimmer, but it is a permanent decorative loop. |
| Repeated status indicators | No | "Still learning", "New cut", "New headline" appear once each, as plain text. |
| Excessive explanatory captions | No | One sentence per stage, one disclosure. |
| Repetitive process tiles | Partly | No tiles, but "What you get" (three columns) then "How it runs" (three rows) then three link columns: the rule of three, three times running (`full-new-1440.png`). |
| Identical compositions across unrelated services | **Yes, below the hero** | `sheet-new-vs-seo-1440.png`: same five sections, same order, same layouts, same headings ("What you get", "Questions", "Keep reading") on paid media and SEO. Only the hero and one background colour differ. |
| Inconsistent typography, radii, spacing | Minor | Closing H2 56px off scale; closing section padding 128px against a 104px maximum; FAQ questions at 17px beside 18px H3s; one 7px radius in the search ad; footer uses tracked uppercase mono labels and mono copyright, which the system forbids (`scr-new-1440-04.png`). |
| Animations that take too long | No in the page | Shared: 900ms entry curtain (`motion/sheet-d1440-load.png`), 90-second endless footer marquee. |
| Extremely long mobile layouts | Mostly fixed | 24.4 to 7.5 screens. But 1,383px of "Keep reading" plus 1,541px of footer is 46% of what is left (`scr-new-390-03.png` to `scr-new-390-07.png`). |

## 4. Send-backs, ranked

1. **must. Fix the header over the cream section.** Scrolling down, the hidden header's drop shadow smears a grey
   band across the top of the viewport over "How it runs" (`states/shadow-d-paper-top.png`,
   `states/shadow-m-paper-top.png`). Scrolling up, the glass pill becomes a muddy grey slab with grey-on-grey
   navigation, and on the phone the heading shows through it (`states/header-d-over-paper.png`,
   `states/header-m-over-paper.png`). Either give the header a light-ground treatment and remove its shadow while
   it is translated off screen, or the page cannot use a paper section.
2. **must. Give the lower page one designed moment of its own, and stop sharing its skeleton with SEO.** After the
   hero there is not a single image, artefact or composition for four desktop screens, and the layout is the SEO
   page with the nouns changed. Do not add a second demo. Use what the page already owns: for example, set
   "Ads people stop for" beside the two cuts of the story ad (first cut and recut) as an editorial pair, or show
   "Spend you can trace" as a small two-line ledger (what the platform claimed, what the order data shows). One
   such piece, on the paper section, would also make that section earn its colour. Labs carries an artefact on
   every screen (`full-labs-1440.png`); this page carries one in total.
3. **must. Put the whole board, with its control, in the first phone screen.** At 390 the stage control starts at
   875px on an 844px screen; at 320 the board runs to 984px. The automatic change from the yellow ad to the orange
   one therefore happens with its explanation and its control out of sight (`scr-new-390-00.png`,
   `scr-new-320-00.png`). About 100px is needed at 390 and 430: tighten the lead to three lines or cut the hero top
   padding, and shorten the creative from 292px. At 320 and 375 the H1 takes three lines, so the board needs to be
   shorter still, or the stage control should move to the board's top row.
4. **must. Condense "Keep reading" on the phone.** 22 links at 44px each take 1.6 screens, directly above a footer
   of 46 more links (`scr-new-390-03.png`, `scr-new-390-04.png`). Keep the links for search, but collapse the three
   groups into closed disclosures on the phone, or show the first three of each with a "more" link. Fold "Short
   answers" into "Questions"; they are the same kind of thing under two headings.
5. **should. Relabel the stage control as time, not process.** "Launch / Learn / Scale" is agency vocabulary and
   reads as a scenario switcher wrapped round a demo, which the system forbids. The captions already say "Week one",
   "Week three", "Week six". A control that says "Week 1 / Week 3 / Week 6" looks like a date range in a real
   product.
6. **should. Make the budget move visible, not just stated.** Optimisation is the point of the board and it is
   carried by a sentence and three 3px bars whose scale is never explained (the feed bar at 96% in "Scale" reads as
   a budget nearly spent). One stacked bar for the whole daily budget, split three ways, would show the shift at a
   glance (`states/detail-d-scale.png`).
7. **should. Bring the close back onto the scale.** Closing heading to 40px, closing padding to 104px or less, and
   remove the empty glow band at the top of the footer on pages where the footer statement is hidden. Today there
   is about 350px of nothing between the last button and the footer logo (`scr-new-1440-03.png`,
   `scr-new-1440-04.png`).
8. **should. Reduced motion should rest on the result.** With reduced motion the board sits on "Week one", the
   one state that shows no optimisation (`motion/sheet-d1440-reduced.png`). The system says reduced motion shows
   the final state; rest on "Learn".
9. **should. Phone details on the board.** Remove the default blue tap highlight on the stage control and
   thumbnails. Replace the bare magnifier thumbnail with a miniature of the search ad; as drawn it reads as a zoom
   button (`states/sheet-m390-states.png`). The search ad view floats in dead space and loses its query pill;
   restore the query and top-align it.
10. **should. Say which platforms and why it matters, in one line each.** The page never names Google, Meta,
    LinkedIn or TikTok outside the link list, and the original's best sentence, "Ad platforms grade their own
    homework", is gone with nothing in its place. The honest "No" to guaranteed ROAS is the strongest trust signal
    on the page and it is inside a closed answer.
11. **should. Copy nits.** "Platforms are sent the conversions that matter, qualified leads or margin" is passive
    and mispunctuated; try "We send the platforms the conversions that matter: qualified leads or margin." Replace
    "holdouts where volume allows" with plain words. Make link capitalisation consistent ("Paid Media for
    Ecommerce" beside "Marketing attribution models, and when each one fits").
12. **should, shared chrome, needs a decision before propagation.** Footer: tracked uppercase mono column labels,
    mono copyright, an endless 90-second marquee reading "Agents · Automation · Software" under a paid media page,
    a description that only talks about AI agents, and link targets 19px tall on the phone. Entry curtain: 900ms,
    reveals bottom to top so the H1 is the last thing shown (`motion/sheet-m390-load.png`); with reduced motion the
    same page is complete at 200ms. Both predate this page and both break the new system's own rules.

## 5. What is strong and should be the pattern

- **A demonstration built around an invented brand with a real identity.** Hesper has a wordmark, a display face,
  a palette and a product. The colour belongs to the thing shown, not to the component.
- **Formats a practitioner recognises, drawn correctly.** The search ad alone (query, "Sponsored", favicon,
  display path, two-part headline, sitelinks) does more for credibility than any dashboard.
- **A story told by change, with arithmetic that holds.** Three states, one sentence each, every figure
  reconciles. Nothing is labelled, numbered or explained twice.
- **A dedicated phone layout for the board**: one ad large, a thumbnail rail, the per-ad figures under it, and the
  total dropped at 320 instead of shrinking type.
- **Motion budget.** Complete first frame, one short automatic move, then rest and user control. Transitions 250
  to 600ms. No loop.
- **The hero as a whole**: two-tone H1 of seven words, a 24-word lead, one button, one text link, one disclosure.
- **Section padding, hairlines and type scale in the body** are quiet and consistent; the problem below the hero
  is sameness, not sloppiness.

Against the original: better in every visual respect, a third of the length on desktop and on the phone, and a
quarter of the words. Lost and worth a line each: the problem statement ("Ad platforms grade their own
homework"), the named channels and platforms, and the "who this is not for" honesty. The allowable-cost-per-click
calculator was the original's one useful tool; it need not return to this page, but a single text link to it
would serve a buyer better than seven "short answers" links.

Against Labs: the hero sits at Labs level. The rest does not. Labs shows four different artefacts in five screens
and its footer is typeset; here there is one artefact, then lists, then a footer from the old site.

## 6. Measurements

| Measure | 1440×900 | 430 | 390 | 375 | 320 |
|---|---|---|---|---|---|
| Page height (px) | 4,656 | 6,083 | 6,327 | 6,469 | 6,762 |
| Screens | 5.17 | 7.21 | 7.50 | 7.66 | 8.01 |
| Visible words in main | 567 | 528 | 528 | 528 | 525 |
| H1 size (px), lines | 60, 3 | 42.8, 2 | 41.2, 2 | 40.6, 3 | 40, 3 |
| Section H2 (px) | 40 | 26.5 | 26 | 26 | 26 |
| Closing H2 (px) | 56 | 32.8 | 32 | 32 | 32 |
| Board top / height (px) | 128 / 506 | 394 / 545 | 391 / 545 | 430 / 545 | 455 / 529 |
| Board bottom vs first screen | 634 of 900, inside | 939 of 844 | 936 of 844 | 975 of 844 | 984 of 844 |
| Horizontal overflow | none | none | none | none | none |
| "Keep reading" height (px) | 742 | 1,339 | 1,383 | 1,383 | 1,406 |

Other figures:

- Original page: 15.18 screens and 2,341 words at 1440; 24.44 screens and 2,286 words at 390. Labs home: 5.18 and
  6.09 screens, 310 and 269 words.
- Phone tap targets in main (390): hero button 169×46, "How it runs" 84×44, stage segments 105×44, thumbnails
  56×100, 56×70, 56×56, FAQ rows 350×56 to 83, text links 44 high. All pass. Header logo link 117×36. Footer links
  19px high on a 35px pitch; "Back to top" 95×24. Desktop stage segments 72×32.
- Lead: 24 words at 19px. Body 16px. Text sizes in main outside the board: 13, 14, 14.8, 16, 17, 18, 19px.
- Radii in main: 8px, 14px, full, plus one 7px. Shadows: one, on the board, as specified.
- Section padding: 100.8px desktop, 56px phone; closing section 128px desktop, 72px phone.
- Load at 1440, after navigation commit: black at 200 to 300ms; curtain two thirds up at 400ms; hero readable at
  about 600ms (phone H1 at about 800ms); header at about 1,000ms; board starts moving at about 1,200ms and is
  settled by about 1,700ms. With reduced motion: complete at 200ms, board rests on "Week one", stage changes
  instant.
- Stage change: creative crossfade done by about 240ms, figures and bars settle by about 600ms.
- Links: 25 in main, 46 in the footer.

## 7. Files that best support the verdict

1. `states/detail-d-learn.png` : the board at rest, 2x. Why the hero passes.
2. `scr-new-1440-00.png` : first desktop screen.
3. `full-new-1440.png` : the whole page; one artefact, then lists.
4. `sheet-new-vs-seo-1440.png` : paid media beside SEO; identical lower page.
5. `states/header-m-over-paper.png` : header slab on the cream section (desktop twin: `header-d-over-paper.png`).
6. `states/shadow-d-paper-top.png` : shadow smear from the hidden header.
7. `scr-new-390-00.png` : first phone screen; control and caption cut off.
8. `scr-new-390-04.png` : a full phone screen of links.
9. `states/sheet-m390-states.png` : every phone state of the board.
10. `motion/sheet-d1440-load.png` : load sequence, curtain then automatic move.
11. `motion/sheet-d1440-click-scale.png` : a stage change frame by frame.
12. `full-labs-1440.png` : the benchmark, an artefact on every screen.
