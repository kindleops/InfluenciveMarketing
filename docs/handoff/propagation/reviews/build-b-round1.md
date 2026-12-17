# Independent creative review: AI services family (build B)

Pages: `/services/ai-automation`, `/services/ai-agent-development`, `/services/workflow-automation`,
`/services/custom-ai-development` at http://localhost:3703 (production build from worktree
`agent-a73fbb076a02e131e`, branch `prop/services-build`).
Compared against: the originals at :4000, and the approved benchmarks at :3000 (`/services/seo`,
`/industries/hospitality-luxury`, `/`). Governing: PHASE-II-DIRECTIVE §J, §K, §L, §M (L and M win), and the
builder brief `briefs/propagate.md`.

All paths below are relative to `/tmp/claude-0/s/818727980211/scratchpad/review7/build-b/`.

**Caveat on timing.** The machine ran at a load average of 50 to 74 on 4 cores for the whole review
(other reviewers and builds). FCP was 2 to 6 s, so absolute animation timings are inflated. I judged
motion by what the first frames show and by comparison with the SEO benchmark recorded under the same
load (`frames/seo-1440-load.png`). The SEO benchmark also waits about 5 s before its motion starts
under this load, but its first frame is complete and meaningful. That is the fair comparison.

---

## 1. Verdicts

### Overall: `pass with fixes`

The family is a faithful propagation of the approved SEO template, and it is far better than the
originals. The originals ran 24 to 28 phone screens and 2,500 to 3,300 words, with neon highlight
boxes, mono uppercase labels, fake three-dot chrome and a multi-agent "orchestrator" diagram. The new
pages run 6.5 phone screens and 550 to 670 words. Computed styles show no coloured glows; every
shadow is neutral black or an ink hairline. Each hero shows a different product that someone in the
field would recognise:
- an AP inbox (Gmail), then invoice checking, then a Slack approval and a QuickBooks bill;
- an agent trace viewer with guardrails and evals;
- an n8n-style canvas with retries and an executions list;
- a permission-aware RAG assistant with an eval table and a fine-tune loss curve.

The data inside the demos is internally consistent, which is rare. The invoice lines sum to the
total, net 30 from Dec 17 lands on Jan 16, the eval pass counts add up, and "an eighth of the cost"
is exactly $0.90 against $7.20.

It does not pass as is, for three reasons:
- Two heroes open on a mostly empty frame with "Searching manuals", "Running…" or "Scoring…"
  placeholders. This is the artificial loading §J.8 bans, and the SEO benchmark does not do it.
- The phone versions have real clipping and alignment bugs in the demos (ai-automation worst).
- Every page's lower half is word-for-word the same composition as its siblings and the SEO page.

The first two are bounded fixes. The third is a family-level `should`, because the founder approved
that template on SEO.

### ai-automation: `pass with fixes`

This is the strongest demonstration of the four. Inbox sorting, then a PDF invoice read and checked
against QuickBooks with a $300.00 freight variance caught, then a Slack approval next to a QuickBooks
bill: input, intelligent action, meaningful outcome (§J.4, AI automation). The desktop is close to
benchmark level. The phone is not:
- the Check scene draws its "reading" highlight boxes at desktop positions, leaving an empty blue
  rectangle;
- the Approve scene clips the Slack action buttons, the moment the whole story leads to;
- at 320, the inbox tag row ("Invoice · Model", "Statement · Rule") wraps and is cut off.

The page also says "rules first, a model only where a rule can't" four times.

### ai-agent-development: `pass with fixes`

The concept is right and believable: a span-level trace like Langfuse or LangSmith, a guardrail
check that refuses a $1,240.00 refund, and a v13/v14 eval table with a "Release held" verdict. The
"Set the limits yourself" widget actually re-runs the test requests when you move the limit (at
$350.00 the tent refund becomes "Completed"). That is a real interaction, not decoration.

But the hero opens on a grey trace pane with one "plan" bar and about 60% empty space, and at the
end of the run the pane is still about 40% empty, with the detail card pinned to the bottom of a
void. On phone, the detail and hand-off text is clipped at the frame bottom. The order contains a
"Talus 2P tent". The North Face sells a real two-person tent called the Talus 2, so that is a
near-match to a real product in the same category.

### workflow-automation: `pass with fixes`

It has the best phone composition of the four: the canvas becomes a vertical step list and the
platform picker becomes a 2×2 grid. The first frame is complete, and the n8n-style canvas, retry log
(429, 429, 200 with an idempotency key) and executions list are credible.

At 1440 the node labels are truncated ("Draft estim…", "Google Calen…") while half the canvas is
empty, which reads as a sizing bug. The "n8n, Make, Zapier or code?" cards are about 85 px wide, so
their copy wraps one word per line. The H1 says "Map the process first", but nothing on the page
shows a process map. The original's "As it runs today / Automated" swimlane, which did, was lost.

### custom-ai-development: `pass with fixes` (the weakest)

It has the best product idea in the family. The same question gets different retrieval depending
on who asks, and a draft engineering change is retrieved but struck through as "Withheld:
Engineering and Purchasing only". It needs the most work:
- The H1 is four lines and 12 words at 58 px (six lines at 320), and it pushes the demo 36 px below
  the 1440×900 fold.
- The Ask scene opens with an empty answer column and "Searching manuals" for seconds.
- The Fine-tune scene shows "Scoring…" in all three result cards.
- On phone the panel says "4 passages" and shows three.
- The FAQ and JSON-LD say "labelled" (UK spelling).

---

## 2. The eight answers (§J.12)

| | ai-automation | ai-agent-development | workflow-automation | custom-ai-development |
|---|---|---|---|---|
| 1 Independently art-directed | **No.** The hero demo is its own, but everything below it is the SEO template, identical to the three siblings. | **No.** Same. | **No.** Same, and it also lost the original's process map. | **No.** Same. |
| 2 Real, professionally designed software | **Yes.** Gmail inbox, PDF invoice, Slack message with real mark, QuickBooks bill. | **Yes.** Trace waterfall, guardrail checks, eval diff an engineer would recognise. | **Yes.** n8n-style canvas, retry attempts, executions list. | **Yes.** Retrieval with scores and access rules, eval table, loss curve with early stop. |
| 3 Proportionate | **Yes** at desktop (frame 330 to 878 px). The Inbox scene leaves about 25% of the paper empty. | **No.** The trace pane is mostly empty, with a detail card stranded at the bottom (`frames/ad-1440-load.png`). | **No.** Truncated node labels next to empty canvas; four 85 px picker cards with one word per line (`shots/new-workflow-automation-1440-s1.png`). | **No.** A 12-word, four-line H1 pushes the demo below the fold (frame bottom 936 px at 900). |
| 4 Copy natural and necessary | **No.** "A model only where a rule can't" appears in the H1, the lead, the inbox caption and the calculator. "Rules decide what a rule can." is awkward. | **Yes.** Tight. Mono only for real tool names. | **Yes.** Plain, with a useful idempotency FAQ. | **No.** The H1 is a two-sentence 12-word heading (cap is 8), and "labelled" is UK spelling. |
| 5 Phone exceptional (320 to 430) | **No.** Misplaced highlight box (390, 430); Approve buttons clipped (390); tag row clipped at 320 (`frames/aa-390-crops.png`, `frames/narrow-s0.png`). | **No.** Hand-off note and detail text clipped at the frame bottom; span rows are 28 px tap targets. | **Yes.** A designed phone layout. The only flaw is the "Run succeeded" footer just under the frame edge. | **No.** "4 passages" with three shown, "Scoring…" placeholders, faint 11 px citation numerals, six-line H1 at 320. |
| 6 Motion immediate and purposeful | **Yes.** The first frame is a complete inbox. Rows sort, then the scene moves to the check. | **No.** Empty first frame. The trace replays a 6.9 s run on a time axis, so the point arrives late by design. | **Yes.** Complete first frame; the run lights the path, then retry and executions follow. | **No.** "Searching manuals" placeholder, then "Scoring…" placeholders. This is artificial loading. |
| 7 Expertise without trying too hard | **Yes.** Honest FAQ ("It will, sometimes"); a calculator that just does the arithmetic. | **Yes.** It shows refusal and a held release, not bravado. | **Yes.** | **Yes.** "We can reduce it a lot but not eliminate it." |
| 8 Belongs on a globally respected company's site | **No, not yet.** The phone bugs. | **No, not yet.** The empty hero frame. | **No, not yet.** The truncations and cramped picker. | **No, not yet.** The fold, placeholders and phone. |

---

## 3. Failure patterns (§J.1), with evidence

| Pattern | Found? | Where |
|---|---|---|
| Repetitive bluish-grey interfaces | Partly | The agent trace pane is a cool blue-grey (`#eef0f5`-ish) on all scenes, which is the one page that leans back to the old look. The other three use warm paper. `shots/new-ai-agent-development-1440-s0.png` |
| Excessive neon | No | Computed box-shadow, filter and text-shadow are neutral on all four pages (`probe.js` output). Status colours always carry a text label. |
| Oversized headings or components | Yes, custom | 58 px H1 over four lines, demo below the fold; six lines at 320. `shots/new-custom-ai-development-1440-s0.png`, `frames/narrow-s0.png`. All four H1s exceed the 8-word cap (10 to 12 words); SEO's has 8. |
| Fake three-dot windows | No | |
| Repetitive dashboards, flow diagrams, command centres | Mild | The workflow canvas is a box-and-line diagram, but it is n8n's real idiom, so acceptable. The frame chrome ("Ascervon \| client \| three tabs \| pause") is identical on all four pages and SEO. |
| Excessive technical terminology | No | Mono is used only for tool and endpoint names. The "Area" table chips (Idempotency keys, Regression gates) are fine in context. |
| Unnecessary numerical identifiers | Mild | "Ticket 41877", "Ticket 41902", "v13 in production", "Saved 2 days ago · v7", "re_7Hq2". These are plausible inside the product; none is decorative chrome. |
| Decorative section numbering | No | |
| Artificial shimmer | No | |
| Repeated status indicators | Mild | The "Passed / Passed / Passed / Refused" column and the custom page's purple "Readable / Readable" outlined pills repeat. Each is labelled, so acceptable. |
| Excessive explanatory captions | Mild | The ai-automation end caption "Rules decide what a rule can…" repeats the H1. The ai-automation calculator also has "Nothing you enter leaves this page." plus a caption under the third slider. |
| Repetitive process tiles | Yes (family) | "What the work covers" (six-row table with pill chips), then "Not the right fit if you want" (three lines), then FAQ with search, then Keep reading, then CTA. This is identical on all four pages and SEO. On phone it becomes a long stack of chip clouds. `shots/new-*-1440-s2.png`, `frames/phone-lower.png` |
| Identical compositions across services | Yes (family) | Same hero grid, same demo frame, same "left heading + right light widget" second section, same lower half. Within the family only the demo contents differ. |
| Inconsistent type, radii, spacing | Minor | The "includes" column uses pill chips, where the SEO benchmark uses dot-separated text. The workflow picker mixes a logo (n8n) with logo-less Zapier and Make. Custom retrieval scores sit in grey square wells that match nothing else. |
| Animations too slow | Yes, agent and custom | Empty first frames with "Running…", "Searching manuals" and "Scoring…" (`frames/ad-1440-load.png`, `frames/ca-1440-load.png`, `frames/ca-390-sheet.png`). Compare SEO, complete at first paint (`frames/seo-1440-load.png`). |
| Long mobile layouts | No | 6.5 to 6.6 screens at 390, 7.0 to 7.2 at 320 (SEO is 6.8; originals were 24 to 28). |

---

## 4. Send-backs (ranked)

### Must

1. **ai-agent-development and custom-ai-development: show a complete first frame and remove the
   placeholder states.**
   - Agent: open the Trace scene with the run already drawn (all eight spans), then replay or
     highlight. Make the waterfall pane fit its content so there is no 300 px void above the detail
     card. `frames/ad-1440-load.png`
   - Custom: open Ask with the passages and the answer present, not "Searching manuals" over an empty
     answer column.
   - Custom Fine-tune: show 151, 188 and $0.40 at once instead of "Scoring…" in all three cards.
     `frames/ca-1440-load.png`, `frames/ca-390-sheet.png`

2. **custom-ai-development: cut the H1 to at most 8 words, two lines at 1440**, so the demo frame
   (now 388 to 936 px) sits fully above the 900 px fold like its siblings (330 to 878). At 320 it is
   currently six lines. Keep the "tested" idea in the lead.

3. **ai-automation phone: fix three demo bugs.**
   - (a) In Check at 390 and 430, the reading highlight boxes are positioned for the desktop invoice.
     The first is an empty blue rectangle where the hidden address block would be. Recompute them for
     the phone layout or drop them on phone.
   - (b) In Approve at 390, the Slack card is clipped: the Approve, Hold and Open PDF buttons are
     half-hidden under the QuickBooks bill, and "Maya R. approved…" is cut. This is the payoff of the
     story. Let the card size to content or stack the bill under it with room.
   - (c) At 320, each inbox row's tag line wraps so "Model" and "Rule" drop to a second line that is
     clipped by the row height. Truncate the result text first, or move the tags to their own line.

   Evidence: `frames/aa-390-crops.png`, `frames/narrow-s0.png` (second tile).

4. **ai-agent-development phone: stop clipping text at the frame bottom.**
   - Guardrails: "Draft refund $1,240.00 ready to approve" is cut.
   - Trace: the detail card's wrapped values ("Full refund, no return needed", "Refund for a broken
     tent pole") are cut.

   Evidence: `frames/ad-390-sheet.png` (t17, t38 to t45), `shots/new-ai-agent-development-390-s1.png`
   (top).

5. **custom-ai-development phone: "4 passages" shows three** (confirmed at 390 and 430; at 320 the
   third is only partly visible). Show four compact rows, or label what is visible.
   `frames/ca-390-sheet.png` (t6, t8, t33).

6. **workflow-automation: no truncated node labels at desktop.** "Draft estim…" and "Google
   Calen…" are cut at 1440 while the left half of the canvas is empty. Widen the nodes or spread the
   graph. `shots/new-workflow-automation-1440-s0.png`

7. **ai-agent-development: rename "Talus 2P tent".** The North Face sells a two-person "Talus 2"
   tent, a near-match in the same category as the fictional outdoor retailer. This breaks the
   invented-names rule.

8. **custom-ai-development: "labelled" → "labeled"** in the FAQ answer "Should we fine-tune a model
   on our data?" and in its FAQPage JSON-LD. The demo already says "6,200 labeled tickets", so the
   page is inconsistent with itself.

### Should

9. **Family:** give each page one lower section of its own, rather than the shared table, then "Not
   the right fit", then FAQ stack. Candidates:
   - Workflow: bring back the original's "As it runs today / Automated" swimlane (it is what the H1
     promises).
   - Agent: the Slack approval thread for the held refund.
   - Custom: the access-rules widget is already that section; make it larger and remove the table.
   - At minimum, match the benchmark's "includes" style (dot-separated text, not pill chips), because
     the chips read as decorative badges and become chip clouds on phone.
10. **workflow-automation picker at 1440:**
    - Make the four cards wider or lay them out in two rows. They are about 85 px wide with copy
      wrapping one word per line.
    - Either show all four marks or none; only n8n has a mark today.
11. **Scene changes:** replace the whole-stage horizontal slide with a crossfade or shared-element
    move. In workflow, the identical canvas slides out and back in, with the outgoing inspector's text
    ("1 item", "…nostic") dragged across the canvas (`frames/wa-1440-pan.png`). In custom, an edge
    sliver ("0.80") is left behind (`frames/ca-1440-rest.png`, t28).
12. **ai-automation copy:**
    - Say the rules-vs-model idea once. Cut the end-of-inbox caption and the calculator card's
      restatement, and reword the lead so it does not echo the H1.
    - Fill or shrink the empty bottom quarter of the Inbox scene.
13. **All four H1s are 10 to 12 words** against the 8-word cap. SEO's "Show up in search. And in the
    answer." is the model to follow.
14. **Tap targets on phone:** sliders are 28 px tall, agent trace span rows are 28 px, and workflow
    step rows are 40 px. Make them 44 px.
15. **custom-ai-development polish:**
    - The retrieval scores sit in grey square wells that leave the title floating mid-card; set the
      score inline.
    - Citation chips render as faint 11 px numerals mid-animation on phone.
16. **Agent trace pane colour:** move from cool blue-grey to the warm-neutral paper the other three
    use, or justify it as the trace tool's own palette.

### Builder-flagged items

- **Approve tally under the dev badge (ai-automation, phone): not reproducible.** :3703 is a
  production build, with no `nextjs-portal` and no fixed elements below the header at 390. The real
  phone bug in that scene is the clipped Slack card (must 3b).
- **Custom Ask shows 3 of "4 passages" at phone: confirmed** (must 5).
- **Concentric rings at 1440 after a scripted click: not reproduced.** I clicked every tab, the
  play/pause button and three inner items on each page, with captures at 30 ms and 200 ms (`rings/`,
  `frames/rings-*.png`). The only round artefact is the pause button's hover disc
  (`frames/ring-pause-crop.png`), which is intended.

---

## 5. What is strong and should be the pattern

- **The ai-automation story arc**: inbox sorting, PDF invoice read and checked, a variance caught,
  then a Slack approval next to the QuickBooks bill, ending with "5 messages · 2 by rule · 3 read by a
  model · 1 to a person · Model cost $0.04". It reads as real platforms doing real work, with several
  things on screen in the final scene (`frames/aa-approve-end.png`, `frames/aa-1440-tabs2.png`). Use
  this arc structure for other automation-flavoured pages.
- **Internally consistent working data.** Invoice lines sum, dates follow terms, eval counts add up,
  and the cost ratios quoted in the verdict banners are exact. None of it is presented as our result.
- **Interactive second sections that change the demo's outcome**: the agent limit slider re-routes
  the tent refund, the custom role switcher withholds documents, and the workflow picker
  recommendation follows the inputs. Each has an honest refusal state.
- **Permission-aware retrieval** (the struck-through, withheld ECO in custom). It is the most
  distinctive single detail in the family.
- **Workflow's phone re-composition**: canvas to vertical step list, four cards to a 2×2 grid. This
  is "designed, not stacked".
- **Restraint**: no glows, no mono uppercase labels, no step pills, no disclaimers. The FAQ copy is
  candid about failure modes.

---

## 6. Measurements

| | ai-automation | ai-agent-dev | workflow | custom-ai | SEO benchmark | originals (390) |
|---|---|---|---|---|---|---|
| Screens 1440 | 5.55 | 5.54 | 5.32 | 5.39 | 5.60 | n/a |
| Screens 390 | 6.56 | 6.56 | 6.54 | 6.57 | 6.76 | 24.3 to 28.4 |
| Screens 320 / 375 / 430 | 7.04 / 6.71 / 6.30 | 7.04 / 6.70 / 6.47 | 7.08 / 6.68 / 6.28 | 7.24 / 6.83 / 6.40 | n/a | n/a |
| Words in main (1440 / 390, visible) | 673 / 400 | 627 / 376 | 659 / 392 | 550 / 365 | 664 / 428 | 2,527 to 3,303 |
| H1 px 1440 / 390 / 320 | 58 / 37.3 / 32 | same | same | same | 58 / 37.3 | n/a |
| H1 words | 11 | 10 | 11 | 12 | 8 | n/a |
| Largest H2 1440 / 390 | 40 / 26 | 40 / 26 | 40 / 26 | 40 / 26 | 40 / 26 | n/a |
| Hero demo frame at 1440 (top to bottom, px) | 330 to 878 | 330 to 878 | 330 to 878 | **388 to 936** | 304 to 852 | n/a |
| Demo frame on phone (top / height) | 369 / 520 | 369 / 520 | 356 / 520 | 393 / 520 | n/a | n/a |
| Horizontal overflow 320 to 430 | none | none | none | none | n/a | n/a |
| Non-link controls under 44 px on phone | 3 sliders (28 px) | 8 span rows + slider (28 px) | 5 step rows (40 px) + slider (28) + radios (40) | none | n/a | n/a |
| Text under 12 px | none | none | none | citation numerals (11 px) | n/a | n/a |
| Coloured glow / blur (computed) | none | none | none | none | n/a | n/a |
| One h1, canonical, 3 JSON-LD blocks | yes | yes | yes | yes | n/a | n/a |

---

## 7. Best supporting files (12)

1. `frames/aa-390-crops.png`: ai-automation phone, misplaced highlight box (Check) and clipped Slack buttons (Approve).
2. `frames/narrow-s0.png`: 320 and 430 first screens; clipped tag rows (ai-automation 320) and a six-line H1 (custom 320).
3. `frames/ad-1440-load.png`: agent hero first seconds, an empty trace pane.
4. `frames/ca-1440-load.png`: custom hero, "Searching manuals" over an empty answer column.
5. `frames/seo-1440-load.png`: the SEO benchmark under the same load, complete at first paint.
6. `shots/new-custom-ai-development-1440-s0.png`: four-line H1, demo cut by the fold.
7. `shots/new-workflow-automation-1440-s0.png`: truncated node labels next to empty canvas.
8. `shots/new-workflow-automation-1440-s1.png`: cramped platform cards.
9. `frames/ca-390-sheet.png`: phone, three of "4 passages", "Scoring…" placeholders.
10. `frames/ad-390-sheet.png`: phone, clipped hand-off and detail text.
11. `frames/aa-approve-end.png`: the strongest frame in the family (Slack + QuickBooks).
12. `frames/wa-1440-pan.png`: the whole-stage slide transition dragging the outgoing inspector across the canvas.

Scripts used (kept here): `cap.js`, `rec.js`, `fr.sh`, `probe.js`, `rings.js`, `txt.js`, `chk.js`,
`timing.js`, `recseo.js`, `dom.js`. Recordings: `vid/<page>-<width>/rec.webm`. Page text dumps: `text/`.
