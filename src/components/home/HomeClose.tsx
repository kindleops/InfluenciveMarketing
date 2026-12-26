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
 * The last word, and the first question of the brief: each word opens the
 * intake with itself chosen. Nothing but type under the signature sky.
 */
export function HomeClose() {
  return (
    <Optic className={s.size}>
      <Room ground="sky" className={s.close} aria-labelledby="cta-title">
        <Sky sun={74} />
        <div className={`${o.wrap} ${s.inner}`}>
          <h2 id="cta-title" className={o.display}>
            Bring us the work that keeps repeating
          </h2>
          <p id="cta-ask" className={`${o.title} ${s.ask}`}>
            What do you need help with?
          </p>
          <ul className={s.choices} role="list" aria-labelledby="cta-ask">
            {choices.map((n) => (
              <li key={n.id}>
                <Link href={`/start?need=${n.id}`}>{n.label}</Link>
              </li>
            ))}
          </ul>
          <div className={s.foot}>
            <Button href="/start" size="lg" arrow>
              Start a Project
            </Button>
            <p className={o.small}>About three minutes, and enough for a useful first conversation.</p>
          </div>
        </div>
      </Room>
    </Optic>
  );
}
