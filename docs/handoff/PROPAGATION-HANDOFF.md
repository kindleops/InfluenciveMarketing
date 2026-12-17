# Propagation handoff (17 Dec 2026)

This note is for the next session continuing the Phase II redesign after an account switch. It contains
no credentials, prices or private material. The founder's private constraints live outside the repository
and still apply. Ask the founder for them if they are not in your context.

## Where things stand

- **Working branch:** `claude/loving-cannon-bhhg8v`. Push only there; no PRs unless asked; no force-push.
- **Branch HEAD at the switch:** ad2f9ee plus this note. tsc and eslint pass on it; the full e2e and cf:build have not been run since the merges.
- **Approved benchmarks**, merged earlier: homepage, `/services/seo`, `/industries/hospitality-luxury`.
- **The founder's instruction after approving them:** "Looks good proceed with all other pages now."
- **Merged and pushed** after independent review:
  1. **Editorial** (`prop/editorial`): guides, playbooks, research, insights, /answers and answer pages, /locations and the 18 market pages, privacy and terms (text verbatim).
  2. **Services build** (`prop/services-build`): /services index, ai-automation, ai-agent-development, workflow-automation, custom-ai-development, web-app-development, frontend-development, backend-development.
  3. **Growth A** (`prop/services-growth-a`): paid-media, local-seo, cro, marketing-analytics, email-marketing.
- **In progress.** These branches are unmerged. They survive the container only if the founder allowed them to be pushed; otherwise their work is lost and must be redone from this note.

| Branch | Pages | State |
|---|---|---|
| `prop/decisions` | 22 service × industry pages, /solutions(+6), /use-cases(+6), /compare(+6), /alternatives(+4) | Round 3 of fixes (after a "pass with fixes" re-review) |
| `prop/services-growth-b` | web-design, social-media, branding, content-marketing, marketing-automation | Round 3 of fixes |
| `prop/company` | build, automate, grow, automations, architect, capabilities, managed-services, intelligence, approach, about, work, work/[slug], start | Round 3 of fixes |
| `prop/industries-a` | ecommerce, b2b-saas, healthcare, professional-services, home-services | Round 2 done; re-review interrupted |
| `prop/industries-b` | fintech, law-firms, real-estate, multi-location, dental-medical-practices, /industries index | Round 2 of fixes |

Branches ending in a `WIP round N` commit stopped mid-round. Read that commit's message to see what is
left.

### Exact state of each unmerged branch at the switch

- **`prop/decisions` @ 36eeb6d**
  - 02aa9f9 holds all round-3 work: built, e2e 140/140, tsc and eslint clean.
  - 36eeb6d is a WIP commit that turns the traditional-marketing-agency opener into a team chat. It has not been built or e2e-tested.
  - Round 3 fixed: distinct closes for paid/CRO/email ecommerce; stock checklists replaced; repeated films split; hero row wraps at 320; phone ads tables end on whole rows; /solutions body links restored (27 hrefs, as on the original); interactive "What we measure" card; a layered window behind each scene; no pill flips; cadence wording removed.
  - Still to do: MP4s and fresh screenshots, an axe pass on the hubs and /solutions, then a final re-review.
  - Weak spots: /services/cro/ecommerce H1 is four lines at 320; Replay still rebuilds from blank.
- **`prop/services-growth-b` @ 6cfb443** (status-only empty commit; the work is in e1d8476)
  - Round 3 fixed: branding bags fit at every width; 01–06 numerals removed; automation has a HubSpot-like frame and an action-card scope; social has a scheduler frame and a Plan/Make/Run board; the social feed is Blender renders (`scripts/render-verdelle.py`); contrast fixes.
  - tsc passes and the build matches HEAD, but e2e, the audits and the MP4s were not run.
  - Next: run the checks, then a final re-review.
- **`prop/company` @ cbbbedc** (WIP; about a third of round 3 is done)
  - Done:
    - /intelligence no longer repeats a question on the second turn (`src/server/consultant/engine.ts` and a domain test);
    - /automations list padding (`.grid[role="list"]`; not browser-checked);
    - ShipScene mark.
  - Not done:
    - /automations theater title, pause button and run log;
    - a staged per-pillar lower piece for Build, Grow and Automate, plus About's audience list and Approach's principles (the big must);
    - all the `should` items from the company re-review (commitment phrases, "concept" once, labeled, stepper numbers, work leads, breadcrumb consistency, pillar H1 keywords, beat holds, the /work image).
  - Nothing has been checked on cbbbedc, not even tsc.
- **`prop/industries-a` @ 6275562**
  - Round 2 is complete:
    - own offer line per page (same `offer.hint` and `ambient` interface as industries-b);
    - Blender renders on home services;
    - fixes at 320;
    - an interactive professional-services client file;
    - names renamed;
    - no dropped links.
  - The re-review finished: all five pages pass with fixes (professional services moved up from send back). Hospitality is unchanged. The internal links are complete, JS-off first frames are complete, and the healthcare paid-media scene correctly defers to the privacy officer. Remaining musts for round 3:
    1. Home services: re-render the van to hospitality's level (materials, light, real sky, depth of field), or crop to the door decal and the yard sign.
    2. Healthcare: replace three crude images: the flat blue Social post photo, the skeleton-line referral fax and the black-slab recall phone.
    3. Phone clipping at 320–430:
       - Ecommerce Conversion title ("shippir");
       - Healthcare holiday-hours grid ("Publishe");
       - Home-services first button at 320;
       - SaaS importer header ("Pemberli").
    4. Professional services, phone: the "Proposal sent · 3" column is empty.
    5. Professional services: the tour disagrees with the client file.
       - Kickoff is Mar 18 in the tour and Feb 4 in the file.
       - The first meeting is Apr 13 in the tour and Jan 19 in the file.
       - One article appears under two titles.
  - Shoulds:
    - cross-fades pass through a near-empty stage;
    - "Job #48127" and "Order Q-20417" are still decorative IDs;
    - the home-services wireframe phones and call transcript need work;
    - the shared blurred hero backdrop is still in use.
  - The builder also renamed "Ashgrove Lyle" to "Dunstrel" in `src/components/industry/worlds/ProfessionalWorld.tsx`.
- **`prop/industries-b` @ d7f5f20**
  - The builder reports every round-2 must and should is complete:
    - /industries index lower page rebuilt;
    - first frames complete;
    - /locations and research links restored;
    - rendered listing and pool imagery, with no animated pool background;
    - H1s of about 8 words;
    - the casing helper fixed;
    - names renamed.
  - Hospitality is pixel-identical. tsc is clean and the build matches HEAD.
  - The e2e run was stopped at about 102 of 158 tests. Its own family tests had all passed by then.
  - Still to do: the no-neon check, screenshots and MP4s, then the re-review.
  - It shares `offer.hint` and `ambient` with industries-a, byte-identical.
  - After merging both industry branches, add one line per industries-a hub to `atlas/registry.ts` so the /industries index map lists them.

Expect merge conflicts only in `e2e/seo.spec.ts` (`NO_BREADCRUMB_ROW`: keep the union) and
`e2e/demos.spec.ts` (`PAGES`: drop every route that moved to a family spec).

## Process for each family

1. **Build.** A builder works in its own worktree from the branch and follows `docs/handoff/briefs/propagate.md`.
2. **Review.** An independent reviewer reads `briefs/reviewer.md` and `briefs/rereview.md`. The reviewer serves the branch's production build on its own port, judges against the benchmarks and the originals, and writes REVIEW.md.
3. **Fix.** Send the `must` items, plus the cheap `should` items, back to the builder. Repeat until the verdict is "pass with fixes" with only small items left.
4. **Show the founder.** Send desktop (1440) and phone (390) MP4 recordings before merging. Use libx264, yuv420p, crf 22, `+faststart`.
5. **Merge.** Merge `--no-ff` into the working branch, run tsc and eslint, and push.

## Rules every builder and reviewer applied

- **Governing directives:** `docs/handoff/PHASE-II-DIRECTIVE.md` sections J, K, L and M. L and M win.
  - Cinematic, dimensional motion; realistic, expensive interfaces of real platforms; several things happening at once.
  - No neon, glow, text-shadow or blur glow.
  - US spelling and the US market. Every service is applied to every industry.
- **One demonstration per page.**
  - Its first frame is complete and rendered on the server.
  - Reduced motion shows the finished act.
  - Each act fits phones at 320–430 with nothing clipped.
  - Tap targets are 44px or larger; text is 12px or larger; waiting and dimmed text keeps 4.5:1 contrast.
- **Length and headline:** about 6.5–8 phone screens at 390, 9 at most. H1 of 8 words or fewer, two lines at 1440, with the demo above the 900px fold.
- **Truthfulness.**
  - No fabricated metrics, clients, testimonials, prices, percentages, "Nx" or guarantees.
  - No cadence or timeline promises ("weekly", "monthly", response times, durations).
  - No real people's names.
  - Never write the brand name as a literal; use `brand.name`.
- **Invented business names** must be unique site-wide: the first five letters must differ from every other name. Web-search each one. The registry is `docs/handoff/briefs/names.md`.
- **SEO must not regress.** Titles, meta, canonical, H1, JSON-LD and internal links are diffed against the original pages. The industry hubs and /solutions had to restore dropped links.
- **Shared files** change only additively and opt-in, and the benchmarks must render unchanged. Do not edit `src/components/stage3/`.

## After all families are merged

1. **Central copy fixes** (I said I would do these at merge):
   - Remove "weekly budget pacing" from `src/content/commercial/services.ts`. It reaches the paid-media meta description and JSON-LD.
   - In `src/config/navigation.ts`: "labelled" → "labeled", and soften "Monitored, maintained, improved every month".
2. **Full verification:**
   - `npx next typegen && npx tsc --noEmit`.
   - `npx eslint . --ignore-pattern '.claude/**'`.
   - Domain tests on SQLite and Postgres (`node scripts/test-domain.mjs`, then again with `TEST_DATABASE_URL`).
   - Full e2e on both databases.
   - `npm run cf:build`.
3. **Flaky timing tests to settle on the combined build, at low machine load:**
   - paid-media "week change" and "close lays the round's proofs" (that spec was rewritten by growth A);
   - seo-flagship "film … three acts" and its phone first-screen tests;
   - site.spec homepage flows "centred ≤2px" and axe;
   - lifecycle.
   All failed intermittently under a load average of 50–70 from parallel agents. None was shown to fail on a quiet machine.

## Decisions waiting on the founder

- **"Improved every month" in the menus.** It is in `src/components/stage3/nav/data.ts` (a protected folder) and `src/config/navigation.ts`; "improved monthly" also appears in `src/content/architect.ts`. May these be softened, including one wording edit in stage3?
- **/solutions "Starts with a paid assessment".** It is carried over from the original. Keep it?
- **Staffing promises inherited from approved pages:** "A senior person reads every brief" (hospitality hub) and the close "We reply with a first view…" (reading pages).
- **Earlier open items:** the header Ask orb and chat launcher glow; "Start a Project" casing; the footer Industries list omitting Hospitality; enabling SEO_LIVE_CHECK (needs an edge rate rule or Turnstile first).
- **Launch:** no deployment, DNS change, purchase or paid API spend without explicit founder approval. Cloudflare via OpenNext (`npm run cf:build`); never Vercel.

## Environment notes

- **Playwright:** launch Chromium with `executablePath: '/opt/pw-browsers/chromium'`. Use `localhost`, not 127.0.0.1.
- **Blender:** `pip install bpy` in a venv works. It was used for the hospitality, cabin and home-services renders.
- **e2e prerequisites:** `.next/COMMIT` must equal HEAD, and delete `.data/e2e.sqlite*` before a run.
- **Parallel agents:** never use `pkill` or pattern kills. Stop only the PIDs you started.
