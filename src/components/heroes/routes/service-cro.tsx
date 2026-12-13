"use client";

import { useEffect, useRef, useState } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { HeroData } from "../types";
import s from "./service-cro.module.css";

/*
 * CRO: two printed proofs of the same landing page, pinned side by side on a
 * light table, with the headline set across and between them. The visitor
 * chooses which arm is lit and whether the proof marks show; beneath, the two
 * journeys are compared on illustrative numbers. Nothing here is a result.
 */

type Arm = "a" | "b";

const NOTES: Record<Arm, string[]> = {
  a: ["Says nothing specific", "Price hidden at the foot", "Seven fields", "“Submit”"],
  b: ["States the outcome", "Price moved up", "Three fields", "Says what happens"],
};

/* Illustrative journey of 1,000 example visitors per arm. The gap is kept
   modest on purpose: a variant that doubles its control is the claim this
   page argues against, and at this sample size it would not yet be a result. */
const STEPS = ["Land", "Read the offer", "Start the form", "Send it"];
const JOURNEY: Record<Arm, number[]> = {
  a: [1000, 610, 150, 52],
  b: [1000, 624, 178, 61],
};

function Mark({ n, on }: { n: number; on: boolean }) {
  return (
    <b className={s.mark} data-on={on ? "" : undefined}>
      {n}
    </b>
  );
}

function Proof({ arm, marks }: { arm: Arm; marks: boolean }) {
  const b = arm === "b";
  const fields = b ? ["Name", "Email", "Postcode"] : ["Name", "Email", "Phone", "Address", "Postcode", "Budget", "How did you hear?"];
  return (
    <div className={s.page}>
      <div className={s.pnav}>
        <span>example.com</span>
        <i />
        <i />
        <i />
      </div>
      <div className={s.phero}>
        <p className={s.ph}>
          <Mark n={1} on={marks} />
          {b ? "Book a survey this week." : "Solutions for every home."}
        </p>
        {b && (
          <p className={s.pproof}>
            <Mark n={2} on={marks} />
            Fixed price before you book
          </p>
        )}
        <span className={s.pline} />
        <span className={s.pline} data-short="" />
      </div>
      <div className={s.pimg} data-small={b ? "" : undefined} />
      <div className={s.pform}>
        <Mark n={3} on={marks} />
        {fields.map((f) => (
          <span key={f} className={s.pfield}>
            {f}
          </span>
        ))}
        <span className={s.pbtn}>
          <Mark n={4} on={marks} />
          {b ? "Get my price" : "Submit"}
        </span>
      </div>
      {!b && (
        <p className={s.pfoot}>
          <Mark n={2} on={marks} />
          Prices on request
        </p>
      )}
    </div>
  );
}

function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return v;
}

export default function Hero({ data }: { data: HeroData }) {
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root);
  const reduced = useReducedMotion();
  const [arm, setArm] = useState<Arm>("b");
  const [marks, setMarks] = useState(true);

  const board = (a: Arm) => (
    <figure className={s.board} data-arm={a} data-lit={arm === a ? "" : undefined}>
      <span className={s.tape} aria-hidden="true" />
      <figcaption className={s.cap}>
        <span>{a === "a" ? "A · Control" : "B · Variant"}</span>
        <span>Proof 2</span>
      </figcaption>
      <div role="img" aria-label={a === "a" ? "Control landing page: a vague headline, the price hidden at the foot, a seven-field form and a Submit button." : "Variant landing page: the headline states the outcome, the fixed price sits above the fold, the form has three fields and the button says Get my price."}>
        <Proof arm={a} marks={marks} />
      </div>
      <ol className={s.notes} data-on={marks ? "" : undefined} aria-hidden={!marks}>
        {NOTES[a].map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ol>
      {a === "b" && (
        <p className={s.stamp}>
          Runs to its planned sample.
          <span>Not called early.</span>
        </p>
      )}
    </figure>
  );

  return (
    <section ref={root} aria-labelledby="page-title" className={s.hero} data-live={inView && !reduced ? "" : undefined}>
      <div className={s.wrap}>
        <div className={s.top}>
          <HeroCrumbs crumbs={data.crumbs} />
          <span className={s.tag}>Experiment proofs · illustrative</span>
        </div>

        <div className={s.table}>
          <h1 id="page-title" className={s.title}>
            <span className={s.l1}>{data.title[0]}</span> <span className={s.l2}>{data.title[1]}</span>
          </h1>

          {board("a")}
          {board("b")}

          <span className={s.split} aria-hidden="true">
            <i>Split 50 / 50</i>
          </span>

          <div className={s.gutter}>
            <div className={s.controls}>
              <div className={s.seg} role="group" aria-label="Which version is lit">
                <button type="button" aria-pressed={arm === "a"} onClick={() => setArm("a")}>
                  A · Control
                </button>
                <button type="button" aria-pressed={arm === "b"} onClick={() => setArm("b")}>
                  B · Variant
                </button>
              </div>
              <button type="button" className={s.marksBtn} aria-pressed={marks} onClick={() => setMarks((m) => !m)}>
                <span aria-hidden="true" className={s.pen} />
                Mark what changed
              </button>
            </div>
            <p className={s.lead}>{data.lead}</p>
            <div className={s.ctas}>
              <Button href={data.primary.href} arrow>
                {data.primary.label}
              </Button>
              {data.secondary && (
                <Button href={data.secondary.href} variant="secondary">
                  {data.secondary.label}
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className={s.journey}>
          <p className={s.jhead}>
            <span>The same journey, both arms</span>
            <span>Illustrative · 1,000 example visitors each · not a result</span>
          </p>
          <table className={s.jt}>
            <caption className="sr-only">Illustrative journey comparison of 1,000 example visitors per arm</caption>
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Arm</span>
                </th>
                {STEPS.map((st) => (
                  <th key={st} scope="col">
                    {st}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(["a", "b"] as Arm[]).map((a) => (
                <tr key={a} data-lit={arm === a ? "" : undefined}>
                  <th scope="row">{a === "a" ? "A" : "B"}</th>
                  {JOURNEY[a].map((n, i) => (
                    <td key={STEPS[i]}>
                      <span className={s.bar} aria-hidden="true">
                        <i style={{ transform: `scaleX(${n / 1000})` }} />
                        {i === 2 && <em className={s.flow} />}
                      </span>
                      <span className={s.n}>{n.toLocaleString("en-US")}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
