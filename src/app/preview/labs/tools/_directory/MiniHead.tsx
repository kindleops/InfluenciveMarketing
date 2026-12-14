"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   T8 in miniature: a title and description measured against the tool's
   own length guidance, and the 1200 × 630 social card drawn by the tool's
   own canvas code, shown small. Example data: a fictional shop. */

import { useEffect, useId, useRef, useState } from "react";
import { CARD_H, CARD_W, drawCard, type CardFonts } from "@/labs/tools/share-ready-head/card";
import { LIMITS, lengthGuide } from "@/labs/tools/share-ready-head/head";
import d from "./directory.module.css";

const EXAMPLE = {
  title: "Ash Glaze Mug, 350 ml · Larkspur & Vane",
  desc: "A hand-thrown stoneware mug with a pale ash glaze and a wide, steady base. Dishwasher safe. Made in small batches.",
};

function useFonts(): CardFonts | null {
  const [fonts, setFonts] = useState<CardFonts | null>(null);
  useEffect(() => {
    let live = true;
    const cs = getComputedStyle(document.querySelector(".labs-root") ?? document.body);
    const fam = (v: string, fb: string) => cs.getPropertyValue(v).trim() || fb;
    const f: CardFonts = { sans: fam("--l-archivo", "sans-serif"), sansWide: null, serif: fam("--l-newsreader", "serif"), grotesk: fam("--l-schibsted", "sans-serif"), mono: fam("--l-mono", "monospace") };
    Promise.all([document.fonts.load(`800 64px ${f.sans}`), document.fonts.load(`700 30px ${f.grotesk}`), document.fonts.load(`400 26px ${f.mono}`)])
      .catch(() => undefined)
      .then(() => live && setFonts(f));
    return () => {
      live = false;
    };
  }, []);
  return fonts;
}

export function MiniHead() {
  const [title, setTitle] = useState(EXAMPLE.title);
  const [desc, setDesc] = useState(EXAMPLE.desc);
  const fonts = useFonts();
  const canvas = useRef<HTMLCanvasElement>(null);
  const id = useId();
  const cardTitle = title.split(" · ")[0].trim() || "Untitled page";

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || !fonts) return;
    const raf = requestAnimationFrame(() =>
      drawCard(ctx, { template: "ledger", title: cardTitle, kicker: "Stoneware · 350 ml", site: "Larkspur & Vane", domain: "larkspur-vane.example", accent: "#b4623a", tone: "dark" }, fonts),
    );
    return () => cancelAnimationFrame(raf);
  }, [cardTitle, fonts]);

  const q = new URLSearchParams({ title, desc, cTitle: cardTitle });
  return (
    <div className={d.mini}>
      <div className={d.headGrid}>
        <div className={d.headFields}>
          <Field id={`${id}-t`} label="Page title" value={title} onChange={setTitle} min={LIMITS.title.min} max={LIMITS.title.max} />
          <Field id={`${id}-d`} label="Meta description" value={desc} onChange={setDesc} min={LIMITS.description.min} max={LIMITS.description.max} multiline />
          <p className={d.example}>Example data: Larkspur &amp; Vane is a fictional shop.</p>
        </div>
        <figure className={d.cardFig}>
          <canvas ref={canvas} width={CARD_W} height={CARD_H} className={d.card} role="img" aria-label={`Social card, 1200 by 630: ${cardTitle}, Larkspur & Vane`} />
          <figcaption className={d.cardCap}>The social card, drawn in this browser at 1200 × 630 and shown small. The tool exports it as PNG.</figcaption>
        </figure>
      </div>
      <div className={d.miniActions}>
        <a className={d.btn} href={`/preview/labs/tools/share-ready-head?${q.toString()}`}>
          Open the tool with these words
        </a>
      </div>
    </div>
  );
}

function Field({ id, label, value, onChange, min, max, multiline }: { id: string; label: string; value: string; onChange: (v: string) => void; min: number; max: number; multiline?: boolean }) {
  const g = lengthGuide(value, min, max);
  const scale = Math.round(max * 1.4);
  const pc = (n: number) => `${Math.min(100, (n / scale) * 100).toFixed(2)}`;
  return (
    <div className={d.lenField}>
      <label htmlFor={id} className={d.lenLabel}>
        {label}
      </label>
      {multiline ? (
        <textarea id={id} rows={3} value={value} maxLength={200} onChange={(e) => onChange(e.target.value)} aria-describedby={`${id}-g`} className={d.input} />
      ) : (
        <input id={id} type="text" value={value} maxLength={120} onChange={(e) => onChange(e.target.value)} aria-describedby={`${id}-g`} className={d.input} spellCheck={false} />
      )}
      <div className={d.gauge} aria-hidden="true">
        <span className={d.gaugeBand} style={{ left: `calc(${pc(min)} * 1cqw)`, width: `calc(${(Number(pc(max)) - Number(pc(min))).toFixed(2)} * 1cqw)` }} />
        <span className={d.gaugeFill} data-verdict={g.verdict} style={{ width: `calc(${pc(g.count)} * 1cqw)` }} />
      </div>
      <p id={`${id}-g`} className={d.gaugeText} data-verdict={g.verdict}>
        {g.verdict === "within" ? <span className={d.pass} aria-hidden="true" /> : null}
        {g.verdict === "empty" ? "Empty" : g.text}
      </p>
    </div>
  );
}
