# Intelligence, AGNTEI pathway and portfolio — how they work

Status words used here: **implemented** (code exists), **tested** (an automated
test proves it), **simulated** (example data only), **configured** (needs a
setting or credential), **awaiting approval** (needs a founder decision).

## 1. The solutions consultant

| Part | Where | Status |
| --- | --- | --- |
| Rules engine (understand, recommend, qualify, summarise) | `src/server/consultant/engine.ts` | implemented, tested (`tests/domain/consultant.cjs`, `e2e/consultant.spec.ts`) |
| Public knowledge layer (published services, demos, published work, process, approved pricing only) | `src/server/next/consultant-knowledge.ts` | implemented |
| API | `src/app/api/consultant/route.ts` | implemented, tested |
| Panel (header "Ask", mobile menu), `/intelligence`, "Ask whether it fits" on every demo | `src/components/consultant/*` | implemented, tested |
| Model phrasing | `CONSULTANT_AI=on` + an AI provider | configured — **off** until the founder enables it with a secured key |

**What it will not do.** It does not invent prices, clients, testimonials,
certifications or outcomes. A price is only mentioned from a
`commercial_policies` row whose status is `approved`; there are none today, so
it says pricing follows a short scoped review. It cannot book meetings, send
messages, create charges or make commitments. Nothing leaves the browser until
the visitor continues to the project brief and submits it themselves.

**Controls on the API.** Same-origin only; 32 KB body cap; hidden honeypot;
turns typed, bounded (16 visitor turns, 800 characters, 24 history entries) and
stripped of control characters; 60 requests per visitor per hour (hashed IP);
the model path is additionally capped per day (`CONSULTANT_DAILY_LIMIT`,
default 300) and runs through the metered AI task (monthly application-level
budget reservation, ledger, output checks that reject unknown services).
Responses are `no-store`. The transcript lives in the visitor's
`sessionStorage` only; the server is stateless.

**Prompt injection.** Recommendations come from whole-word matches against the
published catalogue; the visitor's text is never executed as instructions. The
model, when enabled, only rephrases the rules engine's answer and may only name
services that exist; anything else is rejected and the rules reply is used.

## 2. Hand-off and the AGNTEI pathway

Every step reuses an existing system — there is no parallel pipeline.

1. Visitor talks to the consultant (public, stateless).
2. When enough is known, the consultant offers "Continue to the project brief".
3. The summary is carried into the existing intake (`/start`) as a labelled
   consultant summary; the visitor reviews and edits everything.
4. The visitor submits; `/api/inquiry` validates, rate-limits and stores it.
5. CRM: contact, company and opportunity are created; the source is recorded
   as **Solutions consultant** (tested).
6. Qualification and audit run on the existing CRM rules.
7. The outbox event creates a `sales` assignment "Prepare discovery".
8. The workforce adapter decides who executes it:
   - `none` (production default): queued for a person.
   - `test`: labelled adapter for tests.
   - `agntei`: **refuses honestly** — AGNTEI has no hosted, authenticated
     assignment interface yet (see `AGNTEI_MISSING` in `src/server/workforce.ts`).
9. A person reviews, prepares discovery, and replies personally.
10. Proposals, agreements, onboarding and the client portal follow the
    existing lifecycle, with approval gates for anything outbound or binding.
11. Every step is recorded in the activity and audit logs.

Anonymous visitors never reach AGNTEI, internal tools, credentials or
operational infrastructure. The manual path (steps 8–9 with `none`) is the
working fallback today.

## 3. Client workspace (audit against the brief)

Present and tested: projects, approvals with recorded decisions, deliverables,
documents, messages, billing, analytics with an accessible table, team roles
(a viewer cannot approve or see billing), honest empty states, MFA enrolment and
challenge, password recovery that never reveals whether an account exists,
signing out other sessions, strict CSP and `noindex` on private surfaces, tenant
isolation in domain tests.

Not built (recorded, not faked): meeting scheduling (no approved scheduling
integration), a project-aware client assistant (P3 — would use the client's own
data only, behind the same tenant checks).

## 4. Portfolio rules

`src/content/work.ts` holds every entry. Kinds: product, internal build,
engineering showcase, concept, client work. Stages: prototype, in development,
in internal use, deployed (deployed requires checkable evidence).

An entry is published only when:

- it is marked published and has evidence;
- proprietary work has a founder **release approval**;
- every screenshot is from a local run on synthetic data with its redaction
  reviewed.

Unpublished entries have no route, listing, sitemap entry or search result
(`e2e/portfolio.spec.ts`). Project write-ups and screenshots are kept **out of
this repository** while it is public; they are delivered privately for review.
