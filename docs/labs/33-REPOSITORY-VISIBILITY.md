# 33 · Repository visibility: making the repository private (founder action)

Prepared 15 Dec 2026 in response to the founder decision "the intended direction is private
repository visibility". Only the repository owner can change visibility; nothing here has been
changed.

## 1. Facts checked on 15 Dec 2026

Read through the GitHub API and the repository itself:

| Item | Value |
|---|---|
| Repository | `kindleops/InfluenciveMarketing`, owned by a personal account (not an organisation) |
| Visibility | public |
| Forks | 0 |
| Stars, watchers | 0, 0 |
| GitHub Pages | off |
| Wiki | enabled (no use found in the repository docs) |
| Licence file | none detected by GitHub |
| GitHub Actions workflows | none on `main`, `claude/exciting-planck-3g6req` or `claude/ascervon-labs` |
| Branch protection, webhooks | not readable with this session's access; the owner checks them in Settings |

## 2. What depends on the repository being public

| Dependency | Where | Effect of going private | Action |
|---|---|---|---|
| Cloudflare Workers Builds (planned) | `docs/phase-vi/DEPLOY-CLOUDFLARE.md` step 3 imports this repository | Cloudflare's GitHub app can read a private repository only if its installation is granted access to it | Before switching, open GitHub → Settings → Applications → Cloudflare Workers and Pages, and confirm this repository is in its list (or "All repositories"). If Workers Builds was never connected, nothing to do. |
| Vercel (older runbook) | `docs/phase-iv/RUNBOOK.md` step 2 | Same as above for the Vercel app. The Phase II handoff says deployment never goes through Vercel, so this is only relevant if a Vercel project was created earlier. | Check GitHub → Settings → Applications for a Vercel installation. Remove it if unused. |
| Claude GitHub app (these sessions) | session access | Works for private repositories it is installed on | Confirm the Claude app's installation includes this repository (it does today; keep it). |
| Clone command for a local run | `docs/phase-x/CONSULTANT-ACTIVATION.md` (anonymous `git clone https://…`) | Anonymous clones stop working | Clone while signed in (GitHub CLI `gh auth login`, or a credential helper). Update that runbook line when the change is made. |
| Labs distribution | `docs/labs/13-DISTRIBUTION.md` plans a separate, dedicated public repository for released components | None: that plan never relied on this repository being public | Keep it that way. Publish released MIT components from a new, separate repository that contains only approved release files. Never make this repository public again to distribute Labs. |
| Raw GitHub links in docs | Only to other projects' licence files (IBM Plex, Google Fonts) | None | None |
| Security features | Secret scanning and push protection are free on public repositories; on private repositories of a personal account they may need a paid GitHub plan | Possible loss of automatic secret scanning | Check Settings → Code security after switching; see section 4. |
| Plan-gated features | Branch protection rules, rulesets, wikis and Pages on private repositories need a paid GitHub plan on personal accounts (GitHub's published plan terms; confirm on the settings page) | Any protection rules on `main` stop being enforced on the free plan | Check Settings → Branches before switching. If rules exist and matter, decide whether a paid plan is needed. |

**Phase II's answer (15 Dec).** The Phase II owner confirmed that nothing on their side relies
on the repository being public: no GitHub deployments and no Actions workflows. Their session
also cannot read the webhooks or Pages settings, so neither session can confirm whether
Cloudflare Workers Builds or Vercel was ever connected. Their handoff says there are no
Workers Builds and that deploys run only from the founder's machine. The code keeps legacy
Vercel support (`VERCEL_ENV`, an `x-vercel` bypass header in `e2e/global-setup.ts`), but there
is no evidence a Vercel project was connected. **The founder's check of the GitHub app
installations and the Cloudflare dashboard (section 4, step 1) is therefore the one remaining
verification before switching.**

No Labs code depends on public GitHub URLs: Labs static files are served by the gated route
`/preview/labs/files/[...path]`, and the shadcn registry JSON lives in `labs-static/r/`.

## 3. What going private does not fix

- Anything already copied stays copied: clones, search-engine caches and archives made while
  the repository was public. GitHub reports 0 forks today.
- History is unchanged. Every past commit stays readable to everyone who keeps access.
- Collaborators and installed apps keep their access until removed.

## 4. The founder action, step by step

1. **Before.** In GitHub → Settings → Applications → Installed GitHub Apps, check which apps
   can read this repository (Claude, Cloudflare Workers and Pages, Vercel). Remove any that are
   not used. Note any rules under the repository's Settings → Branches.
2. **Switch.** Repository → Settings → General → Danger Zone → Change repository visibility →
   Make private. GitHub asks you to confirm by typing the repository name.
3. **After.**
   - Confirm a Claude session can still fetch the branches (any new session does this on start).
   - If Workers Builds is connected, trigger nothing; just confirm the repository still shows
     as connected in the Cloudflare dashboard. No deploy is needed or authorised.
   - Settings → Code security: turn on what the plan allows (Dependabot alerts at least).
   - Tell the Labs and Phase II sessions, so docs that say "public" can be updated
     (`HANDOFF.md`, `15-VERIFICATION.md`, the Phase II `CURRENT-STATE.md`).

## 5. Recommendation

Make the repository private now. Nothing in the Labs or Phase II work depends on it being
public, there are no forks, and the only deployment integration (Cloudflare Workers Builds)
keeps working once its GitHub app has access. Keep the "nothing confidential in the
repository" rule after the switch: private visibility reduces exposure, it does not make the
repository a place for secrets.
