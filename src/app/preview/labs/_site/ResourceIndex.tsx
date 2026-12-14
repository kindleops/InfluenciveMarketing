"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import catalog from "@/content/labs/catalog.generated.json";
import { useUrlState } from "./url-state";
import { previewOf, type CatalogEntry } from "./LabsHeader";
import s from "./index.module.css";

/* Component discovery: the whole catalogue as one typographic index, with
   search and filters that live in the URL (shareable), and a preview pane
   that follows focus and hover. Rows are real links; filters are buttons
   with aria-pressed; the result count is announced politely. */

const KINDS: { id: string; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "component", label: "Components" },
  { id: "tool", label: "Tools" },
  { id: "kit", label: "Brand kits" },
  { id: "site", label: "Websites" },
  { id: "playground", label: "Playgrounds" },
];
const KIND_LABEL: Record<string, string> = { component: "Component", tool: "Tool", playground: "Playground", kit: "Brand kit", site: "Website" };

function matches(e: CatalogEntry, q: string) {
  if (!q) return true;
  const hay = [e.title, e.description, e.family, e.category, e.code, ...e.tags].join(" ").toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

export function ResourceIndex({ kind: fixedKind, title }: { kind?: string; title?: string }) {
  const entries = catalog as CatalogEntry[];
  const [st, set] = useUrlState({ kind: fixedKind ?? "all", family: "all", q: "" });
  const kind = fixedKind ?? st.kind;
  const families = useMemo(() => ["all", ...new Set(entries.filter((e) => e.kind === "component" && e.family).map((e) => e.family as string))], [entries]);
  const list = useMemo(
    () => entries.filter((e) => (kind === "all" || e.kind === kind) && (st.family === "all" || e.family === st.family || e.kind !== "component") && matches(e, st.q)),
    [entries, kind, st.family, st.q],
  );
  const [hover, setHover] = useState<string | null>(null);
  const shown = list.find((e) => e.href === hover) ?? list[0];

  return (
    <section className={s.index} aria-labelledby="index-title">
      <div className={s.indexHead}>
        <h2 id="index-title" className={s.indexTitle}>
          {title ?? "The index"}
        </h2>
        <div className={s.filters}>
          <label className={s.searchField}>
            <span className={s.srOnly}>Filter the index</span>
            <input type="search" value={st.q} placeholder="Filter by name, tag or family" onChange={(e) => set("q", e.target.value)} maxLength={60} />
          </label>
          {fixedKind ? null : (
            <div className={s.chips} role="group" aria-label="Kind">
              {KINDS.map((k) => (
                <button key={k.id} type="button" className={s.chip} aria-pressed={st.kind === k.id} onClick={() => set("kind", k.id)}>
                  {k.label}
                </button>
              ))}
            </div>
          )}
          {kind === "component" || kind === "all" ? (
            <div className={s.chips} role="group" aria-label="Component family">
              {families.map((f) => (
                <button key={f} type="button" className={s.chip} aria-pressed={st.family === f} onClick={() => set("family", f)}>
                  {f === "all" ? "All families" : f}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <p className={s.count} role="status" aria-live="polite">
          {list.length} of {entries.filter((e) => !fixedKind || e.kind === fixedKind).length}
        </p>
      </div>

      <div className={s.indexBody}>
        <ol className={s.rows}>
          {list.map((e) => (
            <li key={e.href}>
              <Link href={e.href} className={s.row} onMouseEnter={() => setHover(e.href)} onFocus={() => setHover(e.href)}>
                <span className={s.rowCode}>{e.code ?? "·"}</span>
                <span className={s.rowTitle}>
                  {e.title}
                  {e.fictional ? <span className={s.flag}>Fictional</span> : null}
                </span>
                <span className={s.rowKind}>
                  {KIND_LABEL[e.kind]}
                  {e.family ? ` · ${e.family}` : ""}
                </span>
                <span className={s.rowDesc}>{e.description}</span>
              </Link>
            </li>
          ))}
          {!list.length ? <li className={s.none}>Nothing matches. Clear the filter to see everything.</li> : null}
        </ol>

        {shown ? (
          <aside className={s.pane} aria-label="Preview">
            {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
            <img className={s.paneImg} src={previewOf(shown)} alt="" width={960} height={600} decoding="async" />
            <p className={s.paneKicker}>
              {shown.code ? `${shown.code} · ` : ""}
              {KIND_LABEL[shown.kind]}
            </p>
            <p className={s.paneTitle}>{shown.title}</p>
            <p className={s.paneDesc}>{shown.description}</p>
            <dl className={s.paneFacts}>
              <dt>Kind</dt>
              <dd>{KIND_LABEL[shown.kind]}</dd>
              <dt>Version</dt>
              <dd>{shown.version}</dd>
              <dt>Licence</dt>
              <dd>{shown.kind === "kit" ? "Proposed kit terms (tokens MIT)" : shown.license}</dd>
              {"registry" in shown && shown.registry ? (
                <>
                  <dt>Adds</dt>
                  <dd>{(shown.registry as { files: string[] }).files.length} files</dd>
                </>
              ) : null}
            </dl>
            {shown.kind === "component" ? (
              <pre className={s.paneCmd}>
                <code>{`npx shadcn@latest add ./${shown.slug}.json`}</code>
              </pre>
            ) : null}
            <Link href={shown.href} className={s.paneLink}>
              Open {shown.title}
            </Link>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
