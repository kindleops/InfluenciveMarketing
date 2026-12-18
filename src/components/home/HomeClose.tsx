import Link from "next/link";
import type { CSSProperties } from "react";
import { needs } from "@/content/intake";
import { CloseLight } from "@/components/kit/Kit";
import { Button } from "@/components/ui/Button";
import { SplitText } from "@/components/ui/Typography";
import styles from "./HomeClose.module.css";

/**
 * The final call to action — "What should I do next?"
 *
 * The headline returns at the hero's scale, then the question is asked. The first intake question
 * is asked right here; each answer deep-links into the consultation flow.
 */
export function HomeClose() {
  return (
    <section className={styles.cta} aria-labelledby="cta-title">
      <CloseLight />
      <div className="container">
        <div className={styles.inner}>
          <p className={styles.eyebrow} data-reveal="fade">
            Start a project
          </p>
          <SplitText
            as="h2"
            id="cta-title"
            className={`t-display-1 t-lit ${styles.title}`}
            lines={["The next version", <>of your company <em className="t-accent">starts here.</em></>]}
          />
          {/* The rising-chart illustration that stood here (the Ascent over
              glass planes) read as an invented result and was removed
              (Phase II immediate fixes). The question follows the headline. */}
          <div className={styles.stageGap} aria-hidden="true" />

          <div
            className={`glass ${styles.ask}`}
            data-level="3"
            data-pointer-light=""
            data-reveal="scale"
            style={{ "--reveal-delay": "240ms" } as CSSProperties}
          >
            <p className={styles.askQ}>What do you need help with?</p>
            <ul className={styles.chips} role="list">
              {needs.map((n, i) => (
                <li key={n.id} style={{ "--i": i } as CSSProperties}>
                  <Link href={`/start?need=${n.id}`} className={styles.chip}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className={styles.askFoot}>
              <span>About three minutes — and everything we need for a genuinely useful first conversation.</span>
              <Button href="/start" arrow magnetic>
                Start a Project
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
