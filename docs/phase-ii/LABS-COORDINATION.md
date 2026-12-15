# Labs coordination: the Phase II owner's positions (15 Dec 2026)

Directive: F-15D-APPROVE §06, "Coordinate all outstanding Labs decisions with the Phase II
owner. Protect unpublished Labs assets from public access." Source of the open decisions:
`docs/labs/HANDOFF.md` §7 on `claude/ascervon-labs` (614660b). Labs code stays on its
branch; nothing here changes it. Items marked **Founder** need the founder's decision; the
rest are within the Phase II owner's remit and are recorded as decided.

| # | Labs decision | Phase II owner's position | Who decides |
|---|---|---|---|
| 1 | Private-surface security fix | **Done.** Committed on the Phase II branch as c549b66, after independent review, with regression coverage. The Labs patch drafted for the same issue is superseded. | Done |
| 2 | Scrub one sentence from commit 6bba061 (force-push) | Recommend **leaving it**. The fix is now public in c549b66, so the sentence discloses nothing that is not already in the fixed code. A force-push would rewrite a shared branch for no remaining benefit. | Founder |
| 3 | Fenwright or Fenholm | No Phase II dependency. The name research rates Fenwright medium risk. | Founder |
| 4 | Composer in the Founding Collection as an experimental beta | **Agree**, labelled "experimental beta" everywhere it appears, with its known limits stated on its page. | Founder (Phase II has no objection) |
| 5 | Infrastructure patches 01 to 09 | **Reviewed (read only); apply after Wave 0 of the site refinement lands**, because they touch the same files (site chrome, landing template, Stage 3 navigation, the 404 page). Order: 01, 02, 03 (static public site and its build guard), 04 and 06 (intent prefetch, rebased onto the refined landing template), 07 (now the relevant chrome patch, because the Stage 3 navigation becomes the site's), 09 (images). 05 targets the old header and becomes obsolete. 08 (exclude previews from production builds) at the Labs merge. Each is verified with the full suite before commit. | Phase II owner |
| 6 | D4: where Labs sits in the navigation | **Agree with Labs' recommendation:** a Labs group under Research, no new top-level item. The Stage 3 navigation is becoming the site's navigation, so the entry is added there when Labs is approved for release, not before. | Phase II owner |
| 7 | Counsel: the kit licence and the IBM Plex Mono reserved font name | Needs counsel. Labs' `COUNSEL-BRIEF.md` is the brief. | Founder |
| 8 | Repository visibility | **Recommend making the repository private before any further Labs work.** Labs' production builds already exclude its routes and files, but its source, kit ZIPs, fonts and films are readable by anyone on GitHub today, because the repository is public. Making it private is the only change that protects unpublished Labs assets at rest. On 15 Dec the repository had no forks and no stars. | Founder |
| 9 | Real-device testing | Pending; it needs real devices, Safari, two GPUs and a screen reader. It is not possible in a cloud session. | Founder (arrange devices) |

## Conflict with the commerce plan
Labs' approved commercial rules forbid email gates on free resources and defer Academy and
memberships (Labs doc 21, D9). The founder's 15 Dec directive asks for email-gated downloads
and professional education. `docs/phase-ii/COMMERCE-ECOSYSTEM.md` §6.1 proposes a
reconciliation: Labs' free code stays ungated; capture applies only to a separate class of
downloadable documents and kits; Academy moves to Phase 4. **Founder.**

## Branch rules (unchanged)
Labs writes only to `claude/ascervon-labs`; Phase II writes only to its own branch. Phase II
merges first, then Labs. No Labs code enters `main` or a public registry until the founder
approves publication and licensing (F-14D-P2A §09).

## Commerce foundation: who builds it (15 Dec, evening)

The founder's directive F-18D to Labs (recorded on `claude/ascervon-labs` as
`docs/labs/DIRECTIVE-F18.md`, commit c46bc4e) asks Labs to implement one identity, catalogue
and entitlement system in test mode, reusing shared infrastructure. That is phases 0 to 2 of
`COMMERCE-ECOSYSTEM.md`. Agreed with the Labs session:

- **Labs builds phases 0 to 2 of this design** on `claude/ascervon-labs`, as reviewable
  commits. The Phase II owner reviews every commit, may veto schema names, and integrates on
  `claude/festive-cerf-uiau60` only after review, Phase II first.
- **Security boundaries, each with failing tests on SQLite and Postgres:** a `customer` never
  passes `requireStaff`, `requirePortal` or `requireClient`; self-signup creates `customer`
  only; entitlements are written only by verified webhooks and staff tools; `/account`
  metadata runs its guard first (the c549b66 rule, extended in
  `tests/domain/private-metadata.cjs`); webhook signatures are checked on the raw body, with
  replay and tamper tests.
- **Money and messaging:** test mode with a local simulated Stripe; no keys, no live calls; no
  price amounts in code, fixtures, seeds or docs; marketing sending off behind the three locks
  (COMMERCE-ECOSYSTEM §7).
- **Shared files** (`next.config.ts`, `src/proxy.ts`, the root layout, `(site)`, `package.json`)
  change only through a patch to the Phase II owner. Turnstile and CSP changes stay deferred.
- **Schema** (Labs doc 40, 273b23a): migrations 0010 to 0013. The SQLite rebuild that widens
  `users.kind` uses a runner flag that turns foreign keys off for that migration only, checks
  `foreign_key_check` inside the transaction and restores them in `finally`, with tests that
  existing users, sessions and memberships survive unchanged. `email_tokens` stores hashes,
  expiries and single use. `companies.origin` keeps self-serve buyers out of CRM lists.
  `invoices.order_id` joins the one ledger: an invoice has exactly one source.
