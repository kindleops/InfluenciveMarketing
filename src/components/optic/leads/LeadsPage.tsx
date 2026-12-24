import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { Close, Crumbs, Onward, Optic, Questions, Room } from "../Optic";
import o from "../optic.module.css";
import { Counts } from "./Counts";
import { Evening } from "./Evening";
import { Handoff } from "./Handoff";
import evening from "./evening.module.css";
import h from "./handoff.module.css";
import s from "./leads.module.css";

/*
 * /solutions/lead-generation.
 *
 *   1. The film: a buyer's question, typed once. The form, the record, the
 *      message and the calendar change around it; it never moves.
 *   2. The instrument: twelve more inquiries, two people who can call, and
 *      the rule sales and marketing have to agree on.
 *   3. The plan, whole: each complaint beside the step that ends it, and
 *      beside both of them what the step did for the question in the film.
 *   4. The questions, where to go next, the close.
 */
const p = published.solutions.find((s) => s.slug === "lead-generation")!;
const path = `/solutions/${p.slug}`;
const start = `/start?from=${path}`;
export const lead = { p, path };

/* The source is typed with straight quotes and long dashes; the page is set with curly ones and commas. */
const set = (t: string) => t.replace(/'/g, "’").replace(/ — /g, ", ");
/* The same, for a narrow column: a compound such as closed-won is never broken at its hyphen. */
const whole = (t: string) =>
  set(t)
    .split(/(\S+-\S+)/)
    .map((w, i) =>
      i % 2 ? (
        <span key={i} className={s.whole}>
          {w}
        </span>
      ) : (
        w
      ),
    );

/** Which of the seven signs each step of the plan puts an end to. */
const ENDS = [[0, 6], [3], [5], [4], [1, 2]];

/* The same question again, with one line on it for every step: what the step did for it. It agrees with the film and with the twelve. */
const RECORD = [
  ["Haldmoor counts.", "It has 420 people, and its Head of People is asking."],
  ["One minute", "after it was asked, the question was with the account executive for Ohio."],
  ["On Tuesday", "it was researching accrual, and found Cindral’s guide."],
  ["Haldmoor was ready.", "The courier with 160 people gets a guide now, and a call when it passes 200."],
  ["Wednesday’s demo", "is on the report, beside the guide that started it."],
];

/* What the work leaves behind. The entry’s own paragraph opens on a flow of inquiries, which nobody can hand over. */
const OUTCOME = "Marketing and sales work from one set of definitions, which ends most of the arguments about lead quality.";

const related = resolveRelated(p.related, path);
const links = (kinds: string[]) => related.filter((e) => kinds.includes(e.kind)).map((e) => ({ label: e.title, href: e.path }));
const onward = [
  { label: "Other solutions", links: published.solutions.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.name, href: `/solutions/${x.slug}` })) },
  { label: "Services", links: links(["service"]) },
  { label: "Industries", links: links(["industry"]) },
  { label: "To read", links: links(["guide", "playbook", "research"]) },
];

export function LeadsPage() {
  const trail = [
    { name: "Home", path: "/" },
    { name: "Solutions", path: "/solutions" },
    { name: p.name, path },
  ];
  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd(trail)} />
      <JsonLd data={faqLd(p.faqs)} />
      <Optic>
        <Room ground="sky" bleed className={h.opening} aria-labelledby="page-title">
          <Handoff>
            <div className={o.wrap}>
              <Crumbs trail={trail} />
              <div className={h.head}>
                {/* One line on a wide screen, as long as the page; two, three or four on the way down to a phone. */}
                <h1 id="page-title" className={`${o.display} ${h.title}`}>
                  <span>
                    <span>B2B lead</span> <span>generation,</span>
                  </span>{" "}
                  <span>
                    <span>all the way to</span> <span>the sales call</span>
                  </span>
                </h1>
                <p className={`${o.lede} ${h.lead}`}>{set(p.hero.lead)}</p>
                <div className={`${o.actions} ${h.go}`}>
                  <Button href={start} size="lg" arrow>
                    Start a project
                  </Button>
                  <a href="#plan" className={o.link}>
                    See the plan
                  </a>
                </div>
              </div>
            </div>
          </Handoff>
        </Room>
        <Room tight aria-labelledby="counts-title">
          <Counts>
            <h2 id="counts-title" className={o.title}>
              Twelve more are waiting, and two people can call
            </h2>
            <p className={o.body}>It is 9:30 at Cindral, and sales and marketing have to agree on who counts.</p>
          </Counts>
        </Room>
        <Room id="plan" ground="porcelain" className={s.plan} aria-labelledby="plan-title">
          <div className={o.wrap}>
            <div className={s.table}>
              <i className={s.sheet} aria-hidden="true" />
              <h2 id="plan-title" className={`${o.headline} ${s.title}`}>
                <span>What goes wrong,</span> <span>and what we do about it</span>
              </h2>
              <div className={s.asked}>
                <p className={s.who}>
                  <b>Head of People</b> <span>Haldmoor Freight</span>
                </p>
                <p className={s.question}>
                  <span>We run three shift patterns.</span> <span>Can accrual differ by site?</span>
                </p>
              </div>
              <ol className={s.steps} role="list">
                {p.plan.map((step, i) => (
                  <li key={step.title}>
                    <div className={s.wrong}>
                      {ENDS[i].map((n) => (
                        <p key={n}>{whole(p.signs[n])}</p>
                      ))}
                    </div>
                    <div className={s.right}>
                      <h3 className={o.title}>{set(step.title)}</h3>
                      <p className={o.body}>{whole(step.detail)}</p>
                    </div>
                    <p className={s.entry}>
                      <b>{RECORD[i][0]}</b>
                      {` ${RECORD[i][1]}`}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div id="deliverables" className={s.end}>
              <div>
                <h2 className={o.title}>What you have at the end</h2>
                <p className={o.body}>{OUTCOME}</p>
              </div>
              {[
                { title: "What we hand over", items: p.deliverables },
                { title: "What we measure", items: p.measures },
              ].map((l) => (
                <div key={l.title} className={s.list}>
                  <h3>{l.title}</h3>
                  <ul role="list">
                    {l.items.map((x) => (
                      <li key={x}>{whole(x)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Room>
        <Room id="faq" aria-labelledby="faq-title">
          <Questions faqs={p.faqs} />
        </Room>
        <Room id="more" tight className={s.more} aria-labelledby="more-title" style={{ paddingTop: 0 }}>
          <Onward groups={onward} />
        </Room>
        <div className={evening.last}>
          <Close title="Tell us why sales refused the last ten leads" lead="The reasons are enough, without names. They usually show where to start." href={start} sun={84} object={<Evening />} />
        </div>
      </Optic>
    </>
  );
}
