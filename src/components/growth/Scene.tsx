import { Still } from "@/components/optic/Opening";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import type { Photograph } from "@/components/optic/stills";
import s from "./scene.module.css";

/*
 * The photograph of the discipline in a room of its own: the picture from edge
 * to edge, one large sentence in its quiet part and the short explanation
 * under it. Without the picture there is no room.
 */
export function Scene({ photo, id, title, lead, low }: { photo: Photograph | undefined; id: string; title: string; lead: string; /** The words stand at the picture's foot instead of its middle. */ low?: boolean }) {
  if (!photo) return null;
  return (
    <Room bleed ground={photo.light === "morning" ? "porcelain" : "void"} className={s.scene} aria-labelledby={id}>
      <Still still={photo.still} alt={photo.alt} className={s.still} />
      <div className={`${o.wrap} ${s.words}`} data-low={low ? "" : undefined}>
        <h2 id={id} className={o.headline}>
          {title}
        </h2>
        <p className={o.lede}>{lead}</p>
      </div>
    </Room>
  );
}
