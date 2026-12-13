# 12 · Roadmap: independently releasable collections

Status: revised after the founder's decisions (F-13D-LABS; see `DECISIONS.md`). This
replaces the single "release 1" plan. Labs now ships as **collections**. Each one can launch
on its own once it has passed verification and the founder has authorised it. No collection
waits for another division to finish.

Durations are **estimates** of focused build time, not calendar promises. The Phase II
flagships keep priority wherever the two compete.

## 1. What makes a collection releasable

A collection may be put forward for launch when all of the following hold:

1. Every item passes the quality gates (doc 05 §8), including a **local registry install
   into a clean app** (doc 15).
2. Every item has a resource page, a tutorial (D9) and a distribution plan (doc 13).
3. Reviews are complete: an independent creative review, an engineering review and an
   accessibility review, each recorded.
4. Browser evidence exists: Chromium, Firefox and WebKit captures, screen recordings, and
   accessibility and performance measurements.
5. Licences and assets are verified (D2, D3). Fictional names have been checked (D12).
6. The founder approves the collection, and separately authorises its deployment.

The Labs shell (homepage, navigation, catalogue, page template) ships with the first
collection and grows with each later one.

## 2. The collections

| Collection | Contents | Depends on | Estimate |
|---|---|---|---|
| **C0 · Founding Collection** | The Labs homepage and catalogue; 10 components; 2 brand kits (Fenwright, Halvarre); 3 tools; 1 playground; 1 complete example website (Fenwright) | Nothing outside Labs | 4 to 6 weeks of focused work (this branch starts it) |
| **C1 · Glass and light** | Refraction lens, black chrome type, spectral edge, liquid glass generator (T4), procedural backgrounds playground | GPU runtime from C0 | 2 to 3 weeks |
| **C2 · Intelligence** | Orchestration graph, eval ledger, tool execution, workflow builder, redaction field, operational intelligence panel | Run log and trace from C0 | 3 weeks |
| **C3 · Application essentials** | Advanced table, filtering system, date range and scheduling, file upload, complex forms, search interface | Command palette from C0 | 3 to 4 weeks |
| **C4 · Media and type tools** | Batch image compressor (WASM, D7, after security verification), type scale and pairing, gradient studio, scope planner (D10) | Exporters from C0 | 2 to 3 weeks |
| **C5 · Commerce and sections** | Product gallery, configurator, cart and checkout, pricing section, account; heroes, footers, editorial, portfolio, service and contact sections | Components from C0 to C3 | 3 to 4 weeks |
| **C6 · Brand Studio** | The interactive studio (doc 10 §1); kits K1, K2 and K4; the Halvarre example website | Palette tool and kits from C0 | 3 to 4 weeks |
| **S · Signature releases** | Silk field, monolith scroll stage, glass workforce | Each flagship **and** its asset rights approved (D11) | Per item |
| **A · Tutorials** | One tutorial per resource, released with it (D9). The full Academy platform is deferred. | Continuous | Continuous |

After C0, the order is flexible: any collection whose dependencies have shipped can go next.
The recommended order is C1, C4, C2, C3, C6, C5, which alternates reach (glass, tools) with
depth (intelligence, application essentials).

## 3. Why these ten components found Labs

The criteria: originality, demonstrable usefulness, distribution potential, coverage of
both audiences (creative developers and application developers), and whether Labs itself
uses the component (dogfooding).

| # | Component | Family | Why it is in the founding ten |
|---|---|---|---|
| 1 | Width-axis headline | Motion, type | Already proven; uses the typeface's own axes, which no library we studied does |
| 2 | Optical glass | Cinematic | The most discussed visual trend, done with honest fallbacks and enforced contrast |
| 3 | Caustic field | Cinematic, procedural | A shareable background that is original, light and documented |
| 4 | Command palette | Functional | Every application developer needs one. Labs search uses it. |
| 5 | Mega-menu | Functional, navigation | Labs navigation uses it (D4). Premium navigation is a common need. |
| 6 | Wipe comparator | Functional, media | Useful everywhere. The image tools and kit previews use it. |
| 7 | Approval gate | Intelligence, functional | Safe confirmation for consequential actions; uncommon and useful |
| 8 | Agent run log | Intelligence | Streaming tool calls, citations and approvals, built to be accessible |
| 9 | Citation answer | Intelligence | Footnoted answers, well suited to AEO-era interfaces |
| 10 | Trace waterfall | Engineering | A credible engineering interface, rare in free libraries |

## 4. The three founding tools and the playground

| Item | Why now | Why the alternatives wait |
|---|---|---|
| **OKLCH palette** (T1) | Strongest demand signals (doc 11); it feeds the kits and the studio | none |
| **Easing and spring editor** (T3) | Small, useful and bookmarkable; it feeds the motion components | none |
| **Share-ready head** (T8) | Useful to every site builder; no server needed | none |
| **Optical glass playground** (P1) | Shares the glass renderer; the most shareable experience | Shader studio, kinetic type and procedural backgrounds follow in C1 |
| Image compressor | Moved to C4 | It needs WASM and the D7 security verification. Holding it back keeps C0 releasable sooner. |

## 5. Safe parallel work

Labs code lives in `src/labs/`, `src/content/labs/`, `src/app/preview/labs/`,
`public/labs/` and `scripts/labs-*`. It never imports from `src/components/stage3/`, and the
registry build enforces that. So Labs work cannot conflict with the flagship engagement.
Inside Labs:

| Lane | Can run in parallel because | Shared dependency to finish first |
|---|---|---|
| Components | Each component is a self-contained folder with its own manifest | Runtime (`src/labs/lib`), page template, registry build |
| Tools | Each tool is its own route and module | Exporters, config codec |
| Kits and example website | Content and assets in their own folders | Tokens format (DTCG) |
| Homepage | Reads the catalogue only | Catalogue schema |
| Reviews | Independent reviewers read the built pages and code; they never edit while reviewing | A built preview |

Independent QA is preserved: a lane's author never signs off its own review.

## 6. Implementation sequence (F-13D-LABS §10), with status

| # | Step | Status |
|---|---|---|
| 1 | Update the architecture and decision records | Done: `DECISIONS.md`, docs revised |
| 2 | Reorganise the roadmap into collections | Done: this document |
| 3 | Catalogue and documentation architecture | See doc 15 and `src/content/labs/` |
| 4 | Local registry installation verification | See doc 15 |
| 5 | Flagship Labs homepage | In C0 |
| 6 | Founding Collection components | In C0 |
| 7 | First two brand kits | In C0 |
| 8 | First downloadable example website | In C0 |
| 9 | First three tools | In C0 |
| 10 | First playground | In C0 |
| 11 | Independent creative, engineering and accessibility reviews | In C0 |
| 12 | Browser previews, recordings and a consolidated founder review | In C0 |

The status column records what this branch delivered. The final report gives the detail and
any gaps.
