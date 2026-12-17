import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MonthlyAccount } from "@/components/benchmarks/paid-media/MonthlyAccount";
import { PaidMediaHero } from "@/components/benchmarks/paid-media/PaidMediaHero";
import a from "@/components/benchmarks/paid-media/account.module.css";
import { Close, Faq, Onward, OnwardGroups, Page, Section, Steps } from "@/components/kit/Kit";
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
 * Below the hero the page has its own shape: the argument on the paper
 * section beside the monthly account it produces, then how an engagement
 * runs, the questions and the onward index.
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
    title: "Fix the signal, then test",
    body: "We send the platforms the conversions that matter: qualified leads or margin. Our designers make the ads for each round of tests, and every result is logged.",
  },
  {
    when: "Every week after",
    title: "Move the money",
    body: "Budget moves toward what holds up. You get pacing every week and, each month, an account like the one above.",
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
              <p className={a.honest}>We won’t write a return on ad spend into a contract. We will show you, every month, what the spend bought.</p>
            </div>
          </div>
        </Section>

        <Section id="how" title="How it runs">
          <Steps items={STEPS} />
        </Section>

        <Section id="faq" title="Questions">
          <Faq faqs={p.faqs} />
          <Onward links={[{ label: "Work out the most you can pay for a click", href: "/research/paid-search-economics-high-ticket-services" }]} />
        </Section>

        <Section id="more" title="More on paid media">
          <OnwardGroups
            groups={[
              { label: "By industry", links: industries },
              { label: "Related", links: related },
              { label: "Short answers", links: [...answers, { href: "/answers", label: "All answers" }] },
            ]}
          />
        </Section>

        <Close title="Show us the account." body="Tell us what you spend and what it has to return. You’ll hear back from someone senior, not a sales sequence." href={start} />
      </Page>
    </>
  );
}
