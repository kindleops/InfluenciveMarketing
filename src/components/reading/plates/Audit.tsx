import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import { Tag, Win } from "./Win";
import s from "./audit.module.css";

/*
 * /guides/technical-seo-audit: a crawler's export, then the same findings
 * sorted into the plan the guide ends on (blockers, multipliers,
 * housekeeping). The rows are the kinds of finding the guide names.
 */

type Tier = 0 | 1 | 2;
const TIERS: { name: string; note: string; tone: "bad" | "warn" | undefined }[] = [
  { name: "Blockers", note: "Fix now", tone: "bad" },
  { name: "Multipliers", note: "One fix, many pages", tone: "warn" },
  { name: "Housekeeping", note: "Batch into maintenance", tone: undefined },
];
const ROWS: { text: string; where: string; tier: Tier }[] = [
  { text: "Missing alt text on blog images", where: "Blog", tier: 2 },
  { text: "noindex left on after launch", where: "/products/", tier: 0 },
  { text: "Filter URLs duplicate category pages", where: "Template", tier: 1 },
  { text: "Broken link in the footer", where: "Sitewide", tier: 2 },
  { text: "robots.txt blocks render resources", where: "Sitewide", tier: 0 },
  { text: "Product template slow on phones", where: "Template", tier: 1 },
  { text: "Missing pages answer 200, not 404", where: "Server", tier: 0 },
];

const HEAD = 30;
const ROW = 34;

export function AuditPlate({ bare }: { bare?: boolean }) {
  // Where each row sits as exported (a) and once sorted into the plan (b).
  let y = 0;
  const heads: number[] = [];
  const sortedY = new Map<number, number>();
  ([0, 1, 2] as Tier[]).forEach((t) => {
    heads.push(y);
    y += HEAD;
    ROWS.forEach((r, i) => {
      if (r.tier !== t) return;
      sortedY.set(i, y);
      y += ROW;
    });
  });
  const height = y;
  return (
    <Plate label="A technical SEO audit’s findings, sorted into a plan" caption="The same findings, ranked by what they stop and how many pages one fix reaches." bare={bare}>
      <Win title="Audit plan" meta="example.com" glyph={<SearchGlyph />}>
        <div className={s.list} style={{ height: height + 8 } as CSSProperties}>
          <p className={s.export} style={{ "--y": "0px" } as CSSProperties} aria-hidden="true">
            Crawl export, as found
          </p>
          {TIERS.map((t, i) => (
            <p key={t.name} className={s.head} style={{ "--y": `${heads[i]}px`, "--i": i } as CSSProperties}>
              <b>{t.name}</b>
              <span>{t.note}</span>
            </p>
          ))}
          <ul className={s.rows} role="list">
            {ROWS.map((r, i) => (
              <li
                key={r.text}
                className={s.row}
                data-tier={r.tier}
                style={{ "--ya": `${HEAD + i * ROW}px`, "--yb": `${sortedY.get(i)}px`, "--i": i } as CSSProperties}
              >
                <span className={s.text}>{r.text}</span>
                <span className={s.where}>{r.where}</span>
                <Tag tone={TIERS[r.tier].tone} className={s.tag}>
                  {TIERS[r.tier].name.replace(/s$/, "")}
                </Tag>
              </li>
            ))}
          </ul>
        </div>
      </Win>
    </Plate>
  );
}

function SearchGlyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12">
      <circle cx="5.2" cy="5.2" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7.8 7.8 10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
