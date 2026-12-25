import type { CSSProperties, ReactNode } from "react";
import { Room } from "@/components/optic/Optic";
import { Still } from "@/components/optic/Opening";
import { photograph } from "@/components/optic/stills";
import o from "@/components/optic/optic.module.css";
import s from "./plate.module.css";

/*
 * The photograph of a discipline in a room of its own: the object, enormous,
 * and one large sentence in the quiet part of its picture. Until the picture
 * is taken the sentence stands alone on the ground the picture will have.
 */
type Props = {
  id: string;
  still: string;
  light: "night" | "morning";
  place?: "middle" | "high";
  title: string;
  /** How long a line of the title may get beside the object, in ch. */
  measure?: number;
  children: ReactNode;
};

export function Plate({ id, still, light, place = "middle", title, measure = 11, children }: Props) {
  const photo = photograph(still);
  return (
    <Room ground={light === "morning" ? "porcelain" : "void"} bleed={!!photo} className={photo ? s.plate : undefined} data-place={place} aria-labelledby={id}>
      {photo && (
        <div className={s.scene}>
          <Still still={photo.still} alt={photo.alt} className={s.still} />
        </div>
      )}
      <div className={`${o.wrap} ${photo ? s.words : s.alone}`}>
        <h2 id={id} className={o.headline} style={{ "--measure": `${measure}ch` } as CSSProperties}>
          {title}
        </h2>
        <div className={s.said}>{children}</div>
      </div>
    </Room>
  );
}
