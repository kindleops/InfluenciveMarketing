import Link from "next/link";
import { notFound } from "next/navigation";
import { startHref } from "@/components/bench/eng/ServiceBench";
import lower from "@/components/bench/eng/lower.module.css";
import { Index, Queries } from "@/components/bench/seo/Lower";
import seoLower from "@/components/bench/seo/lower.module.css";
import { RouteHero } from "@/components/heroes/RouteHero";
import { SERVICE_HERO } from "@/components/heroes/registry";
import { CloseLight, Page } from "@/components/kit/Kit";
import pm from "@/components/premium/premium.module.css";
import { JsonLd } from "@/components/seo/blocks";
import { Button } from "@/components/ui/Button";
import { WORK_KIND, workForService, workName } from "@/content/work";
import { ACCENT_TONE, DISCIPLINE_ACCENT, DISCIPLINE_NAME } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import env from "../../material/environments.module.css";
import { Ribs, score } from "./Ribs";
import { Twice } from "./Twice";
import { monthFor } from "./months";
import s from "./page.module.css";

/*
 * /services/marketing-automation. The hero, a failure told by its dates, one
 * month played twice (./Twice), what the work covers set as the register a
 * team would keep of its own automations, where a model helps and where a
 * person decides, three other months as doors to the industry pages, how a
 * change is made, who it is for, and the lower run the service pages share.
 *
 * From the registry entry: title, description and canonical; the Service,
 * BreadcrumbList and FAQPage JSON-LD; the hero's words; the FAQs word for
 * word; related pages, answers, own work and the industry pages; the
 * /start?need= path. The section anchors are the shared template's.
 */

const SLUG = "marketing-automation";

const REGISTER: { title: string; text: string; owner: string }[] = [
  { title: "The CRM itself", text: "Objects, fields, stages and the rules for two records of one person, in HubSpot, Salesforce or the CRM you have.", owner: "Operations" },
  { title: "Capture and routing", text: "Forms, added detail, and rules that give every inquiry an owner by place, size or product. There is always a fallback, and the first reply is timed.", owner: "Sales" },
  { title: "Scores and stages", text: "What a good fit looks like, agreed with sales, and checked against the inquiries that went on to buy.", owner: "Sales and marketing" },
  { title: "Work a model can help with", text: "Research notes, call summaries, sorting, first drafts. Instructions, inputs and outputs are written down and versioned like code.", owner: "Whoever signs the work" },
  { title: "Checks and limits", text: "Approval before a customer sees anything, a person for the uncertain cases, rules on which data may leave, and a log.", owner: "A named person" },
  { title: "The map and the alarms", text: "Every automation with its owner and its reason, and an alert when volume drops, errors rise or inquiries stop finding a home.", owner: "Operations" },
];

export function AutomationPage() {
  const p = serviceBySlug(SLUG);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const trail = [
    { name: "Services", path: "/services" },
    { name: p.name, path },
  ];
  const start = startHref(SLUG);
  const combos = combosFor({ service: SLUG });
  const industries = combos.map((c) => ({ label: industryBySlug(c.industry)!.name, href: `/services/${c.service}/${c.industry}` }));
  const related = resolveRelated(p.related, path).map((e) => ({ label: e.title, href: e.path }));
  const seen = new Set(related.map((r) => r.href));
  const answers = answersForService(SLUG)
    .map((a) => ({ label: a.question, href: `/answers/${a.slug}` }))
    .filter((a) => !seen.has(a.href));
  const work = workForService(SLUG).map((w) => ({ label: `${workName(w)} (${WORK_KIND[w.kind].label.toLowerCase()})`, href: `/work/${w.slug}` }));

  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <JsonLd data={faqLd(p.faqs)} />
      <RouteHero
        id={SERVICE_HERO[SLUG]!}
        data={{
          crumbs: trail,
          eyebrow: `${p.hero.eyebrow} · ${DISCIPLINE_NAME[p.discipline]}`,
          title: [p.hero.title[0], p.hero.title[1]],
          lead: p.hero.lead,
          primary: { label: "Start a project", href: start },
          secondary: { label: "What’s included", href: "#included" },
          facts: [
            { label: "Engagement", value: p.engagement.model },
            { label: "Timeframe", value: p.engagement.duration },
          ],
          tone: ACCENT_TONE[DISCIPLINE_ACCENT[p.discipline]],
          name: p.name,
        }}
      />
      <Page>
        <section className={s.problem} id="problem" aria-labelledby="problem-title">
          <div className={lower.wrap}>
            <h2 id="problem-title">{p.problem.heading}</h2>
            <ol className={s.dates}>
              <li>
                <b>The 14th</b>
                <p>Someone tidies a form and renames one field.</p>
              </li>
              <li>
                <b>The 15th</b>
                <p>The rule that reads that field finds nothing. It does nothing.</p>
              </li>
              <li>
                <b>The 30th</b>
                <p>Somebody asks why it has been so quiet.</p>
              </li>
            </ol>
            <p className={s.why}>
              Rules pile up one campaign at a time, until nobody can say what they all do. We treat them the way engineers treat software: written down, owned, tried on real history before they change, and watched afterward.
            </p>
          </div>
        </section>

        <Twice />

        <section className={s.register} id="included" aria-labelledby="included-title">
          <div className={lower.wrap}>
            <div className={s.registerHead}>
              <h2 id="included-title">What’s included</h2>
              <p>Set out the way we leave it with you: every part has a purpose and a person.</p>
            </div>
            <table>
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
                    <th scope="row">{r.title}</th>
                    <td>{r.text}</td>
                    <td>{r.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.watch}>
              <b>What we watch.</b> {p.measures.map((m) => m.replace(/^AI /, "Model ")).join(". ")}.
            </p>
          </div>
        </section>

        <section className={`${env.dusk} ${s.model}`} aria-labelledby="model-title">
          <div className={lower.wrap}>
            <h2 id="model-title">
              A model can draft. <span>A person signs.</span>
            </h2>
            <div>
              <h3>Good work for a model</h3>
              <p>Reading up on a company before a call. Turning a call into notes. Sorting an inquiry by what it asks for. A first draft of the follow-up.</p>
            </div>
            <div>
              <h3>Never left to a model</h3>
              <p>Anything a customer will read. Who gets a refund, a discount or an apology. A record that other people rely on. A case it was not sure about.</p>
            </div>
            <p>
              Each of these steps has a fixed input, a fixed kind of output and a log. <Link href="/services/ai-automation">See how we set the line between the two</Link>.
            </p>
          </div>
        </section>

        <section className={s.months} aria-labelledby="months-title">
          <div className={lower.wrap}>
            <h2 id="months-title">Three other months</h2>
            <p>Drawn from the same replay: today’s rules to the left, a draft to the right. All three businesses are invented.</p>
          </div>
          <ul role="list">
            {combos.map((c) => {
              const month = monthFor(c.industry);
              const [a, b] = score(month);
              return (
                <li key={c.industry}>
                  <Link href={`/services/${c.service}/${c.industry}`}>
                    <Ribs month={month} className={s.ribs} />
                    <b>{industryBySlug(c.industry)!.name}</b>
                    <span>{month.business}, an example</span>
                    <span>
                      {a} of {month.rows.length} {month.noun[1]} went right. In the draft, {b}.
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={s.process} id="process" aria-labelledby="process-title">
          <div className={lower.wrap}>
            <h2 id="process-title">How a change is made</h2>
            <ol>
              <li>
                <h3>Map</h3>
                <p>We list every workflow, field and handoff, and follow a few real inquiries from the first touch to the sale.</p>
                <p>You get the list, with the gaps and the duplicates marked.</p>
              </li>
              <li>
                <h3>Design</h3>
                <p>Sales and marketing agree the words, the owners and how fast a reply should be. Then we choose what to automate and what to leave alone.</p>
                <p>You get the rules on one page.</p>
              </li>
              <li>
                <h3>Build and test</h3>
                <p>We build away from your live system where the platform allows it, try real cases and odd ones, and start in one place with the old way still standing.</p>
                <p>You get a replay like the one above, on your own month.</p>
              </li>
              <li>
                <h3>Operate</h3>
                <p>We watch the alarms, read a sample of what the models wrote, and switch off what nobody needs any more.</p>
                <p>You get a system your own people can run.</p>
              </li>
            </ol>
          </div>
        </section>

        <section className={s.fit} id="fit" aria-labelledby="fit-title">
          <div className={lower.wrap}>
            <h2 id="fit-title">Who it is for</h2>
            <div>
              <h3>A good fit</h3>
              <ul role="list">
                {p.fit.for.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Not the right fit</h3>
              <ul role="list">
                {p.fit.notFor.map((x) => (
                  <li key={x}>{x}</li>
                ))}
                <li>
                  Still comparing? Read <Link href="/guides/how-to-choose-a-marketing-agency">how to choose the right partner</Link>.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className={seoLower.faq} id="faq" aria-labelledby="faq-title">
          <div className={`${seoLower.wrap} ${seoLower.faqGrid}`}>
            <h2 id="faq-title" className={seoLower.faqTitle}>
              Questions
            </h2>
            <Queries faqs={p.faqs} ask={start} />
          </div>
        </section>

        <Index
          id="related"
          title="Keep reading"
          groups={[
            { label: "By industry", links: industries },
            { label: "Our work", links: work },
            { label: "Related", links: [...related, { label: "All services", href: "/services" }] },
            { label: "Answers", links: [...answers, { label: "All answers", href: "/answers" }] },
            {
              label: "Plan it",
              links: [
                { label: "Project Architect", href: "/architect" },
                { label: "Ask a question", href: "/intelligence" },
              ],
            },
          ]}
        />

        <section className={lower.close} aria-labelledby="close-title" data-page-close="" data-light="matte">
          <CloseLight />
          <div className={`${lower.wrap} ${lower.closeGrid}`}>
            <div>
              <h2 id="close-title" className={`${lower.title} ${pm.ink}`}>
                What happened to last month’s inquiries?
              </h2>
              <p className={lower.closeLead}>Tell us which rules you have and where inquiries go missing. We reply with what we would try first, and what we would leave alone.</p>
            </div>
            <Button href={start} size="lg" arrow>
              Start a project
            </Button>
          </div>
        </section>
      </Page>
    </>
  );
}
