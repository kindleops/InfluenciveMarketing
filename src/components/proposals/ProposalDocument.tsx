import type { ReactNode } from "react";
import type { ProposalContent } from "@/server/proposals";
import { MODULES, proposalTotal } from "@/server/proposals";
import { brand } from "@/config/brand";
import { Ascent } from "@/components/brand/Ascent";
import { BrandMark } from "@/components/brand/BrandMark";
import { SectionIndex } from "./SectionIndex";
import { CADENCE_LABEL, amount, longDate, paragraphs, visibleParts, type SectionId } from "./model";
import s from "./document.module.css";

/**
 * The client-facing proposal document. Server-rendered from a single
 * ProposalContent: the shared link passes the approved version, the
 * workspace preview passes a draft with a watermark. Nothing here invents
 * content: empty sections are omitted, unpriced lines say so.
 */
export function ProposalDocument({
  content: c,
  refCode,
  title,
  version,
  validUntil,
  watermark,
  banner,
  toolbar,
  children,
}: {
  content: ProposalContent;
  refCode: string;
  title: string;
  version: number;
  /** ISO date the shared link expires, or null when not shared yet. */
  validUntil: string | null;
  /** Shown across the document in preview mode (and in print). */
  watermark?: string;
  /** A state banner under the cover (e.g. accepted). */
  banner?: ReactNode;
  /** Controls in the cover (e.g. Save as PDF). Hidden in print. */
  toolbar?: ReactNode;
  /** Appended after the last section (client actions). Hidden in print. */
  children?: ReactNode;
}) {
  const parts = visibleParts(c);
  const until = longDate(validUntil);

  return (
    <article className={s.doc} data-print-root="" data-preview={watermark ? "" : undefined} aria-labelledby="proposal-title">
      {watermark && (
        <p className={s.watermark} role="note" data-text={watermark}>
          <span>{watermark}</span>
        </p>
      )}

      <header className={s.cover}>
        <div className={s.coverMotif} aria-hidden="true" data-noprint="">
          <BrandMark size={28} />
        </div>
        <p className={s.eyebrow}>
          <span>Proposal</span>
          <span aria-hidden="true">·</span>
          <span>{refCode}</span>
        </p>
        <p className={s.client}>{c.clientName}</p>
        <h1 className={s.title} id="proposal-title">
          {title}
        </h1>
        <dl className={s.meta}>
          <div>
            <dt>Prepared by</dt>
            <dd>{brand.name}</dd>
          </div>
          {c.contactName && (
            <div>
              <dt>Prepared for</dt>
              <dd>{c.contactName}</dd>
            </div>
          )}
          <div>
            <dt>Version</dt>
            <dd>{version}</dd>
          </div>
          <div>
            <dt>Valid until</dt>
            <dd>{until ?? `${c.validDays} days from sharing`}</dd>
          </div>
        </dl>
        {toolbar && (
          <div className={s.toolbar} data-noprint="">
            {toolbar}
          </div>
        )}
      </header>

      <div className={s.divider} aria-hidden="true" data-noprint="">
        <Ascent variant="divider" />
      </div>

      {banner}

      <Glance c={c} until={until} respond={Boolean(children)} />

      <div className={s.layout}>
        <SectionIndex parts={parts.map((p) => ({ id: p.id, label: p.label, sections: p.sections }))} />

        <div className={s.body}>
          {parts.map((part, pi) => (
            <section key={part.id} className={s.part} aria-labelledby={`part-${part.id}`}>
              <h2 className={s.partTitle} id={`part-${part.id}`}>
                <span className={s.partNum} aria-hidden="true">
                  {String(pi + 1).padStart(2, "0")}
                </span>
                {part.label}
              </h2>
              {part.sections.map((sec, si) => (
                <section key={sec.id} id={sec.id} className={s.section} aria-labelledby={`h-${sec.id}`} data-section={sec.id}>
                  <h3 className={s.sectionTitle} id={`h-${sec.id}`}>
                    <span className={s.sectionNum} aria-hidden="true">
                      {pi + 1}.{si + 1}
                    </span>
                    {sec.label}
                  </h3>
                  <Section id={sec.id} c={c} />
                </section>
              ))}
            </section>
          ))}

          {children && (
            <div className={s.actions} data-noprint="">
              {children}
            </div>
          )}

          <footer className={s.foot}>
            <p>
              {refCode} · version {version} · prepared by {brand.name} for {c.clientName}
            </p>
            <p>Pricing in this proposal is set by the studio and approved by someone with authority before it is shared. Accepting it records commercial acceptance; a separate agreement follows for signature.</p>
          </footer>
        </div>
      </div>
    </article>
  );
}

function Prose({ text }: { text: string }) {
  const ps = paragraphs(text);
  return (
    <div className={s.prose}>
      {ps.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

function List({ items, numbered }: { items: string[]; numbered?: boolean }) {
  const Tag = numbered ? "ol" : "ul";
  return (
    <Tag className={s.list} data-numbered={numbered ? "" : undefined} role="list">
      {items.map((x, i) => (
        <li key={i}>
          {numbered && (
            <span className={s.listNum} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
          )}
          <span>{x}</span>
        </li>
      ))}
    </Tag>
  );
}

function Section({ id, c }: { id: SectionId; c: ProposalContent }) {
  switch (id) {
    case "summary":
      return (
        <div className={s.lead}>
          <Prose text={c.executiveSummary} />
        </div>
      );
    case "understanding":
      return <Prose text={c.understanding} />;
    case "challenges":
      return <List items={c.challenges} />;
    case "solution":
      return <Prose text={c.solution} />;
    case "objectives":
      return <List items={c.objectives} numbered />;
    case "scope":
      return <List items={c.scope} />;
    case "deliverables":
      return <List items={c.deliverables} />;
    case "approach":
      return <Prose text={c.approach} />;
    case "phases":
      return (
        <ol className={s.timeline} role="list" data-count={Math.min(c.phases.length, 6)}>
          {c.phases.map((p, i) => (
            <li key={i} className={s.phase}>
              <span className={s.phaseMarker} aria-hidden="true">
                <i />
              </span>
              <span className={s.phaseStep}>Phase {i + 1}</span>
              <span className={s.phaseName}>{p.name}</span>
              {p.detail && <span className={s.phaseDetail}>{p.detail}</span>}
            </li>
          ))}
        </ol>
      );
    case "responsibilities":
      return (
        <div className={s.columns}>
          <div>
            <h4 className={s.colTitle}>{brand.name}</h4>
            {c.responsibilities.studio.length ? <List items={c.responsibilities.studio} /> : <p className={s.muted}>None listed.</p>}
          </div>
          <div>
            <h4 className={s.colTitle}>{c.clientName}</h4>
            {c.responsibilities.client.length ? <List items={c.responsibilities.client} /> : <p className={s.muted}>None listed.</p>}
          </div>
        </div>
      );
    case "dependencies":
      return <List items={c.dependencies} />;
    case "exclusions":
      return <List items={c.exclusions} />;
    case "investment":
      return <Investment c={c} />;
    case "payment":
      return <List items={c.paymentSchedule} numbered />;
    case "acceptance":
      return <List items={c.acceptance} />;
    case "next":
      return <List items={c.nextSteps} numbered />;
  }
}

function Investment({ c }: { c: ProposalContent }) {
  const cur = c.investment.currency || "USD";
  const t = proposalTotal(c);
  const hasOneTime = c.investment.lines.some((l) => l.cadence !== "monthly");
  const hasMonthly = c.investment.lines.some((l) => l.cadence === "monthly");
  const unpriced = c.investment.lines.some((l) => l.amountCents == null);
  return (
    <div className={s.investment}>
      {c.investment.lines.length > 0 && (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <caption className="sr-only">Investment, in {cur}</caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Cadence</th>
                <th scope="col" className={s.num}>
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {c.investment.lines.map((l, i) => (
                <tr key={i}>
                  <th scope="row">{l.label}</th>
                  <td>{CADENCE_LABEL[l.cadence]}</td>
                  <td className={s.num}>{amount(l.amountCents, cur) ?? <span className={s.unpriced}>Not yet priced</span>}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              {hasOneTime && (
                <tr>
                  <th scope="row" colSpan={2}>
                    One-time total{c.investment.lines.some((l) => l.cadence === "milestone") ? " (including milestone payments)" : ""}
                  </th>
                  <td className={s.num}>{amount(t.oneTime, cur)}</td>
                </tr>
              )}
              {hasMonthly && (
                <tr>
                  <th scope="row" colSpan={2}>
                    Monthly
                  </th>
                  <td className={s.num}>
                    {amount(t.monthly, cur)}
                    <span className={s.per}> / month</span>
                  </td>
                </tr>
              )}
            </tfoot>
          </table>
        </div>
      )}
      {unpriced && <p className={s.unpricedNote}>Some lines are not priced yet. A proposal cannot be approved or shared until every line has an amount.</p>}
      {c.investment.note.trim() && <p className={s.note}>{c.investment.note}</p>}
      <p className={s.currency}>All amounts in {cur}.</p>
    </div>
  );
}

/**
 * The proposal at a glance: what kind of engagement, what it costs (only
 * the priced lines, as written), how it runs and until when it stands.
 * Everything here is read from the same content as the sections below.
 */
function Glance({ c, until, respond }: { c: ProposalContent; until: string | null; respond: boolean }) {
  const cur = c.investment.currency || "USD";
  const t = proposalTotal(c);
  const hasOneTime = c.investment.lines.some((l) => l.cadence !== "monthly" && l.amountCents != null);
  const hasMonthly = c.investment.lines.some((l) => l.cadence === "monthly" && l.amountCents != null);
  const investment = [hasOneTime ? amount(t.oneTime, cur) : null, hasMonthly ? `${amount(t.monthly, cur)} / month` : null].filter(Boolean).join(" + ");
  return (
    <section className={s.glance} aria-labelledby="glance-title">
      <h2 className={s.glanceTitle} id="glance-title">
        At a glance
      </h2>
      <dl className={s.glanceGrid}>
        <div>
          <dt>Engagement</dt>
          <dd>{MODULES[c.module]?.label ?? "Engagement"}</dd>
        </div>
        <div>
          <dt>Investment</dt>
          <dd>{investment || "To be priced"}</dd>
        </div>
        <div>
          <dt>How it runs</dt>
          <dd>{c.phases.length ? `${c.phases.length} phase${c.phases.length === 1 ? "" : "s"}` : "Set out below"}</dd>
        </div>
        <div>
          <dt>Valid until</dt>
          <dd>{until ?? `${c.validDays} days from sharing`}</dd>
        </div>
      </dl>
      {respond && (
        <p className={s.glanceNote} data-noprint="">
          Read at your own pace. At the end you can ask a question, request changes, accept or decline. Accepting records commercial acceptance only; an agreement follows for signature.
        </p>
      )}
    </section>
  );
}
