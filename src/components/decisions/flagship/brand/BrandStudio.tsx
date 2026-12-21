import { Studio } from "./Studio";
import { brandFonts } from "./fonts";
import s from "./brand.module.css";

/*
 * Branding's flagship: three complete identities for three invented
 * companies, each created from a sentence and applied to the things that
 * company needs. It sits under the hero of /services/branding and keeps the
 * #demo anchor. The words are server-rendered; without script the page
 * shows the first identity finished, and the controls step aside.
 */
export function BrandStudio() {
  return (
    <section id="demo" className={`${s.root} ${brandFonts}`} aria-labelledby="studio-title">
      <noscript>
        <style>{`#demo [data-js]{display:none!important}#demo [data-nojs]{display:grid!important}`}</style>
      </noscript>
      <Studio
        intro={
          <header className={s.head}>
            <h2 id="studio-title" className={s.h2}>
              Three companies, <span>three complete identities.</span>
            </h2>
            <div>
              <p className={s.lead}>A tug operator, a tile maker and a concert hall. Pick one and follow it from a single sentence to a mark, a voice, a set of colors and a building.</p>
              <p className={s.label}>These companies are invented and this is example work. None of them is a client.</p>
            </div>
          </header>
        }
      />
    </section>
  );
}
