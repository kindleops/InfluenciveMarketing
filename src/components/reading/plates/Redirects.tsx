import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import { Tag, Win } from "./Win";
import s from "./redirects.module.css";

/*
 * /guides/website-migration-seo-checklist: the redirect map the guide asks
 * for. First as most migrations find it (old URLs with nowhere to go, a
 * chain), then mapped: every old URL straight to its final new one.
 */
const ROWS: { from: string; to: string; a: "404" | "chain" | "ok" }[] = [
  { from: "/services/roof-repair/", to: "/roofing/repair/", a: "404" },
  { from: "/about-us.html", to: "/about/", a: "ok" },
  { from: "/blog/2019/choosing-a-roofer", to: "/guides/choosing-a-roofer/", a: "404" },
  { from: "/services/gutters/", to: "/roofing/gutters/", a: "chain" },
  { from: "/spring-offer/", to: "/offers/", a: "404" },
  { from: "/contact-us.php", to: "/contact/", a: "404" },
];

export function RedirectsPlate({ bare }: { bare?: boolean }) {
  const unmapped = ROWS.filter((r) => r.a === "404").length;
  return (
    <Plate label="A migration's redirect map, before and after it is finished" caption="Every old URL goes straight to its final new one: no dead ends, no chains." bare={bare}>
      <Win title="Redirect map" meta="old site → new site" glyph={<Glyph />}>
        <div className={s.table} role="table" aria-label="Redirect map">
          <div className={s.head} role="row">
            <span role="columnheader">Old URL</span>
            <span role="columnheader">Goes to</span>
            <span role="columnheader">Status</span>
          </div>
          {ROWS.map((r, i) => (
            <div key={r.from} className={s.row} role="row" data-a={r.a} style={{ "--i": i } as CSSProperties}>
              <span role="cell" className={s.from}>
                {r.from}
              </span>
              <span role="cell" className={s.to}>
                <span className={s.toA}>{r.a === "404" ? "Not mapped" : r.a === "chain" ? "/services/gutters-2/ → …" : r.to}</span>
                <span className={s.toB}>{r.to}</span>
              </span>
              <span role="cell" className={s.status}>
                <Tag tone={r.a === "404" ? "bad" : r.a === "chain" ? "warn" : "ok"} className={s.tagA}>
                  {r.a === "404" ? "404" : r.a === "chain" ? "2 hops" : "301"}
                </Tag>
                <Tag tone="ok" className={s.tagB}>
                  301
                </Tag>
              </span>
            </div>
          ))}
        </div>
        <p className={s.foot}>
          <span>
            Unmapped <b className={s.swap} data-a={unmapped} data-b={0} />
          </span>
          <span>
            Chains <b className={s.swap} data-a={1} data-b={0} />
          </span>
          <span className={s.ready}>
            <Tag tone="warn" className={s.tagA}>
              Not ready to launch
            </Tag>
            <Tag tone="ok" className={s.tagB}>
              Ready for staging checks
            </Tag>
          </span>
        </p>
      </Win>
    </Plate>
  );
}

function Glyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12">
      <path d="M1.5 3.5h6.5M6 1.3l2.2 2.2L6 5.7M10.5 8.5H4M6 6.3 3.8 8.5 6 10.7" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
