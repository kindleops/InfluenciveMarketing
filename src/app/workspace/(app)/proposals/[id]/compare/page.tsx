import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { compareVersions } from "@/server/proposals";
import type { SectionDiff } from "@/server/proposals";
import { PLink } from "@/components/portal/ui";
import { Badge, Card, Empty, PageHeader } from "@/components/workspace/ui";
import { stamp } from "@/components/workspace/format";
import s from "@/components/workspace/crm/commercial.module.css";

export const metadata: Metadata = { title: "Compare proposal versions" };

/**
 * Two versions side by side as one inline diff, computed on the server:
 * prose word by word, lists item by item, price lines with amount, cadence
 * and catalog link. Additions and removals are marked with words and
 * symbols as well as colour.
 */
export default async function CompareVersions({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ a?: string; b?: string; all?: string }> }) {
  const staff = await requireStaff("crm.read");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const db = await requireDb();
  const p = await db.get<{ id: string; ref: string; title: string; current_version: number | string }>("SELECT id, ref, title, current_version FROM proposals WHERE id = ?", [id]);
  if (!p) notFound();
  const latest = Number(p.current_version);
  const b = Number.isInteger(Number(sp.b)) && Number(sp.b) > 0 ? Number(sp.b) : latest;
  const a = Number.isInteger(Number(sp.a)) && Number(sp.a) > 0 ? Number(sp.a) : Math.max(1, b - 1);
  const cmp = await compareVersions(db, staff, id, a, b);
  const showAll = sp.all === "1";
  const versions = Array.from({ length: latest }, (_, i) => i + 1);
  const base = `/workspace/proposals/${id}/compare`;

  return (
    <div className={s.sections} style={{ gap: "1.25rem", maxWidth: 1100 }}>
      <PageHeader
        crumbs={[{ label: "Proposals", href: "/workspace/proposals" }, { label: p.ref, href: `/workspace/proposals/${id}` }, { label: "Compare" }]}
        title={`Compare versions of ${p.ref}`}
        lead={p.title}
        actions={
          <PLink href={`/workspace/proposals/${id}`} size="sm" variant="ghost" icon="arrowLeft">
            Back to editor
          </PLink>
        }
      />

      <form method="get" className={s.saveView} aria-label="Choose versions to compare">
        <label>
          <span>From</span>
          <select name="a" defaultValue={String(a)}>
            {versions.map((v) => (
              <option key={v} value={v}>
                v{v}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>To</span>
          <select name="b" defaultValue={String(b)}>
            {versions.map((v) => (
              <option key={v} value={v}>
                v{v}
              </option>
            ))}
          </select>
        </label>
        {showAll && <input type="hidden" name="all" value="1" />}
        <button type="submit">Compare</button>
        <Link href={`${base}?a=${a}&b=${b}${showAll ? "" : "&all=1"}`} className={s.quiet}>
          {showAll ? "Show changed sections only" : "Show unchanged sections too"}
        </Link>
      </form>

      {!cmp ? (
        <Card>
          <Empty icon="compare" title="Those versions do not exist" guidance={`This proposal has versions 1 to ${latest}.`} action={{ href: `${base}?a=${Math.max(1, latest - 1)}&b=${latest}`, label: "Compare the latest two" }} />
        </Card>
      ) : (
        <>
          <p className={s.meta} role="status">
            v{cmp.from.version} ({stamp(cmp.from.created_at)}{cmp.from.note ? ` · ${cmp.from.note}` : ""}) → v{cmp.to.version} ({stamp(cmp.to.created_at)}{cmp.to.note ? ` · ${cmp.to.note}` : ""}): {cmp.changed} section{cmp.changed === 1 ? "" : "s"} changed.
          </p>
          <p className={s.legend}>
            <span>
              <ins className={s.add}>+ added</ins>
            </span>
            <span>
              <del className={s.del}>− removed</del>
            </span>
          </p>
          {cmp.changed === 0 && !showAll ? (
            <Card>
              <Empty icon="check" title="No differences" guidance="These two versions have identical content." />
            </Card>
          ) : (
            <div className={s.diff}>
              {cmp.sections
                .filter((x) => showAll || x.changed)
                .map((x) => (
                  <DiffSection key={x.key} d={x} />
                ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function DiffSection({ d }: { d: SectionDiff }) {
  return (
    <section className={s.diffSection} aria-labelledby={`diff-${d.key}`}>
      <h3 id={`diff-${d.key}`}>
        {d.label}
        <Badge tone={d.changed ? "attention" : "quiet"}>{d.changed ? "Changed" : "Unchanged"}</Badge>
      </h3>
      {d.kind === "text" ? (
        <p className={s.diffText}>
          {d.ops.map((o, i) =>
            o.op === "add" ? (
              <ins key={i} className={s.add}>
                <span className="sr-only">[added: </span>
                {o.text}
                <span className="sr-only">]</span>
              </ins>
            ) : o.op === "del" ? (
              <del key={i} className={s.del}>
                <span className="sr-only">[removed: </span>
                {o.text}
                <span className="sr-only">]</span>
              </del>
            ) : (
              <span key={i}>{o.text}</span>
            ),
          )}
          {!d.ops.some((o) => o.text) && <span className={s.sub}>Empty in both versions.</span>}
        </p>
      ) : d.ops.length ? (
        <ul className={s.diffList} role="list">
          {d.ops.map((o, i) => (
            <li key={i} data-op={o.op}>
              <span className="sr-only">{o.op === "add" ? "Added: " : o.op === "del" ? "Removed: " : "Unchanged: "}</span>
              {o.text}
            </li>
          ))}
        </ul>
      ) : (
        <p className={s.sub}>Empty in both versions.</p>
      )}
    </section>
  );
}
