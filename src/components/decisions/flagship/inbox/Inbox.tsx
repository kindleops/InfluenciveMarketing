import env from "../../material/environments.module.css";
import { Gradient } from "../../gradient/Gradient";
import { YEARS } from "./years";
import { Drawer } from "./Drawer";
import s from "./inbox.module.css";

/*
 * The email service's flagship: one reader's year. Every letter one customer
 * is sent stands in a drawer you can walk, January on the horizon and today
 * at your feet, in two rows: her inbox and her spam. What you send, when you
 * stop and how the domain is set up decide which row fills (./model.ts).
 *
 * On /services/email-marketing, where it holds the page's sender check, and
 * on each of its industry pages, with that industry's reader and letters.
 */
type Props = {
  industry: string;
  identity?: { mark: string; name: string; line?: string; color?: string };
};

export function Inbox({ industry, identity }: Props) {
  const own = YEARS[industry];
  if (!own) return null;
  const y = { ...own, mark: identity?.mark ?? own.mark, name: identity?.name ?? own.name, color: identity?.color ?? own.color };
  return (
    <section id="tool" className={`${env.porcelain} ${s.root}`} aria-labelledby="tool-title">
      <Gradient seed={0.31} className={s.sky}>
        <span className={s.veil} aria-hidden="true" />
        <div className={s.room}>
          <header className={s.intro}>
            <h2 id="tool-title" className={s.h2}>
              One reader. <em>A year of your mail.</em>
            </h2>
            <p className={s.lead}>{y.lead}</p>
          </header>
          <Drawer y={y} guide={industry === "service" ? { href: "/answers/is-email-marketing-worth-it", label: "Is email marketing worth it?" } : undefined} />
        </div>
      </Gradient>
    </section>
  );
}
