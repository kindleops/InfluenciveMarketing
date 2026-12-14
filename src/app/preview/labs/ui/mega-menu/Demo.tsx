"use client";

import type { ReactNode } from "react";
import { MegaMenu, type MegaLink, type MegaSection } from "@/labs/ui/mega-menu/MegaMenu";
import { useUrlState } from "../../_site/url-state";
import { PreviewStage } from "../../_site/stage/PreviewStage";
import { installed, literal } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import s from "./demo.module.css";

/* A fictional company's navigation on the shared stage. It opens on the
   Platform panel; Phone width narrows the stage below 900 px, so the
   component's container query switches it to the phone sheet. The stage's
   light environment is the paper theme, set through the --a-* tokens.
   Example data. */

const SECTIONS: MegaSection[] = [
  {
    id: "platform",
    label: "Platform",
    href: "#platform",
    statement: "Survey, model and hand over buildings with one shared record.",
    groups: [
      { title: "Capture", links: [{ label: "Site survey", href: "#survey", note: "Point clouds to measured plans" }, { label: "Condition reports", href: "#condition", note: "Defects logged against rooms" }] },
      { title: "Model", links: [{ label: "Plan editor", href: "#plans", note: "Walls, openings and levels" }, { label: "Schedules", href: "#schedules", note: "Doors, finishes, areas", badge: "New" }] },
      { title: "Hand over", links: [{ label: "Asset register", href: "#assets", note: "Everything installed, where" }] },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    href: "#solutions",
    statement: "The same record, arranged for each role on a project.",
    groups: [{ title: "By role", links: [{ label: "Architects", href: "#architects", note: "Drawings that stay true" }, { label: "Contractors", href: "#contractors", note: "Snags closed on site" }, { label: "Owners", href: "#owners", note: "A building you can query" }] }],
  },
  { id: "company", label: "Company", groups: [{ title: "Company", links: [{ label: "About", href: "#about", note: "Who builds the platform" }, { label: "Careers", href: "#careers", note: "Open roles" }] }] },
];

/* One small drawing per link, so the preview pane says what the page is. */
const rand = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
function Drawing({ href }: { href: string }): ReactNode {
  const r = rand(Array.from(href).reduce((a, c) => a + c.charCodeAt(0) * 31, 7));
  switch (href) {
    case "#survey":
      return (
        <>
          {Array.from({ length: 140 }, (_, i) => {
            const t = r() * Math.PI * 2;
            const wall = i % 3 === 0;
            const x = wall ? 14 + r() * 92 : 60 + Math.cos(t) * (20 + r() * 26);
            const y = wall ? (r() > 0.5 ? 12 : 68) + r() * 2 : 40 + Math.sin(t) * (12 + r() * 14);
            return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="0.7" fill="currentColor" opacity={0.4 + r() * 0.6} />;
          })}
          <path d="M14 12h92M14 70h92" stroke="currentColor" strokeWidth="0.4" strokeDasharray="1 2" />
        </>
      );
    case "#condition":
      return (
        <>
          <path d="M10 10h100v60H10zM58 10v34h52M10 44h30" fill="none" stroke="currentColor" strokeWidth="1.2" />
          {[
            [24, 24],
            [80, 28],
            [92, 58],
            [30, 58],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="4" fill="none" stroke="currentColor" strokeWidth="0.8" />
              <text x={x + 6} y={y + 1.5} fontSize="5" fill="currentColor">
                D{i + 1}
              </text>
            </g>
          ))}
        </>
      );
    case "#plans":
      return (
        <>
          <path d="M10 10h100v60H10z" fill="none" stroke="currentColor" strokeWidth="2.4" />
          <path d="M50 10v24m0 12v24M50 40h20m12 0h28" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M50 34a12 12 0 0 1 12 12" fill="none" stroke="currentColor" strokeWidth="0.6" />
          <path d="M24 70v-2m10 2v-2m10 2v-2" stroke="currentColor" strokeWidth="0.6" />
          <text x="22" y="44" fontSize="6" fill="currentColor">
            Studio
          </text>
          <text x="76" y="28" fontSize="6" fill="currentColor">
            Store
          </text>
        </>
      );
    case "#schedules":
      return (
        <>
          {["D01  910 × 2100  Oak", "D02  826 × 2040  Steel", "D03  910 × 2100  Oak", "D04  1810 × 2100  Glass", "D05  726 × 2040  Oak"].map((row, i) => (
            <text key={row} x="12" y={18 + i * 11} fontSize="6" fill="currentColor" fontFamily="ui-monospace, monospace">
              {row}
            </text>
          ))}
          <path d="M10 10h100M10 21h100M10 76h100" stroke="currentColor" strokeWidth="0.5" />
        </>
      );
    case "#assets":
      return (
        <>
          {Array.from({ length: 18 }, (_, i) => (
            <rect key={i} x={12 + (i % 6) * 16} y={14 + Math.floor(i / 6) * 18} width="12" height="12" fill={r() > 0.6 ? "currentColor" : "none"} stroke="currentColor" strokeWidth="0.7" />
          ))}
        </>
      );
    default: {
      const rooms = [0, 1, 2, 3].map(() => ({ x: 8 + r() * 40, y: 8 + r() * 30, w: 30 + r() * 40, h: 24 + r() * 26 }));
      return (
        <>
          <rect x="2" y="2" width="116" height="76" fill="none" stroke="currentColor" strokeWidth="1.5" />
          {rooms.map((q, i) => (
            <rect key={i} x={q.x.toFixed(1)} y={q.y.toFixed(1)} width={Math.min(q.w, 112 - q.x).toFixed(1)} height={Math.min(q.h, 72 - q.y).toFixed(1)} fill="none" stroke="currentColor" strokeWidth="0.6" opacity={0.7} />
          ))}
        </>
      );
    }
  }
}

function Plate({ link }: { link: MegaLink }) {
  return (
    <figure className={s.plate}>
      <svg viewBox="0 0 120 80" aria-hidden="true" key={link.href} className={s.drawing}>
        <Drawing href={link.href} />
      </svg>
      <figcaption>
        <b>{link.label}</b>
        {link.note ? <span>{link.note}</span> : null}
      </figcaption>
    </figure>
  );
}

export function Demo() {
  const stage = useStage();
  const [st, set, resetSettings] = useUrlState({ preview: true });
  const jsx = [
    "<MegaMenu",
    '  label="Main"',
    '  brand={<a href="/">Northline</a>}',
    "  sections={SECTIONS}",
    '  currentId="platform"',
    ...(st.preview ? ["  renderPreview={(link) => <Plate link={link} />}"] : []),
    '  utilities={<a href="#start">Start a survey</a>}',
    "/>",
  ].join("\n");

  const controls = (
    <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the menu">
      <label className={s.check}>
        <input type="checkbox" checked={st.preview} onChange={(e) => set("preview", e.target.checked)} /> Preview pane
      </label>
      <p className={s.hint}>Each link draws its own small plate in the preview pane: hover or focus a link to change it.</p>
      <p className={s.hint}>
        Keyboard: arrows move between sections, Down enters a panel, Escape closes it and returns to its button. Tab out of the menu and the panel closes.
      </p>
    </form>
  );

  return (
    <div className={s.wrap}>
      <PreviewStage
        stage={stage}
        label="Mega-menu, live preview"
        slug="mega-menu"
        component="MegaMenu"
        themes
        code={jsx}
        controls={controls}
        align="stretch"
        onReset={resetSettings}
        phoneNote="Below 900 px of its own width the menu becomes a full-height sheet with accordion sections. This is a container query, so the stage's width decides, not the window's."
        example={() => ({
          title: "Mega-menu",
          slug: "mega-menu",
          component: "MegaMenu",
          imports: [`import type { CSSProperties } from "react";`, `import { MegaMenu, type MegaLink, type MegaSection } from "${installed("mega-menu", "MegaMenu")}";`],
          before: [
            stage.env === "light"
              ? 'const theme = { background: "#f3f2ee", color: "#16181a", minHeight: 480, padding: "0 24px", "--a-field": "#f3f2ee", "--a-ink": "#16181a", "--a-ink-2": "#55534e", "--a-line": "rgba(22, 24, 26, 0.14)", "--a-accent": "#2140d8" } as CSSProperties;'
              : 'const theme: CSSProperties = { background: "#0d0e11", color: "#eceae6", minHeight: 480, padding: "0 24px" };',
            "",
            "/* Example data: a fictional company. */",
            `const SECTIONS: MegaSection[] = ${literal(SECTIONS)};`,
            "",
            "function Plate({ link }: { link: MegaLink }) {",
            "  return (",
            '    <p style={{ margin: 0 }}>',
            "      <b>{link.label}</b> {link.note}",
            "    </p>",
            "  );",
            "}",
          ].join("\n"),
          jsx: [
            "<div style={theme}>",
            ...jsx.split("\n").map((l) => `  ${l}`),
            "</div>",
          ].join("\n"),
        })}
      >
        <div className={s.stage}>
          <MegaMenu
            label="Example navigation"
            brand={
              <a href="#top" className={s.brand}>
                Northline
              </a>
            }
            sections={SECTIONS}
            currentId="platform"
            defaultOpen="platform"
            renderPreview={st.preview ? (l) => <Plate link={l} /> : undefined}
            utilities={
              <a href="#start" className={s.cta}>
                Start a survey
              </a>
            }
          />
          <div className={s.page}>
            <p className={s.kicker}>Northline · fictional company · example data</p>
            <p className={s.hero}>One record for every building you survey, model and hand over.</p>
          </div>
        </div>
      </PreviewStage>
    </div>
  );
}
