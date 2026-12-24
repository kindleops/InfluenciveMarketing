import Link from "next/link";
import { needs } from "@/content/intake";
import { Button } from "@/components/ui/Button";
import { Optic, Room, Sky } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import s from "./HomeClose.module.css";

/* The page has been about work that repeats, so those two choices come first here. The shared list keeps its order. */
const FIRST: string[] = ["automation", "ai"];
const choices = [...FIRST.flatMap((id) => needs.filter((n) => n.id === id)), ...needs.filter((n) => !FIRST.includes(n.id))];

/**
 * The last word, and the first question of the brief: each choice opens the
 * intake with itself chosen. The pane is glass with a low sun behind one
 * corner, sharp beside it and dissolved through it.
 */
export function HomeClose() {
  return (
    <Optic>
      <Room ground="sky" className={s.close} aria-labelledby="cta-title">
        <Sky className={s.sky} />
        <div className={`${o.wrap} ${s.inner}`}>
          <h2 id="cta-title" className={o.display}>
            Bring us the work that keeps repeating
          </h2>
          <div className={s.stand}>
            <i className={s.sun} aria-hidden="true" />
            <div className={`${o.pane} ${s.ask}`}>
              <p className={o.title}>What do you need help with?</p>
              <ul className={s.choices} role="list">
                {choices.map((n) => (
                  <li key={n.id}>
                    <Link href={`/start?need=${n.id}`}>{n.label}</Link>
                  </li>
                ))}
              </ul>
              <div className={s.foot}>
                <p className={o.small}>About three minutes, and enough for a useful first conversation.</p>
                <Button href="/start" size="lg" arrow>
                  Start a Project
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Room>
    </Optic>
  );
}
