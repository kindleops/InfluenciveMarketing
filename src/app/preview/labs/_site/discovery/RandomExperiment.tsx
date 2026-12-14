"use client";

import { useId } from "react";
import { useRouter } from "next/navigation";
import { EXPERIMENTS } from "./catalog";
import s from "./discovery.module.css";

/* "Random experiment": opens one of the saved demo states in EXPERIMENTS,
   chosen at random. Every one is a real setting of a playground, component
   demo or tool, applied through that page's own URL keys. */

export function RandomExperiment({ className, label = "Random experiment" }: { className?: string; label?: string }) {
  const router = useRouter();
  const note = useId();
  const go = () => {
    const here = window.location.pathname + window.location.search;
    const pool = EXPERIMENTS.filter((x) => x.href !== here);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    router.push(pick.href);
  };
  return (
    <button type="button" className={className ?? s.random} onClick={go} aria-describedby={note}>
      <span>{label}</span>
      <span id={note} className={s.srOnly}>
        Opens a playground, component demo or tool with one of {EXPERIMENTS.length} saved settings, chosen at random.
      </span>
    </button>
  );
}
