import Link from "next/link";
import { notFound } from "next/navigation";
import { Scope } from "@/components/bench/eng/Scope";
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
import { BrandStudio } from "./BrandStudio";
import s from "./page.module.css";

/*
 * /services/branding. The hero (the Norrow Line specimen sheet), then the
 * argument in three short paragraphs, the studio table (./Studio: three
 * identities created and applied), what the work covers, the four steps as
 * one sentence each, who it is and is not for, and the lower run the other
 * service pages share: the questions, the onward index, the close.
 *
 * From the registry entry: title, description and canonical; the Service,
 * BreadcrumbList and FAQPage JSON-LD; the hero's words; the FAQs word for
 * word; related pages, answers, own work and the industry pages; the
 * /start?need= path. The section anchors are the shared template's.
 */

const SLUG = "branding";

export function BrandingPage() {
  const p = serviceBySlug(SLUG);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const trail = [
    { name: "Services", path: "/services" },
    { name: p.name, path },
  ];
  const start = startHref(SLUG);
  const industries = combosFor({ service: SLUG }).map((c) => ({ label: industryBySlug(c.industry)!.name, href: `/services/${c.service}/${c.industry}` }));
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
            <div className={s.argument}>
              <p>Most rebrands start with what shows: a logo, a palette, a typeface. Everyone agrees it looks better. Within months the sales deck, the website and the product look like three companies again, because what the company says about itself never changed.</p>
              <p>An identity needs something to express. So the first decisions are in words: who the company is for, what it does better than the alternatives buyers are weighing, and what it is willing not to be.</p>
              <p>Then it has to survive use. A PDF cannot answer every question, so teams improvise and the brand wears away one exception at a time. We build it as a system of tokens, templates and worked examples, inside the tools people already use.</p>
            </div>
          </div>
        </section>

        <BrandStudio />

        <section className={lower.scope} id="included" aria-labelledby="included-title" data-light="silver" data-light-at="left">
          <div className={lower.wrap}>
            <div className={lower.scopeHead}>
              <h2 id="included-title" className={lower.title}>
                What’s included
              </h2>
              <p className={lower.scopeLead}>The table above is the visible half. This is the whole of it, and all of it is yours to use and extend.</p>
            </div>
            <Scope
              ground="cool"
              areas={[
                { title: "Brand strategy", text: "Research with customers, prospects and leadership, to settle who the brand is for and what it has to do for the business.", items: ["Interviews", "Audience", "Role of the brand"] },
                { title: "Positioning", text: "The category you compete in, what buyers compare you with, and why they should choose you, checked against how customers describe that choice.", items: ["Category", "Alternatives", "The trade-off"] },
                { title: "Naming support", text: "Criteria, candidates and preliminary screening. Your counsel clears the trademark before any name is adopted.", items: ["Criteria", "Candidates", "First screening"] },
                { title: "Visual identity", text: "Designed to work at every size and inside digital products, as well as on a slide.", items: ["Logo", "Type", "Color", "Imagery", "Icons", "Motion"] },
                { title: "Messaging framework", text: "Value propositions by audience, and a voice with examples of what to write and what to avoid, so anyone on the team can use it.", items: ["Key messages", "Proof", "Voice"] },
                { title: "Living guidelines", text: "Published as a site or inside your design tools, with a named owner and a way to extend them.", items: ["Templates", "Design tokens", "Worked examples"] },
              ]}
            />
          </div>
        </section>

        <section className={s.process} id="process" aria-labelledby="process-title">
          <div className={lower.wrap}>
            <h2 id="process-title" className={lower.title}>
              In this order
            </h2>
            <ol className={s.steps}>
              <li>
                <h3>Listen</h3>
                <p>We interview customers, lost prospects, sales and leadership, and look for the gap between how you describe yourselves and how buyers describe you.</p>
              </li>
              <li>
                <h3>Decide</h3>
                <p>We write the position with your leaders in the room. This is where you commit to what the brand will leave out.</p>
              </li>
              <li>
                <h3>Express</h3>
                <p>Words and design are developed together, in rounds, on real materials: a homepage, a sales deck, a product screen.</p>
              </li>
              <li>
                <h3>Roll out</h3>
                <p>Guidelines, templates and tokens are built, your team is trained, and the most visible things change first.</p>
              </li>
            </ol>
          </div>
        </section>

        <section className={s.fit} id="fit" aria-labelledby="fit-title">
          <div className={`${lower.wrap} ${s.fitGrid}`}>
            <h2 id="fit-title" className={lower.title}>
              Who it is for
            </h2>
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
                What is your sentence?
              </h2>
              <p className={lower.closeLead}>Tell us what the company stands for today, even roughly. We reply with what we would test first.</p>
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
