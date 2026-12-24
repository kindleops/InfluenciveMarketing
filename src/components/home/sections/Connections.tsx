import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Integrations } from "../Integrations";
import s from "../integrations.module.css";

/** Will it work with our tools: what it reads there, what it writes, and what waits for a person. */
export function Connections() {
  return (
    <Room ground="porcelain" className={s.room} aria-labelledby="int-title">
      <div className={`${o.wrap} ${s.grid}`}>
        <div className={s.words}>
          <h2 id="int-title" className={o.headline}>
            It works inside the tools you already run
          </h2>
          <p className={o.lede}>
            An agent is only useful where the work already lives. We connect it through typed, monitored integrations your team can see. This is where we usually draw the line.
          </p>
        </div>
        <Integrations />
      </div>
    </Room>
  );
}
