import type { World } from "./types";
import { dollars } from "./freight";

/*
 * Contractor bill pay (Quarlen): one bill, from approval to the contractor's
 * bank. Whoever enters a payment may not sign it; a change of bank details
 * holds the payment, clears the signatures and has to be checked by phone;
 * the auditor is sent everything and can change nothing.
 */
export type Bill = { signs: 0 | 1 | 2; held: boolean; checked: boolean; paid: boolean; got: boolean; log: { who: string; what: string }[] };
export type BillAct = "sign" | "pay" | "bank" | "call" | "got" | "again";
export const AMOUNT = 18_400;
const PAYROLL = 21_600;
export const need = (over: number) => (AMOUNT > over ? 2 : 1);
export const ready = (s: Bill, over: number) => !s.held && s.signs >= need(over);

const START: Bill = { signs: 0, held: false, checked: false, paid: false, got: false, log: [{ who: "Contractor", what: "Sent the bill" }, { who: "Site lead", what: "Checked the work" }, { who: "Payables", what: "Entered it" }] };
const add = (s: Bill, who: string, what: string) => [...s.log, { who, what }];

export const PAYABLES: World<Bill, BillAct> = {
  title: ["Change it on one screen.", "It has changed on all four."],
  lead: "Four people hold one contractor’s bill, each on a screen of their own. Press anything. Then go below ground, where the software lives, and change the rule they all depend on.",
  label: "Example business, working model",
  business: "Quarlen",
  people: [
    { id: "approver", name: "The approver", at: "on site", never: "The approver’s phone is sent no account numbers." },
    { id: "auditor", name: "The auditor", at: "on a tablet", never: "The auditor is sent all of it and can change none of it." },
    { id: "clerk", name: "Payables", at: "in the office", never: "Payables is sent all of it, and can’t sign what it entered." },
    { id: "contractor", name: "The contractor", at: "in their own portal", never: "The contractor’s portal is never sent who has signed." },
  ],
  start: START,
  act: (s, a) => {
    if (a === "again") return START;
    if (s.paid) return a === "got" && !s.got ? { ...s, got: true, log: add(s, "Contractor", "Got the money") } : s;
    if (a === "bank" && !s.held) return { ...s, held: true, checked: false, signs: 0, log: add(s, "Contractor", "Changed the bank") };
    if (a === "call" && s.held) return { ...s, held: false, checked: true, log: add(s, "Payables", "Called to check") };
    if (a === "sign" && !s.held && s.signs < 2) return { ...s, signs: (s.signs + 1) as 1 | 2, log: add(s, s.signs ? "Owner" : "Manager", "Signed it") };
    if (a === "pay" && !s.held && s.signs > 0) return { ...s, paid: true, log: add(s, "Payables", "Paid it, once") };
    return s;
  },
  turn: (s, over) => (s.got ? null : s.paid ? "contractor" : s.held ? "clerk" : ready(s, over) ? "clerk" : "approver"),
  record: {
    id: "DT-1182",
    last: (s) => `${s.log[s.log.length - 1].who} ${s.log[s.log.length - 1].what.replace(/^./, (c) => c.toLowerCase())}`,
    fields: (s, over) => [
      { key: "status", name: "Status", value: s.got ? "Received" : s.paid ? "Paid" : s.held ? "On hold" : ready(s, over) ? "Ready to pay" : "To be signed", sees: ["approver", "auditor", "clerk", "contractor"] },
      { key: "amount", name: "Amount", value: dollars(AMOUNT), sees: ["approver", "auditor", "clerk", "contractor"] },
      { key: "signs", name: "Signatures", value: `${Math.min(s.signs, need(over))} of ${need(over)}`, sees: ["approver", "auditor", "clerk"] },
      { key: "bank", name: "Account", value: s.held || s.checked ? "Ends 7750" : "Ends 4471", sees: ["auditor", "clerk", "contractor"] },
      { key: "check", name: "Checked", value: s.held ? "Call first" : s.checked ? "By phone" : "On file", sees: ["approver", "auditor", "clerk"] },
      { key: "sent", name: "Sent", value: s.paid ? "Once" : "Not yet", sees: ["approver", "auditor", "clerk", "contractor"] },
      { key: "steps", name: "Steps", value: String(s.log.length), sees: ["auditor", "clerk"] },
    ],
  },
  rule: {
    from: "The owner asks",
    ask: "Two signatures on anything over ten thousand.",
    path: "src/rules/signatures.ts",
    name: "Second signature over",
    constant: "SECOND_OVER",
    first: 25_000,
    wanted: 10_000,
    values: [5_000, 10_000, 25_000, 50_000],
    show: (n) => n.toLocaleString("en-US").replace(",", "_"),
    body: {
      before: ["export function signatures(p: Payment) {", "  return p.amount > SECOND_OVER ? 2 : 1;", "}"],
      after: ["export function signatures(p: Payment) {", '  if (p.kind === "payroll") return 1;', "  return p.amount > SECOND_OVER ? 2 : 1;", "}"],
    },
    tests: [
      { name: "whoever enters a payment can’t sign it" },
      { name: "a new bank account clears the signatures" },
      { name: "Friday payroll goes out on one signature", fails: () => `Friday payroll is ${dollars(PAYROLL)} and signed already. This would ask for a second.` },
    ],
    passes: (n, excepted) => [true, true, excepted || PAYROLL <= n],
    except: "Leave payroll as it is",
    shipped: (n) => `Live on all four screens. This bill needs ${need(n) === 2 ? "two signatures" : "one signature"}.`,
  },
  files: [
    { path: "db/0031_payments.sql", why: "A bill can’t be paid twice.", lines: ["create table payments (", "  bill_id uuid not null unique references bills,", "  amount_cents bigint not null check (amount_cents > 0),", "  entered_by uuid not null,", "  signed_by uuid check (signed_by <> entered_by)", ");"] },
    { path: "docs/decisions/0012-bank-changes.md", why: "Why it is the way it is.", lines: ["# 12. A new account is checked by phone", "Status: accepted", "", "We call the number already on file, never the one", "in the message that asked for the change."] },
    { path: "docs/runbook.md", why: "What to do at two in the morning.", lines: ["## The bank’s API times out", "Do not send again. Look the payment up by its key.", "", "## Roll back a release", "Promote the previous build. Migrations only add."] },
    { path: ".github/workflows/ci.yml", why: "Nothing ships unchecked.", lines: ["on: [pull_request]", "jobs:", "  check:", "    steps:", "      - run: pnpm lint && pnpm typecheck", "      - run: pnpm test && pnpm e2e"] },
    { path: "README.md", why: "Where your next developer starts.", lines: ["# Bill pay", "pnpm install && pnpm dev", "", "Owner: Quarlen engineering", "Hosting: Quarlen’s own cloud account"] },
  ],
};
