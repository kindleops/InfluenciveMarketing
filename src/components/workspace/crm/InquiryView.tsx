import Link from "next/link";
import type { ReactNode } from "react";
import type { InquiryInput, OpportunityRow } from "@/server/crm";
import { json } from "@/server/db";
import { companySizes, labelOf, needs as NEEDS, scopes, stackOptions, timelines } from "@/content/intake";
import { FLOWS } from "@/content/flows";
import { PILLARS } from "@/content/pillars";
import { Empty } from "@/components/portal/ui";
import { KV, Pill } from "@/components/workspace/ui";
import { stamp } from "@/components/workspace/format";
import { words } from "./tones";
import s from "./crm.module.css";

type Inquiry = { id: string; received_at: string; status: string; payload: InquiryInput | null };

const pillarName = (id: string) => PILLARS.find((p) => p.id === id)?.name ?? id;
const serviceLabel = (slug: string) => PILLARS.flatMap((p) => p.services).find((x) => x.href === `/services/${slug}`)?.label ?? slug;
const flowTitle = (id: string) => FLOWS.find((f) => f.id === id)?.title ?? id;

const show = (v: unknown): string | null => {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return v.map(show).filter(Boolean).join(", ") || null;
  return JSON.stringify(v);
};

/** Everything the prospect supplied, exactly, plus the context they carried in from the site. */
export function InquiryView({ inquiries, opp }: { inquiries: Inquiry[]; opp: OpportunityRow }) {
  const detail = json<Record<string, unknown>>(opp.source_detail, {});
  const attribution = (detail.attribution && typeof detail.attribution === "object" ? detail.attribution : {}) as Record<string, unknown>;
  const carried: [string, string][] = [];
  if (typeof detail.flow === "string") carried.push(["Automation flow", flowTitle(detail.flow)]);
  if (typeof detail.service === "string") carried.push(["Service page", serviceLabel(detail.service)]);
  if (typeof detail.pillar === "string") carried.push(["Pillar page", pillarName(detail.pillar)]);
  if (typeof detail.need === "string") carried.push(["Pre-selected need", labelOf(NEEDS, detail.need)]);
  if (typeof detail.from === "string") carried.push(["Came from", detail.from]);
  if (detail.blueprint) carried.push(["Project Architect", "Blueprint attached (see Blueprints)"]);
  for (const [k, v] of Object.entries(detail)) {
    if (["flow", "service", "pillar", "need", "from", "blueprint", "attribution"].includes(k)) continue;
    const val = show(v);
    if (val) carried.push([words(k), val]);
  }
  const attr = Object.entries(attribution)
    .map(([k, v]) => [k, show(v)] as const)
    .filter((x): x is readonly [string, string] => Boolean(x[1]));

  return (
    <div className={s.stack}>
      <div>
        <h3 className={s.h3}>Source</h3>
        <KV
          rows={[
            ["Source", opp.source],
            ...carried.map(([k, v]) => [k, v] as [string, string]),
            ...attr.map(([k, v]) => [<span key={k} className={s.method}>{k}</span>, v] as [ReactNode, string]),
          ]}
        />
        {!carried.length && !attr.length && <p className={s.p}>No page context or campaign attribution was carried in with this inquiry.</p>}
      </div>

      {inquiries.length ? (
        inquiries
          .slice()
          .reverse()
          .map((inq, i) => {
            const p = inq.payload;
            return (
              <div key={inq.id}>
                <h3 className={s.h3}>
                  {i === 0 ? "Latest inquiry" : "Earlier inquiry"} · {stamp(inq.received_at)}{" "}
                  {inq.status === "duplicate" && <Pill tone="quiet">Duplicate within 24 h</Pill>}
                </h3>
                {p ? (
                  <KV
                    rows={[
                      ["What they want to build or change", <span key="b" style={{ whiteSpace: "pre-line" }}>{p.building}</span>],
                      ["Needs", p.needs?.length ? p.needs.map((n) => labelOf(NEEDS, n)).join(", ") : null],
                      ["Company size", p.size ? labelOf(companySizes, p.size) : null],
                      ["Investment range", p.scope ? labelOf(scopes, p.scope) : null],
                      ["Timeline", p.timeline ? labelOf(timelines, p.timeline) : null],
                      ["Name", p.name],
                      ["Email", <a key="e" className={s.link} href={`mailto:${p.email}`}>{p.email}</a>],
                      ["Company", p.company],
                      ["Role", p.role || null],
                      ["Website", p.website || null],
                      ["Systems in use", [...(p.details?.stack ?? []).map((x) => labelOf(stackOptions, x)), ...(p.details?.stackOther ? [p.details.stackOther] : [])].join(", ") || null],
                      ["Current challenges", p.details?.challenges ? <span key="c" style={{ whiteSpace: "pre-line" }}>{p.details.challenges}</span> : null],
                      ["Desired outcomes", p.details?.outcomes ? <span key="o" style={{ whiteSpace: "pre-line" }}>{p.details.outcomes}</span> : null],
                      ["Notes", p.details?.notes ? <span key="n" style={{ whiteSpace: "pre-line" }}>{p.details.notes}</span> : null],
                    ]}
                  />
                ) : (
                  <p className={s.p}>This inquiry&apos;s payload could not be read.</p>
                )}
              </div>
            );
          })
      ) : (
        <Empty icon="file" title="No inquiry on record" body="This opportunity was not created from a website inquiry." />
      )}
      {opp.lost_reason && (
        <p className={s.p}>
          Closed reason: <b>{opp.lost_reason}</b>
        </p>
      )}
      {inquiries.length > 0 && (
        <p className={s.resultMeta}>
          Inquiries are stored exactly as submitted. <Link href="#timeline" className={s.link}>See the timeline</Link> for what happened next.
        </p>
      )}
    </div>
  );
}
