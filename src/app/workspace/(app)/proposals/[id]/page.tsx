import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { COMMENT_SECTIONS, DRAFTING_LABEL, MODULES, getProposal, proposalComments, proposalHistory, proposalMargin, proposalTotal, validateForApproval } from "@/server/proposals";
import { BAND_LABEL } from "@/server/commercial/margin";
import { commercialReview, isPriceApprover, listServices } from "@/server/catalog";
import { trackRecent } from "@/server/recent";
import { PLink, Status } from "@/components/portal/ui";
import { Badge, Card, KV, Notice, PageHeader, Pill, Table, TestMark } from "@/components/workspace/ui";
import { ActionForm, Area, Field, Select } from "@/components/workspace/forms";
import { PROPOSAL_TONE, day, money, stamp } from "@/components/workspace/format";
import { ProposalEditor } from "@/components/proposals/ProposalEditor";
import { STATUS_LABEL, amount, parseAcceptance } from "@/components/proposals/model";
import { Timeline } from "@/components/workspace/crm/Timeline";
import { ProposalAiDraft } from "@/components/workspace/intelligence/ProposalAiDraft";
import { addCommentAction, addModuleAction, approveAction, marginExceptionAction, resolveCommentAction, saveDraft, setDeliveryCostAction, shareAction, submitAction, withdrawAction } from "./actions";
import s from "@/components/proposals/builder.module.css";
import c2 from "@/components/workspace/crm/commercial.module.css";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const p = await db.get<{ ref: string }>("SELECT ref FROM proposals WHERE id = ?", [id]);
  return { title: p ? `Proposal ${p.ref}` : "Proposal" };
}

const CLOSED = ["accepted", "declined", "withdrawn"];
const SUBMITTABLE = ["draft", "changes_requested", "shared", "viewed"];

function DraftingPill({ d }: { d: string | undefined }) {
  const k = (d && d in DRAFTING_LABEL ? d : "rules") as keyof typeof DRAFTING_LABEL;
  const short = k === "ai" ? "AI-assisted" : k === "ai-test" ? "TEST fixture" : k === "edited" ? "Edited AI draft" : "Rules";
  return (
    <Pill tone={k === "ai-test" ? "test" : k === "ai" ? "attention" : k === "edited" ? "accent" : "quiet"}>
      <span title={DRAFTING_LABEL[k]}>{short}</span>
      <span className="sr-only">: {DRAFTING_LABEL[k]}</span>
    </Pill>
  );
}

const SECTION_LABEL: Record<string, string> = {
  cover: "Cover",
  summary: "Executive summary",
  understanding: "Our understanding",
  challenges: "Challenges",
  solution: "Solution",
  objectives: "Objectives",
  scope: "Scope",
  deliverables: "Deliverables",
  approach: "Approach",
  phases: "Phases",
  responsibilities: "Responsibilities",
  dependencies: "Dependencies",
  exclusions: "Exclusions",
  investment: "Investment",
  payment: "Payment schedule",
  acceptance: "Acceptance criteria",
  next: "Next steps",
};

/** Editor groups, and which comment sections belong to each (for the index). */
const GROUPS: { id: string; label: string; sections: string[] }[] = [
  { id: "ed-cover", label: "Cover", sections: ["cover"] },
  { id: "ed-context", label: "Context", sections: ["summary", "understanding", "challenges"] },
  { id: "ed-proposal", label: "The proposal", sections: ["solution", "objectives", "scope", "deliverables", "approach", "phases"] },
  { id: "ed-together", label: "Working together", sections: ["responsibilities", "dependencies", "exclusions"] },
  { id: "ed-investment", label: "Investment", sections: ["investment", "payment"] },
  { id: "ed-acceptance", label: "Acceptance", sections: ["acceptance", "next"] },
  { id: "ed-order", label: "Reading order", sections: [] },
];

/**
 * The proposal editor: section editing and reading order, reusable scope
 * modules from the service catalog, commercial review against approved
 * pricing, the approval workflow, internal review comments, version
 * comparison and the proposal's own history. The client only ever sees an
 * approved version through a secure link.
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
  await trackRecent(db, staff, { kind: "proposal", id, label: `${p.ref} · ${p.title}`, href: `/workspace/proposals/${id}` });

  const [company, opp, comments, history, services, review, isTestRow, margin] = await Promise.all([
    db.get<{ name: string; is_test: number | string }>("SELECT name, is_test FROM companies WHERE id = ?", [p.company_id]),
    db.get<{ ref: string; title: string }>("SELECT ref, title FROM opportunities WHERE id = ?", [p.opportunity_id]),
    proposalComments(db, id),
    proposalHistory(db, id),
    listServices(db, { activeOnly: true }),
    commercialReview(db, c, staff.role),
    db.get<{ is_test: number | string }>("SELECT is_test FROM proposals WHERE id = ?", [id]),
    proposalMargin(db, p, c),
  ]);
  const userIds = [...new Set([p.approved_by, p.margin_exception_by ?? null, ...versions.map((v) => v.created_by)].filter((x): x is string => !!x))];
  const users = userIds.length ? await db.all<{ id: string; name: string }>(`SELECT id, name FROM users WHERE id IN (${userIds.map(() => "?").join(",")})`, userIds) : [];
  const who = (uid: string | null) => users.find((u) => u.id === uid)?.name ?? "—";

  const canWrite = staffCan(staff.role, "proposal.write");
  const canApprove = staffCan(staff.role, "proposal.approve");
  const canShare = staffCan(staff.role, "proposal.share");
  const exec = isPriceApprover(staff.role);
  const founder = staff.role === "founder";
  const marginTone = margin.blocked ? "critical" : margin.status === "below_floor" || margin.status === "below_target" ? "attention" : margin.status === "on_target" || margin.status === "above_floor" ? "positive" : "quiet";
  const pctText = (v: number | null) => (v == null ? "not set" : `${v}%`);
  const marginNote = margin.blocked ? (
    <p className={s.warnText}>Blocked: the margin is below the minimum gross margin (floor). Change the price or the estimated delivery cost, or a founder records a margin exception (Margin card).</p>
  ) : margin.status === "below_target" ? (
    <p className={s.warnText}>Warning: the margin is above the floor but below the target gross margin.</p>
  ) : margin.status === "not_checked" ? (
    <p className={s.muted}>Margin not checked: no estimated delivery cost is entered.</p>
  ) : null;
  const closed = CLOSED.includes(p.status);
  const isApproved = p.approved_version != null && p.approved_version === p.current_version;
  const isShared = !!p.share_hash && !closed;
  const isTest = Number(isTestRow?.is_test) === 1 || Number(company?.is_test) === 1;
  const problems = validateForApproval(c);
  const blocking = exec ? review.issues : [...review.issues, ...review.escalations];
  const totals = proposalTotal(c);
  const cur = c.investment.currency || "USD";
  const hasMonthly = c.investment.lines.some((l) => l.cadence === "monthly");
  const acceptance = parseAcceptance(p.acceptance);
  const approvedContent = p.approved_version != null ? versions.find((v) => v.version === p.approved_version)?.content : null;
  const approvedTotals = approvedContent && !isApproved ? proposalTotal(approvedContent) : null;
  const preview = `/workspace/proposals/${p.id}/preview`;
  const used = new Set(c.investment.lines.map((l) => l.serviceKey).filter(Boolean));
  const available = services.filter((x) => !used.has(x.key));
  const options = services.map((x) => ({ key: x.key, name: x.name, approved: x.pricing_status === "approved", range: x.price_low_cents != null && x.price_high_cents != null ? `${money(x.price_low_cents)}–${money(x.price_high_cents)}` : null }));
  const openComments = comments.filter((x) => !x.resolved_at);
  const currentComments = comments.filter((x) => x.version === p.current_version);
  const earlierComments = comments.filter((x) => x.version !== p.current_version);
  const countFor = (secs: string[]) => openComments.filter((x) => x.version === p.current_version && x.section && secs.includes(x.section)).length;
  const prev = versions.find((v) => v.version === p.current_version - 1);

  return (
    <div className={s.page}>
      <PageHeader
        crumbs={[{ label: "Proposals", href: "/workspace/proposals" }, { label: opp?.ref ?? "Opportunity", href: `/workspace/opportunities/${p.opportunity_id}` }, { label: p.ref }]}
        eyebrow={
          <span style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
            {p.ref} · {company?.name ?? "Unknown company"} · {MODULES[p.module]?.label ?? p.module}
            {isTest && <TestMark />}
          </span>
        }
        title={p.title}
        lead="Scope and pricing are written and priced by the studio, then approved by someone with authority before any client sees them. The client only ever sees the approved version."
        actions={
          <>
            <PLink href={`/workspace/opportunities/${p.opportunity_id}`} size="sm" variant="ghost" icon="arrowLeft">
              Opportunity
            </PLink>
            {prev && (
              <PLink href={`/workspace/proposals/${p.id}/compare?a=${prev.version}&b=${p.current_version}`} size="sm" variant="ghost" icon="compare">
                Compare v{prev.version} → v{p.current_version}
              </PLink>
            )}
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
        <Notice tone="warn" title={`The client link still shows version ${p.shared_version ?? p.approved_version}`}>
          You are editing v{p.current_version}. The shared link keeps showing v{p.shared_version ?? p.approved_version} until a newer version is approved and shared again.
        </Notice>
      )}
      {p.status === "changes_requested" && <Notice tone="warn" title="The client asked a question or requested changes">Read their message in the history below or on the opportunity timeline, then revise and resubmit.</Notice>}
      {closed && !acceptance && <Notice title={`This proposal is ${STATUS_LABEL[p.status]?.toLowerCase()}`}>It can no longer be edited or shared. Create a new proposal from the opportunity if needed.</Notice>}
      {!closed && review.issues.length > 0 && (
        <Notice tone="warn" title={`Pending commercial review — v${p.current_version}`}>
          This version prices outside approved commercial policy, so it stays a draft until a founder or executive approves it with a recorded exception, or the pricing is fixed.
          <ul className={c2.issues}>
            {review.issues.map((i) => (
              <li key={`${i.line}-${i.code}`}>{i.message}</li>
            ))}
          </ul>
        </Notice>
      )}

      <div className={c2.editorLayout}>
        <nav className={c2.sectionNav} aria-label="Editor sections">
          <p>Sections</p>
          <ol role="list">
            {GROUPS.map((g) => {
              const n = countFor(g.sections);
              return (
                <li key={g.id}>
                  <a href={`#${g.id}`}>
                    <span>{g.label}</span>
                    {n > 0 && (
                      <b title={`${n} open review comment${n === 1 ? "" : "s"}`}>
                        {n}
                        <span className="sr-only"> open comments</span>
                      </b>
                    )}
                  </a>
                </li>
              );
            })}
            <li>
              <a href="#review-comments">
                <span>Review comments</span>
                <b>{openComments.length}</b>
              </a>
            </li>
            <li>
              <a href="#version-history">
                <span>Versions</span>
                <b>{versions.length}</b>
              </a>
            </li>
            <li>
              <a href="#approval-history">
                <span>History</span>
              </a>
            </li>
          </ol>
        </nav>

        <div className={s.main}>
          <Card title={`Edit version ${p.current_version}`} meta={current.note ? `Last note: ${current.note}` : undefined}>
            {(c.drafting === "ai" || c.drafting === "ai-test" || c.drafting === "edited") && (
              <div style={{ marginBottom: "1rem" }}>
                <Notice tone={c.drafting === "ai-test" ? "test" : "warn"} title={DRAFTING_LABEL[c.drafting]}>
                  {c.drafting === "ai-test"
                    ? "This version's text came from the TEST provider fixture. It is not AI analysis and must be rewritten before any client sees it."
                    : c.drafting === "ai"
                      ? "This version's text was drafted with AI from the opportunity's records. Check every statement against the records before submitting."
                      : "A person edited this version from an AI draft. Statements not yet checked against the records may remain."}
                </Notice>
              </div>
            )}
            {closed ? (
              <p className={s.muted}>Closed proposals are read-only. Use the version history to view any version.</p>
            ) : canWrite ? (
              <ProposalEditor key={p.current_version} id={p.id} version={p.current_version} content={c} action={saveDraft} services={options} />
            ) : (
              <p className={s.muted}>Your role can view proposals but not edit them. Use “Preview client view” to read this version.</p>
            )}
          </Card>
          <ProposalAiDraft proposalId={p.id} />
        </div>

        <aside className={s.side} aria-label="Workflow, totals, review and history">
          <Card title="Workflow">
            <ol className={s.steps} role="list">
              <li>
                <h3>1. Edit and save</h3>
                <p>Every save creates a new version with a change note. Saving does not change what a client can see.</p>
              </li>

              <li data-done={p.status === "in_review" || isApproved ? "" : undefined}>
                <h3>2. Submit for approval</h3>
                <p>Checks that every price line has an amount, placeholders are replaced and acceptance criteria exist, then checks pricing against the catalog and commercial policy.</p>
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
                {!closed && review.escalations.length > 0 && !exec && (
                  <p className={s.warnText}>Outside your delegated pricing authority: {review.escalations.map((x) => x.message).join(" ")}</p>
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
                  ) : margin.blocked ? (
                    marginNote
                  ) : blocking.length ? (
                    exec ? (
                      <ActionForm action={approveAction} hidden={{ id: p.id }} submit={`Approve v${p.current_version} with a recorded exception`} variant="primary" confirm={`Approve version ${p.current_version} outside commercial policy? Your exception is recorded on the timeline.`}>
                        <Area label="Commercial exception (required)" name="exception" rows={3} required hint="Why this pricing is acceptable despite the issues above. At least 10 characters; recorded with the approval." />
                      </ActionForm>
                    ) : (
                      <p className={s.state}>Pending commercial review: a founder or executive must approve this version.</p>
                    )
                  ) : (
                    <ActionForm action={approveAction} hidden={{ id: p.id }} submit={`Approve v${p.current_version}`} variant="primary" confirm={`Approve version ${p.current_version} for sharing? You are confirming its scope and pricing.`} />
                  )
                ) : (
                  <p className={s.state}>Your role cannot approve proposals. Ask a founder or executive.</p>
                )}
                {!closed && !isApproved && !margin.blocked && marginNote}
              </li>

              <li data-done={isShared && isApproved ? "" : undefined}>
                <h3>4. Share a secure link</h3>
                <p>Generates a private link to the approved version. It is shown once and is not emailed: copy it and send it to the client yourself. Sharing again replaces the link; the old one stops working.</p>
                {closed ? null : !isApproved ? (
                  <p className={s.state}>Approve the current version first.</p>
                ) : margin.blocked ? (
                  marginNote
                ) : canShare ? (
                  <ActionForm action={shareAction} hidden={{ id: p.id }} submit={isShared ? "Generate a new link" : "Generate secure link"} confirm={isShared ? "Generate a new link? The current client link will stop working." : undefined}>
                    <Field label="Link expires after (days)" name="days" type="number" min={1} defaultValue={Math.min(90, Math.max(1, c.validDays || 30))} required hint="Between 1 and 90 days." />
                  </ActionForm>
                ) : (
                  <p className={s.state}>Your role cannot share proposals.</p>
                )}
                {!closed && isApproved && !margin.blocked && marginNote}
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
            <p className={s.muted}>
              Commercial review:{" "}
              {review.issues.length ? (
                <Badge tone="attention">{review.issues.length} issue{review.issues.length === 1 ? "" : "s"}</Badge>
              ) : c.investment.lines.some((l) => l.amountCents != null) ? (
                <Badge tone="positive">Within approved policy</Badge>
              ) : (
                <Badge tone="quiet">Nothing priced yet</Badge>
              )}{" "}
              <Link href="/workspace/catalog" className={s.link}>
                Catalog
              </Link>
            </p>
          </Card>

          <Card title="Margin" meta={`v${p.current_version} · ${cur}`}>
            <dl className={s.totals}>
              <div>
                <dt>Estimated delivery cost</dt>
                <dd>{margin.costCents == null ? "Not entered" : amount(margin.costCents, cur)}</dd>
              </div>
              <div>
                <dt>Gross margin on the final total</dt>
                <dd>{margin.marginPct == null ? "—" : `${margin.marginPct}%`}</dd>
              </div>
            </dl>
            <p className={s.muted}>
              <Badge tone={marginTone}>{BAND_LABEL[margin.status]}</Badge> {margin.message}
            </p>
            <p className={s.muted}>
              Minimum gross margin (floor): {pctText(margin.policy.minimumPct)} · Target gross margin: {pctText(margin.policy.targetPct)}.{" "}
              <Link href="/workspace/commercial#margin" className={s.link}>
                Margin policy
              </Link>
            </p>
            {margin.exception && (
              <p className={s.muted}>
                Founder exception by {who(margin.exception.by)} · {stamp(margin.exception.at)}: {margin.exception.reason}. It stops counting if the total or the estimated cost changes.
              </p>
            )}
            {!closed && canWrite && (
              <ActionForm action={setDeliveryCostAction} hidden={{ id: p.id }} submit="Save estimate">
                <Field
                  label={`Estimated delivery cost (${cur})`}
                  name="cost"
                  defaultValue={margin.costCents == null ? null : margin.costCents / 100}
                  hint="What it costs to deliver everything the lines price (one month for monthly lines). Leave blank to clear it. Changing it voids a margin exception."
                />
              </ActionForm>
            )}
            {!closed && founder && margin.status === "below_floor" && !margin.exception && (
              <ActionForm action={marginExceptionAction} hidden={{ id: p.id }} submit="Record margin exception (founder)" variant="primary" confirm="Allow this proposal below the minimum gross margin (floor)? Your reason is recorded on the timeline.">
                <Area label="Reason (required)" name="reason" rows={3} required hint="Why this proposal may go below the floor. At least 10 characters; recorded with the exception." />
              </ActionForm>
            )}
          </Card>

          {!closed && canWrite && (
            <Card title="Scope modules" meta="From the service catalog">
              {available.length ? (
                <ActionForm action={addModuleAction} hidden={{ id: p.id }} submit="Add to proposal" confirm="Adding a module saves a new version from the last saved one. Unsaved edits in the editor will be lost. Continue?">
                  <Select label="Service" name="service" options={available.map((x) => ({ value: x.key, label: `${x.pillar.toUpperCase()} · ${x.name}${x.pricing_status === "approved" ? "" : " (pricing unapproved)"}` }))} />
                  <p className={s.muted}>Adds its scope areas and boundaries, and an unpriced line linked to the service. No price is copied in.</p>
                </ActionForm>
              ) : (
                <p className={s.muted}>Every active catalog service is already in this proposal, or the catalog is empty.</p>
              )}
            </Card>
          )}

          <div id="review-comments">
            <Card title="Review comments" count={openComments.length} meta="Internal only">
              <div className={c2.modules}>
                {currentComments.length ? (
                  <ul className={c2.comments} role="list">
                    {currentComments.map((x) => (
                      <li key={x.id} className={c2.comment} data-resolved={x.resolved_at ? "" : undefined}>
                        <span className={c2.commentHead}>
                          <span>
                            <b>{x.author ?? "Former staff"}</b> · {x.section ? SECTION_LABEL[x.section] ?? x.section : "Whole version"}
                          </span>
                          <span>{stamp(x.created_at)}</span>
                        </span>
                        <p className={c2.commentBody}>{x.body}</p>
                        {x.resolved_at ? (
                          <span className={c2.commentHead}>
                            <span>
                              Resolved by {x.resolver ?? "—"} · {stamp(x.resolved_at)}
                            </span>
                            {canWrite && <ActionForm action={resolveCommentAction} inline variant="ghost" submit="Reopen" hidden={{ commentId: x.id, reopen: "1" }} />}
                          </span>
                        ) : (
                          canWrite && <ActionForm action={resolveCommentAction} inline variant="ghost" submit="Resolve" hidden={{ commentId: x.id }} />
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={s.muted}>No comments on v{p.current_version}.</p>
                )}
                {earlierComments.length > 0 && (
                  <details>
                    <summary className={s.muted}>
                      {earlierComments.length} comment{earlierComments.length === 1 ? "" : "s"} on earlier versions
                    </summary>
                    <ul className={c2.comments} role="list">
                      {earlierComments.map((x) => (
                        <li key={x.id} className={c2.comment} data-resolved={x.resolved_at ? "" : undefined}>
                          <span className={c2.commentHead}>
                            <span>
                              <b>{x.author ?? "Former staff"}</b> · v{x.version} · {x.section ? SECTION_LABEL[x.section] ?? x.section : "Whole version"}
                            </span>
                            <span>{x.resolved_at ? "Resolved" : "Open"}</span>
                          </span>
                          <p className={c2.commentBody}>{x.body}</p>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                <ActionForm action={addCommentAction} hidden={{ id: p.id, version: p.current_version }} submit="Add comment">
                  <Select label="On" name="section" defaultValue="" options={[{ value: "", label: `Whole version (v${p.current_version})` }, ...COMMENT_SECTIONS.map((x) => ({ value: x, label: SECTION_LABEL[x] ?? x }))]} />
                  <Area label="Comment" name="body" rows={3} required hint="Visible to staff only. Never shown on the client page." />
                </ActionForm>
              </div>
            </Card>
          </div>

          <div id="version-history">
            <Card title="Version history" count={versions.length} flush>
              <Table
                head={["Version", "Note", "Saved"]}
                rows={versions.map((v) => [
                  <span key="v" className={s.ver}>
                    <Link href={`${preview}?v=${v.version}`} className={s.link} aria-label={`View version ${v.version} read-only`}>
                      v{v.version}
                    </Link>
                    <DraftingPill d={v.content?.drafting} />
                    {v.version === p.current_version && <Pill tone="accent">Current</Pill>}
                    {v.version === p.approved_version && <Pill>Approved</Pill>}
                    {v.version === p.shared_version && p.share_hash && <Pill>Shared</Pill>}
                  </span>,
                  <span key="n" className={s.note}>
                    {v.note ?? "—"}
                    {v.version > 1 && (
                      <>
                        {" "}
                        <Link href={`/workspace/proposals/${p.id}/compare?a=${v.version - 1}&b=${v.version}`} className={s.link} aria-label={`Compare version ${v.version - 1} with version ${v.version}`}>
                          Changes
                        </Link>
                      </>
                    )}
                  </span>,
                  <span key="d" className={s.when}>
                    {stamp(v.created_at)}
                    <br />
                    {who(v.created_by)}
                  </span>,
                ])}
              />
              {versions.length > 1 && (
                <form method="get" action={`/workspace/proposals/${p.id}/compare`} className={c2.saveView} style={{ padding: "0.75rem 1rem" }} aria-label="Compare two versions">
                  <label>
                    <span>From</span>
                    <select name="a" defaultValue={String(prev?.version ?? 1)}>
                      {versions.map((v) => (
                        <option key={v.version} value={v.version}>
                          v{v.version}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>To</span>
                    <select name="b" defaultValue={String(p.current_version)}>
                      {versions.map((v) => (
                        <option key={v.version} value={v.version}>
                          v{v.version}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button type="submit">Compare</button>
                </form>
              )}
            </Card>
          </div>

          <div id="approval-history">
            <Card title="Approval history" count={history.length}>
              <Timeline items={history} empty="Submissions, approvals, exceptions, shares and client responses appear here." />
            </Card>
          </div>
        </aside>
      </div>
    </div>
  );
}
