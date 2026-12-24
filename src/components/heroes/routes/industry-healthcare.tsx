"use client";

import { useEffect, useRef, useState } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./industry-healthcare.module.css";

/*
 * Healthcare: "The redaction line". One object and one boundary on a cool
 * white field. An example appointment request travels toward the ad
 * platform; where it crosses the membrane ("what leaves the site") the
 * condition, provider and time are struck through with typeset black bars,
 * and only the event and the location continue. The card is drawn twice,
 * each copy clipped to one side of the membrane, so the redaction happens
 * exactly at the line at any width. It plays once; Replay runs it again.
 * Reduced motion shows the settled, redacted state. Example data.
 */

const FIELDS: { v: string; secret?: boolean }[] = [
  { v: "Knee pain", secret: true },
  { v: "Dr. Osei", secret: true },
  { v: "Tue 9:40 am", secret: true },
  { v: "booking_completed" },
  { v: "location 3" },
];

function Card({ redacted }: { redacted?: boolean }) {
  return (
    <ul className={s.card}>
      {FIELDS.map((f) => (
        <li key={f.v} data-pass={redacted && !f.secret ? "" : undefined}>
          {redacted && f.secret ? <span className={s.bar}>{f.v}</span> : f.v}
        </li>
      ))}
    </ul>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const ref = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);
  const [off, setOff] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOff(!e.isIntersecting));
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} aria-labelledby="page-title" className={s.root} data-off={off ? "" : undefined}>
      <div className={s.field}>
        <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
        <h1 id="page-title" className={`${s.title} ${pm.rise}`}>
          <span>{data.title[0]}</span> <span className={s.second}>{data.title[1]}</span>
        </h1>

        <figure className={s.strip}>
          <div aria-hidden="true">
            <div className={s.labels}>
              <span>
                Booking form<small>clinic.example.com</small>
              </span>
              <span className={s.memLabel}>What leaves the site</span>
              <span>
                Ad platform<small>events only</small>
              </span>
            </div>
            <p className={s.ends} data-at="top">
              <span>Booking form</span>
              <span>clinic.example.com</span>
            </p>
            <div className={s.track}>
              {(["in", "out"] as const).map((side) => (
                <div key={side} className={s.half} data-side={side}>
                  <div className={s.mover}>
                    <div key={run} className={s.travel}>
                      <Card redacted={side === "out"} />
                    </div>
                  </div>
                </div>
              ))}
              <span className={s.membrane} />
              <span className={s.memSide}>What leaves the site</span>
            </div>
            <p className={s.ends} data-at="bottom">
              <span>Ad platform</span>
              <span>events only</span>
            </p>
          </div>
          <figcaption className={s.caption}>
            <span>
              Illustration, example request: the condition, provider and time stay on the site. Only <b>booking_completed · location 3</b> leaves.
            </span>
            <button type="button" className={s.replay} aria-label="Replay the illustration" onClick={() => setRun((r) => r + 1)}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                <path d="M2 6a4 4 0 1 0 1.2-2.85M2 1.5v2.2h2.2" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              Replay
            </button>
          </figcaption>
        </figure>

        <p className={s.lead}>{data.lead}</p>
        <div className={s.ctas}>
          <Button href={data.primary.href} arrow size="lg" className={s.cta}>
            {data.primary.label}
          </Button>
          {data.secondary && (
            <Button href={data.secondary.href} variant="secondary" size="lg" className={s.ghost}>
              {data.secondary.label}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
