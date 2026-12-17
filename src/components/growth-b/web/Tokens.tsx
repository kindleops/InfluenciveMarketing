"use client";

import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/bench/seo/motion";
import { Scaled } from "../kit/Scaled";
import { Site, type Look } from "./Site";
import s from "./tokens.module.css";

/*
 * "Change one token. Every page follows." The site's design tokens beside
 * three of its templates. Choosing a typeface, an accent or a corner radius
 * changes the token, and the home page, a product page and the journal all
 * follow, as they do in the coded design system. When the set first comes
 * into view the accent changes once by itself; after that it is the
 * visitor's.
 */

const FACES = [
  { v: "serif", label: "Instrument Serif" },
  { v: "sans", label: "Inter" },
] as const;
const ACCENTS = [
  { v: "#2f3b2c", label: "Forest" },
  { v: "#6b3b22", label: "Walnut" },
  { v: "#22304f", label: "Lake" },
] as const;
const RADII = [
  { v: 0, label: "Square" },
  { v: 4, label: "Soft" },
  { v: 14, label: "Round" },
] as const;

export function Tokens() {
  const [look, setLook] = useState<Look>({ face: "serif", accent: "#2f3b2c", radius: 4 });
  const root = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    let t = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(() => {
          if (!touched.current) setLook((l) => ({ ...l, accent: "#6b3b22" }));
        }, 900);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);
  const pick = (next: Partial<Look>) => {
    touched.current = true;
    setLook((l) => ({ ...l, ...next }));
  };
  const accentName = ACCENTS.find((a) => a.v === look.accent)?.label.toLowerCase();

  return (
    <div ref={root} className={s.set}>
      <div className={s.panel}>
        <p className={s.panelTitle}>Tokens</p>
        <Group label="Display face" options={FACES.map((f) => ({ key: f.v, label: f.label, on: look.face === f.v, pick: () => pick({ face: f.v }) }))} />
        <Group
          label="Accent"
          options={ACCENTS.map((a) => ({
            key: a.v,
            label: a.label,
            on: look.accent === a.v,
            pick: () => pick({ accent: a.v }),
            swatch: a.v,
          }))}
        />
        <Group label="Corners" options={RADII.map((r) => ({ key: String(r.v), label: r.label, on: look.radius === r.v, pick: () => pick({ radius: r.v }) }))} />
        <pre className={s.code} aria-label="The tokens in code">
          <code>
            <span>--font-display: {look.face === "serif" ? "Instrument Serif" : "Inter"};</span>
            {"\n"}
            <span key={look.accent} className={s.changed}>
              --color-accent: {accentName};
            </span>
            {"\n"}
            <span>--radius-sm: {look.radius}px;</span>
          </code>
        </pre>
      </div>

      <div className={s.pages} aria-label="Three templates using the tokens">
        <figure className={`${s.page} ${s.home}`}>
          <Scaled width={1280} height={980} initial={0.4} className={s.shot} fitWidth>
            <div className={s.shotInner} role="img" aria-label="Home page">
              <Site uid="tk-h" look={look} leadTime />
            </div>
          </Scaled>
          <figcaption>Home</figcaption>
        </figure>
        <figure className={`${s.page} ${s.prod}`}>
          <Scaled width={1280} height={820} initial={0.24} className={s.shot}>
            <div className={s.shotInner} role="img" aria-label="Product page">
              <Site uid="tk-p" page="product" look={look} />
            </div>
          </Scaled>
          <figcaption>Product</figcaption>
        </figure>
        <figure className={`${s.page} ${s.jour}`}>
          <Scaled width={1280} height={760} initial={0.24} className={s.shot}>
            <div className={s.shotInner} role="img" aria-label="Journal">
              <Site uid="tk-j" page="journal" look={look} />
            </div>
          </Scaled>
          <figcaption>Journal</figcaption>
        </figure>
      </div>
    </div>
  );
}

function Group({ label, options }: { label: string; options: { key: string; label: string; on: boolean; pick: () => void; swatch?: string }[] }) {
  return (
    <div className={s.group} role="radiogroup" aria-label={label}>
      <p className={s.groupLabel}>{label}</p>
      <div className={s.opts}>
        {options.map((o, i) => (
          <button
            key={o.key}
            type="button"
            role="radio"
            aria-checked={o.on}
            tabIndex={o.on ? 0 : -1}
            className={s.opt}
            onClick={o.pick}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              const n = (i + d + options.length) % options.length;
              options[n].pick();
              (e.currentTarget.parentElement?.children[n] as HTMLButtonElement | undefined)?.focus();
            }}
          >
            {o.swatch && <i style={{ background: o.swatch }} aria-hidden="true" />}
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
