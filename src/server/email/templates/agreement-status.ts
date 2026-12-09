import type { Template } from "./types";
import { first } from "./types";

export type AgreementStatusData = { name: string; reference: string; title: string; status: "ready" | "out_for_signature" | "executed" | "void"; url?: string | null };

const COPY: Record<AgreementStatusData["status"], { heading: string; body: string }> = {
  ready: { heading: "Your agreement is ready to review", body: "The agreement is prepared from the accepted proposal. Nothing is binding until it is signed by both sides." },
  out_for_signature: { heading: "Your agreement is out for signature", body: "Please review and sign when ready. Reply to this message with any questions before you sign." },
  executed: { heading: "Your agreement is signed", body: "Thank you. The agreement is executed and onboarding starts next. You will receive a portal invitation separately." },
  void: { heading: "An agreement was withdrawn", body: "This agreement is no longer in effect. If this is unexpected, reply to this message and we will explain." },
};

export const agreementStatus: Template<AgreementStatusData> = {
  name: "agreement_status",
  label: "Agreement status",
  when: "When an agreement is ready, sent for signature, executed or voided.",
  sample: { name: "Dana Sample", reference: "AGR-0000", title: "Sample statement of work", status: "executed" },
  render: (d) => ({
    subject: `${COPY[d.status].heading} (${d.reference})`,
    preheader: COPY[d.status].heading,
    heading: `${COPY[d.status].heading}, ${first(d.name)}.`,
    paragraphs: [COPY[d.status].body],
    facts: [["Agreement", `${d.reference} · ${d.title}`]],
    action: d.url ? { label: "Open the agreement", url: d.url } : undefined,
  }),
};
