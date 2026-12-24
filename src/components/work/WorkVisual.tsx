import type { CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";
import type { WorkItem, WorkVisual as Kind } from "@/content/work";
import relaunch from "@/assets/plates/relaunch.jpg";
import growth from "@/assets/plates/growth.jpg";
import operations from "@/assets/plates/operations.jpg";
import product from "@/assets/plates/product.jpg";
import horizon from "@/assets/plates/horizon.jpg";
import { MIN_WORDS } from "@/seo/quality";
import styles from "./WorkVisual.module.css";

/* Photographic stages — abstract, art-directed environments (no products,
   people or brands) that set the mood each system is presented in. */
export const workPlates: Record<Kind, StaticImageData> = { identity: relaunch, growth, operations, product, codebase: horizon };
const plates = workPlates;

/**
 * Art-directed compositions for each engagement type: interface glass
 * floating in a photographed environment. These are representations of the
 * *kind* of system built — interface content is illustrative. When real case
 * studies land, pass `media` (an image or video element) to
 * <CaseStudyPreview> and these become the fallback.
 */
export function WorkVisual({
  kind,
  accent = "brand",
  compact = false,
  sizes,
}: {
  kind: Kind;
  accent?: WorkItem["accent"];
  compact?: boolean;
  sizes?: string;
}) {
  return (
    <div className={styles.visual} data-kind={kind} data-accent={accent} data-compact={compact || undefined}>
      <Image src={plates[kind]} alt="" fill sizes={sizes ?? (compact ? "(min-width: 900px) 48vw, 100vw" : "(min-width: 900px) 76vw, 100vw")} placeholder="blur" className={styles.plate} />
      <span className={styles.shade} aria-hidden="true" />
      <span className={styles.light} aria-hidden="true" />
      {kind === "identity" && <Identity />}
      {kind === "growth" && <Growth />}
      {kind === "operations" && <Operations />}
      {kind === "product" && <Product />}
      {kind === "codebase" && <Codebase />}
    </div>
  );
}

/* ---- Identity: a brand system on one sheet ------------------------------- */
function Identity() {
  return (
    <div className={styles.identity} aria-hidden="true">
      <div className={`${styles.sheet} ${styles.idHero}`}>
        <span className={styles.micro}>Positioning</span>
        <p className={styles.idStatement}>
          Clarity,
          <br />
          <em>at scale.</em>
        </p>
        <div className={styles.idMarks}>
          <span className={styles.markA} />
          <span className={styles.markB} />
          <span className={styles.markC} />
        </div>
      </div>
      <div className={styles.idSide}>
        <div className={`${styles.sheet} ${styles.idColors}`}>
          {[
            ["Ivory", "#ECE8E1"],
            ["Obsidian", "#0E0F12"],
            ["Cobalt", "#4A72FF"],
            ["Signal", "#7FE0FF"],
          ].map(([n, c]) => (
            <div key={n} className={styles.swatch} style={{ "--c": c } as CSSProperties}>
              <span>{n}</span>
              <span>{c}</span>
            </div>
          ))}
        </div>
        <div className={`${styles.sheet} ${styles.idType}`}>
          <span className={styles.micro}>Type scale</span>
          <p style={{ fontSize: "2.1em" }}>Display</p>
          <p style={{ fontSize: "1.45em" }}>Heading</p>
          <p style={{ fontSize: "1em" }}>Body copy set for reading</p>
          <p className={styles.mono}>LABEL · 0.72 · +0.14em</p>
        </div>
        <div className={`${styles.sheet} ${styles.idMotion}`}>
          <span className={styles.micro}>Motion curve</span>
          <svg viewBox="0 0 120 60" className={styles.curve}>
            <path d="M4 56 C 24 56, 30 6, 116 4" />
            <circle cx="116" cy="4" r="2.5" />
          </svg>
          <span className={styles.mono}>0.16, 1, 0.3, 1</span>
        </div>
      </div>
    </div>
  );
}

/* ---- Growth: what would be measured, and what would settle a test -------- */
/* A plan, not a report. Nothing here is a figure, a share or an outcome: the
   page says that no result is claimed, so the drawing may not show one. */
function Growth() {
  const plan = [
    ["Qualified lead", "A CRM stage, not a form fill"],
    ["Blended CAC", "All spend over new customers"],
    ["Payback", "Months to recover the cost"],
    ["Attribution", "Reconciled to the CRM weekly"],
    ["Incrementality", "Tested with a holdout"],
    ["Revenue", "Booked, from billing"],
  ];
  const channels = ["Organic", "Paid social", "Paid search", "Lifecycle", "Referral"];
  const tests = [
    ["Pricing, annual by default", "payback"],
    ["Hero, outcome headline", "sign-ups"],
    ["Checkout, fewer fields", "conversion"],
    ["Onboarding, day-two email", "activation"],
  ];
  /* Channel i leaves the middle of its own row and every line meets the
     record at half height, so the ends agree at any size. */
  const line = (i: number) => {
    const y = ((i + 0.5) / channels.length) * 100;
    return `M0 ${y} C 52 ${y}, 48 50, 100 50`;
  };
  return (
    <div className={styles.growth} aria-hidden="true">
      <div className={`${styles.sheet} ${styles.gPlan}`}>
        <span className={styles.label}>Measurement plan · illustrative</span>
        <dl className={styles.gLog}>
          {plan.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={`${styles.sheet} ${styles.gJoin}`}>
        <span className={styles.label}>Five channels, one record</span>
        <div className={styles.join}>
          <div className={styles.joinNames}>
            {channels.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.joinSvg}>
            <path className={styles.wire} d={channels.map((_, i) => line(i)).join("")} />
            {channels.map((c, i) => (
              <path key={c} className={styles.edge} d={line(i)} />
            ))}
            {channels.map((c, i) => (
              <path key={c} className={styles.packet} d="M0 0h.01">
                <animateMotion dur="5s" begin={`${-i}s`} repeatCount="indefinite" path={line(i)} />
              </path>
            ))}
          </svg>
          <div className={styles.joinNode}>
            <b>CRM</b>
            <span>One customer record</span>
          </div>
        </div>
      </div>
      <div className={`${styles.sheet} ${styles.gTests}`}>
        <span className={styles.label}>Test backlog</span>
        {tests.map(([t, by]) => (
          <div key={t} className={styles.testRow}>
            <span>{t}</span>
            <i>Decided by {by}</i>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- Operations: workflow canvas + copilot ------------------------------ */
/* Boxes and lines share one 100 by 100 grid laid over the same area. A box is
   centered on its point and every line runs from point to point beneath the
   boxes, so a line always meets the two boxes it joins. The phone has its own
   arrangement (two columns), with its own points and its own lines. */
const FLOW: { name: string; note: string; at: [number, number]; phone: [number, number]; ai?: boolean; live?: boolean }[] = [
  { name: "Trigger", note: "Form submitted", at: [14, 9], phone: [22, 12] },
  { name: "Enrich", note: "Company, role", at: [50, 9], phone: [78, 12] },
  { name: "Summarize", note: "Account brief", at: [86, 9], phone: [78, 50], ai: true },
  { name: "Score", note: "Fit, confidence", at: [50, 50], phone: [22, 50], ai: true },
  { name: "Nurture", note: "Below threshold", at: [24, 91], phone: [22, 88] },
  { name: "Route to owner", note: "Above threshold", at: [76, 91], phone: [78, 88], live: true },
];
const FLOW_LINES = {
  wide: {
    edges: ["M14 9H86", "M86 9V45Q86 50 82 50H50", "M50 50V65Q50 70 46 70H28Q24 70 24 75V91", "M50 50V65Q50 70 54 70H72Q76 70 76 75V91"],
    routed: "M14 9H86V45Q86 50 82 50H50V65Q50 70 54 70H72Q76 70 76 75V91",
    nurtured: "M14 9H86V45Q86 50 82 50H50V65Q50 70 46 70H28Q24 70 24 75V91",
  },
  phone: {
    edges: ["M22 12H78", "M78 12V50", "M78 50H22", "M22 50V88", "M22 50V63Q22 69 25 69H75Q78 69 78 75V88"],
    routed: "M22 12H78V50H22V63Q22 69 25 69H75Q78 69 78 75V88",
    nurtured: "M22 12H78V50H22V88",
  },
};

function FlowLines({ lines, className }: { lines: (typeof FLOW_LINES)["wide"]; className: string }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`${styles.flowSvg} ${className}`}>
      <path className={styles.wire} d={lines.edges.join("")} />
      {lines.edges.map((d) => (
        <path key={d} className={styles.edge} d={d} />
      ))}
      <path className={styles.packet} d="M0 0h.01">
        <animateMotion dur="7s" repeatCount="indefinite" path={lines.routed} />
      </path>
      <path className={styles.packet} d="M0 0h.01">
        <animateMotion dur="7s" begin="-3.5s" repeatCount="indefinite" path={lines.nurtured} />
      </path>
    </svg>
  );
}

function Operations() {
  return (
    <div className={styles.ops} aria-hidden="true">
      <div className={`${styles.sheet} ${styles.canvas}`}>
        <span className={styles.label}>
          <span className={styles.roomy}>Workflow · </span>inbound qualification
        </span>
        <div className={styles.flow}>
          <FlowLines lines={FLOW_LINES.wide} className={styles.flowWide} />
          <FlowLines lines={FLOW_LINES.phone} className={styles.flowPhone} />
          {FLOW.map((n) => (
            <div
              key={n.name}
              className={styles.fNode}
              data-ai={n.ai || undefined}
              data-live={n.live || undefined}
              style={{ "--x": `${n.at[0]}%`, "--y": `${n.at[1]}%`, "--px": `${n.phone[0]}%`, "--py": `${n.phone[1]}%` } as CSSProperties}
            >
              <b>{n.name}</b>
              <span>{n.note}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={`${styles.sheet} ${styles.copilot}`}>
        <span className={styles.label}>Internal copilot</span>
        <p className={styles.ask}>What did we agree with this account on onboarding?</p>
        <p className={styles.answer}>Dedicated onboarding lead, data migration in week one, and a 30-day success review.</p>
        <div className={styles.sources}>
          <span>SOW-2291.pdf</span>
          <span>Call notes · May 12</span>
        </div>
        <p className={`${styles.ask} ${styles.roomy}`}>Who can change it?</p>
        <p className={`${styles.answer} ${styles.roomy}`}>The account owner. I can draft the change; a person sends it.</p>
        <span className={styles.composer}>Ask about this account</span>
      </div>
    </div>
  );
}

/* ---- Product: SaaS interface --------------------------------------------- */
function Product() {
  return (
    <div className={styles.product} aria-hidden="true">
      <div className={`${styles.sheet} ${styles.app}`}>
        <aside className={styles.appNav}>
          <span className={styles.appLogo} />
          {["Overview", "Projects", "Workflows", "Reports", "Settings"].map((n, i) => (
            <span key={n} data-on={i === 1 || undefined}>
              {n}
            </span>
          ))}
        </aside>
        <div className={styles.appMain}>
          <div className={styles.rowBetween}>
            <span className={styles.appTitle}>Projects</span>
            <span className={styles.appBtn}>New project</span>
          </div>
          <div className={styles.table}>
            {[
              ["Platform migration", "In review", 72],
              ["Onboarding v2", "Shipping", 94],
              ["Billing redesign", "Design", 38],
              ["Access controls", "Research", 16],
            ].map(([n, s, p]) => (
              <div key={n as string} className={styles.tr}>
                <span>{n}</span>
                <b data-s={s}>{s}</b>
                <i style={{ "--w": `${p}%` } as CSSProperties} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={`${styles.sheet} ${styles.tokensCard}`}>
        <span className={styles.micro}>Design system</span>
        <div className={styles.compRow}>
          <span className={styles.cPrimary}>Primary</span>
          <span className={styles.cSecondary}>Secondary</span>
        </div>
        <div className={styles.compRow}>
          <span className={styles.cToggle} />
          <span className={styles.cChip}>Status</span>
          <span className={styles.cInput}>Search…</span>
        </div>
      </div>
    </div>
  );
}

/* ---- Codebase: the repository behind an internal build ------------------- */
/* Unlike the compositions above, nothing here is illustrative: the paths
   are real files and the thresholds are read from the publish gate itself. */
function Codebase() {
  const tree = [
    ["src/app", "App Router routes"],
    ["src/seo/registry.ts", "what publishes"],
    ["src/seo/quality.ts", "the gate"],
    ["src/components/flows", "automation theater"],
    ["src/app/api/inquiry", "intake delivery"],
    ["src/app/portal", "client portal"],
    ["e2e", "Playwright + axe"],
  ];
  const gate: [string, string][] = [
    ["service", `${MIN_WORDS.service} words`],
    ["guide", `${MIN_WORDS.guide} words`],
    ["answer", `${MIN_WORDS.answer} words`],
    ["meta title", "≤ 60 chars"],
    ["description", "110–165 chars"],
    ["FAQs", "≥ 3"],
  ];
  return (
    <div className={styles.code} aria-hidden="true">
      <div className={`${styles.sheet} ${styles.tree}`}>
        <span className={styles.micro}>Repository</span>
        {tree.map(([path, note], i) => (
          <div key={path} className={styles.treeRow} style={{ "--i": i } as CSSProperties}>
            <span>{path}</span>
            <i>{note}</i>
          </div>
        ))}
      </div>
      <div className={styles.codeSide}>
        <div className={`${styles.sheet} ${styles.gate}`}>
          <span className={styles.micro}>Publish gate · src/seo/quality.ts</span>
          {gate.map(([k, v]) => (
            <div key={k} className={styles.gateRow}>
              <span>{k}</span>
              <b>{v}</b>
            </div>
          ))}
        </div>
        <div className={`${styles.sheet} ${styles.suite}`}>
          <span className={styles.micro}>e2e</span>
          {["site.spec.ts", "seo.spec.ts", "portal.spec.ts"].map((f) => (
            <div key={f} className={styles.suiteRow}>
              <i />
              <span>{f}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
