import type { ReactNode } from "react";
import { Stage3Nav } from "@/components/stage3/nav";
import { Stage3Footer } from "@/components/stage3/footer";
import { archivo, plexMono, schibsted } from "@/components/stage3/fonts";
import "@/components/stage3/tokens.css";
import { RevealObserver } from "@/components/system/RevealObserver";
import { InteractionLayer } from "@/components/system/InteractionLayer";
import { SmoothScroll } from "@/components/system/SmoothScroll";
import { ChapterIndicator } from "@/components/system/ChapterIndicator";
import { CommandPalette } from "@/components/search/CommandPalette";
import { ConsultantHost } from "@/components/consultant/ConsultantHost";
import css from "./SiteChrome.module.css";

/**
 * The marketing site's frame: the approved homepage's navigation and footer,
 * film grain and the scroll / pointer systems. The client portal has its own
 * shell and never loads these.
 *
 * The Stage 3 tokens and faces are scoped to the nav and the footer (each in
 * its own .s3-root), so page bodies keep the site's own type and colour.
 * The skip link is the nav's first focusable element. Search (⌘K / Ctrl K or
 * the nav's search control) and the consultant (Intelligence) are mounted
 * here, as before.
 *
 * The previous header and footer (SiteHeader, SiteFooter) are kept in the
 * repository, unused: rendering <SiteHeader /> and <SiteFooter /> in place of
 * the two .s3-root blocks below (and the old "skip-link" anchor before the
 * header) restores them.
 */
const S3 = `s3-root ${archivo.variable} ${schibsted.variable} ${plexMono.variable}`;

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <div className={S3}>
        <Stage3Nav tone="dark" site />
      </div>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <div className={S3}>
        <Stage3Footer tone="dark" />
      </div>
      <div className={`grain ${css.grain}`} aria-hidden="true" />
      <ChapterIndicator />
      <RevealObserver />
      <InteractionLayer />
      <SmoothScroll />
      <CommandPalette />
      <ConsultantHost />
    </>
  );
}
