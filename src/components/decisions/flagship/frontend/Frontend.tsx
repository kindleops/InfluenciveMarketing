import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import env from "../../material/environments.module.css";
import { Workbench } from "./Workbench";
import s from "./frontend.module.css";

/*
 * The front-end page's instrument, between the film and the scope: one
 * screen of the film's cabin-booking product, live, taken apart and used
 * under conditions the visitor sets. The button of the opening photograph is
 * on it, at work. It carries the width control it replaces (the edge to drag,
 * the common widths, columns, filters and the photo served) and keeps its
 * anchor, #viewport.
 */
export function Frontend() {
  return (
    <Room ground="porcelain" id="viewport" className={`${env.porcelain} ${s.wrap}`} aria-labelledby="viewport-title">
      {/* Without script the figures cannot follow a narrow screen, so there they are left out. */}
      <noscript>
        <style>{`@media (max-width:1100px){.${s.tools},.${s.rail}{display:none!important}}`}</style>
      </noscript>
      <Workbench
        head={
          <div className={s.intro}>
            <h2 id="viewport-title" className={o.headline}>
              The same care for the whole screen
            </h2>
            <div>
              <p className={o.lede}>One screen of a booking product, running on this page. Take it apart. It keeps working. Change the words in the sentence below, make it narrower, and every sheet follows.</p>
              <p className={`${o.fine} ${s.label}`}>Example product, real interface</p>
            </div>
          </div>
        }
      />
    </Room>
  );
}
