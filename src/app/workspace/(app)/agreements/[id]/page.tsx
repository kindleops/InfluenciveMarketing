import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb, json } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { AGREEMENT_LABEL, type AgreementKind } from "@/server/agreements";
import { brand } from "@/config/brand";
import { trackRecent } from "@/server/recent";
import { PageHead, PLink, Status } from "@/components/portal/ui";
import type { Tone } from "@/portal/status";
import { Card, KV, Notice } from "@/components/workspace/ui";
import { stamp } from "@/components/workspace/format";
import { PrintButton } from "@/components/proposals/PrintButton";
import "@/components/proposals/print.css";
import s from "@/components/proposals/agreement.module.css";

type AgreementRow = {
  id: string;
  ref: string;
  opportunity_id: string;
  proposal_id: string | null;
  company_id: string;
  kind: AgreementKind;
  title: string;
  body: string;
  status: "draft" | "ready" | "out_for_signature" | "executed" | "void";
  provider: string;
  signers: string | null;
  executed_at: string | null;
  executed_by: string | null;
  evidence: string | null;
  created_at: string;
  updated_at: string;
};
type Evidence = { method?: string; signedBy?: string; signedAt?: string; reference?: string; note?: string };

const STATUS: Record<AgreementRow["status"], { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "quiet" },
  ready: { label: "Ready", tone: "progress" },
  out_for_signature: { label: "Out for signature", tone: "attention" },
  executed: { label: "Executed", tone: "positive" },
  void: { label: "Void", tone: "blocked" },
};

const PROVIDER: Record<string, string> = {
  manual: "Manual — the studio sends the document and records signature evidence",
  test: "Test adapter — simulated signatures only, never for real contracts",
  signpro: "SignPro — not connected",
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const a = await db.get<{ ref: string }>("SELECT ref FROM agreements WHERE id = ?", [id]);
  return { title: a ? `Agreement ${a.ref}` : "Agreement" };
}

/** Read-only agreement document. Changes happen from the opportunity. */
export default async function AgreementView({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const a = await db.get<AgreementRow>("SELECT * FROM agreements WHERE id = ?", [id]);
  if (!a) notFound();
  await trackRecent(db, staff, { kind: "agreement", id, label: `${a.ref} · ${a.title}`, href: `/workspace/agreements/${id}` });
  const [company, opp, proposal, executor] = await Promise.all([
    db.get<{ name: string }>("SELECT name FROM companies WHERE id = ?", [a.company_id]),
    db.get<{ ref: string; title: string }>("SELECT ref, title FROM opportunities WHERE id = ?", [a.opportunity_id]),
    a.proposal_id ? db.get<{ id: string; ref: string }>("SELECT id, ref FROM proposals WHERE id = ?", [a.proposal_id]) : Promise.resolve(undefined),
    a.executed_by ? db.get<{ name: string }>("SELECT name FROM users WHERE id = ?", [a.executed_by]) : Promise.resolve(undefined),
  ]);
  const signers = json<{ name: string; email: string }[]>(a.signers, []);
  const ev = json<Evidence | null>(a.evidence, null);
  const st = STATUS[a.status] ?? { label: a.status, tone: "quiet" as Tone };
  const isTest = a.provider === "test" || ev?.method === "test-adapter";

  return (
    <div className={s.page}>
      <div data-noprint="">
        <PageHead
          eyebrow={
            <>
              {a.ref} · {AGREEMENT_LABEL[a.kind] ?? a.kind} · {company?.name ?? "Unknown company"}
            </>
          }
          title={a.title}
          lead="Read-only document. Prepare, send and record execution from the opportunity."
          actions={
            <>
              <PLink href={`/workspace/opportunities/${a.opportunity_id}`} size="sm" variant="ghost" icon="arrowLeft">
                Opportunity
              </PLink>
              <PrintButton label="Print or save as PDF" />
            </>
          }
        />
      </div>

      <div data-noprint="" className={s.notices}>
        <Notice tone="warn" title="Template — review by counsel before first use">
          This document was generated from a starting template. It is not legal advice and is not binding until signed and recorded as executed.
        </Notice>
        {isTest && (
          <Notice tone="test" title="Test agreement">
            Signatures on this agreement are simulated by the test adapter. It must never be used as a real contract.
          </Notice>
        )}
      </div>

      <div className={s.grid}>
        <article className={s.doc} data-print-root="" aria-labelledby="agreement-title">
          <header className={s.docHead}>
            <p className={s.docKicker}>
              {AGREEMENT_LABEL[a.kind] ?? a.kind} · {a.ref}
            </p>
            <h2 className={s.docTitle} id="agreement-title">
              {a.title}
            </h2>
            <p className={s.docMeta}>
              {brand.legalName} and {company?.name ?? "the client"} · Status: {st.label}
              {a.executed_at ? ` · Executed ${stamp(a.executed_at)}` : ""}
            </p>
            <p className={s.printNotice}>Template — review by counsel before first use. Not legal advice.</p>
          </header>
          <pre className={s.body}>{a.body}</pre>
          {(signers.length > 0 || ev) && (
            <footer className={s.docFoot}>
              {signers.length > 0 && (
                <p>
                  <b>Signers:</b> {signers.map((x) => `${x.name} <${x.email}>`).join("; ")}
                </p>
              )}
              {ev && (
                <p>
                  <b>Signature evidence:</b> {ev.signedBy ?? "—"} · {ev.signedAt ? stamp(ev.signedAt) : "—"} · {ev.method ?? "—"} · ref {ev.reference ?? "—"}
                  {ev.note ? ` · ${ev.note}` : ""}
                </p>
              )}
            </footer>
          )}
        </article>

        <aside className={s.side} aria-label="Agreement details" data-noprint="">
          <Card title="Details">
            <KV
              rows={[
                ["Kind", AGREEMENT_LABEL[a.kind] ?? a.kind],
                ["Status", <Status key="s" tone={st.tone} label={st.label} />],
                ["Provider", PROVIDER[a.provider] ?? a.provider],
                [
                  "Opportunity",
                  <Link key="o" href={`/workspace/opportunities/${a.opportunity_id}`} className={s.link}>
                    {opp ? `${opp.ref} · ${opp.title}` : "Open opportunity"}
                  </Link>,
                ],
                [
                  "Based on proposal",
                  proposal ? (
                    <Link key="p" href={`/workspace/proposals/${proposal.id}`} className={s.link}>
                      {proposal.ref}
                    </Link>
                  ) : (
                    "—"
                  ),
                ],
                ["Created", stamp(a.created_at)],
                ["Last updated", stamp(a.updated_at)],
              ]}
            />
          </Card>
          <Card title="Signers">
            {signers.length ? (
              <ul className={s.list} role="list">
                {signers.map((x) => (
                  <li key={x.email}>
                    <b>{x.name}</b>
                    <span>{x.email}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={s.muted}>No signer named yet. A signer is named when the agreement is sent for signature.</p>
            )}
          </Card>
          <Card title="Execution evidence">
            {ev ? (
              <KV
                rows={[
                  ["Signed by", ev.signedBy ?? "—"],
                  ["Signed at", ev.signedAt ? stamp(ev.signedAt) : "—"],
                  ["Method", ev.method ?? "—"],
                  ["Reference", ev.reference ?? "—"],
                  ...(ev.note ? ([["Note", ev.note]] as [string, string][]) : []),
                  ...(a.executed_at ? ([["Recorded executed", `${stamp(a.executed_at)}${executor ? ` by ${executor.name}` : ""}`]] as [string, string][]) : []),
                ]}
              />
            ) : (
              <p className={s.muted}>No signature evidence recorded. An agreement is executed only with evidence of who signed, when, how and a reference.</p>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}
