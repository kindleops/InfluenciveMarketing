import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import s from "./landing.module.css";

/*
 * /guides/landing-page-optimization: the promise in the ad, and the page it
 * lands on. First the page that doesn't match what was promised; then the
 * page that says the same thing and answers, in order, the questions the
 * guide says visitors ask.
 */
const QUESTIONS = ["What is this, and is it for me?", "Why should I believe it?", "What do I get, and what does it cost?", "What happens when I act?", "What if?"];

export function LandingPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="An ad's promise and the landing page that keeps it" caption="The headline repeats the ad’s promise; the page answers the visitor’s questions in the order they ask them." bare={bare}>
      <div className={s.stage}>
        <div className={s.ad}>
          <span className={s.adMeta}>
            <b>Sponsored</b> · example.com/office-cleaning
          </span>
          <span className={s.adTitle}>Office cleaning, quoted in a day</span>
          <span className={s.adText}>Nightly or weekly crews for offices of 10 to 200 people. Insured, with a fixed monthly price.</span>
        </div>
        <div className={s.row}>
          <div className={s.phone} aria-hidden="true">
            <div className={s.screen}>
              <span className={s.brandBar}>
                <i />
                <em>Quote</em>
              </span>
              <span className={s.h}>
                <span className={s.hA}>Solutions for every kind of business</span>
                <span className={s.hB}>Office cleaning, quoted in a day</span>
              </span>
              <span className={s.lines}>
                <i />
                <i />
              </span>
              <span className={s.cta}>Get my quote</span>
              <span className={s.block} />
              <span className={s.block} data-short="" />
              <span className={s.block} />
            </div>
          </div>
          <ol className={s.qs} role="list">
            {QUESTIONS.map((q, i) => (
              <li key={q} style={{ "--i": i } as CSSProperties}>
                {q}
              </li>
            ))}
          </ol>
        </div>
        <p className={s.match}>
          <span className={s.mA}>Headline does not match the ad</span>
          <span className={s.mB}>Headline matches the ad</span>
        </p>
      </div>
    </Plate>
  );
}
