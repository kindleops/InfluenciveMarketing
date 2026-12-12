# SignPro as the agreements step — integration design

Can SignPro, the founder's own agreement-execution product, back this site's
agreements step through the existing signature-adapter boundary
(`src/server/agreements.ts`, provider `signpro`)? **Yes.** SignPro's public
developer API already exposes everything the boundary needs, and an adapter
now exists here, disabled unless configured, tested against a fake SignPro
server. No live SignPro deployment was called, no SignPro code was copied, and
the SignPro repository was only read.

## What was reviewed

| Repository | State | Relevance |
| --- | --- | --- |
| `kindleops/SignPro` | Vite + React single-page app, last commit 2025-09-11; Supabase client, no server API | None: no developer API |
| `kindleops/signprolandingv2` | The current SignPro product (Next.js 16, Postgres with row-level security), last commit 2026-12-12. `SIGNPRO-DEVELOPER-PLATFORM-RECON.md` (phases DP-0…DP-5), `docs/developers/*`, `src/v2/platform/**`, `app/api/v1/**` | The API this design uses |

Read-only clones were used for the review; nothing was changed in either.

## What SignPro exposes today (and what it does not)

From its endpoint registry (`src/v2/platform/registry.ts`), routes
(`app/api/v1/**`) and its own docs-vs-implementation audit:

| Need | SignPro today | Status |
| --- | --- | --- |
| Scoped API keys | `Authorization: Bearer sk_live_…` / `sk_test_…`; hash-only storage; scopes `agreements:write`, `parties:write`, `signing:write`, `events:read`, `webhooks:*` (write implies read); per-key rate limits (send/access 20/min, upload 30/min) | Built |
| Tenant isolation for a key | Key pinned to its workspace by a restrictive RLS policy in the database | Built |
| Idempotency | `Idempotency-Key` honoured on `createAgreement`, `addParty`, `sendForSignature` (24 h, fingerprinted; a different payload under the same key is refused). Deliberately **not** on signer-access issuance | Built |
| Envelope / agreement creation | `POST /api/v1/agreements` (multipart: `file` = PDF ≤ 20 MB, `title`, `parties` JSON, `metadata` JSON ≤ 20 keys) | Built |
| Signers | `POST /api/v1/agreements/{id}/parties` `{name,email,role}` | Built |
| Send | `GET …/readiness` (blocker codes: `no_document`, `no_signer`, `analysis_incomplete`, `blocking_issues`, `wrong_status`, `payments_not_connected`); `POST …/send` `{mode: parallel|sequential, placement: in_document|record_page}` | Built |
| Signing links | `POST …/parties/{partyId}/access` returns `{url, expires_at (14 d), delivery:{attempted:false, channel_available}}` **once**; re-issue revokes the previous; `DELETE` revokes | Built |
| Who signed, when | `GET …/signing-run`: participants with `status`, `acted_at`; `executed_document.checksum` (SHA-256) | Built |
| Executed document | `GET …/executed` (PDF bytes, `X-Document-Sha256`; 409 while generating) | Built |
| Audit record | `GET …/audit` (append-only audit events; machine actions attributed to the key) | Built |
| Completion webhook | Webhook endpoints (`/api/v1/webhook_endpoints`), 29 public event types incl. `agreement.executed`, `signer.signed`, `signer.declined`, `signing_run.declined|cancelled`, `executed_document.ready`; `SignPro-Signature: t=<unix>,v1=<hex HMAC-SHA256(secret, "t.body")>`; headers `SignPro-Event-Id`, `-Event-Type`, `-Delivery-Id`, `-Attempt`, `-Schema-Version`; 9 attempts over ~21 h; at-least-once; replay endpoint; `livemode` on every event | Built (webhooks v2 on a release branch; "not yet reviewed or approved" per its own doc) |
| A machine signing for a person | Not offered, permanently (DP-3 boundary, enforced in the database) | By design — matches this site's rule that execution needs a human signature |

## The flow

```
studio (authorized)                 this site                                   SignPro
───────────────────                 ─────────                                   ───────
prepare agreement (template) ──▶ agreements.prepareAgreement
"Send via SignPro" ───────────▶ sendViaSignPro(a)                                 
                                   render deterministic PDF from a.body
                                   POST /v1/agreements      Idempotency-Key agr_…:create   ─▶ draft agreement
                                   store provider_ref immediately (resume point)
                                   POST …/parties           Idempotency-Key agr_…:party:<email>
                                   GET  …/readiness         not ready → error, nothing duplicated
                                   POST …/send              Idempotency-Key agr_…:send     ─▶ signing run open
                                   POST …/parties/{p}/access (no key; converges)          ─▶ link, once
                                   agreement → out_for_signature (provider signpro)
link shown ONCE to the operator ◀─ {signingUrl, expiresAt}  (never stored here)
operator sends the link to the signer (studio mailbox)          signer signs on SignPro's page
                                                                                  ◀─ webhook agreement.executed
                                   /api/webhooks/signpro: verify HMAC + 5-min tolerance
                                   ledger (provider signpro, event id) → once
                                   GET …/signing-run (before the DB transaction)
                                   evidence {method:"signpro", signedBy, signedAt (acted_at),
                                             reference: agreement + run + document sha256,
                                             livemode, eventId}
                                   emit signature.completed → notify founder/executive
founder/executive "Record execution" ▶ recordExecution: uses SignPro's evidence only
                                   (typed evidence ignored); sandbox evidence refused for a
                                   real agreement → agreement.executed → onboarding, billing
```

Implementation: `src/server/signatures/signpro.ts` (HTTP client, config,
deterministic PDF), `src/server/agreements.ts` (`sendViaSignPro`,
`reissueSignProLink`, `receiveSignProWebhook`, `applySignProEvent`, the
`recordExecution` rules, `voidAgreement` revoking the link),
`src/app/api/webhooks/signpro/route.ts`, `agreements.provider_ref`
(migration `0006`). Test: `tests/domain/signpro.cjs` (a local fake SignPro
server on 127.0.0.1; SQLite and Postgres).

## Configuration (all optional; the adapter is off without the first two)

| Variable | Value |
| --- | --- |
| `SIGNPRO_API_URL` | https origin of the SignPro deployment, no path (the client appends `/api/v1/…`). Plain http is accepted only for a loopback fake outside production |
| `SIGNPRO_API_KEY` | A key with `agreements:write`, `parties:write`, `signing:write` (read scopes implied). `sk_test_` = sandbox |
| `SIGNPRO_WEBHOOK_SECRET` | The `whsec_…` returned once when creating the webhook endpoint in SignPro for `https://<site>/api/webhooks/signpro`, subscribed to the six events above. Without it, sending is refused (signatures could not be verified back) |

Registered in the env manifest (`src/server/config.ts`, integration
`signature`).

## Authentication and webhook verification

- Outbound: `Authorization: Bearer <key>`, `Accept: application/json`, 20 s
  timeout, https only. SignPro's error shape `{error:{code,message,request_id}}`
  is surfaced with the request id; 429/5xx/network are retryable.
- Inbound: SignPro's signature scheme is byte-for-byte the Stripe scheme
  (`t=…,v1=…`, HMAC-SHA256 over `"t.body"` with the secret string as key), so
  the existing constant-time verifier (`webhooks.ts` `verifyStripeSignature`,
  any matching `v1` accepted during SignPro's opt-in rotation overlap) is
  reused. Raw body verified before parsing; 300 s tolerance; then the
  `webhook_events` replay ledger (unique on `provider, external_id` = SignPro
  event id) makes processing exactly-once on our side over SignPro's
  at-least-once delivery.
- Mode safety: an event whose `livemode` disagrees with the configured key is
  ignored; sandbox evidence (`livemode: false`) can never execute a non-test
  agreement; a non-SignPro agreement cannot carry `method: "signpro"` evidence.

## Idempotency

| Step | Key | Why it is safe to repeat |
| --- | --- | --- |
| Create | `<our agreement id>:create` | SignPro replays the original agreement for 24 h; after that our stored `provider_ref` is used and create is not called again. The PDF is deterministic (no timestamps), so the fingerprint matches |
| Add signer | `<id>:party:<email>` | Replayed; past the window a 409 "already on it" is resolved by listing parties and matching the email |
| Send | `<id>:send` | A retry must not open a second run |
| Access | none | SignPro revokes the previous link on re-issue: one live link at most. The response holds a credential, so neither side stores it for replay |
| Webhook | SignPro event id | `webhook_events` ledger; a failed apply is rolled back and SignPro's retry processes it |

## Failure modes

| Failure | Behaviour |
| --- | --- |
| SignPro unreachable / 5xx / 429 during send | Error shown with SignPro's message and request id; `agreement.provider_error` activity; agreement stays draft/ready with `provider_ref` if created; repeating the action resumes |
| `analysis_incomplete` (SignPro analyses uploads) | "Not ready to send yet (Processing is still running.) Try again shortly; nothing is duplicated." |
| `blocking_issues` (SignPro's analysis raised an execution-blocking issue on our text) | Same message with SignPro's reason; a person resolves it in SignPro, then sends again |
| Bad key / revoked key | 401 `invalid_credential` surfaced; nothing changes here |
| Webhook before the run is complete | 500 → SignPro retries; nothing recorded until the run reports every signer complete |
| Webhook for an unknown agreement / unhandled type / wrong mode | 200, ledger `ignored` with the reason |
| Webhook secret missing | 503; and sending via SignPro is refused up front |
| Signer declines / run cancelled | Activity + notification; the agreement stays out for signature until a person voids or re-prepares it |
| Void here | The signer's link is revoked in SignPro (best effort, result recorded). SignPro has no API to cancel a run |
| Link lost | `reissueSignProLink` mints a new one (old one stops working) |

## What SignPro must expose (or settle) that it does not yet

1. **Delivery to the signer.** The API never emails a signer
   (`delivery.attempted: false` by design; an opt-in `deliver: true` was
   discussed and deliberately not taken). Until it exists the operator delivers
   the link. Sending it through this site's email pipeline would store the
   link in `communications.body`, so it is deliberately not done.
2. **Cancel a signing run over the API** (`POST …/cancel`). Today only link
   revocation is possible; a voided agreement here leaves an open run there.
3. **Webhooks v2 on the release line.** Its own doc marks it "built and
   tested on this branch, not yet reviewed or approved". This integration needs
   the reviewed webhook delivery (signature, retries, `livemode`).
4. **A text/HTML document input** (optional). Creation requires a PDF; this
   site renders a plain deterministic PDF itself. A template or HTML upload in
   SignPro would give a properly typeset document.
5. **`livemode` on the agreement resource** (its audit item D6): today only
   events carry it, so the mode of an agreement must be inferred from the key.
   (Test keys and a sandbox exist; this adapter treats `sk_test_` as sandbox.)

## To switch it on

1. A reviewed SignPro deployment with webhooks v2; a workspace for the studio.
2. In SignPro: a `sk_test_` key, a webhook endpoint for
   `/api/webhooks/signpro` (events above); set the three variables on a
   preview deployment; send a test agreement for a test company; sign it;
   confirm the evidence, then execution, then onboarding.
3. Make the opportunity-page change listed in `COMMERCIAL-WORKFLOW.md`
   (show the link once; skip typed evidence for SignPro).
4. Repeat with an `sk_live_` key on production; update the readiness copy.
