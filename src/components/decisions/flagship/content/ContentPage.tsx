import Link from "next/link";
import { notFound } from "next/navigation";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Opening } from "@/components/optic/Opening";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import c from "@/components/optic/controls.module.css";
import { ServicePage } from "@/components/optic/ServicePage";
import { serviceTrail, startHref } from "@/components/optic/service";
import { photograph } from "@/components/optic/stills";
import { serviceBySlug } from "@/seo/registry";
import { Content } from "./Content";
import { Proof } from "./Proof";
import s from "./contentpage.module.css";
import { keepWhole } from "@/components/optic/whole";

/*
 * /services/content-marketing. The page's own article, photographed on heavy
 * paper under an editor's pencil; the same article to edit (./Content); one
 * headline under six names; what a piece asks of the expert; what the work
 * covers, each part with a line from the example; and how each kind of piece
 * is judged. The serif sets the articles and nothing else.
 *
 * From the registry entry: title, description and canonical, the structured
 * data, the questions, the links and the /start?need= path (ServicePage).
 * The section anchors are the shared template's.
 */

const SLUG = "content-marketing";

/** Two ways to think it over, kept from the page this replaces. */
const PLAN = [
  { label: "Project Architect", href: "/architect" },
  { label: "Ask a question", href: "/intelligence" },
];

/** One title, as a whole category publishes it. The last could only come from one of them. */
const SHELF: [string, string][] = [
  ["The ultimate guide to roof maintenance", "Ashgrove Roofing"],
  ["Roof maintenance: the ultimate guide", "Penloft Roofing"],
  ["Your complete guide to roof maintenance", "Marrowby Roofs"],
  ["Roof maintenance 101: a complete guide", "Fenwold Exteriors"],
  ["The only roof maintenance guide you need", "Saltbeck Roofing"],
];

const CONTENTS: { title: string; text: string; piece: string; from: string }[] = [
  {
    title: "What to say",
    text: "Editorial strategy. Who you write for, the positions you want to own, and a plan that balances search, point of view and material for sales.",
    piece: "Find out what is under the roof before you price a new one.",
    from: "A position",
  },
  {
    title: "Getting it out of your experts",
    text: "Short, prepared interviews, recorded and turned into drafts. Your experts check that it is right. They never have to write it.",
    piece: "When do you tell somebody not to replace it?",
    from: "A question",
  },
  {
    title: "Writing and editing",
    text: "Writers who can follow a technical conversation, and editors who cut what does not earn its place. Every claim has something behind it.",
    piece: "Half the roofs we see could have waited. Who counted?",
    from: "An editor’s mark",
  },
  {
    title: "More than a blog",
    text: "Guides, analysis of your own data, newsletters, webinars, video and pages for sales. We choose by where your buyers learn.",
    piece: "What we found under forty flat roofs",
    from: "An analysis of a company’s own records",
  },
  {
    title: "Getting it read",
    text: "A plan for each piece: email, social, communities, partners, paid promotion and sales. Each one gets a version made for it.",
    piece: "Rain is forecast, so here is a job for the day after.",
    from: "The newsletter version",
  },
  {
    title: "Knowing what it did",
    text: "Reading connected to your CRM, so you can see which pieces turn up in open deals and closed ones. That is influence. We never call it proof.",
    piece: "Read by three accounts with an open quote.",
    from: "A line from a report",
  },
];

/* Weeks 0 to 4 of one piece: [who, from, to, what]. */
const WEEKS: { who: "you" | "us"; from: number; to: number; what: string }[] = [
  { who: "us", from: 0, to: 22, what: "Search data, sales calls, questions prepared" },
  { who: "you", from: 23, to: 25, what: "One short interview" },
  { who: "us", from: 26, to: 52, what: "Draft and edit" },
  { who: "you", from: 53, to: 55, what: "A read, for accuracy" },
  { who: "us", from: 56, to: 76, what: "Design, and the other versions" },
  { who: "us", from: 78, to: 100, what: "Out, measured, and refreshed when it ages" },
];

const JUDGED: [string, string][] = [
  ["A guide people search for", "Organic clicks, by topic"],
  ["A newsletter", "Subscribers, and how many come back"],
  ["A page for sales", "How often it is used in a live deal"],
  ["A point of view", "Whether the companies you want to reach are reading it, and how far"],
  ["All of it together", "The pipeline and revenue it had a part in"],
];

export function ContentPage() {
  const p = serviceBySlug(SLUG);
  if (!p) notFound();
  const photo = photograph("content-manuscript");
  const way = {
    title: "What your experts know, written for buyers",
    lead: "Content marketing from short interviews with your own people, placed where buyers read and measured against the pipeline it influences.",
    trail: serviceTrail(SLUG),
    href: startHref(SLUG),
    aside: { label: "Edit an article", href: "#manuscript" },
  };

  return (
    <ServicePage
      slug={SLUG}
      reading={PLAN}
      asks="porcelain"
      close={{ title: "Start with the question buyers ask most", lead: "Send us the question your sales team answers most often. We reply with who we would interview and what we would ask them.", sun: 40 }}
      opening={
        photo ? (
          <Opening {...way} {...photo} long className={s.way} />
        ) : (
          <FilmOpening {...way} light="morning" stage={false} className={s.opening}>
            <Proof />
          </FilmOpening>
        )
      }
    >
      <Content ground="void" />

      <Room id="problem" tight ground="porcelain" aria-labelledby="problem-title">
        <div className={o.wrap}>
          <div className={s.top}>
            <h2 id="problem-title" className={o.headline}>
              More content rarely fixes a content problem
            </h2>
            <div className={s.essay}>
              <p className={o.body}>Most programs publish steadily. Each piece is competent, and it could have come from anyone in the category. Traffic goes up a little. Sales never mentions it.</p>
              <p className={o.body}>Two things are usually missing. Nothing in the piece comes from your own people, and nobody planned how it would reach a reader. We start with what your experts know, and we plan where each piece is going before it is written.</p>
            </div>
          </div>
          <ul className={s.shelf} role="list" aria-label="Example headlines from invented companies">
            {SHELF.map(([title, by]) => (
              <li key={by}>
                <b>{title}</b>
                <span>{by}</span>
              </li>
            ))}
            <li data-own="">
              <b>{keepWhole("We cut into a nine-year-old roof and wrung water out of it")}</b>
              <span>Tarrowby Roofing</span>
            </li>
          </ul>
        </div>
      </Room>

      <Room id="process" tight aria-labelledby="process-title">
        <div className={o.wrap}>
          <h2 id="process-title" className={`${o.headline} ${s.asked}`}>
            What one piece asks of your expert
          </h2>
          <ol className={s.lanes} role="list" aria-label="One piece, start to finish">
            {WEEKS.map((w) => (
              <li key={w.what} data-who={w.who} style={{ gridColumn: `${w.from + 1} / ${w.to + 1}` }}>
                <span className={s.bar} />
                <p>
                  <b>{w.who === "you" ? "Your expert" : "Us"}</b> <span>{w.what}</span>
                </p>
              </li>
            ))}
          </ol>
          <div className={s.columns}>
            <p className={o.body}>Before the first piece we read what you have already published, look at the search data and listen to recorded sales calls. The question a buyer asks twice is usually the first article.</p>
            <p className={o.body}>Then we agree on the themes, the formats and the pace, and how each kind of piece will be judged. Turnaround is planned around your experts’ calendars.</p>
            <p className={o.body}>Every month we report on reading and on pipeline, and we refresh, merge or retire what is no longer doing its job.</p>
          </div>
        </div>
      </Room>

      <Room id="included" tight ground="porcelain" aria-labelledby="included-title">
        <div className={o.wrap}>
          <h2 id="included-title" className={o.headline}>
            What we plan, write and keep current
          </h2>
          <ul className={s.entries} role="list">
            {CONTENTS.map((e) => (
              <li key={e.title}>
                <h3 className={o.title}>{e.title}</h3>
                <p className={o.body}>{e.text}</p>
                <blockquote>
                  <p>{e.piece}</p>
                  <footer>{e.from}</footer>
                </blockquote>
              </li>
            ))}
          </ul>
          <p className={`${o.fine} ${s.note}`}>The lines in the serif are examples for the invented roofing firm.</p>
        </div>
      </Room>

      <Room id="measures" tight aria-labelledby="measures-title">
        <div className={`${o.wrap} ${s.judged}`}>
          <h2 id="measures-title" className={o.headline}>
            How each kind of piece is judged
          </h2>
          <table className={`${c.table} ${s.tests}`}>
            <thead className="sr-only">
              <tr>
                <th scope="col">
                  <span>The piece</span>
                </th>
                <th scope="col">
                  <span>What we look at</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {JUDGED.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={`${o.wrap} ${s.fit}`} id="fit">
          <div>
            <h2 id="fit-title" className={o.title}>
              It suits you if
            </h2>
            <ul role="list">
              <li>Your buyers take a long time to decide.</li>
              <li>Your people know things that are not yet public.</li>
              <li>You can lend us an expert for a short interview, regularly.</li>
              <li>You are ready to connect what people read to your CRM.</li>
            </ul>
          </div>
          <div>
            <h3 className={o.title}>It does not if</h3>
            <ul role="list">
              <li>You want a high volume of general posts for search.</li>
              <li>You would rather not publish an opinion.</li>
              <li>It has to pay for itself within a quarter.</li>
              <li id="related">
                You are still comparing. Read{" "}
                <Link href="/guides/how-to-choose-a-marketing-agency" className={o.link}>
                  how to choose the right partner
                </Link>
                .
              </li>
            </ul>
          </div>
          <dl>
            {(
              [
                ["Engagement", p.engagement.model],
                ["Timeframe", p.engagement.duration],
                ["Skills involved", p.engagement.team],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Room>
    </ServicePage>
  );
}
