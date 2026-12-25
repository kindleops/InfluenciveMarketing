import { curly } from "@/components/reading/Prose";
import o from "../optic.module.css";
import { Plus } from "../Plus";
import { whole } from "./words";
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
                <Plus />
              </summary>
              <p>{whole(curly(f.a))}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
