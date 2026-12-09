import Link from "next/link";
import { PButton } from "@/components/portal/ui";
import { Field, Select } from "@/components/workspace/forms";
import { ENGAGEMENT_LABEL, STAGES } from "@/server/lifecycle";
import { OPP_SORTS, STAGE_ORDER, STALE_DAYS } from "@/server/crm";
import type { OppQuery, OppSort } from "@/server/crm";
import s from "./commercial.module.css";

/**
 * The shared filter bar for the board and the list: a plain GET form, so
 * every filtered state is a URL (shareable, bookmarkable, saveable as a view).
 */
export function OppFilters({ q, base, people, sources, board }: { q: OppQuery; base: string; people: { id: string; name: string }[]; sources: string[]; board?: boolean }) {
  const filtered = Boolean(q.stage || q.type || q.source || q.owner || q.q || q.test || q.risk);
  const stages = board ? STAGE_ORDER.filter((st) => st !== "lost") : STAGE_ORDER;
  return (
    <form method="get" action={base} className={s.filters} role="search" aria-label={board ? "Filter the pipeline" : "Filter opportunities"}>
      <Field label="Search" name="q" type="search" defaultValue={q.q} placeholder="Company, contact, title or ref" />
      <Select label="Stage" name="stage" defaultValue={q.stage} options={[{ value: "", label: board ? "All open stages" : "Any stage" }, ...(board ? [] : [{ value: "open", label: "Open (not won or closed)" }]), ...stages.map((st) => ({ value: st, label: STAGES[st].name }))]} />
      <Select label="Owner" name="owner" defaultValue={q.owner} options={[{ value: "", label: "Anyone" }, { value: "me", label: "Me" }, { value: "none", label: "Unassigned" }, ...people.map((p) => ({ value: p.id, label: p.name }))]} />
      <Select label="Engagement type" name="type" defaultValue={q.type} options={[{ value: "", label: "All types" }, ...Object.entries(ENGAGEMENT_LABEL).map(([value, label]) => ({ value, label }))]} />
      <Select label="Source" name="source" defaultValue={q.source} options={[{ value: "", label: "Any source" }, ...sources.map((x) => ({ value: x, label: x }))]} />
      <Select
        label="Risk"
        name="risk"
        defaultValue={q.risk}
        options={[
          { value: "", label: "Any" },
          { value: "stale", label: `Stale (> ${STALE_DAYS} days)` },
          { value: "overdue", label: "Next action overdue" },
          { value: "no_next", label: "No next action" },
          { value: "no_contact", label: "Missing contact" },
        ]}
      />
      <Select label="Test records" name="test" defaultValue={q.test} options={[{ value: "", label: "Include, labelled" }, { value: "hide", label: "Exclude" }, { value: "only", label: "Only test records" }]} />
      <Select label="Sort by" name="sort" defaultValue={q.sort} options={(Object.keys(OPP_SORTS) as OppSort[]).map((k) => ({ value: k, label: OPP_SORTS[k].label }))} />
      <div className={s.filterButtons}>
        <PButton type="submit" size="sm">
          Apply
        </PButton>
        {filtered && (
          <Link href={base} className={s.quiet}>
            Clear
          </Link>
        )}
      </div>
    </form>
  );
}

/** Previous / next for a paged list; the URL carries the page. */
export function Pager({ page, pages, total, pageSize, href, label }: { page: number; pages: number; total: number; pageSize: number; href: (page: number) => string; label: string }) {
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className={s.pager}>
      <span>
        {from}–{to} of {total}
      </span>
      <nav aria-label={`${label} pages`}>
        {page > 1 ? (
          <Link href={href(page - 1)} rel="prev">
            Previous
          </Link>
        ) : (
          <span aria-disabled="true">Previous</span>
        )}
        <span className={s.meta} style={{ alignSelf: "center" }}>
          Page {page} of {pages}
        </span>
        {page < pages ? (
          <Link href={href(page + 1)} rel="next">
            Next
          </Link>
        ) : (
          <span aria-disabled="true">Next</span>
        )}
      </nav>
    </div>
  );
}
