"use client";

import { useId, type KeyboardEvent } from "react";
import { CitationAnswer } from "@/labs/ui/citation-answer/CitationAnswer";
import { useUrlState } from "../../_site/url-state";
import { ANSWER, QUESTION, SOURCES } from "./content";
import s from "./demo.module.css";

/* Live demonstration with fictional sources (example data). Turn the
   enhancement off to see exactly what a visitor without JavaScript gets:
   marks are links to the list, and the list links back. Settings live in
   the URL. */

const DEFAULTS = { enhance: true, marks: "superscript", rm: false };
type Settings = typeof DEFAULTS;
const accept = (n: Settings): Settings => ({ enhance: n.enhance, marks: n.marks === "bracket" ? "bracket" : "superscript", rm: n.rm });

function Segmented({ label, options, value, onChange }: { label: string; options: { v: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = options.findIndex((o) => o.v === value);
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % options.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + options.length) % options.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = options.length - 1;
    if (n < 0) return;
    e.preventDefault();
    onChange(options[n].v);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };
  return (
    <div className={s.field}>
      <span id={id}>{label}</span>
      <div role="radiogroup" aria-labelledby={id} className={s.segments} onKeyDown={onKey} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={value === o.v} tabIndex={value === o.v ? 0 : -1} className={s.segment} onClick={() => onChange(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Demo() {
  const [st, set] = useUrlState(DEFAULTS, accept);
  const marks = st.marks as "superscript" | "bracket";
  const jsx = `<CitationAnswer\n  question="How long can a sourdough starter go unfed…"\n  answer={[\n    "Fed just before it goes into the fridge, … [rye]. …",\n  ]}\n  sources={[{ id: "rye", title: "…", publisher: "…", date: "2025-11-02", passage: "…" }]}\n  markStyle="${marks}"${st.enhance ? "" : "\n  enhance={false}"}\n/>`;

  return (
    <div className={s.demo}>
      <article className={s.stage} aria-label="Example answer">
        <p className={s.label}>Example data · fictional publishers and passages, written for this demo</p>
        <CitationAnswer
          className={s.answer}
          question={QUESTION}
          answer={ANSWER}
          sources={SOURCES}
          headingLevel={2}
          markStyle={marks}
          enhance={st.enhance}
          forceReducedMotion={st.rm}
        />
      </article>

      <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the citation answer">
        <Segmented
          label="Marks"
          value={marks}
          onChange={(v) => set("marks", v)}
          options={[
            { v: "superscript", label: "Superscript" },
            { v: "bracket", label: "Bracketed" },
          ]}
        />
        <label className={s.check}>
          <input type="checkbox" checked={st.enhance} onChange={(e) => set("enhance", e.target.checked)} />
          Previews (turn off for the no-script version)
        </label>
        <label className={s.check}>
          <input type="checkbox" checked={st.rm} onChange={(e) => set("rm", e.target.checked)} />
          Preview reduced motion
        </label>
        <p className={s.hint}>
          {st.enhance
            ? "Select a mark, or Tab to it, to preview the passage in place. Escape closes it. Each source links back to every mention."
            : "No-script version: each mark is a link to its source, and each source links back to every mention. Nothing else is needed."}
        </p>
      </form>

      <div className={s.snippet}>
        <p className={s.snippetLabel}>Current settings as code</p>
        <pre className={s.code}>
          <code>{jsx}</code>
        </pre>
      </div>
    </div>
  );
}
