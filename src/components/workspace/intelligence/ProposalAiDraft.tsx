import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { latestProposalDraft } from "@/server/intelligence";
import { aiStatus } from "@/server/ai";
import { formatUsd } from "@/server/ai/pricing";
import { Badge, Card, Notice } from "@/components/workspace/ui";
import { ActionForm } from "@/components/workspace/forms";
import { stamp } from "@/components/workspace/format";
import { draftProposalAction } from "./actions";
import s from "./intelligence.module.css";

/**
 * AI proposal drafting. Saves a tailored draft as a new proposal version
 * (through saveVersion, so versioning, approval and placeholder checks still
 * apply). Text only: amounts come from approved catalog pricing; payment
 * terms, acceptance criteria and responsibilities carry over unchanged.
 */
export async function ProposalAiDraft({ proposalId }: { proposalId: string }) {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const [p, status, last] = await Promise.all([
    db.get<{ status: string }>("SELECT status FROM proposals WHERE id = ?", [proposalId]),
    aiStatus(db),
    latestProposalDraft(db, proposalId),
  ]);
  if (!p) return null;
  const closed = ["accepted", "declined", "withdrawn"].includes(p.status);
  const canRun = staffCan(staff.role, "intelligence.run") && staffCan(staff.role, "proposal.write");

  return (
    <Card title="Drafting assistant" id={`aidraft-${proposalId}`} meta={<Badge tone={status.provider === "test" ? "test" : status.provider === "none" ? "quiet" : "progress"}>{status.label}</Badge>}>
      <div className={s.stack}>
        <p className={s.p}>
          Drafts a tailored version from the opportunity&apos;s records, verified audit findings, the blueprint, discovery notes and the service catalog. It is saved as a new version for review; nothing is approved or shared. Prices come only from approved catalog pricing — other lines stay empty for commercial review. No legal terms or guarantees are written.
        </p>
        {status.provider === "test" && <Notice tone="test" title="Test provider">Drafts are fixtures for automated tests, not AI writing. Never share them with a client.</Notice>}
        {status.provider === "none" ? (
          <p className={s.muted}>No AI provider is configured. Edit the draft by hand; nothing here is required.</p>
        ) : closed ? (
          <p className={s.muted}>This proposal is closed.</p>
        ) : canRun ? (
          <ActionForm action={draftProposalAction} submit="Draft a new version" hidden={{ proposalId }} confirm="Create a new draft version from the opportunity's records? The current version is kept." inline />
        ) : (
          <p className={s.muted}>Drafting needs intelligence and proposal-writing access.</p>
        )}
        {last && (
          <div>
            <h3 className={s.h3}>Last attempt</h3>
            <p className={s.muted}>
              {stamp(last.created_at)} · <Badge tone={last.status === "ok" ? "positive" : "attention"}>{last.status.replace("_", " ")}</Badge> · {last.provider === "test" ? "test fixture" : last.model} · {formatUsd(last.cost_micros)}
            </p>
            {last.error && <p className={s.muted}>{last.error}</p>}
            {last.reviewNotes.length > 0 && (
              <>
                <h3 className={s.h3} style={{ marginTop: "0.75rem" }}>
                  Confirm before approval
                </h3>
                <ul className={s.points}>
                  {last.reviewNotes.map((n, i) => (
                    <li key={i}>
                      <span>
                        <Badge tone="attention">Review</Badge>
                      </span>
                      <span>{n}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
