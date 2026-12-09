import { brand } from "../../../config/brand";
import type { Template } from "./types";
import { first } from "./types";

export type ClientInvitationData = { name: string; companyName: string; url: string; expiresDays?: number };

export const clientInvitation: Template<ClientInvitationData> = {
  name: "client_invitation",
  label: "Client portal invitation",
  when: "When onboarding starts, or an operator invites a client user.",
  sample: { name: "Dana Sample", companyName: "Sample Co. (fictional)", url: "https://example.com/portal/invite/sample", expiresDays: 14 },
  render: (d) => ({
    subject: `Your ${brand.name} client portal invitation`,
    preheader: "Set a password to open your client portal.",
    heading: `Welcome, ${first(d.name)}.`,
    paragraphs: [
      `Your client portal for ${d.companyName} is ready. It holds your onboarding checklist, deliverables to review, approvals, messages and invoices in one place.`,
      "Open the link to set your password. We have pre-filled what you already told us, so please correct rather than re-type.",
    ],
    action: { label: "Open your portal", url: d.url },
    footnote: `This invitation link works once and expires in ${d.expiresDays ?? 14} days. If it has expired, reply and we will send a new one.`,
  }),
};
