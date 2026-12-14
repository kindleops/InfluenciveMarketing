"use client";

import Link from "next/link";
import { useId, useState } from "react";
import s from "./home.module.css";

/*
 * The closing "ways in". A visitor can say what they need first; the choice
 * travels into the project intake as ?need= (the intake already reads it and
 * pre-selects the matching answer), so the first question is answered before
 * they arrive. Native radios, so it works with a keyboard and a screen reader
 * and degrades to plain links without JavaScript.
 */

const NEEDS = [
  { id: "product", label: "A web app or portal" },
  { id: "ai", label: "AI agents" },
  { id: "automation", label: "Workflow automation" },
  { id: "website", label: "A website" },
  { id: "seo", label: "Search and AI visibility" },
  { id: "growth", label: "Growth and demand" },
  { id: "unsure", label: "Not sure yet" },
] as const;

export type Way = { href: string; k: string; title: string; text: string };

export function Ways({ ways }: { ways: Way[] }) {
  const [need, setNeed] = useState<string | null>(null);
  const name = useId();
  const chosen = NEEDS.find((n) => n.id === need);

  return (
    <>
      <fieldset className={s.need}>
        <legend className={s.needQ}>What do you need help with?</legend>
        <div className={s.needChips}>
          {NEEDS.map((n) => (
            <label key={n.id} className={s.chip}>
              <input type="radio" name={name} value={n.id} checked={need === n.id} onChange={() => setNeed(n.id)} />
              <span>{n.label}</span>
            </label>
          ))}
        </div>
        <p className={s.needNote} aria-live="polite">
          {chosen ? (
            <>
              Your brief opens with <b>{chosen.label}</b> already selected.
            </>
          ) : (
            "Pick one and the brief starts there. Or go straight in below."
          )}
        </p>
      </fieldset>
      <ul className={s.waysList} role="list">
        {ways.map((w) => {
          const primary = w.href === "/start";
          const href = primary && need ? `/start?need=${need}&from=home` : w.href;
          return (
            <li key={w.href}>
              <Link href={href} className={s.way} data-primary={primary && need ? "" : undefined}>
                <span className={s.wayK}>{w.k}</span>
                <span className={s.wayT}>{w.title}</span>
                <span className={s.wayD}>{w.text}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
