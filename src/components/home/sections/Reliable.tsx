import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Production } from "../Production";
import s from "../record.module.css";

/** Will it hold up: one run on an ordinary Tuesday, and the six things that make it safe to leave running. */
export function Reliable() {
  return (
    <Room ground="porcelain" className={s.room} aria-labelledby="prod-title">
      <div className={o.wrap}>
        <div className={s.words}>
          <h2 id="prod-title" className={o.headline}>
            Impressive in a meeting is easy. <span>Reliable on a Tuesday is the work.</span>
          </h2>
          <p className={o.lede}>Six things every agent we ship has from day one, because a confident wrong answer at scale costs more than the work it saved.</p>
        </div>
        <Production />
      </div>
    </Room>
  );
}
