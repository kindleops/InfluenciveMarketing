# Applying the final identity to Ascervon Labs

The Labs branch (`claude/ascervon-labs`, owned by its own session) still carries the old
apex mark and types "Ascervon Labs" in a font in its header and footers. These patches bring
it onto the approved identity (`brand/GUIDELINES.md`). Nothing here was pushed to the Labs
branch. The result of the steps below (merge plus both patches) is pushed separately as
`prop/labs-identity` (cf54ac2), so it can be fast-forwarded onto Labs once the founder agrees.

Tested on `3a9ecff` (the Labs handoff tip), 17 Dec 2026: the merge is clean, `npm run
typecheck` and ESLint on the changed paths pass, and the header and footers render the drawn
lockup at 1440 and 390 under `next dev` with `STAGE3_PREVIEW=on`.

```bash
git checkout claude/ascervon-labs
git merge --no-ff origin/claude/website-elite-redesign-ser92e   # the identity (clean on 3a9ecff)
git am docs/handoff/labs-identity/0001-*.patch                   # LABS_LOCKUP + Wordmark division="labs"
git am docs/handoff/labs-identity/0002-*.patch                   # header and footers draw the lockup
```

If Labs is integrated into the Phase II line instead, 0001 is already there (commit
`7e2a798` on `claude/loving-cannon-bhhg8v`); apply only 0002 after the merge.

Left as is: the Pro breadcrumb link reads "Ascervon Labs" in running text, which the
guidelines allow.
