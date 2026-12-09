import type { Template } from "./types";
import { first, formatDay } from "./types";

export type ProposalAvailableData = { name: string; reference: string; title: string; url: string; expiresAt?: string | null };

export const proposalAvailable: Template<ProposalAvailableData> = {
  name: "proposal_available",
  label: "Proposal available",
  when: "When an approved proposal is shared with the client.",
  sample: { name: "Dana Sample", reference: "PRO-0000", title: "Sample proposal: intake automation", url: "https://example.com/p/sample", expiresAt: "2027-02-01T00:00:00.000Z" },
  render: (d) => ({
    subject: `Your proposal is ready: ${d.title}`,
    preheader: `Proposal ${d.reference} is ready to review.`,
    heading: `${first(d.name)}, your proposal is ready.`,
    paragraphs: ["It sets out the scope, approach, timeline and investment we discussed. You can comment on any section, ask for changes, or accept it from the page."],
    facts: [["Reference", d.reference], ...(d.expiresAt ? ([["Link valid until", formatDay(d.expiresAt)]] as [string, string][]) : [])],
    action: { label: "Review the proposal", url: d.url },
    footnote: "This link is personal to you. Please do not forward it.",
  }),
};
