import { Card, Notice } from "@/components/workspace/ui";

/** Opportunity intelligence summary (stub — being built by Workstream D). */
export async function OpportunityIntelligence({ opportunityId }: { opportunityId: string }) {
  return (
    <Card title="Opportunity intelligence" id={`intel-${opportunityId}`}>
      <Notice title="Not available yet">No opportunity brief has been generated for this opportunity.</Notice>
    </Card>
  );
}
