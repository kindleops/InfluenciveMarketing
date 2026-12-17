"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { archivo } from "@/components/stage3/fonts";
import { Button } from "@/components/ui/Button";
import { FeedTrio, HesperDisc, StoryGolden, StoryPink, StoryStill } from "./artwork";
import l from "./lower.module.css";

/*
 * The page's close, in the studio's review room rather than on the hero's
 * table: the line and the way in across the top, and across the width under
 * them the round's proof sheet, as it lies under the cool overhead light of
 * the review room. The three ads the board ends on (week 6: the golden-hour
 * cut, the feed post and the search ad with its new headline) are ruled off
 * together under one approval tab; the two story cuts that lost are printed
 * after them.
 *
 * The first time it is seen the prints are laid on the sheet 50ms apart,
 * then the rule is drawn under the three and the tab goes on. While the close scrolls through the screen the sheet
 * drifts a little, as paper does when the table is moved past; on a phone
 * the drift carries the whole sheet past, so every print is seen. Pointing
 * at a print lifts it. Reduced motion and no scripting: the finished sheet,
 * still. It carries data-page-close, as the kit's Close does, so the site
 * footer's own statement steps aside.
 */

/** The search ad as printed for sign-off: a results card at the size of the feed post. */
function SearchProof() {
  return (
    <div className={l.searchProof}>
      <p className={l.spQuery}>sparkling water no sugar</p>
      <p className={l.spSponsored}>Sponsored</p>
      <p className={l.spSite}>
        <HesperDisc size={14} />
        <span>
          <b>Hesper</b>
          <i>hesper.example › citrus</i>
        </span>
      </p>
      <p className={l.spHeadline}>Golden Hour, Canned | Hesper Sparkling Citrus</p>
      <p className={l.spDesc}>Yuzu, blood orange and pink grapefruit. No sugar, delivered by the case.</p>
    </div>
  );
}

type Print = { id: string; name: string; shape: "story" | "feed"; approved?: boolean; art: ReactNode };

const PRINTS: Print[] = [
  { id: "c", name: "Cut C", shape: "story", approved: true, art: <StoryGolden uid="close-c" quiet /> },
  { id: "feed", name: "Feed post", shape: "feed", approved: true, art: <FeedTrio uid="close-feed" quiet /> },
  { id: "search", name: "Search ad", shape: "feed", approved: true, art: <SearchProof /> },
  { id: "b", name: "Cut B", shape: "story", art: <StoryPink uid="close-b" quiet /> },
  { id: "a", name: "Cut A", shape: "story", art: <StoryStill uid="close-a" quiet /> },
];

export function CloseProof({ title, body, href }: { title: string; body: string; href: string }) {
  const sheet = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    // Reduced motion: the stylesheet shows the finished sheet; nothing to play.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setSeen(true);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className={`${l.close} ${archivo.variable}`} aria-labelledby="close-title" data-page-close="">
      <div className={l.closeWrap}>
        <h2 id="close-title" className={l.closeTitle}>
          {title}
        </h2>
        <div className={l.closeSide}>
          <p className={l.closeBody}>{body}</p>
          <div className={l.closeActions}>
            <Button href={href} size="lg" arrow>
              Start a project
            </Button>
          </div>
        </div>
      </div>

      <div className={l.room} aria-hidden="true">
        <div ref={sheet} className={l.sheet} data-seen={seen ? "" : undefined}>
          <p className={l.sheetHead}>
            <span className={l.sheetMark}>HESPER</span>
            <span>Summer launch, week 6</span>
          </p>
          <div className={l.prints}>
            {PRINTS.map((p, i) => (
              <figure key={p.id} className={l.print} data-shape={p.shape} data-approved={p.approved ? "" : undefined} style={{ ["--n" as string]: i }}>
                <div className={l.printArt}>{p.art}</div>
                <figcaption className={l.printName}>{p.name}</figcaption>
                {i === 0 && <span className={l.tab}>Approved</span>}
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
