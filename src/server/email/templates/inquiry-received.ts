import { brand } from "../../../config/brand";
import type { Template } from "./types";
import { first } from "./types";

export type InquiryReceivedData = { name: string; reference: string; summary?: string | null };

export const inquiryReceived: Template<InquiryReceivedData> = {
  name: "inquiry_received",
  label: "Inquiry received",
  when: "After a brief is saved from the website.",
  sample: { name: "Dana Sample", reference: "OPP-0000", summary: "Intake triage for a fictional property manager." },
  render: (d) => ({
    subject: `We received your brief (${d.reference})`,
    preheader: "Your brief is saved. A person reads every one.",
    heading: `Thanks, ${first(d.name)}. Your brief is saved.`,
    paragraphs: [
      `A person at ${brand.name} reads every brief. We will reply with next steps, or with questions if something needs clarifying.`,
      ...(d.summary ? [`What you told us: ${d.summary}`] : []),
    ],
    facts: [["Reference", d.reference]],
    footnote: "You received this because this address was entered on our brief form. If that was not you, you can ignore this message.",
  }),
};
