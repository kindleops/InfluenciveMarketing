import type { Metadata } from "next";
import { requireStaff } from "@/server/next/auth";
import { ENGAGEMENT_LABEL, PATHS } from "@/server/lifecycle";
import type { EngagementType } from "@/server/lifecycle";
import { Card, Notice, PageHeader } from "@/components/workspace/ui";
import { ActionForm, Area, Check, Field, Select } from "@/components/workspace/forms";
import { createProspectAction } from "./actions";

export const metadata: Metadata = { title: "New opportunity" };

export default async function NewOpportunity() {
  await requireStaff("crm.write");
  const types = (Object.keys(PATHS) as EngagementType[]).map((t) => ({ value: t, label: ENGAGEMENT_LABEL[t] ?? t }));
  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 820 }}>
      <PageHeader crumbs={[{ label: "Opportunities", href: "/workspace/opportunities" }, { label: "New" }]} title="New opportunity" lead="Record a researched or referred prospect. It enters the same pipeline as website inquiries. Nothing is sent to anyone from here." />
      <Notice tone="info" title="Evidence, not assumptions">
        Record only what is publicly observable (their website, listings, job posts), with where you saw it. Run the Business Audit from the opportunity for evidence-backed findings. Outreach drafts are saved for review and sent by a person, one at a time.
      </Notice>
      <Card title="Prospect">
        <ActionForm action={createProspectAction} submit="Create opportunity" variant="primary">
          <Field label="Company" name="company" required />
          <Field label="Website" name="website" placeholder="example.com" />
          <Field label="Contact name" name="contactName" hint="The person who would decide; leave empty if unknown." />
          <Field label="Contact email" name="contactEmail" type="email" hint="Only a published business address or one given to you." />
          <Field label="Role" name="contactRole" placeholder="e.g. Operations director" />
          <Select label="Engagement type" name="engagementType" options={types} defaultValue="general" required />
          <Select label="Source" name="source" options={[{ value: "research", label: "Research" }, { value: "referral", label: "Referral" }, { value: "direct", label: "Direct contact" }]} defaultValue="research" required />
          <Area label="Why this business" name="summary" rows={3} required hint="One or two sentences: the opportunity you see." />
          <Area label="Public evidence" name="evidence" rows={5} hint="Observable facts with their source and date, one per line." />
          <Area label="Outreach draft (not sent)" name="outreachDraft" rows={6} hint="Personal, specific, one observation and one clear next step." />
          <Check label="Test record (excluded from reporting)" name="isTest" />
        </ActionForm>
      </Card>
    </div>
  );
}
