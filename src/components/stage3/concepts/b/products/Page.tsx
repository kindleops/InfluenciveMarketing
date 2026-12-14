import Image from "next/image";
import s from "./page.module.css";

/* GROW, part two: the page the search lands on, on the hotel's own site.
   Cinematic and spare: the photograph carries it, one headline, one action
   that opens the guest app. */
export function Page() {
  return (
    <div className={s.page}>
      <div className={s.chrome}>
        <span className={s.dots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={s.url} data-t="s">
          saltmarsh.example/private-dining
        </span>
      </div>
      <div className={s.hero}>
        <Image className={s.photo} src="/stage3/concepts/b/long-room.webp" alt="" width={840} height={636} sizes="(max-width: 699px) 342px, 560px" loading="eager" />
        <div className={s.over}>
          <p className={s.kicker} data-t="s">
            Private dining
          </p>
          <p className={s.h}>The Long Room, above the harbour</p>
        </div>
      </div>
      <div className={s.foot}>
        <p className={s.facts} data-t="s">
          Up to 40 guests
        </p>
        <span className={s.btn}>
          <span data-t="l">Enquire in the app</span>
        </span>
      </div>
    </div>
  );
}
