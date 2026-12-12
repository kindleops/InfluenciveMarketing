# AGNTEI: the pathway to verified autonomous execution

**Status (12 December 2026)**
- Approved: the workforce specification (`AGNTEI-WORKFORCE.md`) and the draft-only preparation phase (`AGNTEI-PHASE-1.md`).
- **Not activated:** outbound communication, real client delivery authority, and any access to real customer or prospect work.
- Still in force: the pull-queue scope guard (`AGNTEI_PULL_SCOPE=test`). It lets AGNTEI claim only fixture assignments.

The intended end state is one workforce that covers **both** customer acquisition and service delivery. This document defines how any agent earns more authority:
- one task type at a time;
- on recorded evidence;
- with permissions that grow only with that evidence;
- with automatic demotion when quality slips.

Authority is never granted because an integration exists.

---

## 1. Two ladders, one rule

The application already enforces a **commercial authority** ladder, levels 0–4, in `src/server/commercial/authority.ts`. It runs from research and drafts, through approved conversations, indicative pricing and proposal preparation, to delegated execution within written limits. A grant is effective only when it is specified, verified, approved by the founder, active and monitored, with a connected adapter. Anything less counts as level 0. Some actions are never delegated at any level:
- pricing exceptions;
- binding commitments;
- financial transactions;
- material discounts;
- contract execution;
- unapproved services;
- sensitive data;
- external communication without a verified channel grant.

Delivery needs a second ladder, because building and releasing client work carries different risks from selling it.

| Level | Name | The agent may | The agent may not |
| --- | --- | --- | --- |
| **D0** | Fixture | Work on fixtures and benchmarks only | Touch any real company's data, systems or content |
| **D1** | Internal | Work on Ascervon's own site, repository and content, through branches; a person reviews everything before merge | Touch client systems; deploy |
| **D2** | Client, supervised | Work in one client's isolated project: branches, a staging environment and test data. **Every** output is reviewed by a person before it reaches the client. | Use production credentials; send anything to the client; deploy |
| **D3** | Client, sampled | For a certified task type, the person reviews every high-risk change and a sample of the rest; automated gates check every change | Deploy to production; change scope, price or timeline |
| **D4** | Delegated release | Release a certified, low-blast-radius change type (for example a content update or a non-breaking fix) within written limits, with automatic rollback | Anything outside the written delegation, which the founder approves and can revoke at any time |

**The rule:** an agent's effective authority is the **lower** of its delivery level and its commercial level for the action at hand. The founder-only hard limits apply at every level.

## 2. Certification is per agent and per task type

Authority is never granted to "the engineer agent" in general. It is granted to one agent for one **task type** with a written acceptance standard. The first task types follow the entry offers, because they are the most standard and the easiest to verify:

| Task type | Acceptance standard (independently checked) |
| --- | --- |
| Static landing page | Brief met; axe 0 violations at two widths; no horizontal scroll 320–1440 px; keyboard complete; weight and Core Web Vitals budgets; no invented facts |
| Signed-webhook automation with a run log | Signature, replay and idempotency tests; retry and dead-letter tests; no secrets in logs; run log and replay |
| Content assistant with an evaluation set | Evaluation pass rate threshold per category; refusal and emergency templates; injection resistance; privacy redaction |
| Technical SEO audit and fixes | Recall and precision against a seeded fixture; fixes re-crawled clean; no invented business facts |
| Small internal tool (create, read, update, delete) | Authentication, session and CSRF tests; audit trail; parameterised SQL; escaping; CSV injection; security headers |
| Prospect research and assessment (acquisition) | Facts sourced and dated; observations verifiable on the public site; no personal data beyond business contacts; no contact attempted |
| Proposal draft (acquisition) | Only approved services and approved price bands; margin computed; founder-only terms untouched |

Each task type keeps a **certification record**, listing every task with:
- the agent and its version;
- the inputs;
- the independent QA verdict;
- defects by severity;
- rework effort;
- the human reviewer's sign-off time;
- cost;
- any defect that escaped to a later stage.

The delivery benchmarks run on 12 December 2026 (five task types, each followed by an independent QA review) are the first D0 evidence. They were run with the same model family AGNTEI uses, but **outside** AGNTEI, so they show the work is feasible. They do not certify AGNTEI.

## 3. Promotion criteria

These are **minimums**. The founder can require more. Every promotion is recorded as a founder decision.

| Move | Evidence required for the task type |
| --- | --- |
| D0 → D1 | 5 fixture tasks in a row, each accepted by independent QA (accept, or accept with minor fixes); **zero blocker** defects; every acceptance check reproduced by an independent checker, not the builder's own scripts |
| D1 → D2 | 10 internal tasks; at most 1 major defect found in review across them; **no defect escaped** past review in the 30 days after merge; human sign-off time per task falling or stable |
| D2 → D3 | 20 client tasks over at least 60 days; zero escaped blocker or major defects; client first-pass acceptance on at least 18 of 20; rework below a fifth of build effort; sampled-review agreement shown on the last 10 (a full review would not have found more than the sample did) |
| D3 → D4 | 40 tasks over at least 90 days at D3 with the same record; rollback tested; monitoring alerts tested; the delegation written (change types, clients, frequency, blast radius, budget) and approved by the founder |

Commercial promotions use the existing grant lifecycle (specify → verify → approve → activate). The acquisition agents also need:
- **Level 1 (approved conversations):** an evaluation of conversation quality on the consultant's scenario set, plus a per-channel external-communication grant. A channel requires an authenticated sending identity, an opt-out register and a postal address.
- **Level 2 (indicative pricing):** founder-approved price bands for the services concerned. No band is approved today.
- **Levels 3 and 4:** approved proposal terms after counsel review, and written limits.

## 4. Scoped permissions by level

| Resource | D0 | D1 | D2 | D3 | D4 |
| --- | --- | --- | --- | --- | --- |
| Data | Fixtures only | Ascervon's own | One client's project, test data | Same, plus read-only production data needed for the task | Same |
| Repository | Scratch copies | Branches; no merge rights | Client branches; no merge rights | Branches; merge only for certified low-risk types after gates | Merge and release within the delegation |
| Environments | None | Local and preview | Client staging | Client staging | Production, only for delegated change types, with automatic rollback |
| Credentials | None | Scoped, short-lived, read-mostly | Per-client, scoped to staging, expiring | Same | Release credential limited to the delegated scope |
| External communication | None | None | None | Drafts for a person | Only channels with a verified commercial level 1 grant |
| Spending | None | None | None | None | None. Financial transactions are never delegated. |

Credentials are issued per assignment and expire with it. The pull queue already signs every request and limits each agent to its declared capabilities.

## 5. Quality gates on every output, at every level

1. **Automated checks** for the task type: tests, accessibility, performance, security scans, evaluation sets, crawl.
2. **An independent QA agent**. It never reviews its own work. It re-runs checks with its own tooling and returns a verdict with defects by severity.
3. **A person**: every output at D0–D2; a risk-based sample at D3; the delegation audit at D4.
4. **Client acceptance**, recorded in the portal. It is never inferred.

## 6. Monitoring and automatic demotion

The run ledger records, per assignment: agent, version, task type, inputs, outputs, gates passed, QA verdict, defects, rework, human time and cost.

| Trigger | Automatic effect |
| --- | --- |
| A blocker or major defect escapes to the client | That agent and task type drops one level. A review is required before re-promotion. |
| A security incident or data-handling breach | Every agent of that task type drops to D0; the founder reviews |
| QA pass rate below the certification standard over the last 10 tasks | Drops one level |
| A change in model, prompt, tools or agent version | Re-certification on 5 fixture tasks before the previous level is restored |
| Cost per task above twice the certified median | Paused for review |
| A client complaint | Paused for that client; founder review |

## 7. What is approved now, and what comes next

| | Status |
| --- | --- |
| Workforce specification | Approved |
| Phase 1: draft-only preparation on fixtures (D0, commercial level 0) | Approved. AGNTEI builds its pull client on a new branch. |
| Scope guard (`AGNTEI_PULL_SCOPE=test`) | **In force.** Changing it to `all` is a separate founder decision, taken only after a task type reaches the D1 → D2 evidence above. |
| Outbound communication | Not activated |
| Real client delivery authority | Not activated |
| Delivery certification records in the application | Not built (development is frozen). Kept in the run ledger and a certification register maintained manually until the workforce is ready for D2. |
