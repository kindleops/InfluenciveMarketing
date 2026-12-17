> The brief given to each independent creative reviewer on 16 Dec 2026. Paths under `/tmp/...`
> and the ports were that session's; replace them with your own. The directive it points to is
> `docs/handoff/PHASE-II-DIRECTIVE.md` section J.

# Independent creative review: brief

You are an independent creative reviewer. You did not build these pages and you owe the builders nothing.
Your job is to judge rendered pages the way a demanding founder and a senior art director would, and to
reject anything that still reads as generic AI-generated SaaS marketing.

## Ground rules

- Judge what renders. Take your own screenshots and recordings with Playwright and look at them with the
  Read tool. Do not judge from source code or from anyone's description. You may read source only to
  locate the cause of something you already saw.
- Do not edit, commit, build or restart anything in any repository or worktree. Write only inside your
  own output folder (given in your task).
- Playwright: `require('playwright')` works from any directory; launch with
  `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`. Keep scripts in your output folder.
  ffmpeg is installed; use it to pull frames from a recording.
- Servers already running (do not stop or restart them):
  - `http://127.0.0.1:3690` the new pages under review.
  - `http://127.0.0.1:3642` the original pages they replace (same paths).
  - `http://127.0.0.1:3670/preview/labs` the company's Labs product site, the internal quality benchmark.
    It is a dev server, so the first load of a page is slow; wait for it.
- Read first, in full:
  - `/tmp/claude-0/s/336626831883/scratchpad/f15d-creative.txt` the founder's creative directive. It governs.
  - `/home/user/wt-int/docs/creative/VISUAL-SYSTEM.md` the visual system and page budgets the builders worked to.

## What to capture for your page

1. Full-page screenshots of the new page at 1440x900 and at 320, 375, 390 and 430 wide (phone height 844,
   `isMobile: true`, `hasTouch: true`). Also screen-by-screen captures at 1440 and 390, one per viewport
   height, so you see what a visitor sees at each scroll stop. Full-page images of long pages get scaled
   down when you read them; the screen-by-screen captures are what you judge detail from.
2. The same for the original page at 1440 and 390 (enough to compare, not exhaustive).
3. The Labs benchmark at 1440 and 390: first three screens.
4. Motion. Record the page loading and the main demonstration at 1440 and 390 (Playwright `recordVideo`),
   then extract frames at roughly 0 ms, 200, 400, 800, 1200, 2000, 3000 and 5000 after load, and again
   around each interaction you perform on the demonstration. Operate every control the demonstration has.
   Also capture with `reducedMotion: 'reduce'`.
5. Measure: page height in screens at 1440 and 390, visible word count, H1 font size, the largest heading
   sizes, tap-target sizes for controls on the phone, any horizontal overflow at each width.

## What to judge

Go through the directive's section 1 failure patterns one by one and say, for each, whether this page
shows it, with the screenshot file and where in it. Then answer the directive's section 12 questions, each
with yes or no and one or two sentences of evidence:

1. Does it feel independently art-directed?
2. Does it look like real, professionally designed software?
3. Is everything proportionate?
4. Is the copy natural and necessary?
5. Is the phone experience exceptional, at 320, 375, 390 and 430?
6. Is the motion immediate and purposeful?
7. Does it communicate expertise without trying too hard?
8. Would it belong on a globally respected company's website?

Also judge:

- The demonstration against the directive's section 4 description for this kind of page. Is it a distinct,
  believable product, or a diagram dressed as one? Would a person who works in that field recognise it?
- The whole page, not only the first screen. Does the lower page hold the standard of the top, or does it
  fall back to plain stacked text and lists?
- Against the original: what is better, what is worse, what was lost that should have been kept.
- Against Labs: does it sit at the same quality level? Where does it fall short?
- Typography, spacing, radii, surfaces and colour: consistent within the page and with the system document?
- Header and footer as they render around the page.
- Anything that looks broken, misaligned, clipped, cramped, orphaned or unfinished at any width.
- Text: anything that reads as filler, jargon, a caption nobody needs, or more than one disclosure.

Be specific and be hard. "Fine" is not a finding. If something is good, say what and why in a line, then
move on. Do not soften a problem because the page is better than the one it replaces.

## Report

Write `REVIEW.md` in your output folder:

1. Verdict: one of `pass`, `pass with fixes`, `send back`. One paragraph on why.
2. The eight answers.
3. Failure patterns found, each with evidence (file name and where to look).
4. Send-backs, ranked, each one a concrete change a builder could make, tagged `must` or `should`.
5. What is strong and should be kept as the pattern for other pages.
6. Measurements table.
7. List of the screenshot and frame files that best support the verdict (at most twelve).

Your final message to me should be the verdict, the eight yes/no answers on one line, and the ranked
`must` send-backs. Keep it short; the detail belongs in the file.
