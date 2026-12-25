import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { photograph } from "@/components/optic/stills";
import { PillarsMoment } from "../PillarsMoment";
import s from "../pillars.module.css";

/** What we do: build, automate, grow, each with its photographed object. */
export function Pillars() {
  const photos = ["build-joint", "automate-cards", "grow-lens"].flatMap((id) => photograph(id) ?? []);
  return (
    <Room id="build" ground="void" className={s.room} aria-labelledby="build-title">
      <div className={s.head}>
        <h2 id="build-title" className={o.title}>
          Start with one, or take all three
        </h2>
      </div>
      <PillarsMoment photos={photos.length === 3 ? photos : undefined} />
    </Room>
  );
}
