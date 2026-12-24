"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import o from "../optic.module.css";
import s from "./findings.module.css";
import i from "./intake.module.css";
import { Form, type Shown } from "./Form";
import { Intake } from "./Intake";
import { Statement, type Leaf } from "./Statement";
import { FIRST, type Inquiry } from "./inquiry";

/*
 * What changes: three findings, each beside the real thing it is about. The
 * form, the intake desk and the page template belong to one firm, and the
 * names written on the form are the names the desk checks.
 */

export type Finding = { kicker: string; title: string; body: string[] };
type Props = {
  title: string;
  findings: [Finding, Finding, Finding];
  measures: { what: string; tells: string }[];
  matters: { en: string[]; es: string[] };
  words: { form: FormWords; intake: IntakeWords; statement: StatementWords };
  leaves: Leaf[];
};
export type FormWords = { of: string; oldTitle: string; oldTo: string; title: string; ask: string; legal: string; later: string };
type Place = { label: string; line?: string };
export type IntakeWords = { of: string; labels: [string, string, string]; doors: string[]; against: string; before: string; queue: Place; mailbox: Place; details: Place };
export type StatementWords = { of: string; line: { en: string; es: string }; results: string; notes: { who: string; text: string }[] };

/** A citation such as 10-457 stays on one line. */
const whole = (p: string) => p.split(/(\d+-\d+)/).map((x, k) => (k % 2 ? <span key={k} className={s.whole}>{x}</span> : x));

/** The finding in words. Its kicker belongs to the heading, for anyone who hears the page. */
function Said({ f, size, children }: { f: Finding; size: string; children?: ReactNode }) {
  return (
    <div className={s.said}>
      <h3 className={size}>
        <span className="sr-only">{f.kicker}: </span>
        {f.title}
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
      <h2 className={`${o.headline} ${s.what}`}>{title}</h2>
      <ol role="list" className={s.list}>
        <li data-visual="compare" className={s.one}>
          <Said f={first} size={o.title}>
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
          <picture className={i.day}>
            <source srcSet="/optic/law-firms/day.avif" type="image/avif" />
            <img src="/optic/law-firms/day.webp" alt="" width={1600} height={1100} loading="lazy" decoding="async" />
          </picture>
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
                    <span>{n.text}</span>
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
        <div>
          {measures.map((m) => (
            <p key={m.what} className={o.lede}>
              <span>{m.what}</span>
              {m.tells}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
