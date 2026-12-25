import o from "@/components/optic/optic.module.css";
import { YEARS } from "./years";
import { Drawer } from "./Drawer";
import s from "./inbox.module.css";

/*
 * The email service's flagship: one reader's year. Every letter one customer
 * is sent stands in a drawer you can walk, January on the horizon and today
 * at your feet, in two rows: her inbox and her spam. What you send, when you
 * stop and how the domain is set up decide which row fills (./model.ts). The
 * year stands in the dark; the counter where the domain is checked follows it
 * in daylight.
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
  const y = { ...own, name: identity?.name ?? own.name };
  // A phone, short of room, shows the first sentence only.
  const [first, ...then] = y.lead.split(". ");
  return (
    <section id="tool" className={`${o.room} ${s.root}`} data-ground="void" aria-labelledby="tool-title">
      <header className={`${o.wrap} ${s.intro}`}>
        <h2 id="tool-title" className={o.headline}>
          One reader’s year of your mail
        </h2>
        <p className={o.lede}>
          {first}. <span>{then.join(". ")}</span>
        </p>
      </header>
      <Drawer y={y} guide={industry === "service" ? { href: "/answers/is-email-marketing-worth-it", label: "Is email marketing worth it?" } : undefined} />
    </section>
  );
}
