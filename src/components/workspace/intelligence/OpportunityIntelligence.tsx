import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { listBriefs } from "@/server/intelligence";
import { opportunityAiCost } from "@/server/ai/ledger";
import { aiStatus } from "@/server/ai";
import { formatUsd } from "@/server/ai/pricing";
import { Badge, Card, Empty } from "@/components/workspace/ui";
import { ActionForm } from "@/components/workspace/forms";
import { stamp } from "@/components/workspace/format";
import { Cites, briefProvenance } from "./BriefView";
import { generateBriefAction } from "./actions";
import s from "./intelligence.module.css";

/**
 * Compact opportunity intelligence for the opportunity workspace: the latest
 * brief's summary, suggested next action and top discovery questions, with
 * its provenance and cost, linking to the full brief.
 */
export async function OpportunityIntelligence({ opportunityId }: { opportunityId: string }) {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const [briefs, cost, status] = await Promise.all([listBriefs(db, staff, opportunityId), opportunityAiCost(db, staff, opportunityId), aiStatus(db)]);
  const page = `/workspace/opportunities/${opportunityId}/intelligence`;
  const latest = briefs[0];
  const canRun = staffCan(staff.role, "intelligence.run");
  const prov = latest ? briefProvenance(latest.data, latest.source) : null;

  return (
    <Card
      title="Opportunity intelligence"
      id={`intel-${opportunityId}`}
      meta={latest ? <Badge tone={prov!.tone}>{prov!.label}</Badge> : <span className={s.muted}>{status.label}</span>}
      action={
        <Link href={page} className={s.link}>
          {latest ? "Open brief" : "Open"}
        </Link>
      }
    >
      {latest ? (
        <div className={s.stack}>
          <p className={s.p}>
            {latest.data.content.summary.text}
            <Cites cites={latest.data.content.summary.cites} base={page} />
          </p>
          <div>
            <h3 className={s.h3}>Suggested next action</h3>
            <p className={s.p}>{latest.data.content.nextAction.action}</p>
          </div>
          {latest.data.content.discoveryQuestions.length > 0 && (
            <div>
              <h3 className={s.h3}>Top discovery questions</h3>
              <ol className={s.points}>
                {latest.data.content.discoveryQuestions.slice(0, 3).map((q, i) => (
                  <li key={i}>
                    <span className={s.num}>Q{i + 1}</span>
                    <span>{q.question}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <p className={s.muted}>
            v{latest.version} · {stamp(latest.created_at)} · {briefs.length} version{briefs.length === 1 ? "" : "s"} · AI cost {formatUsd(cost.totalMicros)} over {cost.runs.length} run{cost.runs.length === 1 ? "" : "s"}. Shown alongside the rules-based qualification, never instead of it.
          </p>
        </div>
      ) : (
        <Empty
          compact
          title="No brief yet"
          guidance={status.provider === "none" ? "No AI provider is configured. The rules-based qualification above still applies." : "Generate a brief with cited requirements, gaps, questions and engineering notes."}
          action={canRun && status.provider !== "none" ? <ActionForm action={generateBriefAction} submit="Generate brief" hidden={{ opportunityId }} inline /> : undefined}
        />
      )}
    </Card>
  );
}
