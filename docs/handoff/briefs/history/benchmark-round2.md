# Round 2 fix builder: addendum to common.md

Overrides to common.md:
- Your worktree must start at commit 328145b: `git log --oneline -1`; if not, `git reset --hard 328145b`.
- Read FIRST: `docs/handoff/PHASE-II-DIRECTIVE.md` section K (founder feedback, verbatim) and the
  "Depth, motion and ambition" section of `docs/creative/VISUAL-SYSTEM.md`. They govern.
- Your orders are your page's re-review REVIEW.md (path in your task): every `must`, and the
  `should` items named in your task. Look at the reviewer's evidence images before you start.

## The shared-skeleton problem (all three interior pages)
Reviewers found that SEO, paid media and hospitality share one skeleton below the hero: hero split,
paper band, then dark "Questions" accordion, link block and close as plain text. The founder wants
each page to have its own character. You may NOT edit `src/components/kit/*`, but you MAY compose
your page's lower sections and closing run differently in your page's own folder: wrap, reorder or
re-lay out kit components, set the FAQ beside your artefact, stage the close with an object from
your page's fictional world, etc. Constraints that stay:
- keep the FAQ's structured data (FAQPage JSON-LD) and server-rendered answers;
- keep every related/onward link the page renders today (tests and SEO depend on them); you may
  re-present them;
- budgets: at most 6 desktop / 9 phone screens, 700 visible words, one disclosure;
- the three pages must not end up sharing a new skeleton either: other builders are doing the
  same for the other pages in parallel, with different directions (given in each task).

## Hero depth (interior pages)
The hero must have atmosphere and dimensionality that belong to its page's world (light with a
source, layered surfaces, a shadow that reads on dark, a short staged entrance of 400-600 ms at
load with a COMPLETE first frame for no-JS/reduced motion, optional slight pointer parallax on
desktop only). Not a coloured glow blob, not neon, not a generic gradient. Must stay fast: no
layout shift (CLS < 0.02), no long tasks from it.

## Motion quality
State changes complete within ~400 ms, nothing animates backwards or flashes blank, labels never
disappear mid-transition, reduced motion shows final states without movement.

Report as common.md asks, plus: what you did for atmosphere/depth, how your lower page and closing
run now differ from the other two pages, and the status of each must/should item.
