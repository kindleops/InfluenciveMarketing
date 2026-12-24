import o from "../optic.module.css";
import s from "./log.module.css";
import type { Picture } from "./shots";

/*
 * The request log at life size: the capture, one screen pixel to one page
 * pixel, cut to the rows around the call that failed. The other rows stand
 * back; nothing in the picture is redrawn.
 */
export function Log({ shot, title, says }: { shot: Picture; title: string; says: string }) {
  return (
    <>
      <div className={o.wrap}>
        <h2 id="log-title" className={`${o.headline} ${s.title}`}>
          {title}
        </h2>
      </div>
      <div className={s.band}>
        <div className={s.view}>
          {/* A plain img: it is cropped by hand and shown at its own pixels. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shot.src} alt={shot.alt} width={1600} height={1000} loading="lazy" decoding="async" />
        </div>
        <p className={`${o.body} ${s.says}`}>{says}</p>
      </div>
    </>
  );
}
