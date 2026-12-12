import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { SERIFS } from "@/components/pages/fonts";
import { Button } from "@/components/ui/Button";
import type { Entry } from "@/seo/registry";
import s from "./HubHero.module.css";

/**
 * The library families. Each sets its index in its own structure, derived from
 * the pages it holds: comparisons as paired columns, alternatives as from → to,
 * use cases as numbered stories, guides as a contents page, playbooks as
 * numbered plays.
 */
export type HubVariant = "compare" | "alternatives" | "use-cases" | "guides" | "playbooks";

type Group = { title: string; entries: Entry[] };
type Link2 = { label: string; href: string };

const RUN: Record<HubVariant, string> = {
  compare: "Side by side",
  alternatives: "Instead of",
  "use-cases": "Situations",
  guides: "Contents",
  playbooks: "Operating procedures",
};
const pad = (n: number) => String(n).padStart(2, "0");
const ROMAN = ["I", "II", "III", "IV", "V", "VI"];
const firstSentence = (t: string) => t.split(/(?<=[.!?])\s/)[0];
const vars = (o: Record<string, string | number>) => o as CSSProperties;

function Go() {
  return (
    <span className={s.go} aria-hidden="true">
      →
    </span>
  );
}

function Pairs({ entries }: { entries: Entry[] }) {
  return (
    <ol className={`${s.list} ${s.pairs}`} aria-label="Comparisons">
      {entries.map((e, i) => {
        const [a, b] = e.title.split(/\s+vs\.?\s+/i);
        return (
          <li key={e.path} style={vars({ "--i": i })}>
            <Link href={e.path} aria-label={e.title}>
              <span className={s.no}>{pad(i + 1)}</span>
              <span className={s.a}>{a}</span>
              <span className={s.vs} aria-hidden="true">
                vs
              </span>
              <span className={s.b}>{b ?? ""}</span>
              <Go />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

function Routes({ entries }: { entries: Entry[] }) {
  return (
    <ol className={`${s.list} ${s.routes}`} aria-label="Alternatives">
      {entries.map((e, i) => (
        <li key={e.path} style={vars({ "--i": i })}>
          <Link href={e.path} aria-label={e.title}>
            <span className={s.no}>{pad(i + 1)}</span>
            <span className={s.from}>
              <small>Instead of</small>
              <span>{e.title.replace(/^alternatives to\s+(an?\s+)?/i, "")}</span>
            </span>
            <span className={s.arrow} aria-hidden="true" />
            <span className={s.to}>
              <small>The trade-off</small>
              <span>{firstSentence(e.summary)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

function Stories({ entries }: { entries: Entry[] }) {
  return (
    <ol className={`${s.list} ${s.stories}`} aria-label="Use cases">
      {entries.map((e, i) => (
        <li key={e.path} style={vars({ "--i": i })}>
          <Link href={e.path}>
            <span className={s.num} aria-hidden="true">
              {i + 1}
            </span>
            <span className={s.story}>{e.title}</span>
            <span className={s.dek}>{firstSentence(e.summary)}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

function Contents({ groups }: { groups: Group[] }) {
  const parts = groups.filter((g) => g.entries.length);
  let n = 0;
  return (
    <div className={s.toc} style={vars({ "--parts": Math.min(parts.length, 3) })}>
      {parts.map((g, p) => (
        <div key={g.title}>
          <p className={s.part} id={`toc-${p}`}>
            Part {ROMAN[p]} · {g.title}
          </p>
          <ol className={s.list} aria-labelledby={`toc-${p}`}>
            {g.entries.map((e, i) => (
              <li key={e.path} style={vars({ "--i": n++ })}>
                <Link href={e.path}>
                  <span className={s.entry}>
                    <span>{e.title}</span>
                    <i aria-hidden="true" />
                  </span>
                  <span className={s.sect}>
                    {ROMAN[p]}.{i + 1}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

function Plays({ entries }: { entries: Entry[] }) {
  return (
    <ol className={`${s.list} ${s.plays}`} aria-label="Playbooks" style={vars({ "--n": Math.min(entries.length, 4) })}>
      {entries.map((e, i) => (
        <li key={e.path} style={vars({ "--i": i })}>
          <Link href={e.path}>
            <span className={s.playNo} aria-hidden="true">
              {pad(i + 1)}
            </span>
            <span className={s.playLabel}>Play {pad(i + 1)}</span>
            <span className={s.playTitle}>{e.title}</span>
            <span className={s.track} aria-hidden="true">
              {[0, 1, 2, 3].map((k) => (
                <i key={k} style={vars({ "--s": k })} />
              ))}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function HubHero({
  variant,
  crumbs,
  title,
  lead,
  groups,
  primary,
  secondary,
}: {
  variant: HubVariant;
  crumbs: { name: string; path: string }[];
  title: [string, string];
  lead: string;
  groups: Group[];
  primary: Link2;
  secondary?: Link2;
}) {
  const all = groups.flatMap((g) => g.entries);
  const v = variant;
  return (
    <section aria-labelledby="page-title" className={s.hero} data-v={v} style={SERIFS}>
      <div className={`container ${s.frame}`}>
        <div className={s.top}>
          <HeroCrumbs crumbs={crumbs} className={s.crumbs} />
          <p className={s.run} aria-hidden="true">
            {RUN[v]} · <b>{pad(all.length)}</b> {all.length === 1 ? "page" : "pages"}
          </p>
        </div>
        <div className={s.head}>
          <h1 id="page-title" className={s.title}>
            <span>{title[0]}</span> <span>{title[1]}</span>
          </h1>
          <div>
            <p className={s.lead}>{lead}</p>
            <div className={s.ctas}>
              <Button href={primary.href} arrow className={s.primary}>
                {primary.label}
              </Button>
              {secondary && (
                <Button href={secondary.href} variant="secondary" className={s.ghost}>
                  {secondary.label}
                </Button>
              )}
            </div>
          </div>
        </div>
        {all.length > 0 &&
          (v === "compare" ? (
            <Pairs entries={all} />
          ) : v === "alternatives" ? (
            <Routes entries={all} />
          ) : v === "use-cases" ? (
            <Stories entries={all} />
          ) : v === "guides" ? (
            <Contents groups={groups} />
          ) : (
            <Plays entries={all} />
          ))}
      </div>
    </section>
  );
}
