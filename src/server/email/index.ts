import type { Db } from "../db";
import type { Actor } from "../auth/users";
import type { Purpose } from "../comms";
import { sendEmail } from "../comms";
import type { RenderedEmail } from "./layout";
import { renderLayout } from "./layout";
import type { Template } from "./templates/types";
import { inquiryReceived, type InquiryReceivedData } from "./templates/inquiry-received";
import { discoveryConfirmation, type DiscoveryConfirmationData } from "./templates/discovery-confirmation";
import { proposalAvailable, type ProposalAvailableData } from "./templates/proposal-available";
import { agreementStatus, type AgreementStatusData } from "./templates/agreement-status";
import { clientInvitation, type ClientInvitationData } from "./templates/client-invitation";
import { onboardingProgress, type OnboardingProgressData } from "./templates/onboarding-progress";
import { deliverableAvailable, type DeliverableAvailableData } from "./templates/deliverable-available";
import { approvalRequested, type ApprovalRequestedData } from "./templates/approval-requested";
import { projectUpdate, type ProjectUpdateData } from "./templates/project-update";
import { invoiceAvailable, type InvoiceAvailableData } from "./templates/invoice-available";

/**
 * Transactional email templates. Render with `renderTemplate(name, data)`
 * (subject + accessible HTML + plain text), send with `sendTemplate(...)`,
 * which goes through `sendEmail` and therefore keeps every guard: the
 * OUTBOUND_EMAIL switch, the authority policy for the purpose, test
 * companies never emailed, Resend idempotency, honest delivery states.
 */
export type TemplateData = {
  inquiry_received: InquiryReceivedData;
  discovery_confirmation: DiscoveryConfirmationData;
  proposal_available: ProposalAvailableData;
  agreement_status: AgreementStatusData;
  client_invitation: ClientInvitationData;
  onboarding_progress: OnboardingProgressData;
  deliverable_available: DeliverableAvailableData;
  approval_requested: ApprovalRequestedData;
  project_update: ProjectUpdateData;
  invoice_available: InvoiceAvailableData;
};
export type TemplateName = keyof TemplateData;

export const TEMPLATES: { [K in TemplateName]: Template<TemplateData[K]> } = {
  inquiry_received: inquiryReceived,
  discovery_confirmation: discoveryConfirmation,
  proposal_available: proposalAvailable,
  agreement_status: agreementStatus,
  client_invitation: clientInvitation,
  onboarding_progress: onboardingProgress,
  deliverable_available: deliverableAvailable,
  approval_requested: approvalRequested,
  project_update: projectUpdate,
  invoice_available: invoiceAvailable,
};

/** The purpose (and so the policy) each template is sent under. */
export const TEMPLATE_PURPOSE: Record<TemplateName, Purpose> = {
  inquiry_received: "transactional",
  discovery_confirmation: "transactional",
  proposal_available: "transactional",
  agreement_status: "transactional",
  client_invitation: "transactional",
  onboarding_progress: "client_update",
  deliverable_available: "client_update",
  approval_requested: "client_update",
  project_update: "client_update",
  invoice_available: "transactional",
};

export const isTemplateName = (n: string): n is TemplateName => Object.prototype.hasOwnProperty.call(TEMPLATES, n);

export function renderTemplate<K extends TemplateName>(name: K, data: TemplateData[K]): RenderedEmail {
  const t = TEMPLATES[name] as Template<TemplateData[K]>;
  if (!t) throw new Error(`Unknown email template ${name}`);
  return renderLayout(t.render(data));
}

/** Staff preview with the template's fictional sample data. */
export function previewTemplate(name: TemplateName): RenderedEmail & { label: string; when: string; purpose: Purpose } {
  const t = TEMPLATES[name] as Template<unknown>;
  return { ...renderLayout(t.render(t.sample)), label: t.label, when: t.when, purpose: TEMPLATE_PURPOSE[name] };
}

export async function sendTemplate<K extends TemplateName>(
  db: Db,
  actor: Actor,
  m: { template: K; data: TemplateData[K]; to: string; purpose?: Purpose; companyId?: string | null; opportunityId?: string | null; projectId?: string | null; correlationId?: string | null; isTest?: boolean },
) {
  const r = renderTemplate(m.template, m.data);
  return sendEmail(db, actor, {
    purpose: m.purpose ?? TEMPLATE_PURPOSE[m.template],
    to: m.to,
    subject: r.subject,
    body: r.text,
    html: r.html,
    template: m.template,
    companyId: m.companyId,
    opportunityId: m.opportunityId,
    projectId: m.projectId,
    correlationId: m.correlationId,
    isTest: m.isTest,
  });
}
