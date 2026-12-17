import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CloseProof } from "@/components/benchmarks/paid-media/CloseProof";
import { HowItRuns } from "@/components/benchmarks/paid-media/HowItRuns";
import { MonthlyAccount } from "@/components/benchmarks/paid-media/MonthlyAccount";
import { PaidMediaHero } from "@/components/benchmarks/paid-media/PaidMediaHero";
import a from "@/components/benchmarks/paid-media/account.module.css";
import h from "@/components/benchmarks/paid-media/how.module.css";
import l from "@/components/benchmarks/paid-media/lower.module.css";
import { Faq, Onward, OnwardGroups, Page, Section } from "@/components/kit/Kit";
import { archivo } from "@/components/stage3/fonts";
import { JsonLd } from "@/components/seo/blocks";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/paid-media: a benchmark page for the visual system in
 * docs/creative/VISUAL-SYSTEM.md, in place of the shared service template
 * (src/app/(site)/services/[slug]/page.tsx) for this URL only.
 *
 * This static segment takes precedence over [slug]. It has no child routes,
 * so /services/paid-media/<industry> still resolves through
 * services/[slug]/[industry], unchanged.
 *
 * The registry's engagement terms (retainer, initial term) are not shown:
 * the page makes no commercial commitment.
 *
 * Kept from the template, from the same registry entry: title, description
 * and canonical; the Service, BreadcrumbList and FAQPage JSON-LD; the FAQs,
 * word for word; /start?need=; and the links to the industry pages, the
 * related pages and the answers.
 *
 * Below the hero the page has its own shape, all of it from the same
 * client's studio: the monthly account on the paper section with the
 * argument beside it; how an engagement runs, beside the story ad's cuts on
 * the lightbox (choose a moment, the cuts it concerns are marked); the
 * questions with the onward index as their margin column; and the close,
 * back on the hero's lamp-lit table beside an approved proof.
 *
 * Restore the template for this URL by deleting this folder.
 */

const SLUG = "paid-media";

const CHANNELS = [
  { name: "Search and shopping", body: "Google Ads and Microsoft Ads, judged on new customers, not on people already searching for your name." },
  { name: "Social", body: "Meta, TikTok and LinkedIn, chosen by where your buyers spend their attention." },
];

const STEPS = [
  {
    when: "At the start",
    title: "Audit the account",
    body: "We read the structure, tracking and creative history, and check what each platform claims against your orders.",
  },
  {
    when: "Then",
    title: "Count the right sales, then test",
    body: "The platforms learn from the sales that matter: qualified leads or margin. Our designers make the ads for each round of tests, and every result is logged.",
  },
  {
    when: "Every week after",
    title: "Move the money",
    body: "Budget moves toward what holds up, and you see it in an account like the one above.",
  },
];

/** Registry titles mix title case and sentence case; the index reads in sentence case. Acronyms and brand forms stay. */
const sentence = (t: string) =>
  t
    .split(" ")
    .map((w, i) => (i === 0 ? w : w.split("-").map((p) => (/^[A-Z][a-z]+$/.test(p) ? p.toLowerCase() : p)).join("-")))
    .join(" ");

export function generateMetadata(): Metadata {
  const p = serviceBySlug(SLUG);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export default function PaidMediaServicePage() {
  const p = serviceBySlug(SLUG);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const trail = [
    { name: "Services", path: "/services" },
    { name: p.name, path },
  ];
  const start = `/start?need=${DISCIPLINE_NEED[p.discipline]}&from=${encodeURIComponent(path)}`;
  const linked = resolveRelated(p.related, path);
  const industries = [
    ...combosFor({ service: p.slug }).map((c) => ({ href: `/services/${c.service}/${c.industry}`, label: sentence(`${p.name} for ${industryBySlug(c.industry)!.name}`) })),
    ...linked.filter((e) => e.kind === "industry").map((e) => ({ href: e.path, label: sentence(`${e.title} overview`) })),
  ];
  const related = linked.filter((e) => e.kind !== "industry").map((e) => ({ href: e.path, label: sentence(e.title) }));
  const answers = answersForService(p.slug).map((a) => ({ href: `/answers/${a.slug}`, label: a.question }));

  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <JsonLd data={faqLd(p.faqs)} />

      <Page>
        <PaidMediaHero start={start} />

        <Section id="account" paper>
          <div className={a.spread}>
            <div className={a.intro}>
              <h2 id="account-title" className={a.h2}>
                Ad platforms grade <span className={a.serif}>their own homework.</span>
              </h2>
              <p className={a.body}>
                Each platform counts the sales it can claim, and one order is often claimed twice. We check every claim against your orders and steer by what is really there.
              </p>
            </div>
            <div className={a.doc}>
              <MonthlyAccount />
            </div>
            <div className={a.more}>
              <dl className={a.channels}>
                {CHANNELS.map((c) => (
                  <div key={c.name}>
                    <dt>{c.name}</dt>
                    <dd>{c.body}</dd>
                  </div>
                ))}
              </dl>
              <p className={a.honest}>We judge spend by the orders it bought, not by what a platform claims, and we show you the difference.</p>
            </div>
          </div>
        </Section>

        <section id="how" className={`${h.section} ${archivo.variable}`} aria-labelledby="how-title">
          <div className={h.wrap}>
            <HowItRuns steps={STEPS} />
          </div>
        </section>

        <section id="faq" className={l.qa} aria-labelledby="faq-title">
          <div className={l.qaWrap}>
            <div className={l.faqCol}>
              <h2 id="faq-title" className={l.h2}>
                Questions
              </h2>
              <Faq faqs={p.faqs} />
              <Onward links={[{ label: "Work out the most you can pay for a click", href: "/research/paid-search-economics-high-ticket-services" }]} />
            </div>
            <div id="more" className={l.index}>
              <h2 id="more-title" className={l.indexTitle}>
                More on paid media
              </h2>
              <OnwardGroups
                groups={[
                  { label: "By industry", links: industries },
                  { label: "Related", links: related },
                  { label: "Short answers", links: [...answers, { href: "/answers", label: "All answers" }] },
                ]}
              />
            </div>
          </div>
        </section>

        <CloseProof title="Show us the account." body="Tell us what you spend and what it has to return. You’ll hear back from someone senior, not a sales sequence." href={start} />
      </Page>
    </>
  );
}
