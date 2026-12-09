import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { listBriefs } from "@/server/intelligence";
import { opportunityAiCost } from "@/server/ai/ledger";
import { aiStatus } from "@/server/ai";
import { formatUsd } from "@/server/ai/pricing";
import type { Qualification } from "@/server/qualification";
import { json } from "@/server/db";
import { Badge, Card, Empty, KV, Notice, PageHeader, Table, TestMark } from "@/components/workspace/ui";
import { ActionForm, Area, Field } from "@/components/workspace/forms";
import { stamp } from "@/components/workspace/format";
import { BriefInputs, BriefView, briefProvenance } from "@/components/workspace/intelligence/BriefView";
import { generateBriefAction, saveBriefAction } from "@/components/workspace/intelligence/actions";
import s from "@/components/workspace/intelligence/intelligence.module.css";

export const metadata: Metadata = { title: "Opportunity intelligence" };

const STATUS_TONE: Record<string, "positive" | "attention" | "critical" | "quiet" | "test"> = { ok: "positive", invalid_output: "attention", failed: "critical", refused: "attention", budget_blocked: "attention", unavailable: "quiet" };

export default async function OpportunityIntelligencePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ v?: string }> }) {
  const staff = await requireStaff("crm.read");
  const { id } = await params;
  const { v } = await searchParams;
  const db = await requireDb();
  const opp = await db.get<{ id: string; ref: string; title: string; stage: string; is_test: number; company: string; company_test: number }>(
    "SELECT o.id, o.ref, o.title, o.stage, o.is_test, c.name AS company, c.is_test AS company_test FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE o.id = ?",
    [id],
  );
  if (!opp) notFound();
  const canRun = staffCan(staff.role, "intelligence.run");
  const [briefs, cost, status, q] = await Promise.all([
    listBriefs(db, staff, id),
    opportunityAiCost(db, staff, id),
    aiStatus(db),
    db.get<{ version: number; method: string; result: string }>("SELECT version, method, result FROM qualifications WHERE opportunity_id = ? ORDER BY version DESC", [id]),
  ]);
  const want = v ? Number(v) : null;
  const current = (want ? briefs.find((b) => b.version === want) : briefs[0]) ?? null;
  const qr = q ? json<Qualification | null>(q.result, null) : null;
  const rules = qr && q ? { fit: qr.fit.level, readiness: qr.readiness.level, complexity: qr.scope.complexity, version: Number(q.version), method: q.method } : null;
  const base = `/workspace/opportunities/${id}/intelligence${current && want ? `?v=${current.version}` : ""}`;
  const test = Number(opp.is_test) === 1 || Number(opp.company_test) === 1;
  const prov = current ? briefProvenance(current.data, current.source) : null;
  const toLines = (xs: { text: string }[]) => xs.map((x) => x.text).join("\n");

  return (
    <div className={s.stack}>
      <PageHeader
        crumbs={[{ label: "Opportunities", href: "/workspace/opportunities" }, { label: opp.ref, href: `/workspace/opportunities/${id}` }, { label: "Intelligence" }]}
        title="Opportunity intelligence"
        meta={
          <span className={s.row}>
            {opp.company} · {opp.title}
            {test && <TestMark />}
          </span>
        }
        lead="A brief to prepare discovery: requirements, gaps, a qualification view next to the rules-based one, questions and engineering notes. Every point cites its source. It is a draft for people: it never moves the stage or contacts anyone."
        actions={
          canRun ? (
            <ActionForm action={generateBriefAction} submit={briefs.length ? "Generate a new version" : "Generate brief"} variant="primary" hidden={{ opportunityId: id }} inline />
          ) : undefined
        }
      />

      {status.provider === "none" && (
        <Notice title="No AI provider configured">Generating a brief needs an AI provider (AI_PROVIDER / ANTHROPIC_API_KEY). Attempts are still recorded in the ledger. The rules-based qualification on the opportunity is unaffected.</Notice>
      )}
      {status.provider === "test" && (
        <Notice tone="test" title="Test provider">
          This deployment uses the deterministic test provider. Its output is a fixture for automated tests, not AI analysis, and must never be shown to a client as such.
        </Notice>
      )}

      <div className={s.grid2}>
        <div className={s.stack}>
          {current ? (
            <Card
              title={`Brief v${current.version}`}
              id="brief-title"
              meta={
                <span className={s.row}>
                  <Badge tone={prov!.tone}>{prov!.label}</Badge>
                  <span className={s.muted}>
                    {stamp(current.created_at)}
                    {current.author ? ` · ${current.author}` : current.data.prepared === "automatic" ? " · automatic" : ""}
                  </span>
                </span>
              }
            >
              {current.version !== briefs[0]?.version && (
                <Notice tone="warn" title="Earlier version">
                  You are viewing v{current.version}. <Link href={`/workspace/opportunities/${id}/intelligence`}>See the latest (v{briefs[0].version})</Link>.
                </Notice>
              )}
              {current.data.note && <p className={s.muted}>Note: {current.data.note}</p>}
              <BriefView data={current.data} base={base} rules={rules} />
            </Card>
          ) : (
            <Card title="Brief" id="brief-title">
              <Empty
                title="No brief yet"
                guidance={canRun ? (status.provider === "none" ? "Configure an AI provider to generate one. Audit findings can still be collected into a brief from the audit report." : "Generate one to prepare discovery. It uses the inquiry, the rules-based qualification, public audit findings, the blueprint and discovery notes.") : "Someone with intelligence access can generate one."}
              />
            </Card>
          )}

          {current && canRun && (
            <Card title="Edit this brief" id="edit-title" meta={<span className={s.muted}>Saves a new version; v{current.version} is kept.</span>}>
              <p className={s.muted}>One item per line. Lines you leave unchanged keep their citations and labels; new lines are marked as written by staff.</p>
              <ActionForm action={saveBriefAction} submit="Save as new version" hidden={{ opportunityId: id, baseVersion: current.version }}>
                <Area label="Summary" name="summary" rows={4} defaultValue={current.data.content.summary.text} required />
                <Area label="Business requirements" name="requirements" rows={5} defaultValue={toLines(current.data.content.requirements)} />
                <Area label="Identified challenges" name="challenges" rows={4} defaultValue={toLines(current.data.content.challenges)} />
                <Area label="Missing information (item — why)" name="missing" rows={4} defaultValue={current.data.content.missingInformation.map((m) => `${m.item} — ${m.why}`).join("\n")} />
                <Area label="Discovery questions" name="questions" rows={5} defaultValue={current.data.content.discoveryQuestions.map((x) => x.question).join("\n")} />
                <Area label="Engineering considerations" name="engineering" rows={4} defaultValue={toLines(current.data.content.engineering)} />
                <Field label="Suggested next action" name="nextAction" defaultValue={current.data.content.nextAction.action} required />
                <Field label="Why" name="nextReason" defaultValue={current.data.content.nextAction.reason} />
                <Field label="Note for the history (optional)" name="note" />
              </ActionForm>
            </Card>
          )}
        </div>

        <div className={s.stack}>
          <Card title="Why: the inputs" id="inputs-title" count={current?.data.inputs.length}>
            {current ? <BriefInputs data={current.data} /> : <p className={s.muted}>Inputs are listed once a brief exists.</p>}
          </Card>

          <Card title="Versions" id="versions-title" count={briefs.length} flush>
            <Table
              head={["Version", "Source", "Created", ""]}
              rows={briefs.map((b) => [
                <span key="v" className={s.num}>
                  v{b.version}
                </span>,
                <Badge key="s" tone={briefProvenance(b.data, b.source).tone}>
                  {b.source === "edited" ? `Edited${b.data.basedOn ? ` from v${b.data.basedOn}` : ""}` : b.data.test ? "Test fixture" : b.source === "ai" ? "AI" : "Rules"}
                </Badge>,
                <span key="c" className={s.muted}>
                  {stamp(b.created_at)}
                </span>,
                b.version === current?.version ? (
                  <span key="l" className={s.muted}>
                    Viewing
                  </span>
                ) : (
                  <Link key="l" className={s.link} href={`/workspace/opportunities/${id}/intelligence?v=${b.version}`}>
                    View
                  </Link>
                ),
              ])}
              empty={<p className={s.muted} style={{ padding: "0 1.25rem 0.75rem" }}>No versions yet.</p>}
            />
          </Card>

          <Card title="AI cost for this opportunity" id="cost-title" flush>
            <div style={{ padding: "0 1.25rem 0.5rem" }}>
              <KV
                rows={[
                  ["Total", <span key="t" className={s.num}>{formatUsd(cost.totalMicros)}</span>],
                  ["Runs", <span key="r" className={s.num}>{cost.runs.length}</span>],
                  ["Tokens", <span key="k" className={s.num}>{cost.tokens.toLocaleString("en-US")}</span>],
                  ["Provider", `${status.label}${status.provider === "anthropic" ? ` · ${status.models.reasoning}` : ""}`],
                ]}
              />
            </div>
            <Table
              head={["Task", "Status", "Cost", "When"]}
              rows={cost.runs.slice(0, 12).map((r) => [
                <span key="t" className={s.code}>
                  {r.task}
                </span>,
                <Badge key="s" tone={STATUS_TONE[r.status] ?? "quiet"}>
                  {r.status.replace("_", " ")}
                </Badge>,
                <span key="c" className={s.num}>
                  {formatUsd(r.cost_micros)}
                </span>,
                <span key="w" className={s.muted}>
                  {stamp(r.created_at)}
                </span>,
              ])}
              empty={<p className={s.muted} style={{ padding: "0 1.25rem 0.75rem" }}>No AI runs for this opportunity.</p>}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
