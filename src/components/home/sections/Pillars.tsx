import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { PillarsMoment } from "../PillarsMoment";
import s from "../pillars.module.css";

/** What we do: build, automate, grow. */
export function Pillars() {
  return (
    <Room id="build" ground="void" className={s.room} aria-labelledby="build-title">
      <div className={s.head}>
        <h2 id="build-title" className={o.title}>
          Start with one, or take all three
        </h2>
      </div>
      <PillarsMoment />
    </Room>
  );
}
