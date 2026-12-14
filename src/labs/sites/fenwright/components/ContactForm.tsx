"use client";
/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The enquiry form. It validates in the browser and then says plainly that
 * nothing was sent: Fenwright is fictional and this form has no endpoint.
 * Errors are linked to their fields (aria-describedby, aria-invalid) and
 * summarised in a focused list, so keyboard and screen reader users get
 * the same information as everyone else. */

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import s from "../pages.module.css";

type Field = "name" | "email" | "type" | "site" | "brief";
const TYPES = ["A new house", "An alteration or extension", "Reusing an existing building", "A school, library or civic room", "Something else"];
const STAGES = ["Just thinking", "We have a site", "We have a building", "We have planning permission"];

export function ContactForm() {
  const id = useId();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [checked, setChecked] = useState<null | { name: string; type: string }>(null);
  // The button stays disabled until the script has loaded: without JavaScript
  // the form cannot submit at all, so nothing typed can end up in a URL.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- enabling the form once hydrated
    setReady(true);
  }, []);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const f = (k: Field) => `${id}-${k}`;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const v = (k: Field) => String(data.get(k) ?? "").trim();
    const next: Partial<Record<Field, string>> = {};
    if (!v("name")) next.name = "Tell us your name.";
    if (!v("email")) next.email = "Add an email address so we could reply.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) next.email = "That email address looks incomplete.";
    if (!v("type")) next.type = "Choose the kind of project.";
    if (v("brief").length < 20) next.brief = "Describe the project in a sentence or two (at least 20 characters).";
    setErrors(next);
    if (Object.keys(next).length) {
      setChecked(null);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setChecked({ name: v("name"), type: v("type") });
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  const err = (k: Field) =>
    errors[k] ? (
      <p id={`${f(k)}-err`} className={s.fieldError}>
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: Field, hint?: boolean) => ({
    id: f(k),
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": [hint ? `${f(k)}-hint` : "", errors[k] ? `${f(k)}-err` : ""].filter(Boolean).join(" ") || undefined,
  });

  // The form stays mounted (hidden) while the result shows, so "Edit the
  // enquiry" brings back every answer exactly as typed.
  const edit = () => {
    setChecked(null);
    requestAnimationFrame(() => firstRef.current?.focus());
  };

  const errorList = Object.entries(errors) as [Field, string][];
  return (
    <>
      {checked ? (
        <div ref={doneRef} tabIndex={-1} className={s.formDone} role="status">
          <p className={s.formDoneLabel}>Checked. Not sent.</p>
          <p>
            Thank you, {checked.name}. Your enquiry about {checked.type.toLowerCase()} passed every check, and that is where it stops: Fenwright is a fictional practice, and this example form has no
            address to send to. Nothing you typed has left this page.
          </p>
          <button type="button" className={s.formAgain} onClick={edit}>
            Edit the enquiry
          </button>
        </div>
      ) : null}
      <form className={s.form} noValidate onSubmit={submit} aria-describedby={`${id}-example`} hidden={Boolean(checked)}>
        <p id={`${id}-example`} className={s.formExample}>
          Example form: it checks what you type and sends nothing.
        </p>
        {errorList.length ? (
          <div ref={summaryRef} tabIndex={-1} className={s.errorSummary} role="alert">
            <p>Please check {errorList.length === 1 ? "one thing" : `${errorList.length} things`}:</p>
            <ul>
              {errorList.map(([k, m]) => (
                <li key={k}>
                  <a href={`#${f(k)}`}>{m}</a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className={s.fieldRow}>
          <div className={s.field}>
            <label htmlFor={f("name")}>Your name</label>
            <input ref={firstRef} type="text" autoComplete="name" {...a11y("name")} />
            {err("name")}
          </div>
          <div className={s.field}>
            <label htmlFor={f("email")}>Email</label>
            <input type="email" autoComplete="email" inputMode="email" {...a11y("email")} />
            {err("email")}
          </div>
        </div>
        <div className={s.field}>
          <label htmlFor={f("type")}>The project</label>
          <select defaultValue="" {...a11y("type")}>
            <option value="" disabled>
              Choose one
            </option>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {err("type")}
        </div>
        <fieldset className={s.fieldset}>
          <legend>Where are you now?</legend>
          <div className={s.radios}>
            {STAGES.map((t, i) => (
              <label key={t} className={s.radio}>
                <input type="radio" name="stage" value={t} defaultChecked={i === 0} />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={s.field}>
          <label htmlFor={f("site")}>
            Where is the site? <span className={s.optional}>Optional</span>
          </label>
          <input type="text" autoComplete="off" {...a11y("site", true)} />
          <p id={`${f("site")}-hint`} className={s.fieldHint}>
            A town or a description is enough.
          </p>
        </div>
        <div className={s.field}>
          <label htmlFor={f("brief")}>What would you like to change?</label>
          <textarea rows={6} {...a11y("brief", true)} />
          <p id={`${f("brief")}-hint`} className={s.fieldHint}>
            What is there now, what you hope for, and anything that worries you.
          </p>
          {err("brief")}
        </div>
        <div className={s.formFoot}>
          <button type="submit" className={s.submit} disabled={!ready}>
            Check the enquiry
          </button>
          <p className={s.fieldHint}>Nothing is sent or stored.</p>
          <noscript>
            <p className={s.fieldHint}>This example form needs JavaScript to check your entries. With JavaScript off it is disabled and cannot be submitted.</p>
          </noscript>
        </div>
      </form>
    </>
  );
}
