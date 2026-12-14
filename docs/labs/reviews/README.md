# Independent reviews of the Founding Collection (13–14 Dec 2026)

Three independent reviewers examined the Founding Collection: a creative director, a
senior front-end engineer and a WCAG 2.2 AA accessibility specialist. None of them built
any of it, and none edited files during the review. Their full reports are in this folder.
Fixes were made by the lead and a separate fixer, never by the original author signing off
their own work.

| Review | Verdict on arrival | File |
|---|---|---|
| Creative | "The individual pieces are strong, but the front door isn't a destination yet." Six must-fix items. | `review-creative.md` |
| Engineering | No critical issues. Two high, eight medium and 23 low. | `review-engineering.md` |
| Accessibility | No blockers. Five serious, eight moderate, about 15 minor. | `review-a11y.md` |

## What was fixed

**Creative: all six must-fix items.**

- The homepage hero is now a working stage: a caustic field and a draggable optical-glass
  lens refracting the name, with a pause control.
- Featured spreads, the mega-menu preview pane and the index pane show real captures of
  each resource.
- Ctrl+K on the command-palette page opens the demo's own palette.
- The mega-menu demo opens with a panel showing, and fits phones.
- Kit licence labels state proposed terms honestly.
- Visual previews replace the item codes.

**Creative: should-fix items.**

- Division identities: Brand Studio on paper with Newsreader, Tools on graphite with
  Schibsted, Playgrounds on black.
- The component-page demo now sits above the fold.
- The wipe comparator compares a fair first draft against the refined version.
- The OKLCH palette opens on Ascervon's own colours.
- Fenwright:
  - versions corrected;
  - fictional marker no longer overlaps content;
  - brick hatching fixed;
  - drawings varied;
  - repeated lists on the homepage removed.

**Engineering: both high items.**

- **H1:** a held key could undo the action it had just confirmed in the approval gate.
- **H2:** the verification harness did not really reset the clean app. Results from before
  that fix were discarded and everything was verified again.

**Engineering: medium items.**

- The approval gate finalises a confirmed action on unmount or reset.
- URL state no longer writes history on every render.
- The local-only gate also requires a development server.
- The playground loop pauses off screen.
- The mega-menu phone sheet keeps focus inside.
- Fenwright guidelines hydration and back-link fixed.
- The registry build enforces import rules (the doc no longer claims a lint rule).
- The packager refuses unsafe output paths.

**Engineering: some low items.**

- Prototype keys from the URL are rejected.
- The hash is kept in URL state.
- Paths with spaces work in the scripts.
- The Labs header no longer remounts its links.
- The Fenwright contact form is inert without JavaScript.

**Accessibility: all five serious items.**

- The single-key "/" shortcut is now opt-in.
- Menus close when focus leaves them (Labs and Fenwright).
- Citation previews never cover the focused mark, and Escape always closes them.
- "Edit the enquiry" keeps the answers.

**Accessibility: moderate items.**

- Focus after declining in the run log.
- Pause controls for continuous motion (homepage, Halvarre).
- Reflow at 320 px.
- Forced-colours selected states and the citation card.
- Invalid colour input shows a linked error.
- Non-colour focus ring on easing handles.
- Named download buttons.

## Still open (for the next pass or the founder's call)

| Source | Item | Why it is open |
|---|---|---|
| Creative | The command palette demo stage is mostly empty until opened | Needs a better resting composition. A palette should not open itself on load. |
| Creative | The three intelligence demos look alike; two share a refund scenario | Needs different scenarios, planned for collection C2 when the intelligence family grows |
| Creative | Halvarre botanical drawings read as clip-art beside the rest of the book | Needs a drawing pass |
| Creative | Fenwright Practice page sections share one head-plus-list layout | Composition pass |
| Accessibility | Brand-kit customisers accept palettes that make the book unreadable. Fenwright warns; Halvarre does not. | Design decision: block, warn or auto-correct |
| Accessibility | Trace waterfall selected and focused rows look alike in forced colours | Small CSS pass |
| Accessibility | Citation mark target size | Inline targets are exempt under WCAG 2.5.8. Enlarging them would overlap neighbouring marks. |
| Engineering | Lows not yet taken:<br>• IME Enter in the command palette<br>• layout cost in the width-axis headline's pointer mode<br>• WebGL resources not released on unmount in two places<br>• edge cases in the run log's JSON display<br>• touch scrolling that can move the wipe divider<br>• duplicate ZIP writers in the two kits | Each is listed with file and line in `review-engineering.md` |

## Not proven by these reviews

- **Assistive technology:** screen-reader behaviour was checked through the accessibility
  tree and live-region text, not with a real screen reader.
- **Browsers:** WebKit stands in for Safari; real Apple devices remain a launch task.
- **WebGL:** headless runs use software rendering, so GPU performance on real devices is
  untested.
