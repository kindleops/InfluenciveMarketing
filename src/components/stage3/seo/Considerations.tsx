/* Technical considerations, each with a small drawing of the mechanism. */

import { ISSUE, type IssueId } from "./model";
import s from "./considerations.module.css";

function Chain() {
  return (
    <svg viewBox="0 0 160 72" aria-hidden="true">
      {[8, 60, 112].map((x, k) => <rect key={x} x={x} y="26" width="40" height="20" rx="4" className={k === 2 ? s.okBox : s.box} />)}
      <path d="M50 36 h8 m-3 -3 l3 3 l-3 3 M102 36 h8 m-3 -3 l3 3 l-3 3" className={s.ln} />
      <path d="M132 24 C132 4 28 4 28 24" className={s.warn} />
      <text x="80" y="64" className={s.t}>301 · 301 · 200</text>
    </svg>
  );
}
function Depth() {
  return (
    <svg viewBox="0 0 160 72" aria-hidden="true">
      <circle cx="14" cy="36" r="5" className={s.okDot} />
      {[16, 36, 56].map((y) => <path key={y} d={`M19 36 C34 36 34 ${y} 50 ${y}`} className={s.ln} />)}
      {[16, 36, 56].map((y) => <circle key={y} cx="54" cy={y} r="4" className={s.okDot} />)}
      {[10, 22, 50, 62].map((y) => <path key={y} d={`M58 ${y < 36 ? 16 : 56} C74 ${y < 36 ? 16 : 56} 74 ${y} 90 ${y}`} className={s.ln} />)}
      {[10, 22, 50, 62].map((y) => <circle key={y} cx="93" cy={y} r="3" className={s.okDot} />)}
      <circle cx="140" cy="36" r="4" className={s.orphan} />
      <text x="140" y="56" className={s.t}>no path</text>
    </svg>
  );
}
function Templates() {
  return (
    <svg viewBox="0 0 160 72" aria-hidden="true">
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${8 + k * 38} 10)`}>
          <rect width="30" height="52" rx="3" className={k === 3 ? s.warnBox : s.box} />
          <line x1="5" x2="25" y1="10" y2="10" className={s.ln} />
          <line x1="5" x2={k === 3 ? 12 : 22} y1="20" y2="20" className={k === 3 ? s.gap : s.hi} />
          <line x1="5" x2={k === 3 ? 10 : 18} y1="28" y2="28" className={k === 3 ? s.gap : s.hi} />
        </g>
      ))}
    </svg>
  );
}
function Schema() {
  return (
    <svg viewBox="0 0 160 72" aria-hidden="true">
      <text x="8" y="22" className={s.code}>{"{ \"@type\": \"LocalBusiness\","}</text>
      <text x="16" y="38" className={s.code}>{"\"address\": …, \"telephone\": …"}</text>
      <text x="8" y="54" className={s.code}>{"}"}</text>
      <path d="M126 50 l6 6 l12 -14" className={s.okLn} />
    </svg>
  );
}
function Vitals() {
  return (
    <svg viewBox="0 0 160 72" aria-hidden="true">
      <rect x="8" y="30" width="80" height="6" rx="3" className={s.goodBand} />
      <rect x="88" y="30" width="36" height="6" className={s.midBand} />
      <rect x="124" y="30" width="28" height="6" rx="3" className={s.badBand} />
      <path d="M115 20 v26" className={s.warn} />
      <path d="M78 20 v26" className={s.okLn} />
      <text x="115" y="60" className={s.t}>3.6</text>
      <text x="78" y="60" className={s.t}>2.2</text>
    </svg>
  );
}

/* Only the mechanisms the example crawl actually exhibits, each linked to its
   row (or rows) in the issue register above. Rendering, faceted navigation,
   server logs, migrations and AI answers are still part of every audit (see
   the FAQ and the method), but this example does not show them, so the band
   does not list them; their entries and drawings are in git history. */
const ITEMS: { t: string; d: string; art: () => React.ReactElement; refs: IssueId[] }[] = [
  { t: "Canonicals and redirects", d: "A canonical should name a URL that answers 200 and is the version you want indexed; on most pages that is the page itself. Chains and loops spend crawl requests and send mixed signals about which address is preferred. Every hop is mapped and removed where it can be.", art: Chain, refs: ["canonical", "broken"] },
  { t: "Internal linking and depth", d: "Equity follows links. A page reachable only from the sitemap has no click path and receives almost none of it, as the orphan service page in this example shows. Hubs and related links are designed, not left to the CMS.", art: Depth, refs: ["orphan"] },
  { t: "Core Web Vitals by template", d: "Field data at p75 (three page loads in four are at least this fast), read per template, and fixed where the template is built. In this example one change to the service hero moves six URLs at once.", art: Vitals, refs: ["lcp"] },
  { t: "Templates at scale", d: "Location, integration and comparison pages need something no other page says. Without a quality gate in the build, near-duplicates ship: in this example, that is how York ended up folded into Leeds.", art: Templates, refs: ["thin"] },
  { t: "Structured data", d: "Valid markup makes a page eligible for rich results. It does not secure them, and we report it that way. Markup goes in the server response, generated from the same data as the page.", art: Schema, refs: ["schema"] },
];

/** The register row a finding lives in: issue-register.csv gives each row this id. */
export const registerRowId = (code: string) => code.toLowerCase();

export function Considerations() {
  return (
    <ol className={s.list}>
      {ITEMS.map(({ t, d, art: Art, refs }, k) => (
        <li key={t}>
          <span className={s.idx}>{String(k + 1).padStart(2, "0")}</span>
          <h3>{t}</h3>
          <p>{d}</p>
          <p className={s.refs}>
            <span>In the example crawl</span>
            {refs.map((id) => {
              const i = ISSUE[id];
              return (
                <a key={id} href={`#${registerRowId(i.code)}`}>
                  <b>{i.code}</b> {i.title} · {i.urls.length} URL{i.urls.length > 1 ? "s" : ""}
                </a>
              );
            })}
          </p>
          <div className={s.art}><Art /></div>
        </li>
      ))}
    </ol>
  );
}
