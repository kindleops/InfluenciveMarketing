import type { LicenceScope } from "@/content/labs/products";
import s from "./pro.module.css";

/* A licence summary in plain language: who it covers, what it allows, what
   it does not, and what is kept. Every card says the terms are proposed and
   under counsel review, because no licence text has been drafted (G3). Pure
   markup with no state, so both the server pages and the client chooser use
   it. */

export function LicenceCard({ scope, alternatives = [], headingLevel = 3, id }: { scope: LicenceScope; alternatives?: LicenceScope[]; headingLevel?: 2 | 3 | 4; id?: string }) {
  const H = `h${headingLevel}` as "h2" | "h3" | "h4";
  return (
    <section className={s.licence} aria-labelledby={id ? `${id}-h` : undefined}>
      <p className={s.licenceStatus}>Proposed, under counsel review</p>
      <H id={id ? `${id}-h` : undefined} className={s.licenceName}>
        {scope.name}
      </H>
      <p className={s.licenceWho}>
        {scope.who}. {scope.use}.
      </p>
      <div className={s.licenceCols}>
        <div>
          <p className={s.licenceHead}>You may</p>
          <ul className={s.licenceList} data-tone="may">
            {scope.may.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className={s.licenceHead}>You may not</p>
          <ul className={s.licenceList} data-tone="not">
            {scope.mayNot.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </div>
      <p className={s.licenceFoot}>
        Free Labs resources keep their own licences (MIT for code); nothing released free is relicensed. This is a summary of proposed terms, not the licence: counsel drafts the text, and it is shown in full before anyone can buy.
        {alternatives.length ? ` Also under review for this edition: ${alternatives.map((a) => `the ${a.name.toLowerCase()}, ${a.use.charAt(0).toLowerCase() + a.use.slice(1)}`).join("; ")}.` : ""}
      </p>
    </section>
  );
}
