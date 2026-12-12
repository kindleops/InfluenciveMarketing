"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CodeView } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, Metric, Segmented, StepRail, Tabs, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./aeo.module.css";

/*
 * AI search visibility (AEO / GEO): one fictional business, one service
 * page, restructured so that search and AI systems can read it.
 *
 * Calder Ridge Mechanical is an invented commercial HVAC contractor on
 * example.com. The original page is vague marketing copy with the facts
 * buried and the business named three ways; the restructured page defines
 * the entity, answers real questions, puts specifications in a table,
 * cites its sources and carries JSON-LD that mirrors the visible text.
 * Every panel (extraction, entity graph, structured data, the answer
 * previews) is derived from the same page model, so switching the page
 * version changes all of them together. The answer previews and the
 * monitoring table are illustrative: nothing here comes from, or controls,
 * any real search engine or AI system.
 */

type Version = "before" | "after";
type Tab = "extract" | "entities" | "intent" | "schema" | "answer" | "monitor";
type QId = "freq" | "emerg" | "cost" | "cert";
type Layers = { content: boolean; naming: boolean; schema: boolean; validated: boolean };
type Hl = Partial<Record<string, "use" | "vague">>;

const STEPS: (Step & { detail: string; tab: Tab })[] = [
  { id: "read", label: "Read the current page", detail: "/services · 3 paragraphs", ms: 4200, tab: "extract" },
  { id: "audit", label: "Audit the entities", detail: "4 sources, 3 names", ms: 3800, tab: "entities" },
  { id: "intent", label: "Map query intent", detail: "4 questions, 4 intents", ms: 3400, tab: "intent" },
  { id: "restructure", label: "Restructure the content", detail: "answers first, facts in a table", ms: 3800, tab: "intent" },
  { id: "unify", label: "Unify the entity", detail: "one name, one address, one phone", ms: 3400, tab: "entities" },
  { id: "schema", label: "Add structured data", detail: "JSON-LD · 3 nodes", ms: 5200, tab: "schema" },
  { id: "validate", label: "Validate", detail: "10 checks", ms: 3600, tab: "schema" },
  { id: "extract", label: "Re-run extraction", detail: "15 fields", ms: 3600, tab: "extract" },
  { id: "answer", label: "Compare illustrative answers", detail: "simulation", ms: 4800, tab: "answer" },
  { id: "monitor", label: "Monitor visibility", detail: "example observations", ms: 4000, tab: "monitor" },
];

const HOST = "calderridge.example.com";
const PAGE_URL = `https://${HOST}/services/commercial-hvac-maintenance`;
const ORG_ID = `https://${HOST}/#org`;
const PERSON_ID = `https://${HOST}/about#dana-whitlock`;
const SIM_LABEL = "Simulation — not output from any real AI system; inclusion is never guaranteed";

/* ---- The page, before and after ----------------------------------------- */

const GLANCE: [string, string][] = [
  ["Service", "Planned preventive maintenance"],
  ["Equipment", "Rooftop units, split systems, chillers to 500 tons, boilers, VRF"],
  ["Visits", "Quarterly; monthly where cooling is critical"],
  ["Emergency response", "On site within 4 hours, 24/7"],
  ["Service area", "Millbrook, Ashford County, Riverton"],
  ["Technicians", "EPA Section 608 Universal certified"],
  ["Plans from", "$420 per rooftop unit per year"],
];

const QA: { id: string; anchor: string; q: string; a: string }[] = [
  { id: "a-qa1", anchor: "how-often", q: "How often should commercial HVAC be serviced?", a: "Quarterly for most offices and retail units, and monthly where cooling is critical, such as server rooms. Each visit follows an ASHRAE/ACCA Standard 180 checklist [1]." },
  { id: "a-qa2", anchor: "emergency-response", q: "How fast is emergency response?", a: "A technician is on site within 4 hours, 24 hours a day, anywhere in Millbrook, Ashford County or Riverton. Call (555) 010-4471." },
  { id: "a-qa3", anchor: "plan-cost", q: "What does a maintenance plan cost?", a: "Plans start at $420 per rooftop unit per year for quarterly visits. Chillers and boilers are priced per site after a survey." },
  { id: "a-qa4", anchor: "refrigerant-certification", q: "Are your technicians certified for refrigerant work?", a: "Yes. Every field technician holds EPA Section 608 Universal certification, the federal credential for servicing equipment that contains refrigerant [2]." },
];

const SOURCES = ["ASHRAE/ACCA Standard 180 — inspection and maintenance of commercial HVAC systems", "US EPA — Section 608 technician certification"];
const strip = (t: string) => t.replace(/ \[\d\]/g, "");

/* JSON-LD built from the same data the page shows, so markup and visible text cannot drift. */
const LD_OBJ = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "HVACBusiness", "@id": ORG_ID, name: "Calder Ridge Mechanical", legalName: "Calder Ridge Mechanical Ltd", url: `https://${HOST}/`, telephone: "+1-555-010-4471", foundingDate: "2009",
      address: { "@type": "PostalAddress", streetAddress: "1180 Foundry Road, Unit B", addressLocality: "Millbrook", addressRegion: "Ashford County", addressCountry: "US" },
      sameAs: ["https://directory.example.com/listing/calder-ridge-mechanical"],
      employee: { "@type": "Person", "@id": PERSON_ID, name: "Dana Whitlock", jobTitle: "Service Director", hasCredential: { "@type": "EducationalOccupationalCredential", name: "EPA Section 608 Universal Technician Certification", credentialCategory: "certification" } },
    },
    {
      "@type": "Service", "@id": `${PAGE_URL}#service`, name: "Commercial HVAC maintenance", serviceType: "Planned preventive maintenance", provider: { "@id": ORG_ID },
      areaServed: [{ "@type": "City", name: "Millbrook" }, { "@type": "AdministrativeArea", name: "Ashford County" }, { "@type": "City", name: "Riverton" }],
      offers: { "@type": "Offer", priceSpecification: { "@type": "UnitPriceSpecification", price: 420, priceCurrency: "USD", unitText: "rooftop unit per year" } },
    },
    {
      "@type": "FAQPage", "@id": `${PAGE_URL}#faq`, url: PAGE_URL, dateModified: "2026-12-02", reviewedBy: { "@id": PERSON_ID },
      mainEntity: QA.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: strip(x.a) } })),
    },
  ],
};
const LD = `<script type="application/ld+json">\n${JSON.stringify(LD_OBJ, null, 2)}\n</script>`;
const SAME_AS_LINE = LD.split("\n").findIndex((l) => l.includes('"sameAs"')) + 1;

const BEFORE_HEAD = `<title>Services | CalderRidge HVAC</title>
<meta name="description" content="Comfort you can count on!">

<!-- no application/ld+json blocks on this page -->`;

/* ---- Extraction: what a parser can lift from each version ----------------- */

type St = "found" | "partial" | "missing";
const EXTRACT: { f: string; b: [string, St]; a: string; need: keyof Layers; ld: boolean }[] = [
  { f: "Business name", b: ["3 variants: CalderRidge HVAC, Calder Mech, …", "partial"], a: "Calder Ridge Mechanical", need: "naming", ld: true },
  { f: "Business type", b: ["not stated", "missing"], a: "Commercial HVAC maintenance contractor", need: "content", ld: true },
  { f: "Service", b: ["“solutions”, “maintenance plans”", "partial"], a: "Planned preventive maintenance", need: "content", ld: true },
  { f: "Equipment", b: ["rooftop units, “the big chillers”", "partial"], a: "RTUs, split, chillers ≤ 500 t, boilers, VRF", need: "content", ld: false },
  { f: "Area served", b: ["Millbrook “and surrounding areas”", "partial"], a: "Millbrook, Ashford County, Riverton", need: "content", ld: true },
  { f: "Telephone", b: ["555.010.4471 · directory: 010-4417", "partial"], a: "+1-555-010-4471", need: "naming", ld: true },
  { f: "Address", b: ["1180 Foundry Rd (no unit, no town)", "partial"], a: "1180 Foundry Road, Unit B, Millbrook", need: "naming", ld: true },
  { f: "Founded", b: ["“since way back”", "missing"], a: "2009", need: "content", ld: true },
  { f: "Emergency response", b: ["“some of the fastest around”", "missing"], a: "On site within 4 h, 24/7", need: "content", ld: true },
  { f: "Price", b: ["“a great price”", "missing"], a: "From $420 / rooftop unit / year", need: "content", ld: true },
  { f: "Certification", b: ["“all the right certifications”", "missing"], a: "EPA Section 608 Universal", need: "content", ld: true },
  { f: "Reviewed by", b: ["not stated", "missing"], a: "Dana Whitlock, Service Director", need: "content", ld: true },
  { f: "Last updated", b: ["not stated", "missing"], a: "2026-12-02", need: "content", ld: true },
  { f: "Question–answer pairs", b: ["0", "missing"], a: "4", need: "content", ld: true },
  { f: "Sources cited", b: ["0", "missing"], a: "2", need: "content", ld: false },
];
const ST_TONE: Record<St, Tone> = { found: "ok", partial: "warn", missing: "err" };

/* ---- Entity graph -------------------------------------------------------- */

const NODES: { id: string; x: number; y: number; type: string; b: [string, "ok" | "warn" | "miss"]; a: string; need: keyof Layers }[] = [
  { id: "offer", x: 80, y: 45, type: "Offer", b: ["“a great price”", "miss"], a: "from $420 / RTU / yr", need: "content" },
  { id: "org", x: 290, y: 45, type: "Organization", b: ["3 names?", "warn"], a: "Calder Ridge Mechanical", need: "naming" },
  { id: "addr", x: 500, y: 45, type: "PostalAddress", b: ["1180 Foundry Rd", "warn"], a: "Foundry Rd, Millbrook", need: "naming" },
  { id: "svc", x: 180, y: 150, type: "Service", b: ["“solutions”", "warn"], a: "Commercial HVAC maint.", need: "content" },
  { id: "person", x: 420, y: 150, type: "Person", b: ["not stated", "miss"], a: "Dana Whitlock", need: "content" },
  { id: "p1", x: 70, y: 255, type: "City", b: ["Millbrook", "ok"], a: "Millbrook", need: "content" },
  { id: "p2", x: 205, y: 255, type: "AdministrativeArea", b: ["“the region”", "miss"], a: "Ashford County", need: "content" },
  { id: "p3", x: 340, y: 255, type: "City", b: ["not stated", "miss"], a: "Riverton", need: "content" },
  { id: "cred", x: 490, y: 255, type: "Credential", b: ["“the right certs”", "miss"], a: "EPA 608 Universal", need: "content" },
];
const EDGES: [string, string, string?][] = [
  ["svc", "offer", "offers"],
  ["svc", "org", "provider"],
  ["org", "addr", "address"],
  ["org", "person", "employee"],
  ["person", "cred", "hasCredential"],
  ["svc", "p1", "areaServed"],
  ["svc", "p2"],
  ["svc", "p3"],
];

const SOURCES_NAP: { src: string; b: [string, string]; ext?: boolean }[] = [
  { src: "/services (footer)", b: ["CalderRidge HVAC", "555.010.4471"] },
  { src: "/contact", b: ["Calder Ridge Mechanical Ltd", "(555) 010-4471"] },
  { src: "/about", b: ["Calder Ridge Mechanical Ltd", "—"] },
  { src: "directory.example.com", b: ["Calder Mech", "(555) 010-4417"], ext: true },
];

/* ---- Questions and illustrative answers ---------------------------------- */

type Cite = { n: number; label: string };
type Answer = { text: string; cites: Cite[]; passages: string[]; note: string };
const QUESTIONS: Record<QId, { short: string; prompt: string; intent: string; needs: string; anchor: string; before: Answer; after: Answer }> = {
  freq: {
    short: "Service frequency",
    prompt: "How often should an office building's HVAC be serviced?",
    intent: "Informational",
    needs: "A frequency, with the conditions that change it",
    anchor: "how-often",
    before: { text: "Most guidance points to servicing commercial HVAC at least twice a year, with more frequent checks for heavily used equipment. A local contractor can recommend a schedule.", cites: [], passages: [], note: "The original page states no frequency, so there is nothing to draw from." },
    after: {
      text: "Quarterly preventive maintenance is typical for offices, with monthly visits where cooling is critical. Calder Ridge Mechanical, a commercial HVAC contractor in Millbrook, follows an ASHRAE/ACCA Standard 180 checklist on each visit [1][2].",
      cites: [{ n: 1, label: `${HOST} › #how-often` }, { n: 2, label: "ASHRAE/ACCA Standard 180 (linked from the page)" }],
      passages: ["a-qa1", "a-src"],
      note: "A question-led answer and its cited source.",
    },
  },
  emerg: {
    short: "Emergency · Riverton",
    prompt: "Who offers 24/7 commercial HVAC emergency repair near Riverton?",
    intent: "Local",
    needs: "Area served, response time and a phone number",
    anchor: "emergency-response",
    before: { text: "Several HVAC contractors may cover Riverton; confirm 24/7 availability and response times directly. One local business appears under different names (CalderRidge HVAC, Calder Mech) with two phone numbers, so its details could not be matched.", cites: [], passages: ["b-p3", "b-foot"], note: "Response time and area are implied, never stated." },
    after: {
      text: "Calder Ridge Mechanical lists Riverton in its service area and states that a technician is on site within 4 hours, 24/7 [1]. Phone: (555) 010-4471 [1].",
      cites: [{ n: 1, label: `${HOST} › #emergency-response` }],
      passages: ["a-qa2", "a-glance", "a-foot"],
      note: "The answer, the table row and a consistent footer agree.",
    },
  },
  cost: {
    short: "Plan cost",
    prompt: "How much does a commercial HVAC maintenance plan cost?",
    intent: "Commercial",
    needs: "A starting price, its unit and what changes it",
    anchor: "plan-cost",
    before: { text: "Prices vary with equipment type, building size and visit frequency, and contractors usually quote after a site survey.", cites: [], passages: ["b-p2"], note: "“A great price” is not a price." },
    after: {
      text: "Prices vary with equipment and visit frequency. As one published example, Calder Ridge Mechanical lists plans from $420 per rooftop unit per year for quarterly visits, with chillers and boilers quoted per site [1].",
      cites: [{ n: 1, label: `${HOST} › #plan-cost` }],
      passages: ["a-qa3", "a-glance"],
      note: "A number with a unit, stated in two places that match.",
    },
  },
  cert: {
    short: "Certification",
    prompt: "Is Calder Ridge Mechanical certified for refrigerant work?",
    intent: "Brand & trust",
    needs: "A named credential and who stands behind the page",
    anchor: "refrigerant-certification",
    before: { text: "There is not enough consistent information to answer this. The business's site mentions certifications without naming them, and the business appears under several names.", cites: [], passages: ["b-p3", "b-p1"], note: "“All the right certifications” names none." },
    after: {
      text: "Its service page states that every field technician holds EPA Section 608 Universal certification, and the page is reviewed by Service Director Dana Whitlock [1]. The page links to the EPA's description of that certification [2].",
      cites: [{ n: 1, label: `${HOST} › #refrigerant-certification` }, { n: 2, label: "US EPA — Section 608 (linked from the page)" }],
      passages: ["a-qa4", "a-rev", "a-src"],
      note: "A named credential, a named reviewer and a source.",
    },
  },
};
const Q_IDS = Object.keys(QUESTIONS) as QId[];

/* ---- Monitoring: example observations only ------------------------------- */

type Obs = "cited" | "mentioned" | "none";
const SURFACES = ["Assistant A", "Assistant B", "Search answers"];
const MONITOR: { prompt: string; intent: string; obs: [Obs, Obs, Obs]; note: string }[] = [
  { prompt: "commercial hvac maintenance millbrook", intent: "Local", obs: ["cited", "mentioned", "cited"], note: "Two example answers linked the service page; one named the business without a link." },
  { prompt: "24/7 hvac emergency repair riverton", intent: "Local", obs: ["mentioned", "none", "cited"], note: "One example answer quoted the 4-hour response; one listed other contractors only." },
  { prompt: "how often should office hvac be serviced", intent: "Informational", obs: ["cited", "none", "none"], note: "General guidance dominated; one example answer cited the frequency section." },
  { prompt: "commercial hvac maintenance plan cost", intent: "Commercial", obs: ["none", "mentioned", "none"], note: "Most example answers gave ranges without naming any business." },
  { prompt: "is calder ridge mechanical epa certified", intent: "Brand & trust", obs: ["cited", "cited", "mentioned"], note: "Brand questions drew on the certification answer and the reviewer line." },
  { prompt: "hvac contractors ashford county", intent: "Local", obs: ["none", "none", "mentioned"], note: "Directory-style results; the external listing correction is still pending." },
];
const OBS_LABEL: Record<Obs, string> = { cited: "Cited", mentioned: "Mentioned", none: "Not mentioned" };
const OBS_TONE: Record<Obs, Tone> = { cited: "ok", mentioned: "info", none: "idle" };
const obsCount = (k: Obs) => MONITOR.reduce((n, r) => n + r.obs.filter((o) => o === k).length, 0);
const OBS_TOTAL = MONITOR.length * SURFACES.length;

const OUTLINE_BEFORE = [["URL", "/services"], ["H1", "Comfort You Can Count On"], ["¶", "Paragraph · welcome copy"], ["¶", "Paragraph · equipment, plans"], ["¶", "Paragraph · certifications, area"], ["NAP", "Footer · name variant, no town"]];
const outlineAfter = (named: boolean) => [
  ["URL", "/services/commercial-hvac-maintenance"], ["H1", "Commercial HVAC maintenance"], ["¶", "Definition: who, what, where, since"], ["H2", "At a glance · table, 7 rows"],
  ["H2", "Common questions · 4 × H3 + answer"], ["H2", "Sources · 2"], ["¶", "Reviewed by · updated date"], ["NAP", named ? "Canonical name, address, phone" : "Footer not yet unified"],
];

/* ---- Validation ---------------------------------------------------------- */

const CHECKS: [string, string, Tone][] = [
  ["JSON-LD parses", "1 block · 3 nodes in @graph", "ok"],
  ["Types are schema.org types", "HVACBusiness, Service, FAQPage, Person, Offer", "ok"],
  ["@id references resolve", "provider, reviewedBy · 2 of 2", "ok"],
  ["FAQ pairs complete", "4 Question, 4 acceptedAnswer", "ok"],
  ["FAQ text matches the visible page", "4 of 4 identical", "ok"],
  ["Name, address, phone match the footer", "Calder Ridge Mechanical · (555) 010-4471", "ok"],
  ["Price matches the visible table", "420 USD per rooftop unit per year", "ok"],
  ["dateModified matches the page", "2026-12-02 = “Updated 2 Dec 2026”", "ok"],
  ["areaServed matches the page", "3 of 3 places", "ok"],
  ["sameAs profile agrees", "directory still shows “Calder Mech” · correction requested", "warn"],
];

/* ---- Small renderers ----------------------------------------------------- */

/** Text with [n] citation markers; `reveal` types it in without changing its size. */
function Typed({ text, reveal = 1 }: { text: string; reveal?: number }) {
  const parts = text.split(/(\[\d\])/).filter(Boolean);
  let budget = reveal >= 1 ? Infinity : Math.round(text.length * reveal);
  return (
    <>
      {parts.map((part, k) => {
        const vis = Math.max(0, Math.min(part.length, budget));
        budget -= part.length;
        if (/^\[\d\]$/.test(part)) return <sup key={k} className={vis < part.length ? d.hidden : undefined}>{part}</sup>;
        return (
          <span key={k}>
            {part.slice(0, vis)}
            {vis < part.length && <span className={d.hidden} aria-hidden="true">{part.slice(vis)}</span>}
          </span>
        );
      })}
    </>
  );
}

function Chip({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={s.chip} data-tone={tone}>
      {children}
    </span>
  );
}

function E({ children }: { children: ReactNode }) {
  return <span className={s.ent}>{children}</span>;
}

function PageDoc({ version, layers, hl, showEnts }: { version: Version; layers: Layers; hl: Hl; showEnts: boolean }) {
  const after = version === "after" && layers.content;
  const oldFoot = (
    <p className={s.foot} data-hl={hl["b-foot"] ?? hl["a-foot"]}>
      <E>CalderRidge HVAC</E> · 1180 Foundry Rd · 555.010.4471
    </p>
  );
  return (
    <div className={s.paper} data-ents={showEnts ? "" : undefined}>
      {!after ? (
        <>
          <h5 className={s.h1} data-hl={hl["b-h1"]}>Comfort You Can Count On</h5>
          <p data-hl={hl["b-p1"]}>
            Welcome to <E>CalderRidge HVAC</E>! Our passionate team goes above and beyond to keep your building comfortable all year round. Whatever you need, we&apos;ve got the solutions.
          </p>
          <p data-hl={hl["b-p2"]}>
            From rooftop units to the big chillers, we do it all. Call <E>Calder Mech</E> today and ask about our maintenance plans — available across the region at a great price.
          </p>
          <p data-hl={hl["b-p3"]}>Our techs hold all the right certifications, and our response times are some of the fastest around. Proudly serving Millbrook and surrounding areas since way back.</p>
          {oldFoot}
        </>
      ) : (
        <>
          <h5 className={s.h1}>Commercial HVAC maintenance</h5>
          <p className={s.def} data-hl={hl["a-def"]}>
            <E>Calder Ridge Mechanical</E> is a commercial heating, ventilation and air-conditioning (HVAC) maintenance contractor based in Millbrook, serving Ashford County and Riverton since 2009.
          </p>
          <h6 className={s.h2}>At a glance</h6>
          <table className={s.glance} data-hl={hl["a-glance"]}>
            <tbody>
              {GLANCE.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h6 className={s.h2}>Common questions</h6>
          {QA.map((x) => (
            <div key={x.id} className={s.qa} data-hl={hl[x.id]}>
              <b>{x.q}</b>
              <p>
                <Typed text={x.a} />
              </p>
            </div>
          ))}
          <h6 className={s.h2}>Sources</h6>
          <ol className={s.sources} data-hl={hl["a-src"]}>
            {SOURCES.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
          <p className={s.rev} data-hl={hl["a-rev"]}>
            Reviewed by Dana Whitlock, Service Director (EPA 608 Universal) · Updated 2 Dec 2026
          </p>
          {layers.naming ? (
            <p className={s.foot} data-hl={hl["a-foot"]}>
              <E>Calder Ridge Mechanical</E> · 1180 Foundry Road, Unit B, Millbrook · (555) 010-4471
            </p>
          ) : (
            oldFoot
          )}
        </>
      )}
    </div>
  );
}

/* Narrow screens get their own two-column layout instead of a shrunken copy. */
const NARROW: Record<string, [number, number]> = {
  offer: [75, 35], addr: [225, 35], svc: [75, 120], org: [225, 120], p1: [75, 205], person: [225, 205], p2: [75, 290], cred: [225, 290], p3: [75, 375],
};

function Graph({ on }: { on: (need: keyof Layers) => boolean }) {
  const node = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const st = (id: string) => (on(node[id].need) ? "ok" : node[id].b[1]);
  const ok = NODES.filter((n) => st(n.id) === "ok").length;
  const linked = EDGES.filter(([a, b]) => st(a) === "ok" && st(b) === "ok").length;
  const label = `Entity graph: ${ok} of ${NODES.length} entities resolved, ${linked} of ${EDGES.length} relationships connected`;
  const draw = (narrow: boolean) => {
    const at = (id: string): [number, number] => (narrow ? NARROW[id] : [node[id].x, node[id].y]);
    return (
      <svg className={narrow ? s.graphN : s.graph} viewBox={narrow ? "0 0 300 400" : "0 0 580 300"} role="img" aria-label={label}>
        {EDGES.map(([a, b, text]) => {
          const [ax, ay] = at(a), [bx, by] = at(b);
          // In the narrow layout, a link that would cross a node is routed down the left margin.
          const routed = narrow && ax === bx && Math.abs(by - ay) > 90;
          return (
            <g key={a + b} className={s.edge} data-on={st(a) === "ok" && st(b) === "ok" ? "" : undefined}>
              {routed ? <path d={`M${ax - 64} ${ay} H${ax - 70} V${by} H${bx - 64}`} /> : <line x1={ax} y1={ay} x2={bx} y2={by} />}
              {text && !routed && !(narrow && ay === by) && (
                <text x={(ax + bx) / 2 + (ax === bx ? 6 : 0)} y={(ay + by) / 2 - 5} textAnchor={ax === bx ? "start" : "middle"}>
                  {text}
                </text>
              )}
            </g>
          );
        })}
        {NODES.map((n) => {
          const state = st(n.id);
          const [x, y] = at(n.id);
          return (
            <g key={n.id} className={s.node} data-st={state} transform={`translate(${x - 64} ${y - 21})`}>
              <rect width="128" height="42" rx="9" />
              <text x="10" y="15" className={s.nType}>
                {n.type}
              </text>
              <text x="10" y="32" className={s.nName}>
                {on(n.need) ? n.a : n.b[0]}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };
  return (
    <div className={s.graphBox}>
      {draw(false)}
      {draw(true)}
      <p className={s.graphKey}>
        <Chip tone="ok">{ok} resolved</Chip>
        <Chip tone={linked === EDGES.length ? "ok" : "warn"}>
          {linked}/{EDGES.length} relationships
        </Chip>
      </p>
    </div>
  );
}

/* ---- Component ---------------------------------------------------------- */

export default function AnswerEngine() {
  const sim = useSimulation(STEPS);
  const [vPick, setVPick] = useState<{ v: Version; at: number } | null>(null);
  const [tPick, setTPick] = useState<{ tab: Tab; at: number } | null>(null);
  const [q, setQ] = useState<QId>("emerg");
  const [row, setRow] = useState(0);
  const docRef = useRef<HTMLDivElement>(null);

  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const version: Version = vPick && vPick.at === i ? vPick.v : i <= 2 ? "before" : "after";
  const tab: Tab = tPick && tPick.at === i ? tPick.tab : step.tab;
  const A = version === "after";
  const layers: Layers = { content: A && i >= 3, naming: A && i >= 4, schema: A && i >= 5, validated: A && i >= 6 };
  const on = (need: keyof Layers) => layers[need];

  const setVersion = (v: Version) => {
    const at = v === "after" && i < 3 ? 3 : i;
    if (at !== i) sim.go(at);
    else if (sim.playing) sim.pause();
    setVPick({ v, at });
  };

  // Extraction, computed from the version and the work done so far.
  const ext = EXTRACT.map((r) => (on(r.need) ? { f: r.f, v: r.a, st: "found" as St, ld: layers.schema && r.ld } : { f: r.f, v: r.b[0], st: r.b[1], ld: false }));
  const count = (k: St) => ext.filter((r) => r.st === k).length;
  const extShown = i === 0 || i === 7 ? portion(ext.length, Math.min(1, p * 1.3)) : ext.length;

  // Highlights in the page for the current view.
  const Q = QUESTIONS[q];
  const hl: Hl = {};
  const mark = (ids: string[], kind: "use" | "vague") => ids.forEach((id) => (hl[id] = kind));
  if (tab === "answer") mark(A ? Q.after.passages : Q.before.passages, A ? "use" : "vague");
  if (tab === "extract") mark(A && layers.content ? ["a-def", "a-glance", "a-rev", "a-src"] : ["b-p2", "b-p3"], A && layers.content ? "use" : "vague");
  if (tab === "entities") mark(layers.naming ? ["a-def", "a-foot", "a-rev"] : ["b-p1", "b-p2", "b-foot", "a-def"], layers.naming ? "use" : "vague");
  if (tab === "intent" && layers.content) mark(QA.map((x) => x.id), "use");
  if (tab === "schema" && layers.schema) mark(["a-def", "a-glance", "a-rev", "a-foot", ...QA.map((x) => x.id)], "use");
  const anyHl = Object.keys(hl).length > 0;
  const vague = Object.values(hl).includes("vague");
  const caption = !anyHl
    ? tab === "schema" || tab === "intent"
      ? "Nothing on this version to highlight for this view."
      : "The page as published."
    : vague
      ? tab === "entities"
        ? "Amber: the business is named inconsistently."
        : "Amber: vague passages that state nothing quotable."
      : tab === "answer"
        ? "Highlighted: passages this question could draw from."
        : tab === "schema"
          ? "Highlighted: visible text mirrored in the JSON-LD."
          : tab === "entities"
            ? "Highlighted: one entity, named the same way everywhere."
            : tab === "intent"
              ? "Highlighted: one question-led answer per intent."
              : "Highlighted: passages fields were extracted from.";

  // Bring the first highlighted passage into view inside the page pane (never scrolls the window).
  const hlKey = `${version}|${tab}|${layers.content}|${Object.keys(hl).join(",")}`;
  useEffect(() => {
    const box = docRef.current;
    const first = box?.querySelector<HTMLElement>("[data-hl]");
    if (!box) return;
    box.scrollTo({ top: first ? Math.max(0, first.offsetTop - 12) : 0, behavior: sim.reduced ? "auto" : "smooth" });
  }, [hlKey, sim.reduced]);

  const ansReveal = i === 8 ? Math.min(1, p * 1.25) : 1;
  const checksShown = i < 6 ? 0 : i === 6 ? portion(CHECKS.length, Math.min(1, p * 1.3)) : CHECKS.length;
  const passed = CHECKS.filter((c) => c[2] === "ok").length;
  const monShown = i === 9 ? portion(MONITOR.length, Math.min(1, p * 1.5)) : MONITOR.length;

  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? "Restructured · monitoring" : `Paused · step ${i + 1}`;
  const tabs: { id: Tab; label: string; badge?: string }[] = [
    { id: "extract", label: "Extraction", badge: `${count("found")}/${ext.length}` },
    { id: "entities", label: "Entities" },
    { id: "intent", label: "Intent & structure" },
    { id: "schema", label: "Structured data", badge: layers.schema ? "3" : undefined },
    { id: "answer", label: "Answer preview" },
    { id: "monitor", label: "Monitoring" },
  ];

  return (
    <DemoFrame
      label="AI search visibility demonstration: restructuring a fictional business's service page for search and AI systems"
      title="answer-readiness"
      path={[HOST, version === "after" ? "restructured" : "original"]}
      status={status}
      tone={sim.playing ? "run" : sim.done ? "ok" : "idle"}
      sim={sim}
      note="Simulation · fictional business · example data · no real search or AI system involved"
      toolbar={
        <>
          <span className={s.tbLabel}>Page version</span>
          <Segmented
            label="Page version"
            options={[
              { id: "before", label: "Before" },
              { id: "after", label: "After" },
            ]}
            value={version}
            onChange={setVersion}
          />
          <span className={s.tbNote}>{A ? (layers.validated ? "Restructured, marked up and validated" : layers.schema ? "Restructured, marked up" : layers.naming ? "Restructured, entity unified" : "Restructured content") : "Original marketing copy"}</span>
        </>
      }
    >
      <div className={s.strip}>
        <StepRail sim={sim} steps={STEPS} label="Optimisation sequence" />
      </div>
      <div className={s.work}>
        <section className={s.doc} aria-label={`Service page, ${A ? "restructured" : "original"} version`}>
          <div className={s.urlBar}>
            <span className={s.url}>
              {HOST}
              <b>{layers.content ? "/services/commercial-hvac-maintenance" : "/services"}</b>
            </span>
            <Chip tone={layers.schema ? "ok" : "idle"}>{layers.schema ? "JSON-LD · 3 nodes" : "No structured data"}</Chip>
          </div>
          <p className={s.caption} data-tone={vague ? "warn" : anyHl ? "info" : "idle"}>
            {caption}
          </p>
          <div ref={docRef} className={s.docScroll} tabIndex={0} aria-label="Page content">
            <PageDoc version={version} layers={layers} hl={hl} showEnts={tab === "entities"} />
          </div>
        </section>

        <div className={s.insp}>
          <Tabs label="Analysis views" tabs={tabs} value={tab} onChange={(t) => setTPick({ tab: t, at: i })} />
          <div className={s.panel} role="tabpanel" tabIndex={0} aria-label={tabs.find((t) => t.id === tab)?.label}>
            {tab === "extract" && (
              <div className={s.pad}>
                <div className={s.extHead}>
                  <p>What a parser can lift from the {A ? "restructured" : "original"} page, field by field.</p>
                  <div className={s.bar} aria-label={`${count("found")} found, ${count("partial")} partial, ${count("missing")} missing of ${ext.length} fields`} role="img">
                    {(["found", "partial", "missing"] as St[]).map((k) => (
                      <i key={k} data-tone={ST_TONE[k]} style={{ flexGrow: count(k) }} />
                    ))}
                  </div>
                  <p className={s.legend}>
                    <Chip tone="ok">{count("found")} found</Chip>
                    <Chip tone="warn">{count("partial")} partial</Chip>
                    <Chip tone="err">{count("missing")} missing</Chip>
                  </p>
                </div>
                <table className={s.table}>
                  <thead>
                    <tr>
                      <th>Field</th>
                      <th>Extracted value</th>
                      <th>JSON-LD</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ext.map((r, k) => (
                      <tr key={r.f} data-hidden={k >= extShown ? "" : undefined} aria-hidden={k >= extShown ? true : undefined}>
                        <th scope="row">{r.f}</th>
                        <td>{r.v}</td>
                        <td className={s.ld}>{r.ld ? "✓" : "—"}</td>
                        <td>
                          <Chip tone={ST_TONE[r.st]}>{r.st}</Chip>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "entities" && (
              <div className={s.pad}>
                <Graph on={on} />
                <table className={s.table}>
                  <caption>Where the business is named · name and phone as published</caption>
                  <thead>
                    <tr>
                      <th>Source</th>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SOURCES_NAP.map((r) => {
                      const fixed = layers.naming && !r.ext;
                      return (
                        <tr key={r.src}>
                          <th scope="row">{r.src}</th>
                          <td>{fixed ? "Calder Ridge Mechanical" : r.b[0]}</td>
                          <td>{fixed ? "(555) 010-4471" : r.b[1]}</td>
                          <td>{fixed ? <Chip tone="ok">consistent</Chip> : r.ext && layers.naming ? <Chip tone="warn">correction requested</Chip> : <Chip tone={r.ext ? "err" : "warn"}>{r.ext ? "conflict" : "variant"}</Chip>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className={s.hint}>External listings are corrected by request to their owners; the site controls only its own pages.</p>
              </div>
            )}

            {tab === "intent" && (
              <div className={`${s.pad} ${s.intent}`}>
                <div>
                  <h4 className={s.h4}>Information architecture</h4>
                  <ol className={s.outline}>
                    {(layers.content ? outlineAfter(layers.naming) : OUTLINE_BEFORE                    ).map(([k, v], n) => (
                      <li key={n} data-k={k}>
                        <code>{k}</code>
                        {v}
                      </li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h4 className={s.h4}>Questions people ask · intent</h4>
                  <ul className={s.intents}>
                    {Q_IDS.map((id) => {
                      const x = QUESTIONS[id];
                      return (
                        <li key={id}>
                          <span className={s.qText}>“{x.prompt}”</span>
                          <span className={s.qMeta}>
                            <Chip tone="info">{x.intent}</Chip> needs: {x.needs}
                          </span>
                          <span className={s.qMeta}>
                            On the page: {layers.content ? <Chip tone="ok">answered · #{x.anchor}</Chip> : <Chip tone="warn">{x.before.passages.length ? "implied, vague" : "not answered"}</Chip>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}

            {tab === "schema" && (
              <div className={s.schema}>
                <div className={s.codeBox}>
                  {layers.schema ? (
                    <CodeView code={LD} lang="json" wrap reveal={i === 5 ? p : 1} mark={i === 6 ? [SAME_AS_LINE, SAME_AS_LINE + 1, SAME_AS_LINE + 2] : []} label="JSON-LD structured data" />
                  ) : (
                    <CodeView code={BEFORE_HEAD} lang="text" wrap label="Page head" />
                  )}
                </div>
                <div className={s.checks}>
                  <h4 className={s.h4}>Validation</h4>
                  {layers.schema && checksShown > 0 ? (
                    <>
                      <ul className={s.checkList}>
                        {CHECKS.map(([name, detail, tone], k) => (
                          <li key={name} data-tone={tone} data-hidden={k >= checksShown ? "" : undefined} aria-hidden={k >= checksShown ? true : undefined}>
                            <span className={s.dot} aria-hidden="true" />
                            <span>
                              {name}
                              <small>{detail}</small>
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className={s.sum}>
                        {CHECKS.length} checks · {passed} passed · {CHECKS.length - passed} warning
                      </p>
                    </>
                  ) : (
                    <p className={s.empty}>{!A ? "No structured data on the original page: a parser has only the prose to go on." : layers.schema ? "Markup added; validation runs in step 7." : "Structured data is added in step 6, after the content and the entity are settled."}</p>
                  )}
                  <p className={s.hint}>Valid markup makes facts machine-readable. No search or AI system is obliged to use it.</p>
                </div>
              </div>
            )}

            {tab === "answer" && (
              <div className={s.pad}>
                <div className={s.qPick}>
                  <Segmented label="Sample question" options={Q_IDS.map((id) => ({ id, label: QUESTIONS[id].short }))} value={q} onChange={setQ} />
                </div>
                <p className={s.prompt}>
                  <Chip tone="info">{Q.intent} intent</Chip>
                  <span>“{Q.prompt}”</span>
                </p>
                <div className={s.cards}>
                  {(["before", "after"] as Version[]).map((v) => {
                    const ans = v === "before" ? Q.before : Q.after;
                    return (
                      <article key={v} className={s.card} data-v={v} aria-label={`Illustrative answer preview, ${v === "before" ? "original" : "restructured"} page`}>
                        <header>
                          <span>
                            Illustrative answer preview <small>· {v === "before" ? "original page" : "restructured page"}</small>
                          </span>
                          <button type="button" className={s.show} aria-pressed={version === v && tab === "answer"} onClick={() => setVersion(v)}>
                            Show passages
                          </button>
                        </header>
                        <p className={s.ans}>
                          <Typed text={ans.text} reveal={v === "after" ? ansReveal : 1} />
                        </p>
                        <div className={s.cites}>
                          {ans.cites.length ? ans.cites.map((c) => <Chip key={c.n} tone="ok">[{c.n}] {c.label}</Chip>) : <Chip tone="idle">No citation to {HOST}</Chip>}
                        </div>
                        <p className={s.meta}>
                          {ans.passages.length} passage{ans.passages.length === 1 ? "" : "s"} · {ans.note}
                        </p>
                        <p className={s.simLabel}>{SIM_LABEL}</p>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === "monitor" && (
              <div className={s.pad}>
                <p className={s.exLabel}>Example observations · illustrative data, not measured results · check of 9 Dec 2026</p>
                <div className={s.metrics}>
                  <Metric label="Cited" value={`${obsCount("cited")} / ${OBS_TOTAL}`} delta="linked the site" tone="ok" />
                  <Metric label="Mentioned" value={`${obsCount("mentioned")} / ${OBS_TOTAL}`} delta="named, no link" tone="info" />
                  <Metric label="Not mentioned" value={`${obsCount("none")} / ${OBS_TOTAL}`} delta="absent from answer" />
                </div>
                <div className={s.monWrap}>
                  <table className={`${s.table} ${s.mon}`}>
                    <thead>
                      <tr>
                        <th>Tracked prompt</th>
                        {SURFACES.map((x) => (
                          <th key={x}>{x}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {MONITOR.map((r, k) => (
                        <tr key={r.prompt} data-hidden={k >= monShown ? "" : undefined} aria-hidden={k >= monShown ? true : undefined} data-sel={row === k ? "" : undefined}>
                          <th scope="row">
                            <button type="button" className={s.rowBtn} aria-pressed={row === k} onClick={() => setRow(k)}>
                              {r.prompt}
                              <small>{r.intent}</small>
                            </button>
                          </th>
                          {r.obs.map((o, n) => (
                            <td key={n}>
                              <Chip tone={OBS_TONE[o]}>{OBS_LABEL[o]}</Chip>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className={s.detail} aria-live="polite">
                  <b>“{MONITOR[row].prompt}”</b> {MONITOR[row].note} Answers vary by system, wording, location and date; monitoring records what was observed and does not change it.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className={d.sr}>The view follows the current step; choose a tab, the page version or a sample question to look around.</p>
    </DemoFrame>
  );
}
