"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import s from "./visuals.module.css";

/*
 * The compare window's status pill, as a control: press the first version
 * to read it alone, the second to read it alone, press again to see the
 * change as a diff. It sets data-view on the window's stack; the CSS hides
 * the other version's lines (they stay in the HTML). Without script both
 * versions show, as a diff.
 */
export function CompareFlow({ from, to }: { from: string; to: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [view, setView] = useState<"diff" | "before" | "after">("diff");
  useEffect(() => {
    const stack = ref.current?.closest<HTMLElement>("[data-type]");
    if (!stack) return;
    if (view === "diff") delete stack.dataset.view;
    else stack.dataset.view = view;
  }, [view]);
  const pick = (v: "before" | "after") => setView((cur) => (cur === v ? "diff" : v));
  return (
    <span ref={ref} className={s.flow} role="group" aria-label="Show one version">
      <button type="button" className={s.flowFrom} aria-pressed={view === "before"} onClick={() => pick("before")}>
        <span className={s.flowWord}>{from}</span>
      </button>
      <span className={s.srOnly}> → </span>
      <Icon name="chevronRight" size={12} className={s.crumbSep} />
      <button type="button" className={s.flowTo} aria-pressed={view === "after"} onClick={() => pick("after")}>
        {to}
      </button>
    </span>
  );
}
