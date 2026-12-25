import Link from "next/link";
import { notFound } from "next/navigation";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Opening } from "@/components/optic/Opening";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { ServicePage } from "@/components/optic/ServicePage";
import { serviceTrail, startHref } from "@/components/optic/service";
import { photograph } from "@/components/optic/stills";
import { combosFor, industryBySlug, serviceBySlug } from "@/seo/registry";
import { Ribs, score } from "./Ribs";
import { Twice } from "./Twice";
import { monthFor } from "./months";
import s from "./page.module.css";

/*
 * /services/marketing-automation. A cabinet with a name on every pigeonhole;
 * one month played twice, under today's rules and under a draft (./Twice);
 * a failure told by its dates; what the work covers, set as the register a
 * team would keep of its own automations, with the line between model and
 * person; three other months as doors to the industry pages; how a change
 * is made and whom it suits.
 *
 * From the registry entry: title, description and canonical, the structured
 * data, the questions, the links and the /start?need= path (ServicePage).
 * The section anchors are the shared template's.
 */

const SLUG = "marketing-automation";

/** Two ways to think it over, kept from the page this replaces. */
const PLAN = [
  { label: "Project Architect", href: "/architect" },
  { label: "Ask a question", href: "/intelligence" },
];

const REGISTER: { title: string; text: string; owner: string }[] = [
  { title: "The CRM itself", text: "Objects, fields, stages and the rules for two records of one person, in HubSpot, Salesforce or the CRM you have.", owner: "Operations" },
  { title: "Capture and routing", text: "Forms, added detail, and rules that give every inquiry an owner by place, size or product. There is always a fallback, and the first reply is timed.", owner: "Sales" },
  { title: "Scores and stages", text: "What a good fit looks like, agreed with sales, and checked against the inquiries that went on to buy.", owner: "Sales and marketing" },
  { title: "Work a model can help with", text: "Research notes, call summaries, sorting, first drafts. Instructions, inputs and outputs are written down and versioned like code.", owner: "Whoever signs the work" },
  { title: "Checks and limits", text: "Approval before a customer sees anything, a person for the uncertain cases, rules on which data may leave, and a log.", owner: "A named person" },
  { title: "The map and the alarms", text: "Every automation with its owner and its reason, and an alert when volume drops, errors rise or inquiries stop finding a home.", owner: "Operations" },
];

const STEPS = [
  {
    title: "Map",
    text: "We list every workflow, field and handoff, and follow a few real inquiries from the first touch to the sale.",
    get: "You get the list, with the gaps and the duplicates marked.",
  },
  {
    title: "Design",
    text: "Sales and marketing agree on the words, the owners and how fast a reply should be. Then we choose what to automate and what to leave alone.",
    get: "You get the rules on one page.",
  },
  {
    title: "Build and test",
    text: "We build away from your live system where the platform allows it, try real cases and odd ones, and start in one place with the old way still standing.",
    get: "You get a replay like the one above, on your own month.",
  },
  {
    title: "Operate",
    text: "We watch the alarms, read a sample of what the models wrote, and switch off what nobody needs any more.",
    get: "You get a system your own people can run.",
  },
];

export function AutomationPage() {
  const p = serviceBySlug(SLUG);
  if (!p) notFound();
  const photo = photograph("automation-pigeonholes");
  const way = {
    title: "Every inquiry finds its person",
    lead: "Marketing automation and CRM rules that give each inquiry an owner, written so your whole team can read them.",
    trail: serviceTrail(SLUG),
    href: startHref(SLUG),
    aside: { label: "Play last month again", href: "#demo" },
  };

  return (
    <ServicePage
      slug={SLUG}
      reading={PLAN}
      close={{ title: "What happened to last month’s inquiries?", lead: "Tell us which rules you have and where inquiries go missing. We reply with what we would try first, and what we would leave alone." }}
      opening={
        photo ? (
          <Opening {...way} {...photo} measure={[11, 10]} />
        ) : (
          <FilmOpening {...way} light="morning" stage={false} className={s.opening}>
            <div className={s.month} role="img" aria-label="One month of inquiries at an invented company, drawn as bars from a line down the middle: to the left how long each one waited under today’s rules, to the right under new ones, where most of the bars are shorter.">
              <Ribs month={monthFor()} />
            </div>
          </FilmOpening>
        )
      }
    >
      <Twice />

      <Room id="problem" tight aria-labelledby="problem-title">
        <div className={o.wrap}>
          <h2 id="problem-title" className={o.headline}>
            How a month goes quiet
          </h2>
          <ol className={s.dates} role="list">
            <li>
              <b className={o.title}>The 14th</b>
              <p className={o.body}>Someone tidies a form and renames one field.</p>
            </li>
            <li>
              <b className={o.title}>The 15th</b>
              <p className={o.body}>The rule that reads that field finds nothing. It does nothing.</p>
            </li>
            <li>
              <b className={o.title}>The 30th</b>
              <p className={o.body}>Somebody asks why it has been so quiet.</p>
            </li>
          </ol>
          <p className={`${o.lede} ${s.why}`}>
            Rules pile up one campaign at a time, until nobody can say what they all do. We treat them the way engineers treat software: written down, owned, tried on real history before they change, and watched afterward.
          </p>
        </div>
      </Room>

      <Room id="included" ground="porcelain" tight aria-labelledby="included-title">
        <div className={o.wrap}>
          <h2 id="included-title" className={o.headline}>
            What the work covers
          </h2>
          <table className={s.register}>
            <thead>
              <tr>
                <th scope="col">Part</th>
                <th scope="col">What it does</th>
                <th scope="col">Who owns it with you</th>
              </tr>
            </thead>
            <tbody>
              {REGISTER.map((r) => (
                <tr key={r.title}>
                  <th scope="row" className={o.title}>
                    {r.title}
                  </th>
                  <td className={o.body}>{r.text}</td>
                  <td>{r.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className={s.line}>
            <div>
              <h3 className={o.sub}>Good work for a model</h3>
              <p className={o.body}>Reading up on a company before a call. Turning a call into notes. Sorting an inquiry by what it asks for. A first draft of the follow-up.</p>
            </div>
            <div>
              <h3 className={o.sub}>Never left to a model</h3>
              <p className={o.body}>Anything a customer will read. Who gets a refund, a discount or an apology. A record that other people rely on. A case it was not sure about.</p>
            </div>
            <div>
              <h3 className={o.sub}>What we watch</h3>
              <p className={o.body}>{p.measures.map((m) => m.replace(/^AI /, "Model ")).join(". ")}.</p>
            </div>
            <p className={o.body}>
              A model can draft. A person signs. Each step has a fixed input, a fixed kind of output and a log.{" "}
              <Link href="/services/ai-automation" className={o.link}>
                See how we set the line between the two
              </Link>
              .
            </p>
          </div>
        </div>
      </Room>

      <Room tight aria-labelledby="months-title">
        <div className={`${o.wrap} ${s.top}`}>
          <h2 id="months-title" className={o.headline}>
            Three other months
          </h2>
          <p className={o.body}>Drawn from the same replay: today’s rules to the left, a draft to the right. All three businesses are invented.</p>
        </div>
        <ul className={`${o.wrap} ${s.months}`} role="list">
          {combosFor({ service: SLUG }).map((c) => {
            const month = monthFor(c.industry);
            const [a, b] = score(month);
            return (
              <li key={c.industry}>
                <Link href={`/services/${c.service}/${c.industry}`}>
                  <Ribs month={month} />
                  <b className={o.title}>{industryBySlug(c.industry)!.name}</b>
                  <span>{month.business}, an example</span>
                  <span>
                    {a} of {month.rows.length} {month.noun[1]} went right. In the draft, {b}.
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Room>

      <Room id="process" ground="porcelain" tight aria-labelledby="process-title">
        <div className={o.wrap}>
          <h2 id="process-title" className={o.headline}>
            How a change is made
          </h2>
          <ol className={s.steps} role="list">
            {STEPS.map((x) => (
              <li key={x.title}>
                <h3 className={o.title}>{x.title}</h3>
                <p className={o.body}>{x.text}</p>
                <p>{x.get}</p>
              </li>
            ))}
          </ol>
          <div className={s.fit} id="fit">
            <div>
              <h2 id="fit-title" className={o.sub}>
                A good fit
              </h2>
              <ul role="list">
                {p.fit.for.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={o.sub}>Not the right fit</h3>
              <ul role="list">
                {p.fit.notFor.map((x) => (
                  <li key={x}>{x}</li>
                ))}
                <li>
                  Still comparing? Read{" "}
                  <Link href="/guides/how-to-choose-a-marketing-agency" className={o.link}>
                    how to choose the right partner
                  </Link>
                  .
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Room>
    </ServicePage>
  );
}
