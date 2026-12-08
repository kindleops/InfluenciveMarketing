import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { MODULES, getProposal, proposalTotal, validateForApproval } from "@/server/proposals";
import { PageHead, PLink, Status } from "@/components/portal/ui";
import { Card, KV, Notice, Pill, Table } from "@/components/workspace/ui";
import { ActionForm, Field } from "@/components/workspace/forms";
import { PROPOSAL_TONE, day, stamp } from "@/components/workspace/format";
import { ProposalEditor } from "@/components/proposals/ProposalEditor";
import { STATUS_LABEL, amount, parseAcceptance } from "@/components/proposals/model";
import { approveAction, saveDraft, shareAction, submitAction, withdrawAction } from "./actions";
import s from "@/components/proposals/builder.module.css";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const db = await requireDb();
  const p = await db.get<{ ref: string }>("SELECT ref FROM proposals WHERE id = ?", [id]);
  return { title: p ? `Proposal ${p.ref}` : "Proposal" };
}

const CLOSED = ["accepted", "declined", "withdrawn"];
const SUBMITTABLE = ["draft", "changes_requested", "shared", "viewed"];

/**
 * The internal proposal builder: header, structured editor for the current
 * version, workflow (submit → approve → share), totals and history.
 * Viewing needs crm.read; each action checks its own capability.
 */
export default async function ProposalBuilder({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const data = await getProposal(db, id);
  if (!data) notFound();
  const { proposal: p, versions } = data;
  const current = versions.find((v) => v.version === p.current_version) ?? versions[0];
  if (!current) notFound();
  const c = current.content;

  const [company, opp] = await Promise.all([
    db.get<{ name: string }>("SELECT name FROM companies WHERE id = ?", [p.company_id]),
    db.get<{ ref: string; title: string }>("SELECT ref, title FROM opportunities WHERE id = ?", [p.opportunity_id]),
  ]);
  const userIds = [...new Set([p.approved_by, ...versions.map((v) => v.created_by)].filter((x): x is string => !!x))];
  const users = userIds.length ? await db.all<{ id: string; name: string }>(`SELECT id, name FROM users WHERE id IN (${userIds.map(() => "?").join(",")})`, userIds) : [];
  const who = (uid: string | null) => users.find((u) => u.id === uid)?.name ?? "—";

  const canWrite = staffCan(staff.role, "proposal.write");
  const canApprove = staffCan(staff.role, "proposal.approve");
  const canShare = staffCan(staff.role, "proposal.share");
  const closed = CLOSED.includes(p.status);
  const isApproved = p.approved_version != null && p.approved_version === p.current_version;
  const isShared = !!p.share_hash && !closed;
  const problems = validateForApproval(c);
  const totals = proposalTotal(c);
  const cur = c.investment.currency || "USD";
  const hasMonthly = c.investment.lines.some((l) => l.cadence === "monthly");
  const acceptance = parseAcceptance(p.acceptance);
  const approvedContent = p.approved_version != null ? versions.find((v) => v.version === p.approved_version)?.content : null;
  const approvedTotals = approvedContent && !isApproved ? proposalTotal(approvedContent) : null;
  const preview = `/workspace/proposals/${p.id}/preview`;

  return (
    <div className={s.page}>
      <PageHead
        eyebrow={
          <>
            {p.ref} · {company?.name ?? "Unknown company"} · {MODULES[p.module]?.label ?? p.module}
          </>
        }
        title={p.title}
        lead="Scope and pricing are written and priced by the studio, then approved by someone with authority before any client sees them. The client only ever sees the approved version."
        actions={
          <>
            <PLink href={`/workspace/opportunities/${p.opportunity_id}`} size="sm" variant="ghost" icon="arrowLeft">
              Opportunity
            </PLink>
            <PLink href={preview} size="sm" icon="eye">
              Preview client view
            </PLink>
          </>
        }
      />

      <Card>
        <div className={s.facts}>
          <KV
            rows={[
              ["Status", <Status key="s" tone={PROPOSAL_TONE[p.status] ?? "quiet"} label={STATUS_LABEL[p.status] ?? p.status} />],
              [
                "Opportunity",
                <Link key="o" href={`/workspace/opportunities/${p.opportunity_id}`} className={s.link}>
                  {opp ? `${opp.ref} · ${opp.title}` : "Open opportunity"}
                </Link>,
              ],
              ["Current version", `v${p.current_version} · ${stamp(current.created_at)}`],
            ]}
          />
          <KV
            rows={[
              ["Approved version", p.approved_version != null ? `v${p.approved_version} by ${who(p.approved_by)} · ${stamp(p.approved_at)}` : "Not approved"],
              ["Client link", p.share_hash && !closed ? (p.expires_at ? `Expires ${day(p.expires_at)}${p.status === "expired" ? " (expired)" : ""}` : "Active") : p.status === "withdrawn" ? "Revoked" : "Not shared"],
              ["Client activity", p.accepted_at ? `Accepted ${stamp(p.accepted_at)}` : p.first_viewed_at ? `First opened ${stamp(p.first_viewed_at)}` : "Not opened"],
            ]}
          />
        </div>
      </Card>

      {acceptance && (
        <Notice tone="ok" title="Accepted by the client">
          {acceptance.name}
          {acceptance.title ? ` (${acceptance.title})` : ""} · {acceptance.email} accepted version {acceptance.version} on {stamp(acceptance.at)}. This is commercial acceptance, not a signature: prepare the agreement from the opportunity.
        </Notice>
      )}
      {isShared && !closed && !isApproved && (
        <Notice tone="warn" title={`The client link still shows version ${p.approved_version}`}>
          You are editing v{p.current_version}. The shared link keeps showing v{p.approved_version} until v{p.current_version} is approved.
        </Notice>
      )}
      {p.status === "changes_requested" && <Notice tone="warn" title="The client asked a question or requested changes">Read their message on the opportunity timeline, then revise and resubmit.</Notice>}
      {closed && !acceptance && <Notice title={`This proposal is ${STATUS_LABEL[p.status]?.toLowerCase()}`}>It can no longer be edited or shared. Create a new proposal from the opportunity if needed.</Notice>}

      <div className={s.grid}>
        <div className={s.main}>
          <Card title={`Edit version ${p.current_version}`} meta={current.note ? `Last note: ${current.note}` : undefined}>
            {closed ? (
              <p className={s.muted}>Closed proposals are read-only. Use the version history to view any version.</p>
            ) : canWrite ? (
              <ProposalEditor key={p.current_version} id={p.id} version={p.current_version} content={c} action={saveDraft} />
            ) : (
              <p className={s.muted}>Your role can view proposals but not edit them. Use “Preview client view” to read this version.</p>
            )}
          </Card>
        </div>

        <aside className={s.side} aria-label="Workflow, totals and history">
          <Card title="Workflow">
            <ol className={s.steps} role="list">
              <li>
                <h3>1. Edit and save</h3>
                <p>Every save creates a new version with a change note. Saving does not change what a client can see.</p>
              </li>

              <li data-done={p.status === "in_review" || isApproved ? "" : undefined}>
                <h3>2. Submit for approval</h3>
                <p>Checks that every price line has an amount, placeholders are replaced and acceptance criteria exist.</p>
                {problems.length > 0 ? (
                  <div className={s.problems} role="note">
                    <b>Before submitting:</b>
                    <ul>
                      {problems.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ) : closed ? null : p.status === "in_review" ? (
                  <p className={s.state}>Submitted. Waiting for approval.</p>
                ) : isApproved ? (
                  <p className={s.state}>This version is approved.</p>
                ) : canWrite && SUBMITTABLE.includes(p.status) ? (
                  <ActionForm action={submitAction} hidden={{ id: p.id }} submit={`Submit v${p.current_version} for approval`} variant="primary" />
                ) : (
                  <p className={s.state}>Ready to submit.</p>
                )}
              </li>

              <li data-done={isApproved ? "" : undefined}>
                <h3>3. Approve</h3>
                <p>Approval puts this version’s scope and pricing in front of a client, so it needs a role with approval authority under the sharing policy (founder or executive by default). The server enforces this and states its reason if it refuses.</p>
                {closed ? null : isApproved ? (
                  <p className={s.state}>
                    v{p.approved_version} approved by {who(p.approved_by)} · {stamp(p.approved_at)}
                  </p>
                ) : canApprove ? (
                  problems.length ? (
                    <p className={s.state}>Resolve the problems above first.</p>
                  ) : (
                    <ActionForm action={approveAction} hidden={{ id: p.id }} submit={`Approve v${p.current_version}`} variant="primary" confirm={`Approve version ${p.current_version} for sharing? You are confirming its scope and pricing.`} />
                  )
                ) : (
                  <p className={s.state}>Your role cannot approve proposals. Ask a founder or executive.</p>
                )}
              </li>

              <li data-done={isShared && isApproved ? "" : undefined}>
                <h3>4. Share a secure link</h3>
                <p>Generates a private link to the approved version. It is shown once and is not emailed: copy it and send it to the client yourself. Sharing again replaces the link; the old one stops working.</p>
                {closed ? null : !isApproved ? (
                  <p className={s.state}>Approve the current version first.</p>
                ) : canShare ? (
                  <ActionForm action={shareAction} hidden={{ id: p.id }} submit={isShared ? "Generate a new link" : "Generate secure link"} confirm={isShared ? "Generate a new link? The current client link will stop working." : undefined}>
                    <Field label="Link expires after (days)" name="days" type="number" min={1} defaultValue={Math.min(90, Math.max(1, c.validDays || 30))} required hint="Between 1 and 90 days." />
                  </ActionForm>
                ) : (
                  <p className={s.state}>Your role cannot share proposals.</p>
                )}
              </li>

              {!closed && canWrite && (
                <li data-danger="">
                  <h3>Withdraw</h3>
                  <p>Closes the proposal and revokes any client link immediately. It cannot be reopened; a new proposal would be needed.</p>
                  <ActionForm action={withdrawAction} hidden={{ id: p.id }} submit="Withdraw proposal" variant="danger" confirm={`Withdraw ${p.ref}? Any client link stops working and this cannot be undone.`} />
                </li>
              )}
            </ol>
          </Card>

          <Card title="Totals" meta={`v${p.current_version} · ${cur}`}>
            <dl className={s.totals}>
              <div>
                <dt>One-time (incl. milestones)</dt>
                <dd>{amount(totals.oneTime, cur)}</dd>
              </div>
              <div>
                <dt>Monthly</dt>
                <dd>{hasMonthly ? `${amount(totals.monthly, cur)} / month` : "—"}</dd>
              </div>
            </dl>
            {c.investment.lines.some((l) => l.amountCents == null) && <p className={s.warnText}>Some lines are not priced; totals exclude them.</p>}
            {approvedTotals && approvedContent && (
              <p className={s.muted}>
                Approved v{p.approved_version}: {amount(approvedTotals.oneTime, approvedContent.investment.currency)} one-time
                {approvedContent.investment.lines.some((l) => l.cadence === "monthly") ? `, ${amount(approvedTotals.monthly, approvedContent.investment.currency)} / month` : ""}.
              </p>
            )}
          </Card>

          <Card title="Version history" count={versions.length} flush>
            <Table
              head={["Version", "Note", "Saved"]}
              rows={versions.map((v) => [
                <span key="v" className={s.ver}>
                  <Link href={`${preview}?v=${v.version}`} className={s.link} aria-label={`View version ${v.version} read-only`}>
                    v{v.version}
                  </Link>
                  {v.version === p.current_version && <Pill tone="accent">Current</Pill>}
                  {v.version === p.approved_version && <Pill>Approved</Pill>}
                </span>,
                <span key="n" className={s.note}>
                  {v.note ?? "—"}
                </span>,
                <span key="d" className={s.when}>
                  {stamp(v.created_at)}
                  <br />
                  {who(v.created_by)}
                </span>,
              ])}
            />
          </Card>
        </aside>
      </div>
    </div>
  );
}
