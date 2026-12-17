"use client";

import { Button } from "@/components/ui/Button";
import { getLenis } from "@/components/system/SmoothScroll";
import { ACT_EVENT, reduced } from "./motion";
import s from "./lower.module.css";

/*
 * The page's one close: the question it has been asking and the way in,
 * beside the console's three acts as small plates. Each plate is the act in
 * miniature, and opens that act in the console at the top of the page. The
 * site footer's statement steps aside on a page with a close (data-page-close).
 */

const PLATES = [
  { label: "Crawl", caption: "What blocks search, fixed" },
  { label: "Search", caption: "Into the top three and the answer" },
  { label: "Growth", caption: "Twelve months, month by month" },
];

export function SeoClose({ href }: { href: string }) {
  const open = (n: number) => {
    window.dispatchEvent(new CustomEvent(ACT_EVENT, { detail: n }));
    const el = document.getElementById("demo-aeo");
    if (!el) return;
    // The site's inertial scroll owns the page on desktop; a native smooth
    // scroll would fight it (after an anchor jump it stops part way).
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { offset: Math.min(-88, -(window.innerHeight - el.offsetHeight) / 2), duration: 1.2 });
    else el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" });
  };
  return (
    <section className={s.close} aria-labelledby="close-title" data-page-close="" data-light="cobalt" data-light-at="right">
      <div className={`${s.wrap} ${s.closeGrid}`}>
        <div className={s.closeCopy}>
          <h2 id="close-title" className={s.closeTitle}>
            Find out what is holding your site back.
          </h2>
          <p className={s.closeLead}>Tell us about the site. We reply with where we would start.</p>
          <div className={s.closeActions}>
            <Button href={href} size="lg" arrow>
              Start a Project
            </Button>
          </div>
        </div>
        <ul className={s.plates} role="list" aria-label="Open an act in the console">
          {PLATES.map((p, i) => (
            <li key={p.label}>
              <button type="button" className={s.plate} onClick={() => open(i)} data-plate={i}>
                <Mini n={i} />
                <span className={s.plateLabel}>{p.label}</span>
                <span className={s.plateCaption}>{p.caption}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Each act in miniature: the map, the results page, the year. */
function Mini({ n }: { n: number }) {
  if (n === 0)
    return (
      <svg className={s.mini} viewBox="0 0 160 96" aria-hidden="true">
        <g className={s.miniEdges}>
          <path d="M16 48C40 48 40 18 64 18M16 48C40 48 40 48 64 48M16 48C40 48 40 78 64 78M64 18C88 18 88 10 112 10M64 18C88 18 88 30 112 30M64 48C88 48 88 50 112 50M64 78C88 78 88 72 112 72M64 78C88 78 88 88 112 88M112 30C128 30 128 40 144 40" />
        </g>
        {[
          [16, 48, 0],
          [64, 18, 0],
          [64, 48, 1],
          [64, 78, 0],
          [112, 10, 1],
          [112, 30, 0],
          [112, 50, 0],
          [112, 72, 1],
          [112, 88, 0],
          [144, 40, 0],
        ].map(([x, y, bad], i) => (
          <circle key={i} cx={x} cy={y} r="3.2" className={bad ? s.miniIssue : s.miniNode} style={{ transitionDelay: `${i * 30}ms` }} />
        ))}
      </svg>
    );
  if (n === 1)
    return (
      <svg className={s.mini} viewBox="0 0 160 96" aria-hidden="true">
        <rect x="10" y="8" width="140" height="80" rx="6" className={s.miniSheet} />
        <rect x="20" y="16" width="70" height="7" rx="3.5" className={s.miniBox} />
        {[32, 46, 60, 74].map((y, i) => (
          <g key={y} className={i === 2 ? s.miniOurs : undefined}>
            <rect x="20" y={y} width={i === 2 ? 84 : 96 - i * 8} height="4" rx="2" className={s.miniTitle} />
            <rect x="20" y={y + 6} width={110 - i * 6} height="3" rx="1.5" className={s.miniText} />
          </g>
        ))}
      </svg>
    );
  return (
    <svg className={s.mini} viewBox="0 0 160 96" aria-hidden="true">
      <path d="M8 76L22 74L36 68L50 62L64 54L78 47L92 42L106 34L120 27L134 22L148 15L148 88L8 88Z" className={s.miniArea} />
      <path d="M8 76L22 74L36 68L50 62L64 54L78 47L92 42L106 34L120 27L134 22L148 15" className={s.miniLine} pathLength={1} />
      {[8, 22, 36, 50, 64, 78, 92, 106, 120, 134, 148].map((x, i) => (
        <rect key={x} x={x - 2.5} y={88 - (6 + i * 1.6)} width="5" height={6 + i * 1.6} rx="1" className={s.miniBar} />
      ))}
    </svg>
  );
}
