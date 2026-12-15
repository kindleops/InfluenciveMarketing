"use client";
/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Lets the Fenholm brand kit's customiser drive this site: a link from the
 * kit carries the chosen settings in the query string (fh-paper, fh-ink,
 * fh-accent, fh-concrete, fh-wdth, fh-wght, fh-ratio, fh-base; links made
 * before the kit's rename used "fw-" and are still read). They are
 * validated, derived with the same rules as tokens.ts, applied to the site
 * root for this browser tab, and can be reset. Nothing is stored anywhere
 * else. Without parameters the site uses tokens.ts unchanged. */

import { useEffect, useState } from "react";
import { cssVars, deriveTokens, sanitiseInput, type TokenInput } from "../tokens";
import s from "../site.module.css";

const KEYS: Record<string, keyof TokenInput> = {
  "fh-paper": "paper",
  "fh-ink": "ink",
  "fh-accent": "accent",
  "fh-concrete": "concrete",
  "fh-wdth": "displayWidth",
  "fh-wght": "displayWeight",
  "fh-ratio": "scaleRatio",
  "fh-base": "baseSize",
};
const STORE = "fenholm-kit-tokens";

function apply(input: TokenInput | null) {
  const root = document.querySelector<HTMLElement>("[data-fh-root]");
  if (!root) return;
  const vars = cssVars(deriveTokens(input ?? undefined));
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
}

export function TokenBridge() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const raw: Partial<Record<keyof TokenInput, unknown>> = {};
    let found = false;
    for (const [param, key] of Object.entries(KEYS)) {
      const v = q.get(param) ?? q.get(param.replace(/^fh-/, "fw-"));
      if (v !== null) {
        raw[key] = key === "paper" || key === "ink" || key === "accent" || key === "concrete" ? `#${v.replace(/^#/, "")}` : Number(v);
        found = true;
      }
    }
    let input: TokenInput | null = null;
    if (found) {
      input = sanitiseInput(raw);
      try {
        sessionStorage.setItem(STORE, JSON.stringify(input));
      } catch {}
    } else {
      try {
        const saved = sessionStorage.getItem(STORE);
        if (saved) input = sanitiseInput(JSON.parse(saved));
      } catch {}
    }
    if (input) {
      apply(input);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reflecting the URL once after hydration
      setActive(true);
    }
  }, []);
  if (!active) return null;
  return (
    <p className={s.bridge} role="status">
      <span>Colours and type from the brand kit&rsquo;s customiser.</span>{" "}
      <button
        type="button"
        onClick={() => {
          try {
            sessionStorage.removeItem(STORE);
          } catch {}
          apply(null);
          setActive(false);
        }}
      >
        Reset
      </button>
    </p>
  );
}
