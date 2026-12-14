/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The Fenwright site shell: fonts, tokens, header, footer and the fictional
 * marker. Render it inside <body> (standalone) or inside any container (the
 * Labs preview). */

import type { CSSProperties, ReactNode } from "react";
import { FictionalMarker } from "./components/FictionalMarker";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { TokenBridge } from "./components/TokenBridge";
import { archivo, newsreader } from "./fonts";
import { cssVars, tokens } from "./tokens";
import s from "./site.module.css";

/** `notice` adds to the fictional-marker bar (Labs uses it for the source download). */
export function SiteLayout({ children, notice }: { children: ReactNode; notice?: ReactNode }) {
  return (
    <div className={`${s.root} ${archivo.variable} ${newsreader.variable}`} style={cssVars(tokens) as CSSProperties} data-fw-root="">
      <a className={s.skip} href="#fw-main">
        Skip to content
      </a>
      <div className={s.top}>
        <FictionalMarker>
          {notice}
          <TokenBridge />
        </FictionalMarker>
        <Header />
      </div>
      <main id="fw-main" className={s.main}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
