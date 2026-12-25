"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { byHand } from "../film";
import o from "../optic.module.css";
import s from "./architecture.module.css";

/*
 * A back end as an object: five plates of glass, and one order as a thread
 * of light passing down through them. The picture is a physical render, and
 * each layer's light is its own pass laid over the dark glass by plain
 * addition, so bringing a layer up or down is the real light doing it. The
 * order makes its trip once, in the style sheet, so it starts with the first
 * paint; after that the visitor holds the lamp: on a wide screen the plates
 * themselves are the buttons, on a phone their names under the glass are.
 *
 * `at` is where a plate lies in the wide picture, in percent of it: the
 * outline of its glass, worked out from the camera that took the picture.
 */

const LAYERS = [
  { key: "l0", name: "Edge", who: "The edge", says: "checks who is asking, and turns away what it should before it costs anything.", at: "49.8% 21.5%, 89.6% 16.4%, 105.9% 27.8%, 105.6% 30.6%, 59.6% 38.1%, 49.8% 24.1%" },
  { key: "l1", name: "API", who: "The API", says: "reads the order, and makes sure it happens once however many times it is sent.", at: "49.8% 34%, 88.9% 28.1%, 104.7% 41.3%, 104.4% 43.9%, 59.3% 52.6%, 49.8% 36.5%" },
  { key: "l2", name: "Queue", who: "The queue", says: "holds whatever can wait, so a customer never waits on somebody else’s server.", at: "49.8% 46%, 88.2% 39.3%, 103.5% 54.2%, 103.2% 56.7%, 59.1% 66.4%, 49.8% 48.4%" },
  { key: "l3", name: "Workers", who: "Workers", says: "send the receipt, the kitchen ticket and the CRM update, and try again when one fails.", at: "49.8% 57.5%, 87.5% 50.1%, 102.3% 66.6%, 102.1% 69%, 58.9% 79.5%, 49.8% 59.8%" },
  { key: "l4", name: "Database", who: "The database", says: "keeps the order, the payment and the key together, or keeps none of them.", at: "49.8% 68.6%, 86.8% 60.5%, 101.2% 78.4%, 101% 80.7%, 58.7% 92.1%, 49.8% 70.8%" },
];
const DIR = "/optic/backend";
const Shot = ({ name, className, eager, on, style }: { name: string; className?: string; eager?: boolean; on?: boolean; style?: CSSProperties }) => (
  <picture>
    <source media="(max-width: 53.6875em)" type="image/avif" srcSet={`${DIR}/tall-${name}.avif`} />
    <source media="(max-width: 53.6875em)" type="image/webp" srcSet={`${DIR}/tall-${name}.webp`} />
    <source type="image/avif" srcSet={`${DIR}/wide-${name}.avif`} />
    {/* A plain img: the light passes are laid over each other pixel for pixel, and a resized one would not line up. */}
    <img src={`${DIR}/wide-${name}.webp`} alt="" className={className} data-on={on ? "" : undefined} style={style} decoding="async" fetchPriority={eager ? "high" : "auto"} draggable={false} />
  </picture>
);

export function Architecture({ title, lead, start, children }: { title: string; lead: string; start: string; children?: ReactNode }) {
  const [lit, setLit] = useState<number | null>(null);
  /* Once somebody has held the lamp, the trip is over for good. */
  const [held, setHeld] = useState(false);
  const was = useRef<number | null>(null);
  const light = (i: number | null) => {
    setLit(i);
    if (i !== null) setHeld(true);
  };

  const picture = (
    <div className={s.picture} data-held={held ? "" : undefined} data-lit={lit === null ? undefined : ""} aria-hidden="true">
      <Shot name="base" eager />
      {LAYERS.map((l, i) => (
        <Shot key={l.key} name={l.key} className={s.light} style={{ "--i": i } as CSSProperties} on={lit === i} />
      ))}
    </div>
  );
  return (
    <section className={s.hero} aria-labelledby="page-title">
      <div className={`${o.wrap} ${s.copy}`}>
        {children}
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
          {lit === null ? (
            "One order, on its way down through the five layers of a back end."
          ) : (
            <span>
              <b>{LAYERS[lit].who}</b> {LAYERS[lit].says}
            </span>
          )}
        </p>
        <ul className={s.layers} role="list" aria-label="The five layers of a back end" onPointerLeave={(e) => e.pointerType === "mouse" && light(null)}>
          {LAYERS.map((l, i) => (
            <li key={l.key} style={{ "--i": i, "--at": l.at } as CSSProperties}>
              {/* A second tap puts the lamp down; Safari never blurs a button it did not focus. */}
              <button
                type="button"
                aria-pressed={lit === i}
                onPointerMove={(e) => lit !== i && byHand(e) && light(i)}
                onPointerDown={(e) => {
                  was.current = e.pointerType === "mouse" ? null : lit;
                }}
                onFocus={() => light(i)}
                onBlur={() => light(null)}
                onClick={() => {
                  light(was.current === i ? null : i);
                  was.current = null;
                }}
              >
                <span className={s.name}>{l.name}</span>
                <span className="sr-only">
                  : {l.who} {l.says}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
