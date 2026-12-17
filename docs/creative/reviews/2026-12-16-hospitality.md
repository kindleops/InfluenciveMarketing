> Independent creative review, 16 Dec 2026, of the page as it stood at commit `ce4dbff`.
> The reviewer inspected rendered pages and recordings, not source. The screenshot and frame
> files it cites were in a session container that has been discarded; recapture as in
> `../briefs/REVIEWER-BRIEF.md` if you need them. Shared-part findings (related links, closing
> heading, header, footer, page curtain) were fixed in `140c04e`; the page-specific ones are
> open, see `../briefs/FIX-BRIEFS.md`.

# Review: /industries/hospitality-luxury

Reviewed as rendered at http://127.0.0.1:3690 on 16 Dec 2026, against the original (3642) and Labs (3670).
All file names below are in `/tmp/claude-0/s/336626831883/scratchpad/review/hospitality/`.

## 1. Verdict: pass with fixes

The first screen on a desktop is the best thing I have seen on this site: a warm, light, believable hotel
booking card with a real price calculation, a confirmation and an arrival note, at the right size, with one
quiet disclosure. Keep that. But the page is not finished and should not go to the founder as it stands.
Three of the eight acceptance answers are no. The hospitality character lives inside one 660px card; the
page around it is the same dark skeleton as the SEO and paid-media pages, and below the first screen it is
six paragraphs, a list of questions and a link list. The one image in the lower page is an obvious 3D render
that looks like a video game, on a page whose whole promise is photography. On a phone the demo plays
itself into a receipt before the visitor has seen the booking controls, and at 375 wide the resting state
has the details grid jammed against the button. At 768 to 1024 wide the card sits pinned left with a third
of the screen empty beside it. The direction is right and the fixes are bounded, which is why this is not a
send-back, but every `must` below has to land first.

## 2. The eight answers

1. **Independently art-directed? No.** The card is. The page is not: dark hero with a two-tone Inter H1
   left and a demo right, "What you get" in three columns, a middle section, "Questions", a link list, a
   closing CTA. `sibling-services-seo-1440-full.png` is the same page with different words. The original
   hero (`old-1440-s01.png`) had more hospitality in it than this one does outside the card.
2. **Real, professionally designed software? Yes.** `frames/1440-load-0800ms.png` and
   `frames/1440-still-08-see-day-you-arrive.png`: a room, a nightly rate, a total that recalculates when
   the dates change (£770 for 2 nights, £1,540 for 4), "Pay at the house", a reference, a room key and a
   note from the front desk. A hotelier would recognise every part. Two things give it away as a demo: the
   "Choose / Reserve / Arrive" tabs, and the imagery (see 3.1).
3. **Proportionate? Yes.** 5.1 desktop screens, 352 words, demo exactly 560px, H1 52px. Exceptions: the
   closing H2 (56px) is larger than the H1, the close has 128px padding, and a 40px H2 sits over a list of
   links.
4. **Copy natural and necessary? Yes.** Plain, specific, trade-literate ("judged on revenue after
   commission", "Supper will keep until a quarter to ten"). One disclosure. The weakness is structural:
   "What you get" and "What we build for a house" say the same three things twice.
5. **Phone exceptional at 320, 375, 390, 430? No.** 375: default resting state is cramped to the point of
   collision (`widths/375-a-reserved-default.png`). 375 and 390: longer stays collide
   (`sheet-phone-long-states.png`). All widths: the demo auto-reserves about a second after load while its
   Reserve button is still below the fold, so the phone visitor's demo is a receipt
   (`sheet-390-load.png`). Then 1.2 screens of single-column links (`new-390-s04.png`, `new-390-s05.png`)
   followed by a footer that repeats them. Clean and short, not exceptional.
6. **Motion immediate and purposeful? Yes, with one reservation.** Complete first frame by 400ms, tab and
   button transitions done in about 200ms, reduced motion rests on the first state with no autoplay. The
   reservation: the autoplay at about 1.1s changes the card with nothing to show why (no press, no cue);
   on first sight it reads as the card changing its mind (`frames/1440-load-1200ms.png`).
7. **Expertise without trying too hard? Yes.** No jargon wall, no dashboards, no numbers theatre. The FAQ
   answers are honest ("Rarely." to stopping OTA sales). It gives no reason to trust us beyond tone, though:
   no work, no person, no proof of any kind.
8. **Belongs on a globally respected company's site? No, not yet.** The first desktop screen does. The
   paper section with the rendered house, the link-list section and the phone demo do not.

## 3. Failure patterns (directive section 1)

| Pattern | Present? | Evidence |
|---|---|---|
| Repetitive bluish-grey application interfaces | No | The demo is cream, ink and bottle green. |
| Excessive neon blue, green, yellow | No | |
| Oversized headings, panels, demonstrations | Mostly no | Closing H2 56px against an H1 of 52px (`new-1440-s04.png`); footer marquee word about 150px tall (`new-1440-s06.png`, bottom). |
| Fake browser windows with dots | No | |
| Repetitive dashboards, flow diagrams | No | |
| Excessive technical terminology | No | "metasearch" is trade language a hotelier knows. |
| Unnecessary numerical identifiers | Borderline | "Reference WH 27291" is natural on a confirmation and changes with the dates. Keep. Mobile menu rows are numbered 01 to 07 in mono (`frames/390-still-15-menu-open.png`). |
| Decorative section numbering | In the header menu only | Same file. Not in the page body. |
| Artificial shimmer | No | |
| Repeated status indicators | No | |
| Excessive explanatory captions | No | One disclosure under the card. |
| Repetitive process tiles | Mild | Two consecutive sections of three heading-plus-sentence blocks covering the same three topics (`new-1440-s02.png`; `new-390-s02.png` then `new-390-s03.png`). |
| Identical compositions across unrelated services | **Yes** | `new-1440-full.png` beside `sibling-services-seo-1440-full.png`: same hero layout, same "What you get" row, same "Questions", same link block, same close. Only the paper band differs. |
| Inconsistent type, radii, spacing, proportions | Some | Header and footer sit on a wider grid than the page (logo at x=50, H1 at x=144 at 1440; `new-1440-s01.png`). Close padding 128px where the system says 56 to 104. A 7px radius appears three times inside the card (system: 8 or 14). Two near-identical creams (card `#f7f2e8`, paper `#f4f1ea`). Footer uses tracked uppercase mono labels and mono copyright, which the system bans. |
| Animations too slow | No | |
| Very long, poorly optimised mobile | No on length (7.0 screens, about 5 of them page). Yes on optimisation | See answer 5. |

### 3.1 The imagery is not photography

The directive asks for "a luxury hospitality product with photography". All three images are 3D renders.

- `img-1-2x.png` (the room): tasteful light, and at 300px tall it carries the card. Looked at for more than
  a second it is a game-engine interior: flat rug texture, stiff curtains, an unlit grate under copy that
  says "an open fire". Passable at this size. Not what a luxury hotel would put on its booking page.
- `img-2-2x.png` (the house at night, in the paper section): not passable. Ball topiary with noisy edges,
  trees made of scattered leaf cards, an untextured facade, a third of the frame black. It is the only
  visual in the lower page and it is the cheapest-looking thing on it. Its dark product shadow also
  smears grey onto the paper below it (`new-1440-s03.png`, top edge; `new-390-s03.png`, top edge).
- The key (`frames/1440-still-08-see-day-you-arrive.png`): the best of the three. The note is cropped off
  the left edge and a gilt line is cut off at the bottom right, so the frame reads as an accident of
  cropping, and the right third is empty green.

## 4. Send-backs, ranked

1. **must. Fix the phone card's resting state.** At 375 the default "Your room is reserved." state has the
   details grid running straight into the "See the day you arrive" button with no gap
   (`widths/375-a-reserved-default.png`). At 375 and 390 any stay of three nights or more does the same,
   and at 375 the Choose state's selects touch the tab bar (`sheet-phone-long-states.png`). Cause, as
   rendered: the card is a fixed 558px and the subtitle wraps to a second line because its width is capped
   short of the card. Let the subtitle use the full width, and let the panel give up image height before
   it gives up padding. Test every state at 320, 360, 375, 390, 430 with a 7-night stay.
2. **must. Do not auto-reserve on a phone; rest on the booking state.** At 390 the sequence fires about
   1.1s after load with the Guests select and Reserve button still cut by the fold, and the step tabs are
   at the bottom of the card, off screen. The visitor never sees or presses "Reserve"; they scroll into a
   receipt (`sheet-390-load.png`, `new-390-s01.png`). Rest on Choose and let the visitor press the button.
   On desktop, either do the same or show the press (button depresses, then the panel changes) so the
   change has a cause (`frames/1440-load-1200ms.png`).
3. **must. Replace the house-at-night image.** `img-2-2x.png` reads as a video game. Use a real photograph
   or a far better picture, or drop the image and put a second designed artefact there (see 5). While
   there, give images on paper a lighter shadow or none.
4. **must. Give the lower page something designed.** Below the hero the page is text, a questions list and
   links. Merge "What you get" and "What we build for a house" into one section (they repeat each other),
   and spend the space on a second artefact from the same hotel: the guest message drafted for approval,
   or the guest record that the original's guest card showed so well ("Late supper, no shellfish"). Labs
   puts a different real thing in every screen (`labs-1440-full.png`); this page has one, at the top.
5. **must. Fix the hero between 768 and about 1100 wide.** The layout drops to one column but the card
   stays 660px and pins left, leaving a third of the screen empty black beside it, with the booking panel
   below the fold (`new-1024x768-s01.png`). Centre or widen the card, or keep two columns down to 1024.
6. **should. Make the hero belong to hospitality, not only the card.** "Industries must reflect the actual
   visual character of their industries." The original set the whole hero on warm paper with a serif
   display line. Bring some of that back: the house serif in the H1's second line, or the hero on the
   paper ground. As built, the propagated result will be one dark template with a different card on each
   industry.
7. **should. Demote "Related services and guides".** A 40px heading over three uneven columns, one of which
   holds a single link, directly above a footer that lists most of the same pages (`new-1440-s03.png`,
   `new-1440-s04.png`). On a phone it is 13 stacked links, over a screen of scrolling
   (`new-390-s04.png`, `new-390-s05.png`). Make it one compact row of five or six links with a small
   label, two columns on a phone.
8. **should. Rework the step tabs.** "Choose / Reserve / Arrive" in the hotel's header is a scenario rail in
   costume; no hotel site has an "Arrive" tab. The in-flow controls already carry the sequence on desktop
   (Reserve, See the day you arrive, Book another stay, Change dates). Remove the tabs, or make them the
   hotel's real navigation (Rooms, Your stay). On a phone, where the in-flow links are hidden, restore
   "Change dates" and "Book another stay" so the tabs are not the only way back.
9. **should. Heading scale.** Closing H2 down to the H2 size (40px) or at most the H1 size; close padding
   down to 104px. An H1 that is smaller than the sign-off looks like a mistake.
10. **should. Align the chrome to the page.** Header and footer run 50px from the edge; the page runs 144px.
    Pick one grid.
11. **should. Add one honest reason to trust us.** A link to relevant work, who replies to the brief, how an
    engagement starts. Nothing invented. The page currently asks for a brief on tone alone.
12. **should. Header and footer (site-wide, seen here).** The "Start a Project" pill clips its arrow circle
    on the right (`header-right-2x.png`). The mobile menu numbers its rows 01 to 07. The footer opens
    with about 130px of empty glow where a hidden "Tell us what to automate." heading sits, uses tracked
    mono labels, describes the company as building "AI agents ... with the evaluation and guardrails
    production needs" under a hotel page, and ends in a giant cropped marquee word.
13. **should. Small things.** Recompose the key image so the note and the gilt edge are either in or out.
    Light the fire in the room picture or change "an open fire". "Landing page optimization" is the one
    American spelling on a page of pounds and "enquiries". Use 8px, not 7px, inside the card.

## 5. Strong; keep as the pattern

- **The card itself.** Light product on a dark page, its own serif, its own green, hairlines, one shadow.
  It looks like a product a studio designed for one hotel, not like "a UI".
- **It computes.** Change the dates and the total, the confirmation and the reference all follow. That is
  what makes it read as software and not a picture of software.
- **Three states that tell the commercial story in the product's own words**: choose, reserved, the day
  you arrive, ending on a remembered preference. No captions needed.
- **Speed.** Complete first frame at load; every interaction answers in about 200ms; reduced motion gets
  the full first state and no autoplay.
- **Size.** 560px demo, 52px H1, 22-word lead, 352 words, 5.1 screens. The original was 13.4 screens and
  2,200 words.
- **One disclosure**, 13px, under the card, once.
- **The copy voice.** "Rarely." as the first word of an FAQ answer.
- **Phone targets.** Nothing under 44px; selects are native, so the date picker is the phone's own.

## Against the original

Better: a quarter of the length; a demo that is a product instead of a ten-chapter "guest book" simulation
with player controls, tracked labels and three disclaimers (`old-1440-s04.png`); no breadcrumbs, "Plate II",
kickers or glass cards; faster.

Worse: the hero has less character. The original's paper ground, serif display line and drawn facade
(`old-1440-s01.png`, `old-390-s01.png`) were art-directed for hotels; the new hero is the house template.

Lost and worth keeping: the guest card. "Mrs E. Hart, third stay, arriving Friday 21:30. Late supper, no
shellfish. Noted once, at the enquiry. Carried to every stay." was the page's best commercial idea in one
object. The new Arrive note gestures at it. It deserves to be the second artefact in send-back 4.

## Against Labs

Same level in the first desktop screen: restraint, small confident type, a real object. Below that it falls
short. Labs has an artefact in every screen, each a different kind of thing, an expressive display face and
an editorial serif used with intent (`labs-1440-s01.png`, `labs-1440-full.png`). This page has one artefact,
then Inter paragraphs. Labs' imagery is rendered too, but it is presented as a rendering and is beautiful;
here renders stand in for photographs and one of them is poor.

## 6. Measurements

| Measure | 1440x900 | 430 | 390 | 375 | 320 |
|---|---|---|---|---|---|
| Page height (px) | 4,575 | 5,736 | 5,887 | 5,955 | 6,453 |
| Screens | 5.08 | 6.80 | 6.98 | 7.06 | 7.65 |
| Words visible in main | 352 | 350 | 350 | 350 | 350 |
| H1 size | 52px / 580 | 40px | 40px | 40px | 40px (3 lines) |
| H2 size | 40px | 26px | 26px | 26px | 26px |
| Largest heading | 56px (closing H2) | 32px | 32px | 32px | 32px |
| H3 | 18px | 18px | 18px | 18px | 18px |
| Demo size | 660x560 | 390x558 | 350x558 | 335x558 | 280x558 |
| Demo top (px from top) | 120 | 371 | 396 | 396 | 521 |
| Demo fully in first screen | yes | no | no (ends 954) | no | no |
| Horizontal overflow | none | none | none | none | none |

Of the page height, the shared footer is about 1.15 screens on desktop and about 2 on a phone.

Phone tap targets (390): hero CTA 195x58; "What we build" 105x44; step tabs 117x47; date and guest selects
148x54; Reserve 150x56; "See the day you arrive" 310x48; FAQ rows 350x83; related links 44 high. Smallest is
44px. Desktop-only text buttons "Change dates" and "Book another stay" are 32px high.

Other widths checked: 1280x720 two columns, demo 116 to 676, fits. 1024x768 and 768x1024 one column, card
660px pinned left, demo top 433 and 417.

Comparison: original 13.4 screens at 1440, 22.4 at 390, about 2,200 words, H1 82.6px. Labs 5.2 screens at
1440, 6.1 at 390, about 330 words.

Motion (from `vid/1440.webm`, `vid/390.webm`): first complete frame by 400ms after navigation; autoplay
Choose to Reserved starts about 1.0s and is done by about 1.4s; tab and button transitions settle between
200 and 400ms. Reduced motion (`vid/1440-rm.webm`, `vid/390-rm.webm`): no autoplay, rests on Choose.

## 7. Files that best support the verdict

1. `new-1440-s01.png` the first desktop screen as it rests.
2. `frames/1440-load-0800ms.png` and `frames/1440-load-1200ms.png` the booking state, then the uncaused change.
3. `frames/1440-still-08-see-day-you-arrive.png` the Arrive state.
4. `widths/375-a-reserved-default.png` the collision at 375 in the default state.
5. `sheet-phone-long-states.png` collisions at 375 and 390 with a longer stay.
6. `sheet-390-load.png` the phone autoplay with the Reserve button under the fold.
7. `img-2-2x.png` the rendered house.
8. `new-1440-full.png` beside `sibling-services-seo-1440-full.png` the shared skeleton.
9. `new-390-s04.png` and `new-390-s05.png` the stacked link list on a phone.
10. `new-1024x768-s01.png` the card pinned left with empty space.
11. `old-1440-s01.png` the original hero and guest card.
12. `labs-1440-full.png` the benchmark: an artefact in every screen.
