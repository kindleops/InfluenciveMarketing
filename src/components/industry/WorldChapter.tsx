import Link from "next/link";
import { Chapter } from "@/components/landing/Landing";
import { AskButton } from "@/components/consultant/ConsultantHost";
import { WORLDS, type WorldId } from "./registry";
import { WorldExperience } from "./IndustryWorld";
import s from "@/components/demo/chapter.module.css";

/** The industry's own interactive system, with its plain-language explanation and next steps. */
export function WorldChapter({ id, industry, start }: { id: WorldId; industry: string; start: { label: string; href: string } }) {
  const c = WORLDS[id];
  return (
    <Chapter id="system" eyebrow={c.eyebrow} title={c.title} lead={c.lead} raised>
      <div className={s.stage}>
        <WorldExperience id={id} />
      </div>
      <div className={s.after}>
        <div>
          <h3 className={s.h}>Try it</h3>
          <ul className={s.try}>
            {c.try.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className={s.next}>
          <p>A simulation with example data. It shows how we would build for {industry.toLowerCase()}; it does not describe a client.</p>
          <div className={s.links}>
            <Link href={start.href} className={s.primary}>
              {start.label}
            </Link>
            <AskButton className={s.secondary} prompt={`We're in ${industry.toLowerCase()}. What would you build for us?`}>
              Ask what we'd build for you
            </AskButton>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
