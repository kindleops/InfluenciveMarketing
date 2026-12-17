import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import s from "./homepage.module.css";

/*
 * /research/why-saas-homepages-lose-the-sale: a software homepage at the
 * five-second filter. The report's two headlines ("The operating system for
 * modern work" against "Scheduling software for field service teams"), and
 * the four questions the report says a buyer needs answered before reading on.
 */
const QS = [
  { q: "What is it?", a: "Scheduling software" },
  { q: "Is it for companies like mine?", a: "Field service teams" },
  { q: "Why should I believe it?", a: "A named customer’s numbers" },
  { q: "What do I do next?", a: "Take the product tour" },
];

export function HomepagePlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="A software homepage before and after the five-second filter" caption="Same product, same page. Only one of them tells a buyer what it is and who it is for." bare={bare}>
      <div className={s.desk}>
        <div className={s.browser}>
          <div className={s.url}>
            <span>example.com</span>
          </div>
          <div className={s.page}>
            <span className={s.nav}>
              <i />
              <em>Product</em>
              <em>Pricing</em>
              <em>Customers</em>
            </span>
            <span className={s.h}>
              <span className={s.hA}>The operating system for modern work.</span>
              <span className={s.hB}>Scheduling software for field service teams.</span>
            </span>
            <span className={s.sub}>
              <span className={s.subA}>One platform for everything your team does, all in one place.</span>
              <span className={s.subB}>Book, dispatch and track every job for crews of 10 to 200.</span>
            </span>
            <span className={s.ctas}>
              <span className={s.ctaA}>Book a demo</span>
              <span className={s.ctaB}>Take the tour</span>
            </span>
            <span className={s.shot} />
          </div>
        </div>
        <ol className={s.filter} role="list" aria-label="The five-second filter">
          <li className={s.filterHead}>Five-second filter</li>
          {QS.map((x, i) => (
            <li key={x.q} style={{ "--i": i } as CSSProperties}>
              <span className={s.mark} aria-hidden="true" />
              <b>{x.q}</b>
              <span className={s.ans}>
                <span className={s.ansA}>Not answered</span>
                <span className={s.ansB}>{x.a}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Plate>
  );
}
