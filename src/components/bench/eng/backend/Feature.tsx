"use client";

import { useId, useState, type CSSProperties } from "react";
import { Slider } from "../Slider";
import l from "../lower.module.css";
import s from "./feature.module.css";

/*
 * "Push traffic at it": a small model of the orders service from the hero,
 * so the trade-offs of capacity planning can be felt. Each worker handles
 * up to 180 requests a second; the service scales between 2 and 12
 * workers, adding one when the ones it has pass 80 of every 100 requests
 * they can take. Response time follows a simple queueing curve, and past
 * the ceiling the service turns requests away with 429 rather than slow
 * down for everyone. Every number shown comes from these rules.
 */

const PER = 180;
const MIN_W = 2;
const MAX_W = 12;

function model(rps: number, autoscale: boolean) {
  const workers = autoscale ? Math.max(MIN_W, Math.min(MAX_W, Math.ceil(rps / (PER * 0.8)))) : MIN_W * 2;
  const cap = workers * PER;
  const served = Math.min(rps, cap * 0.97);
  const shed = Math.max(0, Math.round(rps - served));
  const u = served / cap;
  const p95 = Math.round(38 + 22 * (u / (1 - u)));
  const queue = Math.round(rps * 0.35);
  return { workers, cap, shed, u, p95, queue };
}

export function Load() {
  const id = useId();
  const [rps, setRps] = useState(600);
  const [auto, setAuto] = useState(true);
  const m = model(rps, auto);
  const tone = m.shed > 0 ? "bad" : m.p95 > 250 ? "warn" : "ok";
  const verdict =
    m.shed > 0
      ? `Past the ceiling: ${m.shed.toLocaleString("en-US")} requests a second are turned away with 429 and a Retry-After header, so everyone else still gets an answer.`
      : m.p95 > 250
        ? "Still answering, but slow. This is where the next worker should already be starting."
        : auto
          ? "Comfortable. Workers are added before the ones running get busy."
          : "Comfortable for now, on a fixed four workers.";

  return (
    <section className={l.feature} id="load" aria-labelledby="load-title">
      <div className={`${l.wrap} ${l.featureGrid}`}>
        <div>
          <h2 id="load-title" className={l.title}>
            Push traffic at it.
          </h2>
          <p className={l.featureLead}>Capacity is a set of rules decided in advance: how much one worker can take, when to add another, and what to do at the ceiling. Try a Saturday-morning rush on the orders service.</p>
          <p className={l.featureNote}>A simple model of the service above, worked out on this page.</p>
        </div>

        <div className={s.sheet}>
          <div className={s.inputs}>
            <Slider id={`${id}-r`} label="Requests a second" value={rps} min={50} max={2400} step={50} onChange={setRps} format={(v) => v.toLocaleString("en-US")} />
            <label className={s.check}>
              <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} />
              <span className={s.box} aria-hidden="true" />
              <span>Add workers as load grows</span>
            </label>
            <dl className={s.rules}>
              <div>
                <dt>One worker</dt>
                <dd>Up to {PER} requests a second</dd>
              </div>
              <div>
                <dt>Scaling</dt>
                <dd>{auto ? `Add one past 8 in 10 busy, ${MIN_W} to ${MAX_W}` : "Fixed at four"}</dd>
              </div>
              <div>
                <dt>At the ceiling</dt>
                <dd>429 with Retry-After, past 97 in 100 busy</dd>
              </div>
            </dl>
          </div>

          <div className={s.out}>
            <ul className={s.workers} role="list" aria-label={`${m.workers} of ${MAX_W} workers running`}>
              {Array.from({ length: MAX_W }, (_, i) => (
                <li key={i} data-on={i < m.workers ? "" : undefined} style={{ "--load": i < m.workers ? Math.min(1, m.u) : 0 } as CSSProperties} />
              ))}
            </ul>
            <dl className={s.stats} aria-live="polite">
              <div>
                <dt>Workers</dt>
                <dd>
                  {m.workers} <small>of {MAX_W}</small>
                </dd>
              </div>
              <div>
                <dt>Busy</dt>
                <dd>{m.u >= 0.96 ? "Full" : `${Math.max(1, Math.round(m.u * 10))} in 10`}</dd>
              </div>
              <div>
                <dt>Slowest answers (p95)</dt>
                <dd data-tone={tone === "ok" ? undefined : tone}>{m.p95.toLocaleString("en-US")} ms</dd>
              </div>
              <div>
                <dt>Turned away</dt>
                <dd data-tone={m.shed > 0 ? "bad" : undefined}>{m.shed > 0 ? `${m.shed.toLocaleString("en-US")} a second` : "None"}</dd>
              </div>
            </dl>
            <p className={s.verdict} data-tone={tone}>
              {verdict}
            </p>
            <p className={s.queue}>
              Background jobs queued for the CRM and email: <b>{m.queue.toLocaleString("en-US")} a second</b>, worked separately so they never slow checkout.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
