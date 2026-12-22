import env from "../../material/environments.module.css";
import { FreightHouse, PayablesHouse } from "./House";
import { FREIGHT } from "./freight";
import { PAYABLES } from "./payables";
import s from "./record.module.css";

/*
 * Web app development's flagship: a section drawing. Above ground, four
 * people's screens stand on the one record they share, and each works.
 * Below ground is the repository they run on, which the owner keeps: change
 * a rule there, answer the test that fails, ship it, and look up.
 *
 * On /services/web-app-development and its industry pages, where it holds
 * the open repository of the page's small panel and keeps its anchor,
 * #handover.
 */
export function WebApps({ industry }: { industry: string }) {
  const pay = industry === "fintech";
  const w = pay ? PAYABLES : FREIGHT;
  return (
    <section id="record" className={`${env.porcelain} ${s.root}`} aria-labelledby="record-title">
      <span className={s.sky} aria-hidden="true" />
      <header className={s.intro}>
        <h2 id="record-title" className={s.h2}>
          {w.title[0]} <em>{w.title[1]}</em>
        </h2>
        <div>
          <p className={s.lead}>{w.lead}</p>
          <p className={s.label}>
            {w.business} · {w.label}
          </p>
        </div>
      </header>
      {pay ? <PayablesHouse /> : <FreightHouse />}
    </section>
  );
}
