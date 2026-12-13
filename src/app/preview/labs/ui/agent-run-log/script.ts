import type { RunSource } from "@/labs/ui/agent-run-log/AgentRunLog";
import type { ReplayEvent } from "@/labs/ui/agent-run-log/run-replay";

/* The demo's scripted run. Example data throughout: the shop, ticket,
   order, policy and people are fictional, and nothing is sent. */

export const SOURCES: RunSource[] = [
  { id: "S1", title: "Ticket T-2093", detail: "helpdesk record · example data" },
  { id: "S2", title: "Refund rules, version 4, rule 3.2", detail: "internal policy · example data" },
  { id: "S3", title: "Order FN-20419", detail: "order system record · example data" },
];

export const SCRIPT: ReplayEvent[] = [
  {
    step: {
      id: "plan",
      type: "plan",
      title: "Resolve ticket T-2093",
      items: ["Read the ticket and the order", "Check the refund rules", "Propose a refund for a person to approve", "Draft the reply"],
    },
  },
  {
    wait: 500,
    ms: 180,
    tool: {
      id: "t-ticket",
      type: "tool",
      name: "tickets.get",
      args: { ticket: "T-2093" },
      result: { subject: "Lamp arrived with a cracked shade", customer: "{{customer name}}", email: "{{email address}}", photos: 1 },
      status: "ok",
      durationMs: 180,
    },
  },
  {
    wait: 300,
    ms: 240,
    tool: {
      id: "t-order",
      type: "tool",
      name: "orders.get",
      args: { order: "FN-20419" },
      result: { items: [{ sku: "HW-40-GR", price: "48.00" }], paid: "GBP 48.00", delivered: "2026-12-09" },
      status: "ok",
      durationMs: 240,
    },
  },
  {
    wait: 300,
    stream: "m-facts",
    text: "The ticket reports a cracked shade, with one photo attached [S1]. The order is one lamp at GBP 48.00, delivered on 9 December [S3]. The customer's details stay redacted in this run: {{customer name}}, {{email address}}.",
  },
  {
    wait: 400,
    ms: 3000,
    tool: {
      id: "t-policy-1",
      type: "tool",
      name: "policy.search",
      args: { query: "item damaged on arrival", collection: "refund-rules" },
      status: "error",
      durationMs: 3000,
      error: "Timed out after 3.0 s. Retrying with the same query.",
      attempt: 1,
      maxAttempts: 3,
    },
  },
  {
    wait: 600,
    ms: 420,
    tool: {
      id: "t-policy-2",
      type: "tool",
      name: "policy.search",
      args: { query: "item damaged on arrival", collection: "refund-rules" },
      result: { matches: [{ rule: "3.2", text: "Items damaged in transit are refunded in full, to the original payment method." }] },
      status: "ok",
      durationMs: 420,
      attempt: 2,
      maxAttempts: 3,
      retryOf: "t-policy-1",
    },
  },
  {
    wait: 300,
    stream: "m-rule",
    text: "Rule 3.2 refunds items damaged in transit in full, to the original payment method [S2]. A refund of GBP 48.00 fits the rule [S2] [S3]. Money is about to move, so a person decides.",
  },
  {
    wait: 400,
    approval: { id: "a-refund", type: "approval", title: "Send a refund of GBP 48.00 to the original payment method", status: "waiting" },
    approved: [
      {
        wait: 300,
        ms: 610,
        tool: {
          id: "t-refund",
          type: "tool",
          name: "payments.refund",
          args: { order: "FN-20419", amount: "48.00", currency: "GBP" },
          result: { refund: "RF-7731", state: "submitted" },
          status: "ok",
          durationMs: 610,
        },
      },
      {
        wait: 300,
        stream: "answer",
        type: "answer",
        text: "Refund RF-7731 is submitted for GBP 48.00 [S3]. Draft reply for a person to send: “Sorry your lamp arrived damaged. We have refunded GBP 48.00 to your original payment method.” The reply cites rule 3.2 [S2] and the ticket photo [S1].",
      },
    ],
    declined: [
      {
        wait: 300,
        stream: "answer",
        type: "answer",
        text: "No refund was sent. The ticket goes back to the queue with these findings attached [S1] [S3], and rule 3.2 noted for the person who picks it up [S2].",
      },
    ],
  },
];
