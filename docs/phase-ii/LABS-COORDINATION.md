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
