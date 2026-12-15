# Homepage: evolution, not replacement

Directive: "Phase II Creative Direction Correction".

## Decision

The existing homepage is the authoritative creative foundation:
- the original section sequence;
- the original hero ("AI that does the work. Software that holds it together.") with its three live software panes;
- live interfaces, optical glass, spatial depth and motion;
- the BUILD, AUTOMATE and GROW architecture.

Phase II refines it. It does not replace it.

- **Live site:** `/` (`src/app/(site)/page.tsx`, `src/components/home/*`) is the original implementation. It is not modified by Phase II preview work.
- **Phase II refinement:** `/preview/home` (`src/components/stage3/home2/*`, Hero A) is where the refinement happens.
- **Alternative hero concepts:** they are kept privately for possible future use and are not on the homepage:
  - `/preview/home/hero/b`, `/preview/home/hero/c`;
  - `/preview/home/concept/{a,b,c}`, retired from the build in Wave 1 and kept in git history (restore from 8ee4138: `src/app/preview/home/concept`, `src/components/stage3/concepts`, `public/stage3/concepts`).
- **Superseded storyboard:** the nine-chapter restructure in [HOMEPAGE-STORYBOARD.md](HOMEPAGE-STORYBOARD.md) is superseded. Its craft notes (distinct product identities, populated opening frames, typography) still apply. Its section merges and reordering do not.

## Restoration path

- The baseline for every refinement is commit `d9c89b6`. The home2 tree is unchanged there since `d5ea8ed`.
- To restore any part: `git checkout d9c89b6 -- src/components/stage3/home2/<path>`.
- Each section is refined and committed separately, so any single refinement can be reverted on its own.

## Regression protection

For each section:
1. Before/after screenshots at 1440×900 and 390×844, and before/after recordings.
2. Every function is kept: beats, scenarios, controls, synchronisation, inspection, and the reduced-motion still.
3. A refinement that is less impressive, less alive or less sophisticated than the original is rejected and reverted.
4. An independent creative review compares before against after.

## Distinct product identities

Each example interface is redesigned as its own fictional product. It gets its own:
- information architecture;
- typography;
- hierarchy;
- layout;
- controls;
- data presentation;
- interaction model.

| Interface | Product |
|---|---|
| Hero panes | Component and architecture studio · agent console · demand instrument |
| Illustrative Runs | Intelligence operations environment |
| Route fork | Visual workflow builder |
| Flows in Motion | One separate client product per step |
| Pillars | Client portal · inbox triage tool · search-demand console |
| Teams | Department agent roster |
| Integrations | Sync-health monitor |
| Engineering | Premium sample app · blueprint back end · CI instrument |
| Transformation | Client portal |
| Tuesday | Observability and incident product |
| Safeguards | Six precision instruments, one family |

## What landed

Each row is a separate commit (or pair), so any section can be reverted alone with the restoration command above.

| Section | Commits | What changed | Kept |
|---|---|---|---|
| Hero | `d444bfe`, `602914b` | Glass slabs with edges, rim, specular sweep, floor reflections; three distinct products that open populated; small weighted camera move; clickable step segments. Headline line 2 keeps the original heavy weight and metallic gradient. | Every beat, transport, step labels, reduced-motion still |
| Runs | `199416e`, `c5454f9` | "Operations" console: outcome first, agents with presence, permission boundary with the approver as a gate, independent verifier, labelled and timed stages, inspector drawer | All four scenarios, stepping, expanded view, record |
| Pillars, Teams, Integrations | `eed45b8`, `27102c2` | Halden Portal, Sorter and Tideline as one aligned triptych; Roster with three card forms per department; Relay sync monitor | Every beat and tab |
| Route fork | `23681c3`, `d57154e` | Light workflow builder with properties rail, run timeline, rulers, choreographed decision | All four scenarios, keyboard control |
| Flows in Motion | `ede15b1`, `cfcbcbe` | A fictional client system per step, named for the real tool it is built on; visible payload hand-off | Every flow, step, retry, sign-off, run log |
| Engineering | `0725d0a`, `de57f7d` | Hotel front-desk sample app that opens finished and rewinds; blueprint back end with depth and five live panes; CI timing chart | All beats, theme toggle |
| Transformation, Tuesday, Safeguards | `7dae072`, `828d45a`, `f66f297`, `e062d7f` | Refined portal and scrubber; observability product with real time series and an incident timeline; six instruments in one anodised family | Every beat and control |
| Headings and close | `7995a62`, `6fa8253` | Numbered chapters, scroll-linked reveal; "What do you need help with?" carries the choice into the project intake | Original heavy headline voice |

## Independent review

An independent reviewer compared production builds of `d9c89b6` and the refined page section by section. Findings that made a section less impressive than the original were all fixed in the second commit of each row above:

- the back end had collapsed five live panes into tabs;
- Flows in Motion paired invented product names with real tool logos;
- the lighter second headline line lost the original's punch;
- Teams cards were still one template, and one stayed empty;
- hero pane text was too small;
- run stages lost their labels.

## Performance

Production build, 1440×900, 4× CPU throttling, each section in view for 8 s. Figures are total blocking time / longest task in milliseconds.

| Section | Original `d9c89b6` | Refined, first pass | Refined, final (one run) |
|---|---|---|---|
| Flows in Motion | 7–69 / 57–72 | 317–422 / 106–128 | 0 / 0 |
| Engineering | 12–58 / 62–90 | 140–293 / 101–109 | 16 / 66 |

Other sections were comparable before and after, within run-to-run noise: single runs of either version ranged from 0 to several hundred milliseconds of blocking. Load-time blocking in the first 8 s is about the same before and after (roughly 300 ms at 4× CPU).
