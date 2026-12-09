import type { Template } from "./types";
import { first, formatDay } from "./types";

export type ApprovalRequestedData = { name: string; title: string; projectName: string; url: string; dueAt?: string | null };

export const approvalRequested: Template<ApprovalRequestedData> = {
  name: "approval_requested",
  label: "Approval requested",
  when: "When a deliverable is submitted for the client's decision.",
  sample: { name: "Dana Sample", title: "Sample intake workflow, version 1", projectName: "Sample project (fictional)", url: "https://example.com/portal/approvals", dueAt: "2027-01-20T00:00:00.000Z" },
  render: (d) => ({
    subject: `Your review is needed: ${d.title}`,
    preheader: "Approve it, or tell us what should change.",
    heading: `${first(d.name)}, your review is needed.`,
    paragraphs: [`${d.title} for ${d.projectName} is ready for your decision. You can approve it, or request changes and say what should be different.`, "The next milestone starts once it is approved."],
    facts: d.dueAt ? [["Requested by", formatDay(d.dueAt)]] : undefined,
    action: { label: "Review and decide", url: d.url },
  }),
};
