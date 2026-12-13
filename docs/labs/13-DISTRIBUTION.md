# 13 · Distribution plan for each release

Status: implementation-ready plan (F-13D-LABS §09). It is applied to each collection when that
collection is released. **Every outward step needs the founder's authorisation at the time.**
That covers posting, publishing a repository, submitting to a directory, emailing and
uploading videos. Nothing is automated, and nothing is posted on anyone's behalf without
approval.

## 1. The release kit (prepared for every collection)

| Asset | Made from | Owner of the "go" |
|---|---|---|
| Resource pages, each indexable with structured data and a tutorial | The Labs build | Founder authorises the deploy |
| Release notes at `/labs/releases/<collection>` and an RSS entry | The catalogue (`catalog.generated.json`) | Same deploy |
| Registry items at `/labs/r/*.json` and the index | `scripts/labs-registry.mjs` | Same deploy |
| Distribution repository release (tagged) | The sanitised export (section 3) | Founder authorises each release |
| Recordings: 10 to 30 seconds per component, playground and tool | Playwright recordings from the verification app, with captions | Founder approves before any upload |
| Social stills (1200 by 630) | Captures of the resources themselves | Founder approves |
| Launch write-up: what the collection is and how it was made | Written per release | Founder approves |
| Community posts, one per channel, written for that channel's rules | Doc 04 §5 | Founder approves each post |

## 2. Channels and how each is used

| Channel | What goes there | Rules we follow |
|---|---|---|
| **Search** | One indexable page per resource; `SoftwareSourceCode`, `WebApplication` and `CreativeWork` structured data; sitemap and RSS; Markdown twins and `llms.txt` for assistants | No doorway pages, no keyword filler, and configuration variants canonicalise to the base page (doc 08) |
| **shadcn registry discovery** | Namespace `@ascervon`. Optionally a directory listing by pull request once the registry is stable (it must be public, flat, with no content inlined in the index) | Listing is an outward action: founder authorisation |
| **GitHub** | The dedicated distribution repository (section 3); tagged releases with the same notes as `/labs/releases`; issues for bugs | No star requests. No mirroring of the commercial app. |
| **Shareable configurations** | Every demo, tool and playground keeps its state in the URL, so a shared link opens exactly what was made | No tracking parameters added to shared links |
| **Social demonstrations** | The recordings and stills above, on the founder's channels | Posted by the founder or with approval; no automation |
| **Tutorials** | One per resource, on its page (D9); later collected into the Academy | Written by us, with the method and sources stated |
| **Developer communities** | Show HN for a substantial release; r/webdev, r/reactjs and r/Frontend only where a resource answers a real question; design communities for kits (labelled fictional) | Read and follow each community's self-promotion rules first; one post per release per community at most; reply as a participant |
| **Release announcements** | `/labs/releases`, RSS, and the founder's channels | Same approvals |
| **Community submissions** | Later (collection C3 or after): pull requests to the distribution repository with a DCO sign-off | Reviewed against the licensing framework (doc 07) |
| **Optional release notifications** | RSS now. Email only after the planned email infrastructure exists, with consent and one-click unsubscribe. | No email is ever required to get a resource |

## 3. The sanitised distribution repository (D5)

- A **separate, dedicated** repository (for example `ascervon/labs`). It is created only with
  authorisation. It is never a mirror of this application.
- Its content is **generated** by an export script (to be written in C0's launch preparation)
  that copies an allowlist only:
  - `src/labs/ui/**` (shipped files, not `example.tsx`);
  - `src/labs/lib/**`;
  - the generated registry JSON;
  - the packaged example websites;
  - licences, README and changelog.
- **Before every publication:**
  1. the export runs into an empty directory;
  2. a secret scanner and a denylist check run over every file (no `.env*`, no keys, no
     internal hostnames, no `src/server`, no `docs/handoff`, no private desk material);
  3. `npm pack --dry-run` style listing, or a `git ls-files` listing, is reviewed by a person;
  4. licence headers are checked;
  5. the founder approves the listing.
- No CI with secrets. No GitHub Actions that deploy anything.

## 4. Measurement, kept honest (D6)

| Event | Counted as | Never presented as |
|---|---|---|
| Page view | Aggregate page views (cookieless analytics) | Users or people |
| Copy (source, install command) | A copy event | An installation |
| Download (ZIP, tokens, PNG) | A download event | A user |
| Registry request (`/labs/r/<slug>.json`) | A registry request | **A verified successful installation** |
| Inquiry with a Labs source | A qualified commercial conversation, when the existing qualification logic says so | Revenue |

Counts are shown publicly only if they are measured and labelled with exactly what they
measure. Until then, Labs shows no numbers. The founder receives a private monthly report.

## 5. Per-collection checklist

Before asking for authorisation to release a collection:

1. Verification complete (doc 15) in Chromium, Firefox and WebKit.
2. Independent reviews recorded.
3. Release notes, recordings, stills and write-up drafted.
4. Community posts drafted per channel, each with that channel's rules quoted.
5. Distribution repository export reviewed.
6. Structured data validated. Sitemap and RSS entries generated.
7. Analytics events tested locally, with no identifiers sent.
