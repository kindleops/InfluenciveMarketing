import { curly } from "@/components/reading/Prose";
import o from "../optic.module.css";
import s from "./report.module.css";

/** The report's questions, in its reading column. The browser does the opening. */
export function Questions({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <section className={s.section} aria-labelledby="faq-title">
      <div className={`${o.wrap} ${s.flow}`}>
        <h2 id="faq-title" className={o.headline}>
          Questions
        </h2>
        <div className={s.asks}>
          {faqs.map((f, i) => (
            <details key={f.q} className={o.ask} open={i === 0}>
              <summary>
                {curly(f.q)}
                <svg viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M7 1.5v11M1.5 7h11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </summary>
              <p>{curly(f.a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
