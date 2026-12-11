# AGNTEI commercial department — specification

Status: **specification only**. Nothing here runs autonomously. AGNTEI still
has no hosted, authenticated assignment interface (`AGNTEI_MISSING` in
`src/server/workforce.ts`), so every role below is performed by people using
the same systems, and agents may only be introduced role by role once the
prerequisites at the end are met.

## Principle

Agents sell a **specific system to an identifiable business problem**, with
evidence, never a generic agency pitch. Every claim an agent makes must come
from the capability catalog; every message is a draft until a person sends it.

## The catalog agents work from

`GET /api/workspace/capabilities` (staff session; JSON, built in
`src/server/next/capabilities.ts`). For every service, business system and
managed service it gives: the problem it solves, what qualifies and
disqualifies a buyer, deliverables, the demonstrations and published work
that may be cited, how it is engaged, readiness (available, by arrangement,
in development), and pricing authority (method, whether approved, which
roles may quote inside an approved range). Price ranges appear only once a
founder or executive has approved them. The catalog also carries the
authority rules below, so a client cannot be built that omits them.

## Roles

| Role | Does | Reads | Writes | Never |
| --- | --- | --- | --- | --- |
| Market researcher | Maps a segment: who buys, what they struggle with, which systems fit | Catalog, public sources | Segment brief | Buy or scrape personal data |
| Prospect researcher | Finds companies in a segment with a visible problem a system solves | Public websites, public records of companies | Prospect with evidence (`createProspect`, source `research`) | Contact anyone |
| Website assessor | Runs the existing site audit on a prospect's public site | Public pages | Findings attached to the prospect | Log in, submit forms, load test |
| Opportunity analyst | Matches findings to one system: technical, SEO, automation | Audit, catalog | A one-page "why this system" brief citing evidence | Invent metrics or results |
| Qualification agent | Scores inbound and researched leads against the catalog's criteria | CRM, brief | Qualification on the opportunity | Change stage past "qualified" |
| Outreach drafter | Writes one personal message per prospect from the brief | Brief, catalog | Draft on the timeline | Send, schedule or follow up automatically |
| Scheduler | Proposes times for a discovery call | Approved calendar link | Draft reply with the link | Book on someone's behalf without consent |
| Proposal preparer | Drafts a proposal from the brief and catalog | Catalog, policies | Proposal draft | Price outside approved ranges; submit |
| Account manager | Watches delivered accounts for risks and renewals | Projects, managed services | Notes and tasks | Promise changes or credits |
| Project coordinator | Keeps tasks, approvals and reports moving | Projects | Tasks, reminders for staff | Message clients directly |

## Authority (enforced by existing systems)

- **Outbound:** `draft_only` in the policy engine (`src/server/policy.ts`) —
  agents draft, a person sends. No sequences, no automated follow-up.
- **Pricing:** only approved commercial policies, only by delegate roles,
  enforced at proposal submission (`commercialReview` in `src/server/catalog.ts`).
- **Commitments:** no timelines, discounts, guarantees, contracts or results.
- **Evidence:** cite only demonstrations and published work in the catalog;
  never name a client.
- **Data:** public business information only; no purchased lists, no scraped
  personal data, no contact without a lawful basis; honour opt-outs.

## Flow (all existing infrastructure)

Segment brief → prospect with evidence → site audit → "why this system"
brief → qualification → outreach draft → **person reviews and sends** →
reply → discovery booking (approved calendar link) → CRM opportunity →
proposal draft → **person approves** → agreement → onboarding → client
workspace → delivery → managed service.

## Measures

Per role: drafts accepted without edits, drafts rejected and why, time from
prospect to first human-approved message, qualified opportunities per
segment, and complaints or opt-outs (target: none). Never measured on volume
sent.

## Prerequisites before any agent runs a role

1. AGNTEI provides a hosted, authenticated interface with scoped machine
   credentials, idempotent assignments and signed status webhooks.
2. A machine credential scoped to read the catalog and write drafts only.
3. An approved communications policy (who may be contacted, how, how often,
   opt-out handling) and the lawful basis per market.
4. Approved pricing policies, if agents are to mention price at all.
5. A pilot: one role, one segment, every output reviewed, for a defined period.
