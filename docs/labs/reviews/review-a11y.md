# Ascervon Labs Founding Collection: accessibility review (WCAG 2.2 AA)

Reviewer: independent accessibility specialist. Reviewed 2026-12-14 against http://localhost:3000/preview/labs (dev build). I changed no repository files.
Scripts and evidence are in `/tmp/claude-0/s/331450893377/scratchpad/a11y/`, with screenshots in `.../a11y/shots/`.

## Method
- **axe-core** (repo copy) on all 28 pages, light and dark scheme, with tags wcag2a/aa, 21a/aa, 22aa and best-practice. I re-ran it in interactive states: palette open and empty, mega-menu open, citation preview open, gate armed, easing set to Spring, and the waterfall at phone width.
- **Keyboard:** scripted Tab and Shift+Tab walks of every page, recording name, role, state, focus ring and whether the focused element is covered (elementFromPoint sampling). I tested each widget's keys against the APG, and re-checked the key flows in Firefox and WebKit (results matched Chromium).
- **Accessibility tree:** ariaSnapshot of each widget, plus live-region recording with a MutationObserver and timestamps.
- **Motion:** `reducedMotion: 'reduce'` on every page, counting `document.getAnimations()` and patched rAF calls, with no-preference as the baseline.
- **Layout and colour:**
  - reflow at 320 px and text scaling;
  - a target-size scan that applies the 2.5.8 spacing exception;
  - forced-colours screenshots of each widget;
  - pixel contrast over glass and caustics (text made transparent, background sampled), including deliberately bad palettes in the customisers.
- **Content:** heading outlines, landmarks, link text, form errors, `lang`, and whether the fictional and example labels can be perceived.

## Summary
- **Blockers:** none found.
- **Serious:** 5. Three are one pattern: an open overlay that does not close when focus leaves it, so focus lands behind it. The others are a single-key shortcut and data loss on the contact form.
- **Moderate:** 8.
- **Minor:** about 15.
- **axe on default pages:** zero violations except target-size (citation marks and the Fenwright footer list) and one landmark best-practice rule on the six index pages.
- **Reduced motion:** clean on all 28 pages (0 running animations, 0 rAF calls in 2 s).

---

## Serious

### S1. A site-wide "/" single-key shortcut opens search (2.1.4 Character Key Shortcuts, Level A)
- **Pages:** every Labs page through `LabsHeader.tsx:67`. The shipped `useCommandPaletteShortcut` (`src/labs/ui/command-palette/CommandPalette.tsx` ~L270) defaults to the same behaviour.
- **Reproduce:** on /tools/oklch-palette or /kits/halvarre, focus any button and press `/`. The "Search components, tools, kits…" dialog opens.
- **Why it matters:** this hurts speech-input users and anyone using Firefox's `/` quick-find. It is suppressed only in text fields, and there is no way to turn it off or remap it.
- **Fix:** keep Ctrl/Cmd+K only, or make "/" opt-in, or provide a setting to turn it off. Change the component default to `slash: false`.

### S2. A mega-menu panel stays open after focus leaves the nav and covers the focused control (2.4.11 Focus Not Obscured)
- **Pages:** the Labs header on every page, and the component itself (/ui/mega-menu demo).
- **Reproduce:** on /ui, Tab to "UI" and press Enter. Tab through the 11 links, the other triggers and Search, into the page. The search field and the family filter buttons ("All families", "Functional", …) are fully under the open panel. Screenshot: `shots/hdr-tabout.png`.
- **Fix:** add a `focusout` handler on the `<nav>`. When `relatedTarget` is outside the root, close the panel without moving focus. The APG disclosure-nav example does this.

### S3. Fenwright phone menu: Tab past "Contact" moves focus behind the open menu (2.4.11)
- **Page:** /sites/fenwright at 375 px.
- **Reproduce:** Menu, then Enter, then Tab 5 times. "See the projects" and "How we work" get focus but sit under the menu panel. Screenshot: `shots/fw-menu.png`.
- **Fix:** either close the menu on focusout, or loop focus within the header (Close, then the links) while it is open. Escape already returns focus to Menu correctly.

### S4. Citation answer: a pinned preview completely covers the next mark (2.4.11)
- **Page:** /ui/citation-answer.
- **Reproduce:** focus "Source 1", press Enter (pins the preview), then Tab ×3 to "Source 2". Sampling shows 64/64 points of Source 2 under the preview card (`shots/ca-obscured.png`). Escape on Source 2 does not close preview 1, because the handler only closes its own preview.
- **Fix:**
  - unpin and close a preview when focus leaves the mark and its preview;
  - or let Escape close any open preview;
  - or place the card so it never covers the following line.

### S5. Fenwright contact form: "Edit the enquiry" erases every answer and drops focus (3.3.7 Redundant Entry, 2.4.3 Focus Order)
- **Page:** /sites/fenwright/contact.
- **Reproduce:** submit a valid form, then press "Edit the enquiry". Name, email, project and brief all come back empty, and focus goes to `<body>`.
- **Cause:** the inputs are uncontrolled, and `setChecked(null)` remounts the form (`ContactForm.tsx`).
- **Fix:** keep the values in state, or hide the form rather than unmount it. Move focus to the first field or to the form heading.

---

## Moderate

### M1. Agent run log: "Decline and stop the run" loses focus (2.4.3)
- **Page:** /ui/agent-run-log.
- **Reproduce:** focus "Decline and stop the run" and press Enter. The button is removed and focus falls to `<body>`. The next Tab restarts at "Normal".
- **Fix:** move focus to the new step 8 "declined" heading or to the result paragraph, as ApprovalGate already does after expiry.

### M2. Horizontal page scroll at 320 px (1.4.10 Reflow)
- /ui/command-palette: the document is 767 px wide.
- /ui/mega-menu: the document is 523 px wide.
- **Cause on both pages:** the usage snippet is a plain `<pre>` (no class) with `overflow-x: visible`. The other code blocks use `.code` with `overflow:auto`, so give this one the same.
- /kits/fenwright (still in progress): the "09 Tokens" spread column is 334 px wide, 14 px of page scroll. It is the `.label`, `.h2`, `.body` and `pre.code` column, probably pushed by the unbreakable path `src/labs/sites/fenwright/tokens.ts`. Add `min-width:0` to the column and `overflow-wrap:anywhere` on the path.

### M3. Endless motion with no pause control (2.2.2 Pause, Stop, Hide)
- **Labs home hero:** the CausticField behind the H1 runs indefinitely (about 46 rAF/s, still running after 5 s). There is no pause control; only `prefers-reduced-motion` stops it.
- **/kits/halvarre:** the `hv-drift` CSS animation on `.beam` is 18 s, infinite, with no pause.
- **Fix:** add a small "Pause motion" toggle, or stop after about 5 s and run again on interaction. The caustic page ("Still frame") and the playground ("Drift while idle") already have one.

### M4. Forced colours: state and layering lost
- **Segmented radio controls show no checked state** under `forced-colors: active`. The selected segment looks the same as the others. Screenshots: `shots/fc-sheet0.png` and `shots/fc-sheet3.png`. Affected:
  - optical glass Tier, Bezel profile and Plate;
  - Width-axis "Trigger";
  - Caustic "Palette";
  - Easing editor "Curve type";
  - the playground's equivalent controls.
- **Fix:** in `@media (forced-colors: active)`, set `[aria-checked=true]{ background: Highlight; color: HighlightText }` (or a thick border).
- **Citation preview card turns transparent.** Its text overlaps the answer text underneath and both become unreadable (`shots/fc-sheet2.png`, right). Give `.pop` `background: Canvas` and a `CanvasText` border in forced colours.

### M5. Customisers can make the kits unreadable, and the share link keeps that state (1.4.3 in user-chosen states)
- **/kits/halvarre:** set "Spruce ink" to `#d8d8d0`. axe then reports 407 contrast failures at 1.3:1 across the whole guideline book, including the "Fictional" notices. The warning "1.3:1 · below 7" only sits in the field's `aria-describedby` and is not announced (both status regions stay empty).
- **/kits/fenwright:** set Ink to `#e0ddd5`. 372 failures at 1.2:1, and "Fictional brand · example by Ascervon Labs" becomes 1.2:1. Fenwright does announce the six failing pairs in a polite region, which is good.
- **/ui/caustic-field?ink=%23f2e7cf&light=%23ffffff:** the 13 px "Saltglass Baths · fictional brand" line drops to 2.5–3.1:1 with no warning. The default palette holds 8:1 at the 5th percentile. By contrast, Optical glass enforces its ink: even with a white tint and white ink, text stays at 4.7:1 or above (well done).
- **Fix:**
  - keep guideline prose, notices and fictional labels on fixed accessible tokens, and apply the chosen palette only to the specimens;
  - or refuse or clamp base pairs below 3:1;
  - announce the warning in Halvarre as Fenwright does;
  - apply the same "choose the ink for me" logic to the caustic overlay text.

### M6. Invalid colour input is silently discarded (3.3.1 Error Identification)
- **/tools/oklch-palette, "sRGB hex":** typing `zz12` gives no `aria-invalid` and no message. On blur the value quietly reverts to `#1965d8`. The typed number fields clamp silently (L `7` becomes `1`).
- **/kits/halvarre colour text fields:** same behaviour (`nothex` reverts to `#f4f4f1`).
- **Fix:** while the value is invalid, set `aria-invalid` and show a describedby message such as "Enter a 6-digit hex like #1965d8". Do not revert until the user moves on, and then say so. Share-ready head already does this properly: "Error: Canonical URL must be an absolute URL…", plus linked checks.

### M7. Easing editor curve handles: weak focus indicator
- **Page:** /tools/easing-editor.
- **Problem:** focus changes only the stroke colour, from white to light blue, at the same 2 px width (`shots/ee-cmp.png`). It is visible, so 2.4.7 passes, but only by colour, with little change in contrast.
- **Phone width:** the handles shrink to 8×8 at 375 px. 2.5.8 is still met because the numeric fields on the same page do the same job.
- **Fix:** add a 2 px offset ring (a second circle or `outline`) on `:focus-visible`.

### M8. Fenwright kit: three buttons named only "SVG" (2.4.6, 4.1.2)
- **Page:** /kits/fenwright, Applications spread (letterhead, drawing sheet, hoarding).
- **Problem:** a screen reader hears "SVG, button" three times, with no description.
- **Fix:** use `aria-label="Download letterhead SVG"` and so on, which keeps the visible "SVG" in the name (2.5.3). Halvarre's download buttons are already labelled this way.

---

## Minor

1. **Command palette.**
   - With zero matches, the `role=listbox` holds only text ("Nothing matches…"), so axe reports `aria-required-children`. Render the empty message outside the listbox.
   - `aria-expanded` stays "true" with nothing listed.
   - Option names include "⌘1" glyphs, which are read as "place of interest sign one" and are wrong on Windows. Move shortcuts to `aria-keyshortcuts` and mark the glyph `aria-hidden`.
2. **`<output>` elements announce on every change.** They have the implicit role `status`, so they repeat each change next to sliders that already expose `aria-valuetext`. While dragging this means double speech and flooding. Seen in Wipe comparator ("Divider 46 of 100"), Width-axis, the optical-glass controls, the mega-menu demo, Fenwright "Section line A–A" and both kit customisers. Use `aria-hidden` on the output, or a non-live `<span>`.
3. **Agent run log.**
   - The Pause toggle changes both its label ("Pause updates" to "Resume updates") and `aria-pressed`, so it is read as "Resume updates, toggle button, pressed". The APG says to keep the label constant.
   - A Normal-speed replay makes 14 polite announcements in 11 s. That is sentences, not tokens, as claimed, but the queue still backs up. Consider announcing only completed steps by default.
4. **Approval gate:** the 8 s undo countdown keeps running while focus is on "Undo". This is not a 2.2.1 failure, because the person has already confirmed, but pausing it on focus or hover would help screen-reader users. The rest of the gate is exemplary (see "Done well").
5. **Citation marks are 16.5×16.7 px** (axe target-size). They are exempt as inline targets in a sentence, but adjacent pairs ("[3][2]") are tight. Enlarge the hit area with padding or a `::after` box.
6. **Fenwright footer "Sections" list:** the links are 17 px tall at a 23.75 px pitch, so the 24 px circles overlap by 0.25 px (axe target-size on every Fenwright page). Add `padding-block: 4px`.
7. **Nested landmark:** `<aside>` sits inside `<main>` on /, /ui, /tools, /playgrounds, /kits and /sites (axe `landmark-complementary-is-top-level`).
8. **Menu buttons change their name** ("Menu" to "Close") and also toggle `aria-expanded` (Labs header and Fenwright). Choose one: keep "Menu" with `aria-expanded`.
9. **Type is set in px throughout** (510 px declarations, 0 rem), so the browser's default font-size setting is ignored. 1.4.4 is still met through zoom. The display sizes use `clamp(…, 15.5vw, …)`, which do not grow under zoom (failure technique F94). That is acceptable at about 200 px, but the body text should be rem.
10. **The home hero kicker** "Founding Collection · local preview" (13 px, #a4a29c) dips to about 2.6:1 when a caustic line passes behind it (two of four sampled frames). Add a local scrim, or use a lighter ink there.
11. **Fenwright kit customiser:** on Shift+Tab, the "Pencil" and "Tracing paper" presets scroll under the panel's sticky "Customise" header, with only the ring's edge visible (`shots/fk-obsc.png`). Add `scroll-padding-top` to the panel's scroller.
12. **Forced colours, other.** OKLCH swatches lose their colour; use `forced-color-adjust: none` on the swatch fills, since colour is the content there. In the trace waterfall, the selected and focused rows look identical.
13. **OKLCH palette:** 55 swatch buttons each take a Tab stop before the controls. Consider a grid with roving tabindex, or a skip link to "Seeds".
14. **Share-ready head:** three links with the identical text "documentation" (their fieldset gives context, so this is acceptable). Appending the schema name would be better.
15. **Home "Drag the glass: it is one of them."** The lens is `aria-hidden` and works only by pointer. It is decorative, but the copy invites everyone to drag it. Link to the playground, where it is keyboard-operable.

---

## Done well
- **Reduced motion:** honoured everywhere, including WebGL (one still frame), the width-axis headline (a designed final state), the agent log ("Writing…" and then the whole step) and the gate (text countdowns). No animation or rAF activity on any page.
- **Focus rings:** a consistent 2 px `:focus-visible` outline on every interactive element I reached. The skip link is first on every page and works.
- **APG patterns work as claimed:**
  - Trace waterfall treegrid: Up and Down, Left collapses or goes to the parent, Right expands or goes to the first child, Home, End, Enter to select, Escape closes the drawer and keeps focus.
  - Wipe-comparator slider: arrows, PageUp and PageDown, Home and End, with an informative `aria-valuetext`.
  - Radio groups: roving tabindex, arrows select, Home and End.
  - Tool tablists: automatic activation, Home and End.
  - Command palette: a native `<dialog>`, combobox with `aria-activedescendant`, grouped options, a polite count, Escape returns focus to the opener.
  - Mega-menu: arrows move between triggers, ArrowDown enters the panel, Escape closes it and returns focus to the trigger.
  - Phone sheet: keeps focus inside and returns it on Escape.
- **Approval gate:** two separate presses always work (hold is optional). Focus moves to the consequence on arming. Announcements are clear and few: "Press again to confirm, or hold." / "…You can undo it for 8 seconds." / "3 seconds left" / "Refund sent…". Focus lands on the result when Undo disappears.
- **Optical glass:** really does enforce text contrast whatever tint or ink is chosen (4.7:1 or more in my worst case). The draggable lens has an arrow-key equivalent with Shift for larger steps, and it announces its position.
- **Fenwright contact form:** before the edit bug, this is textbook. Errors on submit go to a focused summary whose links jump to the fields, and fields get `aria-invalid`, inline messages and `describedby`. The "Checked. Not sent." result is focused and honest.
- **Share-ready head validation:** inline errors and a linked checks list.
- **Accessible names and alternatives:**
  - names are descriptive throughout: "Divider: Browser defaults on the left…", "Back to mention a of source 1, paragraph 2", "Source 1";
  - the treegrid rows include "starts at +4 ms" text, and error rows are labelled and hatched, not only coloured;
  - the SVG drawings have full-sentence `img` names that track the section cut.
- **Fictional status is clear everywhere:** the Fenwright top bar ("Fictional example by Ascervon Labs · Fenwright is not a real practice"), page titles ("(fictional)") and every demo ("Example data · …"). `lang="en"`, unique titles, a single H1 and logical heading outlines on every page.
- **Reflow:** all other pages reflow at 320 px. Wide content scrolls inside labelled regions that you can focus: "Contrast table, scrolls sideways on small screens" and "Ground plan: scrolls sideways…".
- **Dark scheme:** axe is clean in dark mode too. The citation answer adapts to the colour scheme.
