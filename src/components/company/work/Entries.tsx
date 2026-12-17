import Link from "next/link";
import { WORK_KIND, workName, type WorkItem } from "@/content/work";
import { ShotImg } from "@/components/work/Shot";
import s from "./entries.module.css";

/*
 * /work: one group of the catalog. Each entry keeps its kind tag, its name
 * as a link to the case file, its summary and what it is, what the system
 * is and what is checked (or would be measured). Products show their lead
 * capture, framed plainly; the rest are text.
 */
export function Entries({ items }: { items: WorkItem[] }) {
  return (
    <div className={s.list}>
      {items.map((item) => {
        const href = `/work/${item.slug}`;
        const id = `work-${item.slug}`;
        const shot = item.shots?.find((x) => x.form !== "mobile");
        const concept = item.kind === "concept";
        const results = item.kind === "client" ? item.results : [];
        return (
          <article key={item.slug} className={s.entry} data-shot={shot ? "" : undefined} aria-labelledby={id}>
            {shot && (
              <Link href={href} className={s.media} tabIndex={-1} aria-hidden="true">
                <ShotImg shot={shot} sizes="(min-width: 1100px) 620px, 92vw" className={s.img} />
              </Link>
            )}
            <div className={s.body}>
              <p className={s.tag} data-look={concept ? "concept" : undefined}>
                {WORK_KIND[item.kind].tag}
              </p>
              <h3 id={id} className={s.title}>
                <Link href={href}>{workName(item)}</Link>
              </h3>
              <p className={s.summary}>{item.summary}</p>
              <dl className={s.facts}>
                <div>
                  <dt>{concept ? "For" : "What"}</dt>
                  <dd>{item.archetype}</dd>
                </div>
                <div data-more="">
                  <dt>System</dt>
                  <dd>{item.engagement}</dd>
                </div>
                {results.length ? (
                  <div>
                    <dt>Results</dt>
                    <dd>
                      {results.map((r) => (
                        <span key={r.label}>
                          <b>{r.value}</b> {r.label}{" "}
                        </span>
                      ))}
                    </dd>
                  </div>
                ) : (
                  <div data-more="">
                    <dt>{concept ? "We would measure" : "Checked"}</dt>
                    <dd>{item.signals.slice(0, 4).join(" · ")}</dd>
                  </div>
                )}
              </dl>
            </div>
          </article>
        );
      })}
    </div>
  );
}
