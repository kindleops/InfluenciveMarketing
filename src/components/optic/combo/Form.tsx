"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { FormWords } from "./Findings";
import { WHEN, type Inquiry } from "./inquiry";
import { useArrive } from "./useArrive";
import f from "./form.module.css";

/*
 * The firm's contact form, before and after, on one sheet. The old one has a
 * box for the whole story; the box closes, and what it was hiding is the four
 * questions a conflict check needs. The new form works. Nothing is sent.
 */

export type Shown = "old" | "new";
type Props = { inquiry: Inquiry; change: (p: Partial<Inquiry>) => void; shown: Shown; turn: (f: Shown) => void; matters: string[]; words: FormWords };

/** How long the old form stands before it closes: time to see the box and how much is in it. */
const HOLD = 1500;

export function Form({ inquiry, change, shown, turn, matters, words }: Props) {
  const id = useId();
  const { ref, state, mark } = useArrive<HTMLDivElement>(0.5);
  const old = shown === "old";
  useEffect(() => {
    if (state === "arm") turn("old");
    if (state !== "in") return;
    const t = setTimeout(() => turn("new"), HOLD);
    return () => clearTimeout(t);
  }, [state, turn]);
  const [told, setTold] = useState<"" | "missing" | "sent">("");
  const form = useRef<HTMLFormElement>(null);

  const text = (key: "name" | "other" | "phone", label: string, type = "text") => {
    const needed = key !== "other"; // Not everyone has another side.
    const bad = told === "missing" && needed && !inquiry[key].trim();
    return (
      <label className={f.field}>
        <span>{label}</span>
        <input
          type={type}
          name={`example-${key}`}
          value={inquiry[key]}
          required={needed}
          autoComplete="off"
          spellCheck={false}
          maxLength={48}
          aria-invalid={bad || undefined}
          aria-describedby={bad ? `${id}-told` : undefined}
          onChange={(e) => {
            change({ [key]: e.target.value });
            setTold("");
          }}
        />
      </label>
    );
  };

  /** On a phone a short list opens in the phone's own picker. */
  const pick = (key: string, label: string, options: readonly string[], at: number, set: (i: number) => void) => (
    <label className={`${f.field} ${f.pick}`}>
      <span>{label}</span>
      <select name={`example-${key}`} value={at} onChange={(e) => set(Number(e.target.value))}>
        {options.map((x, i) => (
          <option key={x} value={i}>
            {x}
          </option>
        ))}
      </select>
    </label>
  );

  const send = (e: FormEvent) => {
    e.preventDefault();
    const empty = (["name", "phone"] as const).find((k) => !inquiry[k].trim());
    setTold(empty ? "missing" : "sent");
    if (empty) form.current?.querySelector<HTMLInputElement>(`[name="example-${empty}"]`)?.focus();
  };

  return (
    <div ref={ref} {...mark} className={f.sheet} data-old={old ? "" : undefined} role="group" aria-labelledby="form-of">
      <picture className={f.light}>
        <source srcSet="/optic/law-firms/paper.avif" type="image/avif" />
        <img src="/optic/law-firms/paper.webp" alt="" width={1200} height={1479} loading="lazy" decoding="async" />
      </picture>
      <p className={f.mark} aria-hidden="true">
        Ivelstone
      </p>

      <div className={f.forms}>
        {/* Before: read only, a picture of the form this one replaces. */}
        <div className={f.old} inert={!old}>
          <p className={f.title}>{words.oldTitle}</p>
          <p className={f.ask}>Someone will read it in the morning.</p>
          <dl className={f.row}>
            <div className={f.field}>
              <dt>Name</dt>
              <dd>Ilinca Vorden</dd>
            </div>
            <div className={f.field}>
              <dt>Email</dt>
              <dd>ilinca@vorden.example</dd>
            </div>
          </dl>
          <div className={f.box}>
            <p className={f.boxLabel}>Everything about your case</p>
            <p>
              I have worked at Dellamarsh Bakery for three years and my permit runs out next month. In the spring the owner paid me in cash for nine weeks and asked me not to mention it. I kept the schedules and his
              texts. If I tell them I am talking to a lawyer I think I will lose the job. My brother works there too.
            </p>
          </div>
          <div className={f.end}>
            <span className={f.send}>Send</span>
            <p>{words.oldTo}</p>
          </div>
        </div>

        {/* After: the form itself. */}
        <form ref={form} className={f.new} inert={old} noValidate onSubmit={send} aria-label={words.title}>
          <p className={f.title}>{words.title}</p>
          <p className={f.ask}>{words.ask}</p>
          <div className={f.row}>
            {text("name", "Your name")}
            {text("other", "Anyone else involved")}
          </div>
          <div className={f.hidden}>
            <div className={f.row}>
              {text("phone", "Phone", "tel")}
              {pick("hour", "Best time to call", WHEN, WHEN.indexOf(inquiry.when), (i) => change({ when: WHEN[i] }))}
              <fieldset className={f.when}>
                <legend>Best time to call</legend>
                {WHEN.map((w) => (
                  <label key={w}>
                    <input type="radio" name="example-when" checked={inquiry.when === w} onChange={() => change({ when: w })} />
                    <span>{w}</span>
                  </label>
                ))}
              </fieldset>
            </div>
            {pick("need", "What do you need to do?", matters, inquiry.matter, (matter) => change({ matter }))}
            <fieldset className={f.matters}>
              <legend>What do you need to do?</legend>
              {matters.map((m, i) => (
                <label key={m}>
                  <input type="radio" name="example-matter" checked={inquiry.matter === i} onChange={() => change({ matter: i })} />
                  <span>{m}</span>
                </label>
              ))}
            </fieldset>
            <div className={f.shut}>
              <p>What happened can wait</p>
              <p>The other side may already be a client of ours. {words.later}</p>
            </div>
          </div>
          <div className={f.end}>
            <button type="submit" className={f.send}>
              Book a consultation
            </button>
            <p id={`${id}-told`} role="status" data-told={told || undefined}>
              <span>
                {told === "sent" ? (
                  <>
                    {inquiry.name.trim()} {inquiry.other.trim() ? `and ${inquiry.other.trim()} go` : "goes"} to the conflict check. <a href="#intake">See what intake has</a>
                  </>
                ) : told === "missing" ? (
                  "We need your name, and a number to call."
                ) : (
                  words.legal
                )}
              </span>
            </p>
          </div>
        </form>
      </div>
      <p className={f.example}>An example form. Nothing typed here is sent.</p>
    </div>
  );
}
