import env from "../../material/environments.module.css";
import { Workbench } from "./Workbench";
import s from "./frontend.module.css";

/*
 * The front-end page's instrument, between the hero and the scope: one
 * screen of the hero's cabin-booking product, live, taken apart and used
 * under conditions the visitor sets. It carries the width control it
 * replaces (the edge to drag, the common widths, columns, filters and the
 * photo served) and keeps its anchor, #viewport.
 */
export function Frontend() {
  return (
    <section id="viewport" className={`${env.porcelain} ${s.wrap}`} aria-labelledby="viewport-title">
      {/* Without script the figures cannot follow a narrow screen, so there they are left out. */}
      <noscript>
        <style>{`@media (max-width:1100px){.${s.tools},.${s.rail}{display:none!important}}`}</style>
      </noscript>
      <Workbench
        head={
          <div className={s.intro}>
            <h2 id="viewport-title" className={s.h2}>
              Take it apart. <span>It keeps working.</span>
            </h2>
            <div>
              <p className={s.lead}>One screen of a booking product, running on this page. Pull its sheets apart, change the words in the sentence below, make it narrower. Every sheet is the same screen, so every sheet follows.</p>
              <p className={s.label}>Example product · real interface</p>
            </div>
          </div>
        }
      />
    </section>
  );
}
