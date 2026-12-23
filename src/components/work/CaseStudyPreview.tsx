import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { WORK_KIND, workName, type WorkItem } from "@/content/work";
import { WorkVisual } from "./WorkVisual";
import styles from "./CaseStudyPreview.module.css";

/**
 * Editorial work preview. Every entry carries its kind as a plain label
 * ("Concept · no client named", "Internal build", …). Results render only
 * for client work with verified, approved numbers; everything else shows
 * what is measured or checked instead. `media` overrides the art-directed
 * visual (e.g. a real project video or image).
 */
export function CaseStudyPreview({
  item,
  index,
  layout = "stacked",
  media,
}: {
  item: WorkItem;
  index: number;
  layout?: "stacked" | "feature";
  media?: ReactNode;
}) {
  const href = `/work/${item.slug}`;
  const titleId = `work-${item.slug}`;
  const kind = WORK_KIND[item.kind];
  const results = item.kind === "client" ? item.results : [];

  return (
    <article className={styles.card} data-layout={layout} data-card="" aria-labelledby={titleId}>
      <Link href={href} className={styles.mediaLink} tabIndex={-1} aria-hidden="true" data-cursor="View">
        <div
          className={`glass ${styles.frame}`}
          data-level="2"
          data-pointer-light=""
          data-tilt="2.5"
          data-reveal="scale"
        >
          <div className={styles.frameInner}>{media ?? <WorkVisual kind={item.visual} accent={item.accent} compact={layout !== "feature"} />}</div>
        </div>
      </Link>

      <div className={styles.meta} data-reveal="up" style={{ "--reveal-delay": "120ms" } as CSSProperties}>
        <div className={styles.metaTop}>
          <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
          <span className={styles.kind} data-kind={item.kind}>
            {kind.tag}
          </span>
          {item.duration ? <span className={styles.duration}>{item.duration}</span> : null}
        </div>

        <h3 id={titleId} className={styles.title}>
          <Link href={href} className={styles.titleLink}>
            {workName(item)}
            <svg width="18" height="18" viewBox="0 0 12 12" fill="none" aria-hidden="true" className={styles.titleArrow}>
              <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </h3>
        <p className={styles.summary}>{item.summary}</p>

        <dl className={styles.facts}>
          <div>
            <dt>{item.kind === "concept" ? "For" : "What"}</dt>
            <dd>{item.archetype}</dd>
          </div>
          <div>
            <dt>System</dt>
            <dd>{item.engagement}</dd>
          </div>
          {results.length ? (
            <div className={styles.results}>
              <dt>Results</dt>
              <dd>
                {results.map((r) => (
                  <span key={r.label} className={styles.result}>
                    <b>{r.value}</b> {r.label}
                  </span>
                ))}
              </dd>
            </div>
          ) : (
            <div>
              <dt>{item.kind === "concept" ? "We would measure" : "Checked"}</dt>
              <dd className={styles.signals}>
                {item.signals.slice(0, 4).map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </article>
  );
}
