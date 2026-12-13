/* Technical considerations, each with a small drawing of the mechanism. */

import s from "./considerations.module.css";

function Rendering() {
  return (
    <svg viewBox="0 0 160 72" aria-hidden="true">
      <rect x="4" y="8" width="66" height="56" rx="4" className={s.box} />
      <rect x="90" y="8" width="66" height="56" rx="4" className={s.box} />
      {[18, 28, 38].map((y) => <line key={y} x1="12" x2="60" y1={y} y2={y} className={s.ln} />)}
      {[18, 28, 38].map((y) => <line key={y} x1="98" x2="146" y1={y} y2={y} className={s.ln} />)}
      <line x1="12" x2="44" y1="50" y2="50" className={s.gap} />
      <line x1="98" x2="146" y1="48" y2="48" className={s.hi} />
      <line x1="98" x2="132" y1="56" y2="56" className={s.hi} />
      <path d="M72 36 h14 m-4 -4 l4 4 l-4 4" className={s.ln} />
    </svg>
  );
}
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
function Facets() {
  return (
    <svg viewBox="0 0 160 72" aria-hidden="true">
      <rect x="6" y="28" width="30" height="16" rx="3" className={s.okBox} />
      {Array.from({ length: 24 }, (_, k) => {
        const x = 56 + (k % 8) * 12, y = 10 + Math.floor(k / 8) * 20;
        return <rect key={k} x={x} y={y} width="8" height="12" rx="2" className={k % 9 === 0 ? s.okBox : s.ghost} />;
      })}
      <path d="M36 36 C46 36 46 16 54 16 M36 36 H54 M36 36 C46 36 46 56 54 56" className={s.ln} />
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
function Logs() {
  return (
    <svg viewBox="0 0 160 72" aria-hidden="true">
      {[12, 24, 36, 48, 60].map((y, k) => (
        <g key={y}>
          <text x="8" y={y + 3} className={s.code}>{["GET /", "GET /?sort=price", "GET /?sort=price&p=2", "GET /services/", "GET /?sort=name"][k]}</text>
          {k % 2 === 1 || k === 4 ? <line x1="118" x2="152" y1={y} y2={y} className={s.warn} /> : <line x1="118" x2="140" y1={y} y2={y} className={s.okLn} />}
        </g>
      ))}
    </svg>
  );
}
function Migration() {
  return (
    <svg viewBox="0 0 160 72" aria-hidden="true">
      {[14, 30, 46, 62].map((y) => <rect key={y} x="8" y={y - 6} width="42" height="11" rx="2" className={s.box} />)}
      {[14, 30, 46, 62].map((y) => <rect key={y} x="110" y={y - 6} width="42" height="11" rx="2" className={s.okBox} />)}
      {[14, 30, 46, 62].map((y, k) => <path key={y} d={`M50 ${y} C80 ${y} 80 ${[30, 14, 62, 46][k]} 110 ${[30, 14, 62, 46][k]}`} className={s.ln} />)}
    </svg>
  );
}
function Answers() {
  return (
    <svg viewBox="0 0 160 72" aria-hidden="true">
      <rect x="8" y="12" width="64" height="48" rx="4" className={s.box} />
      <line x1="16" x2="62" y1="24" y2="24" className={s.hi} />
      <line x1="16" x2="52" y1="34" y2="34" className={s.ln} />
      <line x1="16" x2="58" y1="44" y2="44" className={s.ln} />
      <path d="M76 36 h20" className={s.dash} />
      <circle cx="122" cy="36" r="22" className={s.ghostRing} />
      <text x="122" y="40" className={s.t}>?</text>
    </svg>
  );
}

const ITEMS: { t: string; d: string; art: () => React.ReactElement }[] = [
  { t: "Rendering", d: "Links and markup that arrive only after JavaScript are found on a later rendering pass, if at all. We compare server HTML with the rendered DOM on every template and move what matters into the first response.", art: Rendering },
  { t: "Canonicals and redirects", d: "A canonical has to name a 200, self-referencing URL. Chains and loops spend crawl requests and blur which address should rank. Every hop is mapped and removed where it can be.", art: Chain },
  { t: "Internal linking and depth", d: "Equity follows links. Pages more than three clicks from home, or reachable only from the sitemap, are read as less important. Hubs and related links are designed, not left to the CMS.", art: Depth },
  { t: "Faceted navigation and parameters", d: "Filters and sort orders can turn one category into thousands of URLs. We decide which combinations deserve indexing and close the rest with links, canonicals and robots rules, in that order.", art: Facets },
  { t: "Templates at scale", d: "Location, integration and comparison pages need something no other page says. Quality gates in the build stop near-duplicates from shipping, which is how York ended up folded into Leeds.", art: Templates },
  { t: "Structured data", d: "Valid markup makes a page eligible for rich results. It does not secure them, and we report it that way. Markup goes in the server response, generated from the same data as the page.", art: Schema },
  { t: "Core Web Vitals by template", d: "Field data at p75 (three visits in four are faster), read per template, and fixed where the template is built. One change to the service hero moves six URLs at once.", art: Vitals },
  { t: "Server logs and crawl budget", d: "Logs show what crawlers actually request, not what a tool simulates. On large sites that is where wasted crawl on parameters and old URLs shows up.", art: Logs },
  { t: "Migrations", d: "A redirect map for every URL that earns links or traffic, parity checks on titles, canonicals and markup, and crawls before and after launch, so a replatform keeps what the old site earned.", art: Migration },
  { t: "AI answers", d: "We make entities and answers easy to extract and cite: one name, one address, facts in the markup. Nobody controls what an external AI system says, and no one should promise otherwise.", art: Answers },
];

export function Considerations() {
  return (
    <ol className={s.list}>
      {ITEMS.map(({ t, d, art: Art }, k) => (
        <li key={t}>
          <span className={s.idx}>{String(k + 1).padStart(2, "0")}</span>
          <h3>{t}</h3>
          <p>{d}</p>
          <div className={s.art}><Art /></div>
        </li>
      ))}
    </ol>
  );
}
