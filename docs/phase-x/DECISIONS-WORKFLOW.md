# Founder decisions — from the private desk into the application

**Status:** built and tested (domain tests on SQLite and Postgres). Recording a
decision **activates nothing**: no deploy, no provisioning, no purchase, no
charge, no outbound email, no setting change.

This repository is public. Nothing here, in the code or in the tests holds a
price, an amount, a margin value or any other founder number. Those live only
in the database, entered by a founder.

## The register

`src/server/commercial/decisions.ts` holds the catalogue: one key per decision
(`arch.*`, `policy.*`, `price.*`, `spend.*`, `act.*`, `blk.*`), a plain title, a
category and **where the decision is activated**. The workspace page is
`/workspace/decisions` (Admin → Founder decisions).

| Who | Can |
| --- | --- |
| Founder | Read, record a status with a note, import a desk export, confirm or discard each imported proposal |
| Executive | Read the register and its history |
| Everyone else | Nothing: the domain refuses them |

Statuses: approved, approved in principle, changes requested, deferred,
rejected (and "not recorded" until the first decision). A note is required for
changes requested, rejected and approved in principle.

**Prices are decided one key at a time.** A `price.*` key may only be
approved, deferred or sent back with changes requested. There is no bulk or
"approve all" control anywhere, and an approval in the register does not
approve a band or a catalog price: that is still done on the Commercial model
(band approvals) and the Catalog (per-service price approval).

## Desk → export → import → confirm

1. **Desk.** The founder decides on the private desk (outside this repository).
2. **Export.** The desk produces a JSON file:

   ```json
   {
     "format": "ascervon-decisions/1",
     "exportedAt": "<ISO 8601 date and time>",
     "decisions": [{ "key": "arch.database", "status": "approved", "note": "", "decidedAt": "<ISO 8601>" }]
   }
   ```

3. **Import.** On `/workspace/decisions` the founder uploads the file or pastes
   it. Validation is strict and refuses the whole file with a reason when it
   is larger than 64 KB, is not JSON, has the wrong `format`, has any field
   not shown above, names an unknown key or status, repeats a key, carries a
   note longer than 1,000 characters, lacks a required note, or gives a price
   a status prices cannot have. Entries with status `unrecorded` are ignored.
4. **Pending.** An import changes **no** status. Each entry becomes a proposal
   on its decision: "From desk export (date): <status> — confirm or discard".
   A newer export replaces an unresolved older proposal for the same key; the
   older one stays in the audit as superseded.
5. **Confirm or discard.** The founder confirms (the status is written with
   source `desk_import`) or discards (the status is unchanged) each proposal,
   one at a time.

## The audit is append-only

Every change is written in one transaction as:

- the current row in `founder_decisions`,
- an event in `founder_decision_events` (`from_status → to_status`, note, actor,
  source, time), and
- an entry on the single timeline (`activities`, kinds `decision.recorded`,
  `decision.import_received`, `decision.import_discarded`).

No code path updates or deletes an event (a domain test scans `src/` for one).
Imports are events too: `pending:<status>`, resolved by a later
`<status>` (confirmed), `discarded:<status>` or `superseded:<status>` event
whose `ref` names the proposal. A unique index on `ref` lets each proposal be
resolved once. Migration: `0009_founder_decisions`.

## Margin: floor and target, never one "margin"

Two separate founder settings, both "not set" until entered on Workspace →
Commercial model → Margin policy:

- **Minimum gross margin (floor):** the lowest margin any quote may carry
  without a recorded founder exception.
- **Target gross margin:** what pricing aims for.

Each is a percentage above 0 and below 100, and the floor is never above the
target. Every change is on the timeline (`commercial.margin_policy_set`) with
the old and new value. Recording the `policy.margin_minimum` or
`policy.margin_target` decision does not set either value; the founder enters
them in the fields.

Where they apply:

- **Proposals.** A proposal may carry an estimated delivery cost (whole cents;
  anyone who can write proposals; migration `0008_proposal_delivery_cost`).
  Margin = (final total − cost) / final total, on the total of every priced
  line, so a discount written into the lines is covered. Below the floor, the
  proposal cannot be approved or shared until the price or cost changes, or a
  founder records a margin exception with a reason. Editing the total or the
  cost afterwards voids the exception (recorded on the timeline). Between the
  floor and the target it is allowed with a warning. With no cost entered the
  page says "margin not checked" and nothing is blocked.
- **Revenue center.** Measured gross margin is compared with both: below the
  floor is flagged, between is "below target", at or above the target is on
  target, and "not measured" stays as it was.
