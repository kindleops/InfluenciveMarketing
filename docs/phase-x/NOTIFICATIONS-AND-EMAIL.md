# Inquiry notifications and corporate email

Two separate questions, prepared and not activated:

- **(a)** how Ascervon's team hears about a new inquiry the moment it is saved, and
- **(b)** how the company's own email (people's mailboxes, and the system's sending address) is set up on the
  domain without the two getting in each other's way.

Costs for every option (mailbox providers, Resend, chat tools) are researched separately: see the approval desk.

## (a) Internal inquiry notifications

The rule that does not change: **the inquiry is saved first.** `POST /api/inquiry` writes the company, contact,
opportunity and attribution to the CRM before any alert is attempted. An alert that fails never loses the
inquiry; it is recorded on the inquiry (`inquiries.delivery`) and raises a **critical** workspace notification
("An inquiry alert could not be delivered") with a link to the opportunity. The visitor is told it was received.

Any combination of the options below can be used together.

### 1. Workspace notifications (on today, nothing to configure)

Every new inquiry notifies the founder, executives and sales in the workspace (Notifications, the bell in the
header) as **Commercial**, "New inquiry: …", linked to the opportunity. Each person can set the Commercial
category to all, actionable only, or off in their notification preferences. This works with no email or chat
configured, but someone has to open the workspace to see it.

### 2. Email to a team inbox (Resend)

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | `re_…` (secret) |
| `INQUIRY_TO_EMAIL` | the inbox that receives alerts, e.g. `inquiries@ascervon.com` |
| `INQUIRY_FROM_EMAIL` | a sender on a domain verified in Resend, e.g. `Ascervon <alerts@send.ascervon.com>` |

The alert email carries the whole brief (answers, contact details, stack, notes, blueprint, attribution) with
`Reply-To` set to the visitor, so it should go to an internal inbox only. It is an internal alert, so it is sent
as soon as these are set: it does **not** wait for `OUTBOUND_EMAIL` (which governs client email only).

Setup: create the Resend account, add and verify the sending domain (DNS in part (b)), create an API key with
**Sending access** limited to that domain, set the three variables as secrets/variables on the worker, submit a
test brief on the preview, and check Integrations → Email → **Run check**.

### 3. Chat webhooks (`INQUIRY_WEBHOOK_URL`)

Paste the webhook URL the chat tool gives you. The system recognises the service by the URL and sends that
service's own minimal format (`src/server/inquiry-alert.ts`):

| Service | URL it recognises | What is sent |
|---|---|---|
| Slack (incoming webhook) | `https://hooks.slack.com/services/…` | `{ "text": "New inquiry: <name>, <company>. <link\|Open the opportunity>" }` |
| Slack (Workflow Builder) | `https://hooks.slack.com/triggers/…` or `/workflows/…` | flat strings `text`, `name`, `company`, `link` |
| Discord | `https://discord.com/api/webhooks/…` (also discordapp.com, canary., ptb.) | `{ "content": "…", "allowed_mentions": { "parse": [] } }` (no @-mentions can fire) |
| Microsoft Teams | `*.logic.azure.com`, `*.environment.api.powerplatform.com` (Workflows), `*.webhook.office.com` (legacy connectors) | an Adaptive Card: "New inquiry", Name, Company, and an "Open the opportunity" button |
| Google Chat | `https://chat.googleapis.com/v1/spaces/…/messages?…` | `{ "text": "New inquiry: <name>, <company>. <link\|Open the opportunity>" }` |
| Anything else (Zapier, Make, a CRM, an own endpoint) | any other `https://` URL | the full inquiry as JSON, unchanged from before |

**Chat messages carry only the visitor's name, their company and a link** to the opportunity in the workspace
(`<NEXT_PUBLIC_SITE_URL>/workspace/opportunities/<id>`), which needs a staff sign-in to open. Never the email
address, phone, brief, message body or attribution: a chat channel is a wider audience than the CRM, and chat
history lives with the chat provider. Names and companies are flattened to one plain line without mention or
link syntax.

Guards: the URL must be `https` on the standard port, with no credentials in it, and must not be a private,
internal or literal-address host; for an unrecognised (generic) host every DNS answer is checked against the
private ranges before sending; redirects are never followed (a redirect counts as a failed delivery); the request
times out after 8 seconds. The URL is a secret: it is itself the credential for posting into the channel.

Integrations → Inquiry alerts shows which format the configured URL was recognised as (never the URL).

#### Slack

Incoming webhook (simplest):

1. api.slack.com/apps → **Create New App** → From scratch → name it (e.g. "Inquiry alerts") → the workspace.
2. **Incoming Webhooks** → turn on → **Add New Webhook to Workspace** → choose the channel (a private channel for
   the sales team is a good default) → Allow.
3. Copy the `https://hooks.slack.com/services/…` URL into `INQUIRY_WEBHOOK_URL` (as a secret).

Workflow Builder (if you want the message routed or formatted in Slack): new workflow → start **From a webhook**
→ add variables `text`, `name`, `company`, `link` (all text) → add the step **Send a message to a channel** using
those variables → publish → copy the `https://hooks.slack.com/triggers/…` URL. Workflow webhooks depend on the
Slack plan; the incoming webhook above does not.

#### Discord

1. Server Settings → **Integrations** → **Webhooks** → **New Webhook** (needs the Manage Webhooks permission).
2. Name it, choose the channel (restrict who can read it), **Copy Webhook URL**.
3. Set it as `INQUIRY_WEBHOOK_URL`.

#### Microsoft Teams (Workflows)

Microsoft is retiring Office 365 connectors (the old `*.webhook.office.com` incoming webhooks); use Workflows.
Both are recognised and both receive the same Adaptive Card.

1. In Teams, open the channel → **⋯** → **Workflows** → choose the template **Post to a channel when a webhook
   request is received**.
2. Name it, confirm the connection, pick the team and channel → **Add workflow**.
3. Copy the URL it shows (`https://prod-…logic.azure.com/workflows/…` or
   `https://…environment.api.powerplatform.com/powerautomate/automations/direct/workflows/…`) into
   `INQUIRY_WEBHOOK_URL`.
4. The workflow runs as the person who created it; if that account leaves, recreate the workflow.

#### Google Chat

Google Workspace accounts only (not personal Gmail).

1. Open the space → space name ▾ → **Apps & integrations** → **Webhooks** (Manage webhooks) → **Add webhook**.
2. Name it → **Save** → copy the `https://chat.googleapis.com/v1/spaces/…/messages?key=…&token=…` URL.
3. Set it as `INQUIRY_WEBHOOK_URL`.

### Verifying an alert path

1. Set the variable(s) on the **preview** worker first (secrets), deploy, and submit a brief from `/start` with
   fictional details.
2. The chat message (or email) arrives; the link opens the opportunity after sign-in.
3. The inquiry row records the outcome (`inquiries.delivery`, e.g. `{ "delivered": true, "outcome": ["200"] }`;
   204 for Discord, 202 for Teams Workflows). It is not shown on a workspace screen; read it with a database
   query if needed. No critical "alert could not be delivered" notification means it succeeded.
4. Break it on purpose (e.g. a revoked webhook) and submit again: the inquiry is still saved, the visitor still
   sees success, and a critical notification "An inquiry alert could not be delivered" appears.
5. Automated evidence: `node scripts/test-domain.mjs inquiry-alert` (formats, minimal content, guards, timeout,
   with fake endpoints) and `e2e/conversion.spec.ts` (a failing alert keeps the inquiry and notifies operators).

## (b) Corporate email setup

The founder chooses the mailbox provider (for people's inboxes: Google Workspace, Microsoft 365, Fastmail, Zoho
Mail or similar). Whatever the choice, two things share the domain and must not collide:

- **People's mailboxes** on the apex domain, `name@ascervon.com`: the mailbox provider owns the apex **MX**
  records and is listed in the apex **SPF** record.
- **System email** (client invitations, invoices, inquiry alerts) sent through Resend from a dedicated sending
  subdomain, **`send.ascervon.com`** (e.g. `Ascervon <hello@send.ascervon.com>`): every Resend record lives under
  that subdomain, so it never touches the apex MX or SPF, and a sending problem cannot damage the reputation of
  people's mail.

All records below are DNS-only (in Cloudflare: grey cloud; MX and TXT are never proxied). The providers' setup
screens show the exact values; the shapes here tell you where each goes and what must not be duplicated.

### Records

| Purpose | Name | Type | Value (shape) | Set by |
|---|---|---|---|---|
| Mailbox delivery | `ascervon.com` | MX | the provider's mail hosts and priorities (e.g. Google `smtp.google.com` 1; Microsoft `<tenant>.mail.protection.outlook.com` 0) | mailbox provider |
| Mailbox SPF | `ascervon.com` | TXT | `v=spf1 include:<provider's SPF host> ~all` (one record only: see below) | mailbox provider |
| Mailbox DKIM | provider's selector, e.g. `google._domainkey` (TXT) or `selector1._domainkey` / `selector2._domainkey` (CNAME, Microsoft) | TXT / CNAME | key from the provider's admin console; then switch signing on there | mailbox provider |
| Resend DKIM | `resend._domainkey.send.ascervon.com` | TXT | `p=…` public key shown by Resend | Resend |
| Resend bounce MX | `send.send.ascervon.com` (Resend's return-path subdomain under the sending domain) | MX | `feedback-smtp.<region>.amazonses.com`, priority 10 | Resend |
| Resend SPF | `send.send.ascervon.com` | TXT | `v=spf1 include:amazonses.com ~all` | Resend |
| DMARC | `_dmarc.ascervon.com` | TXT | staged policy, below | you |

Resend lists the exact names when the domain `send.ascervon.com` is added (Domains → Add domain); enter them as
shown, then press Verify. If the founder prefers system mail to come from the apex (`@ascervon.com`) instead, add
`ascervon.com` in Resend: its DKIM goes on `resend._domainkey.ascervon.com` and its bounce MX and SPF on
`send.ascervon.com`, which still does not touch the apex MX or SPF. The dedicated subdomain is the recommendation
because it keeps the two reputations apart.

After verification, set `OUTBOUND_FROM_EMAIL` and `INQUIRY_FROM_EMAIL` to addresses on the verified domain; the
Integrations email check confirms the domain is verified in Resend.

### SPF: one record per name, merged

- A hostname may have **exactly one** `v=spf1` TXT record. Two make SPF fail for everything (a permanent error),
  so never add a second one; merge instead: `v=spf1 include:_spf.google.com include:<other sender> ~all`.
- SPF is checked against the envelope sender (return-path) host, not the visible From. Resend's return-path is
  `send.…`, so the **apex SPF does not need Resend**; only services that send with the apex as the envelope
  sender belong there (the mailbox provider, and any other tool that asks for it).
- At most 10 DNS-querying terms (`include`, `a`, `mx`, `redirect`, `exists`) per evaluation, counting nested
  includes. Remove senders you no longer use.
- End with `~all` while setting up; `-all` once every legitimate sender is listed and DMARC reports are clean.
- If Cloudflare Email Routing (below) is the interim, it adds its own apex SPF; when a mailbox provider replaces
  it, replace that record (do not add a second one).

### DKIM

Each sender signs with its own selector, so they coexist: the mailbox provider's selector(s) at the apex and
Resend's `resend._domainkey` under the sending domain. Turn signing on in the mailbox provider's admin console
after the record has propagated. Rotate a key by publishing the new selector first.

### DMARC: staged

DMARC passes when SPF or DKIM passes **and** is aligned with the visible From domain (relaxed alignment, the
default, accepts any subdomain of `ascervon.com`, so `send.ascervon.com` aligns).

1. **Monitor** (2 to 4 weeks): `v=DMARC1; p=none; rua=mailto:dmarc@ascervon.com; fo=1`. Read the aggregate
   reports (or send them to a DMARC report service); confirm the mailbox provider and Resend both pass.
2. **Quarantine, gradually**: `v=DMARC1; p=quarantine; pct=25; rua=mailto:dmarc@ascervon.com`, then `pct=100`.
3. **Reject**: `v=DMARC1; p=reject; rua=mailto:dmarc@ascervon.com`. Subdomains inherit the policy unless `sp=`
   says otherwise.

The `rua` mailbox must exist (or forward, see below) before the record is published.

### Interim at no cost: Cloudflare Email Routing

> **Superseded for Ascervon.** Google Workspace is the chosen mailbox provider (see `INFRASTRUCTURE-AND-EMAIL-PLAN.md` §3). Email Routing requires the apex MX records to itself and refuses to run alongside Google's, so it is **not** used on this domain. This section is kept only for reference.

Until a mailbox provider is chosen, Cloudflare Email Routing can receive mail for the domain and forward it to an
existing inbox. It requires the domain's DNS to be on Cloudflare (it is the same account as the Workers).

1. Cloudflare dashboard → the domain → **Email** → **Email Routing** → Get started / Enable. It adds its MX
   records (`route1/2/3.mx.cloudflare.net`), an apex SPF TXT and its DKIM record; remove any other apex MX first.
2. **Destination addresses**: add the founder's existing inbox and confirm the verification email.
3. **Routing rules**: create the addresses that should exist, e.g. `hello@`, `inquiries@`, `billing@`,
   `dmarc@`, each forwarding to the verified destination (or enable catch-all, which also attracts spam).
4. Set `NEXT_PUBLIC_CONTACT_EMAIL` and `INQUIRY_TO_EMAIL` to those addresses.

Limits: forwarding only. It cannot send as `@ascervon.com` from a mail client (replies go out from the personal
address unless a sending service is set up), and forwarded mail can fail a sender's DMARC at some receivers.
System mail is unaffected: Resend on `send.ascervon.com` works alongside it. When the mailbox provider is chosen,
disable Email Routing, replace its MX and SPF with the provider's (one SPF record), add the provider's DKIM, and
recreate the addresses as mailboxes or aliases.

### What the founder decides

1. The mailbox provider (and how many mailboxes): cost per seat, see the approval desk.
2. Whether system mail comes from `send.ascervon.com` (recommended) or the apex.
3. Which inquiry alert paths to turn on: workspace only (today), email, a chat webhook, or both.
4. When to switch client email on (`OUTBOUND_EMAIL=on`), after the sending domain verifies and a test send to an
   internal address is checked.
5. The DMARC report address and when to move from `p=none` to `quarantine` and `reject`.

### Checklist

- [ ] Exactly one `v=spf1` record at the apex (`dig +short TXT ascervon.com`), and one at the Resend return-path
      host.
- [ ] Mailbox provider MX in place; a test message from an outside address arrives; replies go out signed (DKIM
      pass in the received headers).
- [ ] Resend shows the domain **Verified**; Integrations → Email → Run check passes.
- [ ] A test send shows `spf=pass`, `dkim=pass` and `dmarc=pass` in the recipient's headers.
- [ ] `_dmarc` at `p=none` with reports arriving; staged to `quarantine` and `reject` on schedule.
- [ ] Inquiry alerts verified per (a) on the preview before production.
