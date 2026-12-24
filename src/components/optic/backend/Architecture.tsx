"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { prefersReducedMotion } from "@/lib/motion";
import o from "../optic.module.css";
import s from "./architecture.module.css";

/*
 * A back end as an object: five plates of glass, and one order as a thread
 * of light passing down through them. The picture is a physical render, and
 * each layer's light is its own pass laid over the dark glass by plain
 * addition, so bringing a layer up or down is the real light doing it. It
 * runs once, on arrival; after that the visitor holds the lamp.
 */

const LAYERS = [
  { key: "l0", name: "Edge", says: "Checks who is asking, and turns away what it should before it costs anything." },
  { key: "l1", name: "API", says: "Reads the order, and makes sure it happens once however many times it is sent." },
  { key: "l2", name: "Queue", says: "Holds whatever can wait, so a customer never waits on somebody else’s server." },
  { key: "l3", name: "Workers", says: "Send the receipt, the kitchen ticket and the CRM update, and try again when one fails." },
  { key: "l4", name: "Database", says: "Keeps the order, the payment and the key together, or keeps none of them." },
];
const DIR = "/optic/backend";
const Shot = ({ name, className, eager, style }: { name: string; className?: string; eager?: boolean; style?: CSSProperties }) => (
  <picture>
    <source media="(max-width: 859px)" type="image/avif" srcSet={`${DIR}/tall-${name}.avif`} />
    <source media="(max-width: 859px)" type="image/webp" srcSet={`${DIR}/tall-${name}.webp`} />
    <source type="image/avif" srcSet={`${DIR}/wide-${name}.avif`} />
    {/* A plain img: the light passes are laid over each other pixel for pixel, and a resized one would not line up. */}
    <img src={`${DIR}/wide-${name}.webp`} alt="" className={className} style={style} decoding="async" fetchPriority={eager ? "high" : "auto"} draggable={false} />
  </picture>
);

export function Architecture({ title, lead, start }: { title: string; lead: string; start: string }) {
  const [lit, setLit] = useState<number | null>(null);
  /* How far down the order has got on its one trip. The server sends it finished. */
  const [reach, setReach] = useState(LAYERS.length);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let n = 0;
    let t = 0;
    const step = () => {
      setReach(n);
      n += 1;
      if (n <= LAYERS.length) t = window.setTimeout(step, n === 1 ? 260 : 460);
    };
    t = window.setTimeout(step, 0);
    return () => window.clearTimeout(t);
  }, []);

  const level = useCallback((i: number) => (lit === null ? (i < reach ? (i === reach - 1 || reach === LAYERS.length ? 0.82 : 0.5) : 0) : lit === i ? 1 : 0.1), [lit, reach]);

  const picture = (
    <div className={s.picture} aria-hidden="true">
      <Shot name="base" eager />
      {LAYERS.map((l, i) => (
        <Shot key={l.key} name={l.key} className={s.light} style={{ opacity: level(i) }} />
      ))}
    </div>
  );
  return (
    <section className={s.hero} aria-labelledby="page-title">
      <div className={`${o.wrap} ${s.copy}`}>
        <h1 id="page-title" className={o.display}>
          {title}
        </h1>
        <p className={o.lede}>{lead}</p>
        <div className={o.actions}>
          <Button href={start} size="lg" arrow>
            Start a project
          </Button>
          <a href="#load" className={o.link}>
            Break one yourself
          </a>
        </div>
      </div>
      {picture}
      <div className={`${o.wrap} ${s.foot}`}>
        <p className={s.says} aria-hidden="true">
          {lit === null ? "One order, on its way down through the five layers of a back end." : LAYERS[lit].says}
        </p>
        <ul className={s.layers} role="list" aria-label="The five layers of a back end" onPointerLeave={() => setLit(null)}>
          {LAYERS.map((l, i) => (
            <li key={l.key}>
              <button type="button" aria-pressed={lit === i} onPointerEnter={(e) => e.pointerType === "mouse" && setLit(i)} onFocus={() => setLit(i)} onBlur={() => setLit(null)} onClick={() => setLit(i)}>
                {l.name}
                <span className="sr-only">. {l.says}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
