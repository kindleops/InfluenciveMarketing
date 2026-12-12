import Link from "next/link";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { SERIFS } from "./fonts";
import s from "./InsightsHero.module.css";

type Link2 = { label: string; href: string };
type Story = { slug: string; title: string; category: string; date: string; readingTime: string };

const month = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

/**
 * Insights: the writing as a magazine cover. The nameplate is set once, from
 * the baseline up; the cover lines are the latest articles.
 */
export function InsightsHero({
  title,
  lead,
  stories,
  primary,
  secondary,
}: {
  title: [string, string];
  lead: string;
  /** Newest first. */
  stories: Story[];
  primary: Link2;
  secondary?: Link2;
}) {
  const categories = [...new Set(stories.map((x) => x.category))];
  return (
    <section aria-labelledby="page-title" className={s.hero} style={SERIFS}>
      <div className="container">
        <div className={s.top}>
          <HeroCrumbs crumbs={[{ name: "Insights", path: "/insights" }]} className={s.crumbs} />
        </div>
        <div className={s.plateRow}>
          <p className={s.plate} aria-hidden="true">
            Insights
          </p>
          <p className={s.issue}>
            <span>{stories[0] ? `Latest · ${month(stories[0].date)}` : "Point of view"}</span>
            <span>{categories.join(" · ")}</span>
            <span>
              <b>{String(stories.length).padStart(2, "0")}</b> essays
            </span>
          </p>
        </div>

        <div className={s.cover}>
          <div className={s.main}>
            <h1 id="page-title" className={s.title}>
              <span>{title[0]}</span> <span>{title[1]}</span>
            </h1>
            <p className={s.lead}>{lead}</p>
            <div className={s.ctas}>
              <Button href={primary.href} arrow>
                {primary.label}
              </Button>
              {secondary && (
                <Button href={secondary.href} variant="secondary" className={s.ghost}>
                  {secondary.label}
                </Button>
              )}
            </div>
          </div>
          <ol className={s.lines} aria-label="In this issue">
            {stories.slice(0, 4).map((x) => (
              <li key={x.slug}>
                <Link href={`/insights/${x.slug}`}>
                  <span className={s.kicker}>
                    <span>{x.category}</span>
                    <span>{x.readingTime}</span>
                  </span>
                  <span className={s.coverline}>{x.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
