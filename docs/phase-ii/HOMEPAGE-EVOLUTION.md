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
  - `/preview/home/concept/{a,b,c}`.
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
