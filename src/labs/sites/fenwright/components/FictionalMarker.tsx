/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The persistent notice that this practice is fictional: a slim bar that
 * stays at the top of every page with the header, so it is always visible
 * and never covers content. It links to Ascervon Labs. Keep it if you build
 * on this example. The token bridge's notice (when the brand kit drives
 * the colours) sits in the same bar. */

import type { ReactNode } from "react";
import s from "../site.module.css";

export function FictionalMarker({ children }: { children?: ReactNode }) {
  return (
    <aside aria-label="Notice" className={s.notice}>
      <a className={s.marker} href="https://ascervon.com/labs">
        <span aria-hidden="true" className={s.markerDot} />
        Fictional example by Ascervon Labs
      </a>
      <span className={s.noticeNote}>Fenwright is not a real practice</span>
      {children}
    </aside>
  );
}
