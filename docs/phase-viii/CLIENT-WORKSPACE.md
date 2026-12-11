# Client workspace — launch audit and the future client assistant

## What a first client gets today

| Need | Where | Status |
| --- | --- | --- |
| Secure authentication | Sign-in, scrypt passwords, sessions, password recovery, sign-out of other sessions, optional TOTP MFA (required for founder/executive) | Tested (`e2e/account-security.spec.ts`) |
| Organisation-level isolation | Every query scoped to the client's company; cross-tenant attempts refused | Tested (`e2e/lifecycle.spec.ts` 9, domain tests) |
| Project visibility and milestones | Projects page with milestones and status meanings | Tested (`e2e/lifecycle.spec.ts` 7–10) |
| Deliverables | Delivered work for review; client approval recorded | Tested (lifecycle 8, 8c) |
| Agreements | Proposal and agreement on secure links; executed record | Tested with the test signature adapter |
| Invoices | Billing page; test invoice issued and paid | Tested with the test payment adapter |
| Communications | Messages with replies in context | Tested (`e2e/portal.spec.ts`) |
| Approvals | Approvals that explain themselves and guard high-impact decisions | Tested (`e2e/portal.spec.ts`) |
| Support | Help page plus messages to the studio; no separate ticket queue | Implemented (messages are the support channel) |
| Reporting | Analytics with an accessible data table; growth and campaign views | Tested (`e2e/portal.spec.ts`) |
| Roles inside a client | Owner, admin, member, viewer; a viewer can't approve or see billing | Tested |

Gaps that do not block a first engagement: meeting scheduling inside the
workspace (no approved integration; meetings are arranged by message), a
dedicated support ticket queue, and the client assistant below.

## Client assistant — architecture (not built; post-launch)

A project-aware assistant that answers a client's questions about **their
own** engagement: status, what is waiting on them, what was delivered, what an
invoice covers.

- **Scope by construction.** Every retrieval and tool call takes the signed-in
  client's company id from the session, never from the model or the question.
  The tools are the same server functions the workspace pages already call,
  so tenant isolation is the existing, tested code path.
- **Read-only tools.** `project_status`, `pending_approvals`,
  `deliverables`, `invoice_summary`, `recent_messages`. No tool can send,
  approve, pay, change scope or reach another company.
- **Grounding.** Answers cite the records they came from (with links into the
  workspace). Questions outside the engagement get a referral to the team.
- **Untrusted text.** Client messages and documents are passed as fenced,
  untrusted data, as the public consultant does today.
- **Cost and monitoring.** The existing metered AI path: monthly budget
  reservation, per-company daily cap, run ledger, evaluation set from real
  (anonymised) workspace questions before release.
- **Consent and retention.** Off by default per client organisation; enabled
  by the client's owner; transcripts kept for the agreement's retention
  period and visible to the client.
