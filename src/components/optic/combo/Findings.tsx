"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import o from "../optic.module.css";
import s from "./findings.module.css";
import { Form, type Shown } from "./Form";
import { Intake } from "./Intake";
import { Statement, type Leaf } from "./Statement";
import { FIRST, type Inquiry } from "./inquiry";
import { whole } from "./whole";

/*
 * What changes: three findings, each beside the real thing it is about. The
 * form, the intake desk and the page template belong to one firm, and the
 * names written on the form are the names the desk checks.
 */

export type Finding = { kicker: string; title: string; body: string[] };
type Props = {
  title: string;
  findings: [Finding, Finding, Finding];
  /** `pause` sets a comma after a measure that has one inside it. */
  measures: { what: string; tells: string; pause?: boolean }[];
  matters: { en: string[]; es: string[] };
  words: { form: FormWords; intake: IntakeWords; statement: StatementWords };
  leaves: Leaf[];
};
export type FormWords = { of: string; oldTitle: string; oldTo: string; title: string; ask: string; legal: string; later: string };
type Place = { label: string; line?: string };
export type IntakeWords = { of: string; labels: [string, string, string]; doors: string[]; against: string; before: string; queue: Place; mailbox: Place; details: Place };
export type StatementWords = { of: string; line: { en: string; es: string }; results: string; notes: { who: string; text: string }[] };

/** A line never ends on an article, and where there is room it turns before "that". */
const bound = (t: string) => {
  const [lead, rest] = t.replace(/\b(an?|the) /gi, "$1\u00a0").split(/ (?=that )/);
  return rest ? (
    <>
      {lead} <span className={s.turn}>{rest}</span>
    </>
  ) : (
    lead
  );
};

/** The finding in words. Its kicker belongs to the heading, for anyone who hears the page. */
function Said({ f, size, children }: { f: Finding; size: string; children?: ReactNode }) {
  return (
    <div className={s.said}>
      <h3 className={size}>
        <span className="sr-only">{f.kicker}: </span>
        {bound(f.title)}
      </h3>
      <div className={s.why}>
        {f.body.map((p) => (
          <p key={p} className={o.body}>
            {whole(p)}
          </p>
        ))}
      </div>
      {children}
    </div>
  );
}

export function Findings({ title, findings, measures, matters, words, leaves }: Props) {
  const [inquiry, setInquiry] = useState<Inquiry>(FIRST);
  const [form, setForm] = useState<Shown>("new");
  // The form turns its own page once, on arrival. After a visitor's choice it never does.
  const chosen = useRef(false);
  const choose = (f: Shown) => {
    chosen.current = true;
    setForm(f);
  };
  const turn = useCallback((f: Shown) => {
    if (!chosen.current) setForm(f);
  }, []);
  const change = (p: Partial<Inquiry>) => setInquiry((q) => ({ ...q, ...p }));
  const [first, second, third] = findings;

  return (
    <div id="angle" className={s.angle}>
      {/* Each finding opens under its own heading; this one names the three together for anyone who hears the page. */}
      <h2 className="sr-only">{title}</h2>
      <ol role="list" className={s.list}>
        <li data-visual="compare" className={s.one}>
          <Said f={first} size={o.headline}>
            <div role="group" aria-labelledby="form-of" className={s.choices}>
              <span id="form-of" className="sr-only">
                {words.form.of}
              </span>
              <button type="button" aria-pressed={form === "old"} onClick={() => choose("old")}>
                The old form
              </button>
              <button type="button" aria-pressed={form === "new"} onClick={() => choose("new")}>
                The new form
              </button>
            </div>
          </Said>
          <Form inquiry={inquiry} change={change} shown={form} turn={turn} matters={matters.en} words={words.form} />
        </li>
        <li data-visual="route" data-ground="porcelain" className={`${o.room} ${s.two}`} id="intake">
          <Said f={second} size={o.headline} />
          <Intake inquiry={inquiry} matters={matters} words={words.intake} />
        </li>
        <li data-visual="annotate" className={s.three}>
          <Said f={third} size={o.headline}>
            <p id="statement-of" className="sr-only">
              {words.statement.of}
            </p>
            <dl className={s.notes} aria-labelledby="statement-of">
              {words.statement.notes.map((n, k) => (
                <div key={n.who}>
                  <dt>{n.who}</dt>
                  <dd>
                    {k === 2 ? <span>{words.statement.results}. </span> : null}
                    <span>{whole(n.text)}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Said>
          <Statement leaves={leaves} words={words.statement} />
        </li>
      </ol>
      <div className={s.measures}>
        <h3 className={o.title}>What we measure</h3>
        <ul role="list">
          {measures.map((m) => (
            <li key={m.what}>
              <span>{whole(m.what)}</span>
              {m.pause ? "," : null} <span className={s.tells}>{m.tells}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
