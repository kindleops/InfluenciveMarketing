import Link from "next/link";
import { CLIENT, MONTHS, STEPS } from "./model";
import s from "./work.module.css";

/*
 * The lower half of /services/seo: how the work runs, on the paper ground,
 * beside the first thing a client receives: the plan that comes out of the
 * audit, for the same fictional firm as the search demonstration above.
 * Its three groups are the demonstration's three steps, in the same months.
 *
 * A server component: plain text and a table, no client JavaScript.
 */

const WORK = [
  {
    term: "Crawling",
    body: "We find what stops search engines reading your pages and fix it, biggest problem first.",
  },
  {
    term: "Answers",
    body: "Pages that answer what your buyers ask, written with your experts, plain enough for an AI answer to quote.",
  },
  {
    term: "Citations",
    body: "We earn mentions in the publications and directories your buyers read, so an answer has more than your word for it. No bought links.",
  },
];

type Finding = { what: string; scope: string; owner: string };

const PLAN: { step: number; findings: Finding[] }[] = [
  {
    step: 0,
    findings: [
      { what: "Service pages still carry a noindex tag from the 2019 rebuild", scope: "14 pages", owner: "Your developer" },
      { what: "Old index.php addresses have no redirects", scope: "212 URLs", owner: "Us" },
      { what: "Every page is titled “Home - Pennoway Accountants”", scope: "31 pages", owner: "Us" },
    ],
  },
  {
    step: 1,
    findings: [
      { what: "No page answers “how to choose an accountant”", scope: "1 guide", owner: "Us, with a partner" },
      { what: "Fees are only given by phone: publish them", scope: "1 page", owner: "Partners" },
    ],
  },
  {
    step: 2,
    findings: [
      { what: "The guides AI answers cite never mention the firm", scope: "2 guides", owner: "Us" },
      { what: "The firm’s address differs across directories", scope: "9 listings", owner: "Us" },
    ],
  },
];

const FULL_MONTH: Record<string, string> = { Feb: "February", May: "May", Sep: "September" };

export function Work({ id }: { id: string }) {
  return (
    <section className={s.section} id={id} aria-labelledby={`${id}-title`}>
      <div className={s.wrap}>
        <div className={s.copy}>
          <h2 id={`${id}-title`} className={s.h2}>
            How the work runs
          </h2>
          <p className={s.lead}>A fixed-scope audit, then a retainer of six months or more, reviewed every quarter.</p>
          <dl className={s.list}>
            {WORK.map((w) => (
              <div key={w.term}>
                <dt>{w.term}</dt>
                <dd>{w.body}</dd>
              </div>
            ))}
          </dl>
        </div>

        <article className={s.doc} aria-labelledby={`${id}-plan`}>
          <header className={s.mast}>
            <span className={s.firm}>
              <span className={s.mark} aria-hidden="true">
                {CLIENT.charAt(0)}
              </span>
              {CLIENT}
            </span>
            <span>Search plan · February</span>
          </header>
          <h3 id={`${id}-plan`} className={s.docTitle}>
            What we fix first, and why
          </h3>
          <p className={s.docMeta}>From the audit, in order of effect on enquiries.</p>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Finding</th>
                <th scope="col">Scope</th>
                <th scope="col">Owner</th>
              </tr>
            </thead>
            {PLAN.map((g) => {
              const st = STEPS[g.step];
              return (
                <tbody key={st.label}>
                  <tr className={s.group}>
                    <th scope="rowgroup" colSpan={3}>
                      <span className={s.when}>{FULL_MONTH[MONTHS[st.month]]}</span> {st.label}
                    </th>
                  </tr>
                  {g.findings.map((f) => (
                    <tr key={f.what}>
                      <td className={s.what}>{f.what}</td>
                      <td className={s.scope}>{f.scope}</td>
                      <td className={s.owner}>{f.owner}</td>
                    </tr>
                  ))}
                </tbody>
              );
            })}
          </table>
          <p className={s.docFoot}>Next review in August: what moved, what did not, and why.</p>
        </article>
      </div>
    </section>
  );
}

/** Beside the questions: who the work is not for, and who does it. */
export function Fit() {
  return (
    <aside className={s.fit} aria-labelledby="fit-title">
      <h3 id="fit-title" className={s.fitTitle}>
        Not the right fit if you want
      </h3>
      <ul className={s.fitList} role="list">
        <li>Guaranteed rankings, or a set number of links.</li>
        <li>
          Traffic next week. That is <Link href="/services/paid-media">paid media</Link>.
        </li>
        <li>Results without changes to your templates or hosting.</li>
      </ul>
      <p className={s.team}>An SEO lead runs each engagement, with a technical specialist, a content strategist and writers who know your field.</p>
    </aside>
  );
}
