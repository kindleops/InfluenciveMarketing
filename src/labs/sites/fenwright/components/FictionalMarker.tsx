/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The discreet, persistent notice that this practice is fictional. It stays
 * in the corner of every page, above the content, and links to Ascervon
 * Labs. Keep it if you build on this example. */

import s from "../site.module.css";

export function FictionalMarker() {
  return (
    <aside aria-label="Notice" className={s.markerBox}>
      <a className={s.marker} href="https://ascervon.com/labs" aria-label="Fictional example by Ascervon Labs: Fenwright is not a real practice">
        <span aria-hidden="true" className={s.markerDot} />
        Fictional example by Ascervon Labs
      </a>
    </aside>
  );
}
