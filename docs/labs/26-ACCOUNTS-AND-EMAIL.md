# 26 · Accounts, registration and email (proposed)

Status: **proposal for founder review**, written 15 Dec 2026 by the commercial-platform lane,
for §05 of the founder's directive of 15 Dec 2026. Nothing here is built. **Outbound: OFF.**
No email of any kind is sent because of this document, and no switch is turned on
(section 13).

This is a design, not legal advice. Where a law is named, it is named as something counsel
must confirm; no conclusion is drawn here.

Read with: [25 Commercial ecosystem](25-COMMERCIAL-ECOSYSTEM.md) (identity, entitlements,
CRM) · [27 Free and premium](27-FREE-AND-PREMIUM.md) · [29 Resource pages](29-RESOURCE-PAGES.md) ·
[31 Implementation plan](31-IMPLEMENTATION-PLAN.md) (when each part is built).

## 1. Summary

- **Open by default.** Every resource page, demo, preview, piece of documentation, tutorial,
  source listing and explanation stays public and indexable, with no account.
- **A verified email is asked for only at the moment of obtaining something the server
  delivers:** a packaged download, a complete personalised report, or a saved resource kept
  across devices (section 2).
- **Passwordless sign-in:** a one-time code and a link in the same email (section 3).
- **Registration is not marketing consent.** Marketing has its own unticked choice, per
  brand stream, confirmed by double opt-in (sections 3 and 6).
- **Two streams, two sending subdomains, two suppression scopes:** transactional and
  promotional never share an identity (section 7).
- **Gated files are never public static files.** They live in a private bucket and are handed
  out through signed URLs that expire within minutes (section 5).
- **Three locks on every stream**, all off today (section 13).

### 1.1 Which commerce-core modules this document designs

This document is the detailed design of five of the ten shared commerce-core capabilities
in doc 25 §5.1. Each is one module, used by every brand; none is Labs-only.

| Core capability (doc 25 §5.1) | Module | Designed here |
|---|---|---|
| 1 Unified customer accounts | `commerce/accounts` | §3 (sessions), §4 (account and library), §11 (export and deletion). Teams and organisations: doc 25 §6.2 |
| 2 Email registration | `commerce/registration` | §2 (gate rules), §3 (verified email), §12 (abuse) |
| 3 CRM | `src/server/crm.ts` (extended) | §9 |
| 4 Consent management | `commerce/consent` | §6 (consent records), §7 (streams), §8 (segmentation), §10 (suppression), §13 (switches) |
| 8 Automated delivery | `commerce/delivery` | §5 (signed-URL downloads) |

Catalogue, checkout, entitlements, subscriptions and licensing are specified in doc 25
§7 to §9 and built in doc 31 Phases 2, 3 and 5.

## 2. Registration gate rules

### 2.1 The rule

The directive gates four things: valuable downloads, exports, complete personalised reports,
and saved resources. This proposal reads them narrowly, as **things the server delivers or
keeps**:

1. a packaged file from private storage (a kit package, a template document, a packaged
   example site);
2. a complete personalised report generated or stored on the server;
3. a resource or configuration saved to an account, across devices.

Anything the browser already holds is not gated. A browser-side gate is unenforceable
(doc 21 §3.7) and would turn a free tool into crippleware, which doc 21 rule 1 rules out.

### 2.2 Per resource type

| Resource type | Public and indexable, no account | Verified email | Paid (doc 27) | Why |
|---|---|---|---|---|
| UI components (MIT) | Page, live demo, both modes, documentation tabs, tutorial, source on the page, copy, registry install (`/labs/r/<slug>.json`), Markdown twin | Optional: save to library, follow updates | Premium collections only | The source is public on the page and in the registry; gating it would break the shadcn CLI and achieve nothing (D2) |
| Browser tools (palette, easing, share-ready head) | The tool and every export it makes in the browser | Saved configurations across devices | Server-backed capabilities only, if ever | Client-side gates are unenforceable |
| Playgrounds | As tools | As tools | — | As tools |
| Composer (experimental beta) | Everything, including export | Nothing, while doc 17 §11 excludes accounts permanently | — | Doc 17; changing it is a founder decision |
| Brand kits (fictional) | Kit book, films, previews, colour and type specimens, copyable tokens, licence text | **Complete kit package** (fonts with their licences, marks, layouts, tokens, licence file) | Mark-free brand system template, later (doc 21 §3.5) | A packaged download from private storage |
| Example websites | Live preview, page walkthrough, source viewable on the page | **Packaged standalone app** | Premium templates, later | Packaged download. If the distribution repository (D5) also carries the packaged site, the gate is cosmetic; see CE1 |
| Document templates (M1 to M5, later) | Description, rendered preview of every page, table of contents, licence | **The editable files** | Extended document systems, later | Packaged download |
| Personalised reports (Project Architect blueprint, Intelligence answer, site audit, ROI workbook) | The on-screen result, as today | **The complete report** as a file, a saved copy, or a copy by email | — | Server-generated and personal |
| Favourites | In this browser (`ascervon-labs:favorites` in localStorage), as today | Synced library across devices | — | Saved resource |
| Release notes, RSS, guides, `llms.txt` | Public | Optional release-note email, with marketing consent (section 6) | — | Explanatory content stays open |
| Premium items | Full public page (doc 29) | — | Source, files or registry token | Doc 27 |

### 2.3 Rules for gated items

1. **The page is complete without the download.** Description, preview, contents, licence,
   file size and checksum are on the public page. The gate appears only on the download or
   save action, as an inline panel opened by that click. No pop-ups, exit intents, timers or
   interstitials (doc 21 rule 4).
2. **No cloaking.** Crawlers and visitors see the same page. Gated files are not linked as
   crawlable URLs, and file responses carry `X-Robots-Tag: noindex`.
3. **Labelled honestly.** The button says what is needed, for example
   "Download the kit (free, needs a verified email)" (example wording).
4. **Free stays free.** Nothing that is public today becomes registered later without a
   recorded founder decision, and nothing registered becomes paid (doc 25 §7 rule 5).

### 2.4 Where this differs from earlier documents

The earlier rules (F-13D-LABS §03, doc 04 §8, doc 13 §2, doc 21 rules 3 and 4) said no
email for free resources. Doc 25 §14 lists exactly what §05 changes. Doc
[27](27-FREE-AND-PREMIUM.md) §4 follows the narrow reading in section 2.1 and applies it type
by type, so the two documents agree: source, registry installs, browser exports and Composer
stay open; packaged free downloads, complete reports and saved items need a verified email.
What remains open for the founder in CE1 is confirming the narrow reading itself, and whether
packaged files that the distribution repository (D5) would also carry are gated in Labs at all
(doc 27 §4).

## 3. Verified email flow

```
1  Visitor clicks "Download" on a registered-tier item
2  Inline panel: email field, what they get, unticked marketing choice per brand stream,
   privacy notice link, Turnstile check
3  Server: Turnstile verify · rate limits · honeypot and minimum time · normalise email
   · create a verification row (code hash, link-token hash, 15-minute expiry, 5 attempts)
   · same response whether or not an account exists
4  Transactional email: a 6-digit code and a link (needs the transactional stream ON)
5  Visitor types the code, or opens the link, which shows a "Confirm" button (a POST),
   so mail scanners that prefetch links cannot use it up
6  Account created or found; email_verified_at set; session cookie issued;
   the pending action completes: the item enters the library and the download starts
7  If a marketing box was ticked: consent recorded as "pending confirmation";
   a separate confirmation (section 6) is needed. Verifying the account never confirms marketing.
```

| Choice | Proposal | Why |
|---|---|---|
| Code or link | Both in one email; the code is the primary path | Works when the email is read on another device; link scanners cannot consume it |
| Passwords | None for customer accounts (CE5) | No password database to breach for public accounts; staff and portal users keep passwords and MFA (`src/server/auth/*`) |
| Token storage | Hashes only, as `password_resets` and `src/server/auth/recovery.ts` already do | A database read never yields a usable code |
| Session | Separate cookie from `asx_session` (`src/server/next/auth.ts`), `__Host-` prefix, HttpOnly, Secure, SameSite=Lax; length a founder setting (30 days proposed) | Customer and staff sessions never mix |
| Email change | Verify the new address; notify the old one | Takeover protection |
| Enumeration | Identical responses and timing for known and unknown addresses | As `requestPasswordReset` does |

## 4. Account and library

Routes under `/account/`, which `src/app/robots.ts` already disallows. `/account/forgot` and
`/account/reset` serve portal users today; the customer pages sit beside them, coordinated
with the Phase II owner (CE14).

| Page | Holds |
|---|---|
| Library | Every entitlement: resource, version, licence, source (free registration, purchase, subscription, team seat, engagement), date, checksum, download button, "update available" note |
| Saved | Saved tool configurations (validated by the existing config codec's allowlist, capped per account) and synced favourites, imported from localStorage only when the person asks |
| Preferences | Declared interests; each brand stream's marketing status with its date; transactional notices explained (they cannot be switched off while the account exists) |
| Your data | Export (JSON) and delete (section 11) |

## 5. Download entitlement delivery

```
GET /account/library/<resource-key>/download
  → customer session                 (401 without one)
  → entitlement check in the ledger  (404 if none: no hint that the file exists)
  → rate limit per account           (src/server/ratelimit.ts hit())
  → download_events row
  → 303 to a signed URL, expiry at most 300 seconds, Content-Disposition: attachment
```

- **Storage:** a private R2 bucket for resource files, separate from the proposed
  `ascervon-db-backups` bucket (Phase X plan §3.2), with no public access, no `r2.dev` URL and
  no custom domain. Creating it is a founder activation (`act.enable_r2` exists for backups;
  CE10).
- **Code reuse:** the `StorageDriver` interface in `src/server/storage/index.ts` already
  defines `signedUrl` with a 300-second ceiling and forced attachment; the download route in
  `src/app/api/files/[id]/route.ts` already answers with a 303 to a signed URL when the
  driver offers one. An R2 driver implements that interface. The bucket credential is
  read-only and scoped to that bucket, held as a Worker secret.
- **Never public:** gated files are never placed in `public/`, in Workers Static Assets
  ("free and unlimited", and so public by URL), in `labs-static/` routes that serve publicly,
  in the shadcn registry, or in the distribution repository. Today's kit and site ZIPs in
  `labs-static/` move to the bucket when their gate ships.
- **Integrity:** each file's SHA-256 is recorded in the catalogue and shown in the library.
- **No watermarking of free files** (doc 21 rule 1). Licence terms travel inside the package.
- **Email delivery** sends a link to the library, never the file as an attachment.

## 6. Consent records

Append-only. The current state per person and purpose is the latest event. Nothing in code
updates or deletes a row, as with `founder_decision_events` (`0009`).

| Column | Meaning |
|---|---|
| `id` | Primary key |
| `customer_id` | The account, when there is one |
| `email_hash` | SHA-256 of the normalised address, so a withdrawal can be honoured before or after an account exists |
| `purpose` | What the consent is for, one per stream: `promo:labs`, `promo:academy`, `promo:marketplace`, and so on. No ecosystem-wide catch-all (CE17) |
| `action` | `requested`, `confirmed`, `withdrawn` |
| `wording_key`, `wording_version` | Which text was shown. Wording lives in a versioned content file in the repository (public text) |
| `wording_hash` | SHA-256 of the exact text shown, so later edits cannot change what was agreed to |
| `captured_at` | Server time |
| `source` | The page and control, for example `/labs/kits/halvarre#download` |
| `method` | `unticked_checkbox`, `double_opt_in_confirm`, `preference_centre`, `one_click_unsubscribe`, `staff_on_request`, `account_deletion` |
| `evidence` | JSON: verification id, confirmation token id, request id, IP hash, user-agent family. No raw IP address |
| `actor` | `self`, or the staff user who recorded a request made to them |
| `locale` | Language of the wording shown |

**Double opt-in, for marketing only.** A ticked box creates `requested`. The person then
confirms with a separate, clearly labelled action ("Yes, send me Labs release notes",
example wording) in a confirmation message or in their signed-in preferences. Only
`confirmed` allows promotional mail. Account verification, purchases and downloads never
imply consent.

**No automatic enrolment.** Each stream is a separate consent. A sequence (for example a
welcome series) runs only if the opt-in text disclosed it at the point of consent.

## 7. Transactional and promotional, kept apart

| | Transactional | Promotional |
|---|---|---|
| Examples | Verification codes, "your download is ready" link, receipts, licence and account notices, security notices, a reply to the person's own request | Release notes, newsletters, lifecycle messages, product announcements, offers |
| Legal basis (counsel confirms) | Needed to provide what the person asked for | Consent per stream |
| Sending subdomain | `send.ascervon.com` (Phase X plan §4.3) | A second subdomain, for example `news.ascervon.com` (name proposed; DNS is a founder action) |
| Provider identity | The existing Resend domain and sending-only key | A separate domain and a separate sending-only key; whether a separate provider account is also needed is to be checked (not verified) |
| `communications.purpose` | `transactional`, plus a new `resource_delivery` | A new `promotional` |
| Policy action (`src/server/policy.ts`) | `communication.transactional`, `auto` today | A new `communication.promotional`, default `deny` (section 13) |
| Suppression | Hard bounces and complaints only | Unsubscribes, complaints, hard bounces, manual |
| Content rule | No promotional content inside a transactional message: no cross-sell blocks in receipts or codes | Identifies the sender, states why the person receives it, one-click unsubscribe |

**Regimes counsel must confirm against this design** (examples, not a complete list): the EU
GDPR and the national rules implementing the ePrivacy Directive; the UK GDPR and PECR;
CAN-SPAM in the United States; CASL in Canada; the Spam Act 2003 in Australia. Questions for
counsel:

1. The lawful basis for keeping account, library and download records.
2. Whether asking for a verified email in exchange for a free download is acceptable as
   designed (registration separate from marketing consent), in each target market.
3. Whether any market's rules allow mailing customers without consent, and whether Ascervon
   should ever rely on that (this proposal does not).
4. Required content in promotional messages (sender identity, postal address, unsubscribe
   mechanism) and how fast an unsubscribe must take effect.
5. How long consent evidence must be kept, and in what form.
6. Minimum age for accounts, and processor and transfer terms for each provider.

Counsel engagement is an existing spending decision (`spend.counsel` in
`src/server/commercial/decisions.ts`).

## 8. Segmentation

| Input | Used for | Notes |
|---|---|---|
| Declared interests (front-end, motion and WebGL, brand and identity, AI agent interfaces, automation, search; list to be approved, CE17) | Promotional segments; library suggestions on the site | Chosen by the person; editable any time |
| Brand stream consents | Which promotional streams a person may receive | One consent per stream |
| Library and purchase events (first-party, on this platform) | Promotional segments, **only after CE8** amends D6 and the privacy notice says so | Needed anyway for entitlements; reuse for marketing is a separate purpose |
| Locale | Language of messages | |

**Not used:** per-person page views, email open pixels, click-tracking redirects, third-party
enrichment, purchased lists, inferred sensitive categories. Segments are named rules (for
example "Labs stream confirmed and interest is brand"), stored as definitions and evaluated
when a message is sent. Staff see segment sizes, not member lists; there is no bulk export of
addresses. Agents see definitions and counts only (doc 30).

## 9. CRM integration with the workspace

| Customer event | Workspace effect | Existing code |
|---|---|---|
| Registers, verifies, downloads, saves | None in the CRM; aggregate counts in the private monthly report | — |
| Submits an inquiry (signed in, or from a Labs page) | Company, contact and opportunity through the existing path; `customers.contact_id` set; source **"Labs resource"** with the resource key in `source_detail` | `/api/inquiry`, `ingestInquiry` and `sourceOf` in `src/server/crm.ts` (one new branch for `context.from = "labs"`) |
| Signed-in inquiry form | Name and email prefilled; the person still submits | `src/content/intake.ts` context fields |
| Purchase | Contact created or matched by verified email; order on its timeline; staff notified | `notifyStaff` in `src/server/comms.ts`; `activities` (CE13) |
| Contact page | A read-only panel: linked customer, library summary, stream consents with dates | `src/app/workspace/(app)/contacts` |
| Sales follow-up | Draft only, and only after an inquiry | `communication.sales_followup` stays `draft_only` |

A customer list view for founder, executive and operator roles (exact-match search by email,
no bulk export) is the only new workspace page.

## 10. Unsubscribe and suppression

- Every promotional message carries a visible unsubscribe link that works without signing in
  (a signed, single-purpose token), plus `List-Unsubscribe` with an HTTPS URL and
  `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058).
- A person can leave one stream or all. The withdrawal is recorded at once as a consent event
  and a suppression row; counsel confirms any legal deadline (section 7, question 4).
- **Suppression table** (`email_suppressions`): `email_hash`, `scope` (`all`, `promotional`,
  `promotional:<brand>`), `reason` (`unsubscribe`, `complaint`, `hard_bounce`, `manual`,
  `deletion`), `source`, `created_at`. Checked inside `sendEmail` (`src/server/comms.ts`)
  before any provider call, so no code path can skip it.
- **Provider events feed it.** `receiveResendWebhook` and `applyDeliveryEvent` already map
  `email.bounced` and `email.complained` to delivery states. Proposed additions: a complaint
  suppresses all promotional streams; a hard bounce suppresses everything to that address
  until the person re-verifies it.
- Re-subscribing needs a new double opt-in. Suppressions survive account deletion as hashes,
  so a deleted person is not mailed again (counsel to confirm).

## 11. Retention and deletion

Values are proposals for counsel and the founder (CE9). The job extends `purgeExpired` in
`src/server/retention.ts`.

| Data | Proposed retention |
|---|---|
| Verification rows | Deleted 1 day after expiry |
| Accounts never verified | Deleted after 7 days |
| Customer sessions | Deleted 1 day after expiry, as `sessions` |
| Active accounts and libraries | While the account exists; any inactivity rule is CE9 |
| Download events | Identified for 13 months, then reduced to counts without identifiers (estimate) |
| Consent records | Life of the account plus the evidence period counsel sets |
| Suppressions | Kept as hashes |
| Orders | The tax period the accountant sets |
| Communications to customers | Metadata for 13 months (estimate); promotional bodies are not stored, only template and campaign ids |
| Rate-limit rows | 1 day, as today |

**Self-serve deletion** (`/account/data`): revokes every session at once; deletes the profile,
interests, saved items and free-registration entitlements; keeps orders for tax with the
person's identity reduced to what the accountant requires; keeps suppression hashes and
consent evidence as counsel directs. **Export** gives profile, library, consents, orders and
the list of messages sent, as JSON.

## 12. Bot and abuse protection

| Threat | Control | Existing piece |
|---|---|---|
| Scripted sign-ups | Turnstile on the email step (free plan, doc 06 §1); honeypot; minimum time on form | The `_hp` honeypot check in `src/app/api/inquiry/route.ts`; `MIN_SUBMIT_MS` in `src/content/intake.ts` |
| Code guessing | 5 attempts per code, 15-minute expiry, hashed codes | `password_resets` pattern |
| Email bombing a third party | Rate limit per target address and per IP hash; codes contain no user-supplied text | `hit()` in `src/server/ratelimit.ts` |
| Bulk downloading or account sharing | Per-account download rate limits; signed URLs of at most 300 seconds tied to the entitlement check; unusual patterns flagged to staff, not punished automatically | `download_events` |
| Enumeration | Identical responses and timing | `requestPasswordReset` pattern |
| Forged provider events | Signature checks and the replay ledger | `verifySvixSignature`, `/api/webhooks/stripe`, `webhook_events` |
| Session theft | Hashed session tokens, `__Host-` cookie, rotation at verification | `sessions` pattern |

Starting rate-limit values are set when built and tuned from staging measurements; none is
measured yet.

**CSP:** Turnstile loads a script and a frame from Cloudflare. The site's CSP in
`next.config.ts` has `frame-src 'none'`, so the registration routes need a scoped exception,
applied by the Phase II owner (CE11). The exact directives are to be verified against
Cloudflare's documentation when built.

## 13. Outbound: OFF

Every stream needs three independent locks. **All are off today, and this plan turns none on.**

| Lock | Transactional (customer flows) | Promotional |
|---|---|---|
| Environment switch | `OUTBOUND_EMAIL=on` plus the provider key and sender (exists, `src/server/comms.ts`) | `PROMOTIONAL_EMAIL=on` plus the separate domain's key (new) |
| Policy engine | `communication.transactional`, `auto` (exists) | `communication.promotional` (new), default `deny`; the founder may raise it only to `approval` (each campaign approved by a person). As with `policy.change`, code refuses `auto` |
| Founder decision register | `act.outbound_email` (exists; its scope must say it covers registrants) | `act.promotional_email` (new key) |

Consequences:

- **With transactional email off, the gate cannot work.** No code can be sent, so
  registered-tier items cannot be delivered. Gates ship only after the founder enables
  transactional email for customer flows (CE6). Until then, whether registered-tier items are
  unavailable or temporarily public is CE19 (recommended: unavailable, labelled "coming").
- **Promotional email stays off** through Phases 0 to 3 of doc 31. Phase 4 builds it with the
  switch off, and the founder enables it separately after counsel's review.
- A customer-accounts switch (`CUSTOMER_ACCOUNTS`, new, default off) hides every registration
  surface, so the platform can ship dark and be tested on staging with test records
  (`is_test`), which never receive real email (existing rule in `src/server/comms.ts`).

## 14. Proposed schema additions

One append-only migration per phase in `src/server/db/schema.ts`, numbered after `0009` and
coordinated with the platform owner, valid on SQLite and Postgres as the file requires.
Every table carries `is_test`.

| Phase (doc 31) | Tables |
|---|---|
| 2 | `customers`, `customer_sessions`, `customer_verifications`, `customer_interests`, `consent_records`, `email_suppressions`, `catalogue_items`, `entitlements`, `entitlement_events`, `download_events`, `saved_items` |
| 3 | `orders`, `order_lines` |
| 4 | `segments`, `campaigns` (drafts, approvals, send records) |
| 5 | `customer_teams`, `team_members`, subscription fields |

## 15. What is reused

| Need | Existing piece |
|---|---|
| Email sending, honest delivery states, switch | `src/server/comms.ts` (`sendEmail`, `emailProvider`, `OUTBOUND_EMAIL`) |
| Templates with accessible HTML and plain text | `src/server/email/index.ts`, `src/server/email/layout.ts`, `src/server/email/templates/*` |
| Delivery and complaint webhooks | `/api/webhooks/resend`, `receiveResendWebhook`, `applyDeliveryEvent`, `webhook_events` |
| Authority over every action | `src/server/policy.ts`, `policy_overrides` |
| Activation records | `src/server/commercial/decisions.ts`, `founder_decisions` |
| Hashed tokens, enumeration-safe flows | `src/server/auth/password.ts`, `src/server/auth/recovery.ts` |
| Rate limits | `src/server/ratelimit.ts`, `rate_limits` |
| Private file delivery | `src/server/storage/index.ts`, `src/server/files.ts`, `src/app/api/files/[id]/route.ts` |
| Retention | `src/server/retention.ts` |
| Inquiry, CRM, qualification | `/api/inquiry`, `src/server/crm.ts`, `src/server/qualification.ts` |
| Privacy notice | `src/app/(site)/privacy/page.tsx` (Phase II owner edits) |

## 16. Decisions raised here

| # | Decision | Recommendation |
|---|---|---|
| CE1 | The narrow reading of §05 and the gate table in section 2.2 (doc 27 §4 applies the same reading) | Gate only packaged downloads, complete reports and saved items; and decide whether the distribution repository carries packaged sites |
| CE5 | Passwordless customer accounts | Yes |
| CE6 | Enable transactional email for customer flows (extend `act.outbound_email`) | Only when Phase 2 is ready on staging |
| CE7 | The promotional subdomain and provider identity; activation key `act.promotional_email` | Separate subdomain; stays off until counsel has reviewed |
| CE8 | Amend D6 so first-party library events may segment consenting subscribers | Founder's choice; declared interests alone work without it |
| CE9 | Retention periods and any inactivity rule | With counsel |
| CE10 | A private R2 bucket for resource files | Yes, in the existing account |
| CE11 | Turnstile and its scoped CSP exception | Yes, applied by the Phase II owner |
| CE17 | Interest topics and one promotional stream per brand | Yes, no ecosystem-wide stream |
| CE19 | What registered-tier items show while accounts are off | Unavailable, labelled "coming" |
