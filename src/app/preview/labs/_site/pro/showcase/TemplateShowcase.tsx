import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { PROJECTS, type Project } from "@/labs/sites/fenholm/content";
import { DrawingMarks } from "@/labs/sites/fenholm/drawing/svg";
import { BUILDINGS } from "@/labs/sites/fenholm/drawing/examples";
import { grossArea } from "@/labs/sites/fenholm/drawing/measure";
import { plan, section, type View } from "@/labs/sites/fenholm/drawing/views";
import { routes } from "@/labs/sites/fenholm/routes";
import { BuiltFrom } from "./BuiltFrom";
import { fenholmStyle } from "./fenholm-style";
import { TemplateWidths } from "./TemplateWidths";
import s from "./showcase.module.css";

/* The website template, shown with what exists today and nothing the other
   pages repeat: the free Fenholm site at three widths (one elevation, with a
   width brought forward on request), then the page types the site ships,
   drawn as an elevation set of sheet schematics, then the content seam the
   template adds: one real record from the site's content file, the planned
   adapter signature, and the block the site renders from that record. */

const SITE = "/preview/labs/sites/fenholm";

/* ---------- page types: one sheet schematic per page module ---------- */

const B = BUILDINGS["four-yards"];

/** A view reduced to its cut lines and what lies beyond, without notes or
   lettering: at sheet-thumbnail size that is all that reads, and it keeps the
   page light. */
function slim(v: View): View {
  return { ...v, groups: v.groups.filter((g) => g.id === "cut" || g.id === "beyond").map((g) => ({ ...g, marks: g.marks.filter((m) => m.k !== "text") })) };
}
const OTHERS = PROJECTS.slice(1).map((p) => BUILDINGS[p.slug]);

type Prim =
  | { k: "bar"; x: number; y: number; w: number; h?: number; accent?: boolean }
  | { k: "lines"; x: number; y: number; w: number; n: number; gap?: number }
  | { k: "box"; x: number; y: number; w: number; h: number }
  | { k: "rule"; y: number; x?: number; w?: number }
  | { k: "draw"; x: number; y: number; w: number; h: number; view: View };

const SHEETS: { module: string; name: string; role: string; prims: Prim[] }[] = [
  {
    module: "./pages/Home",
    name: "Home",
    role: "Opening plate, latest work",
    prims: [
      { k: "draw", x: 8, y: 18, w: 84, h: 54, view: slim(section(B)) },
      { k: "bar", x: 8, y: 78, w: 58, h: 7 },
      { k: "lines", x: 8, y: 91, w: 70, n: 3 },
      ...[B, ...OTHERS].map((b, i): Prim => ({ k: "draw", x: 8 + i * 29, y: 112, w: 26, h: 20, view: slim(plan(b, 0, { annotate: false })) })),
    ],
  },
  {
    module: "./pages/Projects",
    name: "Index",
    role: "Drawing register",
    prims: [
      { k: "bar", x: 8, y: 18, w: 40, h: 7 },
      { k: "lines", x: 8, y: 30, w: 66, n: 2 },
      ...[B, ...OTHERS].flatMap((b, i): Prim[] => [
        { k: "rule", y: 46 + i * 32 },
        { k: "bar", x: 8, y: 51 + i * 32, w: 5, h: 5 },
        { k: "bar", x: 17, y: 51 + i * 32, w: 30, h: 3.5 },
        { k: "lines", x: 17, y: 59 + i * 32, w: 36, n: 2 },
        { k: "draw", x: 60, y: 50 + i * 32, w: 32, h: 22, view: slim(section(b)) },
      ]),
      { k: "rule", y: 142 },
    ],
  },
  {
    module: "./pages/Project",
    name: "Case page",
    role: "Plates, schedule, story",
    prims: [
      { k: "bar", x: 8, y: 18, w: 52, h: 8 },
      { k: "lines", x: 8, y: 31, w: 72, n: 2 },
      { k: "draw", x: 8, y: 44, w: 84, h: 42, view: slim(plan(B, 1, { annotate: false })) },
      { k: "rule", y: 92 },
      { k: "lines", x: 8, y: 98, w: 24, n: 4, gap: 5 },
      { k: "lines", x: 40, y: 98, w: 52, n: 8, gap: 5 },
    ],
  },
  {
    module: "./pages/Practice",
    name: "Practice",
    role: "Notes, stages, roles",
    prims: [
      { k: "bar", x: 8, y: 18, w: 46, h: 7 },
      { k: "lines", x: 8, y: 30, w: 80, n: 4 },
      ...[0, 1, 2, 3, 4, 5].flatMap((i): Prim[] => [
        { k: "bar", x: 8, y: 58 + i * 9, w: 4, h: 4, accent: i === 0 },
        { k: "lines", x: 16, y: 59 + i * 9, w: 60 - (i % 3) * 8, n: 1 },
      ]),
      { k: "draw", x: 8, y: 114, w: 84, h: 26, view: slim(plan(B, 0, { annotate: false })) },
    ],
  },
  {
    module: "./pages/Journal",
    name: "Journal",
    role: "Dated entries",
    prims: [
      { k: "bar", x: 8, y: 18, w: 38, h: 7 },
      ...[0, 1, 2].flatMap((i): Prim[] => [
        { k: "rule", y: 36 + i * 34 },
        { k: "lines", x: 8, y: 41 + i * 34, w: 16, n: 1 },
        { k: "bar", x: 30, y: 40 + i * 34, w: 50, h: 4 },
        { k: "lines", x: 30, y: 49 + i * 34, w: 62, n: 2 },
      ]),
      { k: "rule", y: 138 },
    ],
  },
  {
    module: "./pages/Essay",
    name: "Article",
    role: "Long read, margin notes",
    prims: [
      { k: "lines", x: 20, y: 18, w: 18, n: 1 },
      { k: "bar", x: 20, y: 24, w: 62, h: 9 },
      { k: "lines", x: 20, y: 40, w: 60, n: 6, gap: 5 },
      { k: "lines", x: 84, y: 41, w: 10, n: 3, gap: 4 },
      { k: "draw", x: 20, y: 74, w: 60, h: 26, view: slim(section(OTHERS[0])) },
      { k: "lines", x: 20, y: 106, w: 60, n: 7, gap: 5 },
    ],
  },
  {
    module: "./pages/Contact",
    name: "Contact",
    role: "Address, enquiry form",
    prims: [
      { k: "bar", x: 8, y: 18, w: 42, h: 7 },
      { k: "lines", x: 8, y: 30, w: 60, n: 2 },
      { k: "box", x: 8, y: 46, w: 52, h: 8 },
      { k: "box", x: 8, y: 60, w: 52, h: 8 },
      { k: "box", x: 8, y: 74, w: 52, h: 26 },
      { k: "bar", x: 8, y: 106, w: 22, h: 7, accent: true },
      { k: "lines", x: 68, y: 47, w: 24, n: 4, gap: 5 },
    ],
  },
];

function pathOf(module: string): { path: string; count: number } {
  const own = routes.filter((r) => r.module === module);
  if (own.length > 1) return { path: own[0].path.replace(/[^/]+$/, "[slug]"), count: own.length };
  return { path: own[0]?.path ?? "", count: own.length };
}

function Prims({ prims, id }: { prims: Prim[]; id: string }) {
  return (
    <>
      {prims.map((p, i) => {
        switch (p.k) {
          case "bar":
            return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h ?? 4} className={p.accent ? s.pAccent : s.pBar} />;
          case "lines": {
            const gap = p.gap ?? 4.5;
            return (
              <g key={i} className={s.pLines}>
                {Array.from({ length: p.n }, (_, j) => (
                  <line key={j} x1={p.x} x2={p.x + (j === p.n - 1 && p.n > 1 ? p.w * 0.62 : p.w)} y1={p.y + j * gap} y2={p.y + j * gap} />
                ))}
              </g>
            );
          }
          case "box":
            return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} className={s.pBox} />;
          case "rule":
            return <line key={i} x1={p.x ?? 8} x2={(p.x ?? 8) + (p.w ?? 84)} y1={p.y} y2={p.y} className={s.pRule} />;
          case "draw":
            return <DrawingMarks key={i} view={p.view} id={`${id}-${i}`} x={p.x} y={p.y} width={p.w} height={p.h} />;
        }
      })}
    </>
  );
}

function Sheet({ prims, id }: { prims: Prim[]; id: string }) {
  return (
    <svg viewBox="0 0 100 150" className={s.sheetSvg} aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="99" height="149" className={s.pPaper} />
      <rect x="8" y="7" width="16" height="3.5" className={s.pBar} />
      <g className={s.pLines}>
        <line x1="58" x2="66" y1="8.75" y2="8.75" />
        <line x1="70" x2="80" y1="8.75" y2="8.75" />
        <line x1="84" x2="92" y1="8.75" y2="8.75" />
      </g>
      <Prims prims={prims} id={id} />
    </svg>
  );
}

function PageSet() {
  const total = routes.length;
  return (
    <div className={s.pageSet}>
      <div className={s.setHead}>
        <h3 className={s.subTitle}>The pages it ships</h3>
        <p className={s.subLede}>
          The free site&apos;s {SHEETS.length} page types, drawn as an elevation set: {total} routes in all, each a page module the template keeps. Further page types are planned for the template and listed here before release.
        </p>
      </div>
      <ol className={s.sheets}>
        {SHEETS.map((sh, i) => {
          const { path, count } = pathOf(sh.module);
          return (
            <li key={sh.module} className={s.sheet}>
              <Sheet prims={sh.prims} id={`pro-sheet-${i}`} />
              <span className={s.ground} aria-hidden="true" />
              <p className={s.sheetName}>
                <span className={s.sheetNo}>{String(i + 1).padStart(2, "0")}</span> {sh.name}
              </p>
              <p className={s.sheetPath}>
                <code>{path}</code>
                {count > 1 ? <span> · {count} pages</span> : null}
              </p>
              <p className={s.sheetRole}>{sh.role}</p>
            </li>
          );
        })}
        <li className={s.sheet} data-planned="">
          <div className={s.sheetPlanned} aria-hidden="true">
            <span>+</span>
          </div>
          <span className={s.ground} aria-hidden="true" />
          <p className={s.sheetName}>
            <span className={s.sheetNo}>{String(SHEETS.length + 1).padStart(2, "0")}</span> More page types
          </p>
          <p className={s.sheetPath}>Planned</p>
          <p className={s.sheetRole}>Not drawn yet</p>
        </li>
      </ol>
    </div>
  );
}

/* ---------- the content seam: fields in, block out ---------- */

const RECORD_FIELDS = ["slug", "no", "name", "line", "type", "status", "year", "plates"] as const satisfies readonly (keyof Project)[];

function recordSource(p: Project): string {
  const rows = RECORD_FIELDS.map((k) => `  ${k}: ${JSON.stringify(p[k]).replaceAll('","', '", "')},`);
  return [`{`, ...rows, `  story: [ ${p.story.length} paragraphs ],`, `  // and site, client, structure`, `}`].join("\n");
}

const ADAPTER_SOURCE = [
  "// Planned: not written yet",
  "type ContentAdapter<Entry> = {",
  "  projects(): Promise<Entry[]>;",
  "  toProject(entry: Entry): Project;",
  "};",
].join("\n");

function Step({ no, title, note, children }: { no: string; title: string; note: string; children: ReactNode }) {
  return (
    <div className={s.seamStep}>
      <p className={s.seamLabel}>
        <span className={s.sheetNo}>{no}</span> {title}
      </p>
      {children}
      <p className={s.seamNote}>{note}</p>
    </div>
  );
}

function Seam({ style }: { style: CSSProperties }) {
  const p = PROJECTS[0];
  const b = BUILDINGS[p.slug];
  return (
    <div className={s.seam}>
      <div className={s.setHead}>
        <h3 className={s.subTitle}>Fields in, block out</h3>
        <p className={s.subLede}>One record from the free site&apos;s content file, and the register row the site draws from it. The template puts an adapter between the two, so the same record can come from a content management system.</p>
      </div>
      <div className={s.seamRow}>
        <Step no="01" title="Fields in" note="The record as it is in content.ts today (fictional project).">
          <pre className={s.seamCode}>
            <code>{recordSource(p)}</code>
          </pre>
        </Step>
        <Step no="02" title="Adapter" note="Planned for the template. The free site reads its content file directly.">
          <pre className={s.seamCode} data-planned="">
            <code>{ADAPTER_SOURCE}</code>
          </pre>
        </Step>
        <Step no="03" title="Block out" note="The register row's text, rendered here from the record. Example data: the area is computed from the drawing model.">
          <div className={s.seamBlock} style={style}>
            <div className={s.seamBlockHead}>
              <span className={s.seamBlockNo}>{p.no}</span>
              <div>
                <p className={s.seamBlockName}>{p.name}</p>
                <p className={s.seamBlockLine}>{p.line}</p>
              </div>
            </div>
            <dl className={s.seamFacts}>
              <div>
                <dt>Type</dt>
                <dd>{p.type}</dd>
              </div>
              <div>
                <dt>Area</dt>
                <dd>{grossArea(b)} m²</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{p.status}</dd>
              </div>
            </dl>
          </div>
        </Step>
      </div>
    </div>
  );
}

export function TemplateShowcase() {
  const { style } = fenholmStyle();
  return (
    <section className={s.showcase} data-show="template" aria-labelledby="show-h">
      <header className={s.showHead}>
        <h2 id="show-h" className={s.showTitle}>
          One site, three widths
        </h2>
        <p className={s.showLede}>The free Fenholm example website, drawn as an elevation at the widths it was captured at. Each width has its own composition, not a shrunken desktop. The template keeps that and replaces the fictional practice with neutral content.</p>
      </header>

      <TemplateWidths />
      <BuiltFrom lead="Captures of the" parts={[{ name: "Fenholm example website", href: SITE }]} note={<>Fictional practice. <Link href={SITE}>Open it live</Link> and resize the window.</>} />

      <div style={style} className={s.fhScope}>
        <PageSet />
      </div>
      <Seam style={style} />
    </section>
  );
}
