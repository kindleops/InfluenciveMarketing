import { Card, Notice } from "@/components/workspace/ui";

/** AI proposal drafting (stub — being built by Workstream D). */
export async function ProposalAiDraft({ proposalId }: { proposalId: string }) {
  return (
    <Card title="Drafting assistant" id={`aidraft-${proposalId}`}>
      <Notice title="Not available yet">AI drafting for this proposal is not available yet.</Notice>
    </Card>
  );
}
