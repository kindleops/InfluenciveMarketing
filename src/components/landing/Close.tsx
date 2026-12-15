"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { brand } from "@/config/brand";
import type { NeedId } from "@/content/intake";
import s from "./close.module.css";

/*
 * The page's one close, in the approved homepage's "ways in" voice. A
 * visitor can say what they need first; the choice travels into the project
 * intake as ?need= (the intake pre-selects it) together with ?from= (the
 * section of the site they came from, kept as attribution). Native radios,
 * so it works with a keyboard and a screen reader, and the routes are plain
 * links without JavaScript.
 */

const NEEDS: { id: NeedId; label: string }[] = [
  { id: "product", label: "A web app or portal" },
  { id: "ai", label: "AI agents" },
  { id: "automation", label: "Workflow automation" },
  { id: "website", label: "A website" },
  { id: "brand", label: "A brand" },
  { id: "seo", label: "Search and AI visibility" },
  { id: "growth", label: "Growth and demand" },
  { id: "unsure", label: "Not sure yet" },
];

const WAYS = [
  { href: "/start", k: "Brief", title: "Start a project", text: "Tell us what you need built, automated or grown. A person reads every brief and replies with next steps." },
  { href: "/architect", k: "Plan", title: "Plan it with Project Architect", text: "Describe the project and get a structured scope, phases and the questions to settle first, before any call." },
  { href: "/intelligence", k: "Ask", title: `Ask ${brand.name} Intelligence`, text: "Ask how something would work, what it involves or whether it fits. Answers cite the pages they come from." },
];

export function CloseWays({ need: initial }: { need?: NeedId }) {
  const [need, setNeed] = useState<NeedId | null>(initial ?? null);
  const name = useId();
  const path = usePathname() ?? "/";
  const from = path.split("/")[1] || "home";
  const chosen = NEEDS.find((n) => n.id === need);
  const ways = WAYS.filter((w) => w.href !== path);

  return (
    <>
      <fieldset className={s.need}>
        <legend className={s.needQ}>What do you need help with?</legend>
        <div className={s.chips}>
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
      <ul className={s.ways} role="list">
        {ways.map((w) => {
          const primary = w.href === "/start";
          const q = new URLSearchParams();
          if (primary && need) q.set("need", need);
          if (primary) q.set("from", from);
          const href = primary ? `/start?${q}` : w.href;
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
