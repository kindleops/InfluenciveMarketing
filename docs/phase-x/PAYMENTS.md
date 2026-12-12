# Payments: bank transfer and Stripe

How Ascervon's clients pay an invoice, end to end, and what has to be configured and decided before either
pathway is used for real money. Everything here is **prepared, not activated**: no live key is configured, no
real bank details are in the repository, and client email stays off until `OUTBOUND_EMAIL=on`.

Fees for every option are researched separately: see the approval desk. This page never quotes a fee or a price.

## The two pathways at a glance

| | Bank transfer | Stripe hosted invoice |
|---|---|---|
| What the client sees | Remittance details (account holder, bank, routing and account or IBAN and SWIFT/BIC) and the invoice number as the payment reference | A "Pay online" link to Stripe's hosted invoice page |
| Where | Portal → Billing (owner and admin roles), and the invoice email | Portal → Billing, and the invoice email ("View and pay") |
| Configured by | `BANK_TRANSFER_INSTRUCTIONS` (one secret) | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `PAYMENTS_LIVE=on` for live mode |
| How payment is confirmed | A person sees the deposit and records it with the bank reference | Stripe's signed webhook (`invoice.paid`) |
| Money handled by this system | None | None: the client pays on Stripe's page; this system never charges a card, stores card data or refunds |
| Counts as revenue | Yes, once recorded (never for test records) | Live mode only; test mode never counts |

Each issued invoice records which pathways it offers (`invoices.payment_methods`):

| Choice | How a person picks it in Billing | Available |
|---|---|---|
| Bank transfer only | **Mark issued** (labelled "Mark issued (bank transfer)" when Stripe is on) | Always |
| Stripe page only | **Issue payment page** → "Client can pay by: Payment page only" | Only when Stripe is configured (test, or live with `PAYMENTS_LIVE=on`) |
| Both | **Issue payment page** → "Payment page and bank transfer" (the default) | Only when Stripe is configured |

**Default:** bank transfer while Stripe is off; both once Stripe is on, in test or live mode
(`defaultPaymentMethods()` in `src/server/payments/bank-transfer.ts`). Invoices issued before this change keep
their old behaviour: manual ones read as bank transfer, hosted ones as Stripe only.

**Test records never show bank details.** An invoice for a test company, an invoice flagged as a test record, and
every Stripe test-mode invoice show "This is a test invoice: no payment is expected, so no bank details are shown"
in place of the remittance block, in the portal and in the email. Real bank details never sit next to test money.

## Pathway 1: bank transfer

### End to end

1. **Draft.** Billing → New invoice (or the billing schedule raises a draft from an executed agreement's
   milestone or recurring plan). Drafts are internal; the client never sees them.
2. **Issue.** A person with `invoice.issue` authority (founder or executive by default) chooses **Mark issued**.
   The invoice becomes `issued`, `payment_state = open`, `payment_methods = bank_transfer`. The activity says
   "issued for payment by bank transfer". Nothing is charged.
3. **Client is told.** The `invoice.issued` event drafts the **Invoice available** email to the company's first
   contact with the invoice facts and a "Bank transfer" block: the configured lines plus
   `Payment reference: INV-0007`. It is recorded as skipped until `OUTBOUND_EMAIL=on` (and Resend is configured),
   so today nothing is sent; test companies are never emailed.
4. **Client sees it in the portal.** Portal → Billing lists the invoice as Due/Overdue, and the Payment panel shows
   "Pay by bank transfer", the configured lines, and "Quote the invoice number as the payment reference so we can
   match your payment: INV-0007, INV-0008." When `BANK_TRANSFER_INSTRUCTIONS` is unset it shows
   "Contact us for payment details." instead and invents nothing.
5. **Client pays** by ACH credit or wire from their own bank, quoting the invoice number.
6. **Recorded and reconciled.** When the deposit appears in the business bank account, a person with
   `invoice.record_payment` authority opens Billing → the invoice → **Record payment**, entering the bank's
   reference (trace or confirmation number). The invoice becomes `paid` / `recorded`; the client's activity shows
   "Payment recorded"; revenue counts it as collected. The reconciliation table on Billing lists every issued
   invoice as paid, unpaid, overdue or mismatched.

Limits, stated plainly: a manual payment is recorded in full (no partial-payment ledger). For a short payment,
leave the invoice open and contact the client, or issue a credit note for an agreed difference. Matching is by a
person reading the bank statement; no bank feed is connected.

### Configuration

`BANK_TRANSFER_INSTRUCTIONS` is registered in the environment manifest (`src/server/config.ts`) as **sensitive**,
integration `payments`, optional, and required in production once invoices payable by bank transfer are issued:
the readiness screen's "Bank-transfer remittance details" gate shows **Requires founder authorization** while it
is unset, and **Blocked by configuration** once a real (non-test) bank-transfer invoice has been issued in
production without it.

Format: 2 to 12 short lines (each at most 140 characters). Real newlines and a literal `\n` both separate lines,
so it can be entered in a secret store's single-line field. A US domestic account, for example (placeholders):

```
Account holder: <registered legal entity name>\nBank: <bank name>\nRouting number (ACH): <9 digits>\nAccount number: <account number>\nAccount type: Business checking
```

For international clients, add `SWIFT/BIC: <code>` and, where the bank gives one, the wire routing number or
`IBAN: <iban>` (non-US accounts). Keep it to what a client's bank asks for; the payment reference is added by the
system, never typed into the variable.

Where to set it:

- **Cloudflare Workers (production):** Workers & Pages → the worker → Settings → Variables and Secrets → Add →
  type **Secret**, name `BANK_TRANSFER_INSTRUCTIONS`, value as above. Or `npx wrangler secret put
  BANK_TRANSFER_INSTRUCTIONS` and paste the value. Redeploy is not needed for secrets added in the dashboard; the
  next request reads it.
- **Preview:** leave it unset, or set obviously fictional placeholders. Previews hold only test records, which
  never show bank details anyway.
- **Never** in `.env.example`, `wrangler.jsonc`, the repository (it is public), a commit, a log line or a chat.
  The Integrations screen shows only whether it is set and well-formed, never the value.

Where the details end up: the client's portal page (owners and admins of that company only) and the client
email. The rendered email body is stored in the `communications` record like every message the system sends.

## Pathway 2: Stripe hosted invoice

### End to end

1. **Draft**, as above.
2. **Issue.** **Issue payment page** (with "Payment page and bank transfer" or "Payment page only"). The system
   creates the Stripe customer once per company (stored as `companies.billing_ref`), a draft Stripe invoice with
   `collection_method=send_invoice` and `auto_advance=false`, one invoice item, then finalizes it. Every POST
   carries an idempotency key derived from our own record, so a retry never duplicates anything. We never call
   Stripe's `/send`: Stripe emails nobody, we deliver the link. The invoice stores `provider` (`stripe` or
   `stripe_test`), the Stripe id and the `hosted_invoice_url`.
3. **Client is told.** The same **Invoice available** email, with **View and pay** (and the bank block when the
   invoice offers both and is not a test record). Portal → Billing shows **Pay online**, then **Receipt** once
   paid.
4. **Client pays** on Stripe's page with whatever payment methods the Stripe account enables for invoices (see
   "What the founder must decide").
5. **Recorded.** Stripe sends `invoice.paid` to `/api/webhooks/stripe`. The signature is verified, the event is
   processed once, and the invoice becomes `paid` with the amount Stripe reports. `invoice.payment_failed` keeps it
   open and notifies the founder and executives; `invoice.voided` voids it; `charge.refunded` (a refund a person
   made in the Stripe Dashboard) records the refunded amount, reported separately from revenue.
6. **Reconciled.** If a webhook was missed, **Sync from Stripe** on the invoice reads its state back. Billing →
   Reconciliation can compare every hosted invoice with Stripe (read-only GETs) and lists unmatched or failed
   webhook events.

**"Both" and a bank transfer.** When a client pays a "both" invoice by bank transfer, **Record payment** first
closes the Stripe invoice as *paid out of band* (`POST /v1/invoices/{id}/pay` with `paid_out_of_band=true`:
no money moves), so the hosted page can no longer take a second payment. Stripe's resulting `invoice.paid`
confirmation is recognised and changes nothing. If Stripe is not configured in that invoice's mode at the time,
the payment is still recorded and the activity tells the person to mark it paid out of band in the Stripe
Dashboard. If a client somehow pays on Stripe after a transfer was recorded, the founder and executives get a
"Possible double payment" notification.

### Configuration

| Variable | Value | Notes |
|---|---|---|
| `STRIPE_SECRET_KEY` | `sk_test_…` (or a restricted `rk_test_…`) | A live key (`sk_live_`/`rk_live_`) is refused unless `PAYMENTS_LIVE=on`. Secret. |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` from the webhook endpoint | Without it every webhook is rejected (503) and payment state is not synchronized. Secret. |
| `PAYMENTS_LIVE` | `off` (default) / `on` | The explicit authorization for live mode. Production only. Test records never reach live mode, and live-mode events are ignored unless this is on. |

A restricted key is preferred over the full secret key. Permissions it needs: Customers **write**, Invoices
**write**, Invoice items **write**, Credit notes **write**, Balance **read** (the Integrations screen's read-only
check). Nothing else.

**Stripe Dashboard steps (test mode first):**

1. Switch the Dashboard to **Test mode**. Developers → API keys → create a restricted key with the permissions
   above (or reveal the test secret key). Set it as `STRIPE_SECRET_KEY` (a Workers secret, Preview first).
2. Developers → Webhooks (Workbench → Webhooks in the newer Dashboard) → **Add endpoint** (event destination):
   - Endpoint URL: `https://<site domain>/api/webhooks/stripe` (the preview's own URL for the preview, the
     production domain for production; each mode and environment gets its own endpoint and secret).
   - **API version: `2024-06-20`.** The code pins `Stripe-Version: 2024-06-20` on every request
     (`STRIPE_VERSION` in `src/server/payments/stripe.ts`); the endpoint must send payloads in the same version.
   - Events: `invoice.paid`, `invoice.payment_failed`, `invoice.voided`, `charge.refunded`. Nothing else is
     needed; other events are acknowledged and ignored.
   - Copy the **Signing secret** (`whsec_…`) into `STRIPE_WEBHOOK_SECRET`.
3. Settings → Billing → **Invoices**: set the payment methods offered on hosted invoice pages (cards, ACH Direct
   Debit, Stripe's own bank-transfer option) and the default memo/footer. The code does not override these, so
   this is where the "ACH vs cards" decision is applied. Turn **off** Stripe's own invoice and receipt emails
   for invoices if you want the system's email to be the only one (we never call `/send`, so Stripe does not
   send the invoice itself).
4. Settings → Business details and Public details: legal name, support email and statement descriptor, so the
   hosted page and the client's statement show the business correctly.
5. Workspace → Integrations → Payments → **Run check**: reads the balance only and records "Key accepted (test
   mode…)".

**Going live** (only after the founder decides to; see below): repeat steps 1–4 in live mode with a live
restricted key, a separate live webhook endpoint and secret, then set `PAYMENTS_LIVE=on` in the production
environment only. Until that variable is set, a live key does nothing: every call is refused with the reason.

## Test-mode verification

Run on a preview deployment (or locally) with an `sk_test_` key and the test webhook secret. No real money can
move in test mode, and test-mode invoices never count as revenue.

Stripe test card numbers (any future expiry, any CVC, any postcode):

| Card | Result |
|---|---|
| `4242 4242 4242 4242` | Succeeds |
| `4000 0025 0000 3155` | Requires 3-D Secure authentication, then succeeds |
| `4000 0000 0000 9995` | Declined (insufficient funds): exercises `invoice.payment_failed` |
| `4000 0000 0000 0002` | Declined (generic) |

Stripe test bank accounts for ACH Direct Debit (if enabled on invoices): routing `110000000` with account
`000123456789` (succeeds), `000111111116` (fails: no account), `000111111113` (fails: account closed) or
`000222222227` (fails: insufficient funds). With manual entry, verify microdeposits with the amounts `32` and
`45` (or the descriptor code `SM11AA`). ACH payments settle after a delay even in test mode, so `invoice.paid`
arrives later than for cards. Stripe's own documentation is the authority for these numbers; check it before a
verification run.

Locally, the Stripe CLI can forward webhooks: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
prints a temporary `whsec_` to use as `STRIPE_WEBHOOK_SECRET`. `stripe trigger invoice.paid` creates an invoice
this system did not issue, so it is acknowledged and ignored ("no invoice for …"): pay a real test invoice
instead.

## What the founder must decide

1. **Stripe at all, and when live.** Options: bank transfer only (today's state); Stripe in test mode only, to
   rehearse; Stripe live (`PAYMENTS_LIVE=on`) after the business identity, bank account and Stripe account
   verification are complete. Fees: see the approval desk.
2. **ACH vs cards** on Stripe's hosted page (Settings → Billing → Invoices): cards only, ACH Direct Debit only,
   both, or Stripe's bank-transfer option. ACH suits large B2B invoices and settles in days; cards settle
   quickly and can be disputed. Fees for each: see the approval desk.
3. **The default per invoice** once Stripe is on: the code defaults to "both"; choosing "payment page only" per
   invoice is always possible.
4. **The bank account** whose details go into `BANK_TRANSFER_INSTRUCTIONS` (a business account in the registered
   entity's name), and whether international wires are accepted (then add SWIFT/BIC).
5. **Client email** (`OUTBOUND_EMAIL=on` with a verified Resend sending domain), so invoices reach clients from
   the system rather than from accounting. See `docs/phase-x/NOTIFICATIONS-AND-EMAIL.md`.
6. **Who records payments.** `invoice.record_payment` and `invoice.issue` default to founder and executive
   approval (Settings → Commercial policies).

## Verification checklist

Bank transfer:

- [ ] `BANK_TRANSFER_INSTRUCTIONS` set as a secret in production only; Integrations shows it **Set** and
      **Valid**; readiness gate "Bank-transfer remittance details" reads **Satisfied by manual process**.
- [ ] A fictional, non-test client in a development database: issue with **Mark issued**; Portal → Billing (as an
      owner) shows the lines and the invoice number as the reference; a viewer role sees "Billing is visible to
      owners and admins".
- [ ] With the variable unset, the same page shows "Contact us for payment details." and no details.
- [ ] A test company's invoice shows the test note, never the details.
- [ ] Workspace → Settings → Email templates → "Invoice available" preview shows the bank block (sample data).
- [ ] Record payment with a bank reference: status Paid, client activity "Payment recorded", revenue collected.

Stripe (test mode):

- [ ] Integrations → Payments shows **Test mode**, webhook secret set; **Run check** passes.
- [ ] Issue a payment page with "Payment page and bank transfer": Billing shows the Stripe (test mode) provider
      and "Payment page and bank transfer"; the portal shows **Pay online** and the test note in place of bank
      details.
- [ ] Pay with `4242…`: within seconds the invoice is Paid (provider confirmed); Stripe → Webhooks shows a 200
      for `invoice.paid`; a second delivery of the same event is answered "duplicate".
- [ ] Pay another with `4000 0000 0000 9995`: the invoice stays open, `payment_state` failed, founder notified.
- [ ] Refund part of a paid test invoice in the Stripe Dashboard: Billing shows the refund separately.
- [ ] Void an unpaid invoice from Billing: the Stripe page is voided too.
- [ ] Record a bank payment on a "both" invoice: the Stripe invoice shows "Paid out of band"; no double entry.
- [ ] Revenue figures exclude every test-mode invoice ("excluded" count on Billing).
- [ ] With an `sk_live_` key and `PAYMENTS_LIVE` unset: Integrations shows "Configured, disabled"; issuing a
      payment page is refused with the reason; nothing reaches Stripe.

Automated evidence: `tests/domain/bank-transfer.cjs` (pathways, defaults, remittance, test records, email,
out-of-band close, double-payment flag, readiness) and `tests/domain/payments.cjs` (Stripe request shape,
live-key refusal, webhook signatures, replay, revenue isolation), on SQLite and PostgreSQL:
`node scripts/test-domain.mjs bank-transfer` and `node scripts/test-domain.mjs payments`.

## Where it lives

| What | Where |
|---|---|
| Pathways, defaults, remittance parsing | `src/server/payments/bank-transfer.ts` |
| Issue, record, hosted invoice, webhooks, client view | `src/server/billing.ts` |
| Stripe REST adapter (pinned API version, idempotency, live gate, out-of-band close) | `src/server/payments/stripe.ts` |
| Webhook route | `src/app/api/webhooks/stripe/route.ts` |
| Invoice email | `src/server/email/templates/invoice-available.ts`, sent by `invoice.issued` in `src/server/handlers.ts` |
| Client view | `src/app/portal/(app)/billing/page.tsx` via `src/portal/source/db.ts` |
| Staff controls | `src/app/workspace/(app)/billing/page.tsx`, `actions.ts` |
| Schema | migration `0007_invoice_payment_methods` (`invoices.payment_methods`) |
| Manifest and readiness | `src/server/config.ts` (`BANK_TRANSFER_INSTRUCTIONS`), `src/server/readiness.ts` |
