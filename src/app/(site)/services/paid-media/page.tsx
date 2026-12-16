import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PaidMediaHero } from "@/components/benchmarks/paid-media/PaidMediaHero";
import page from "@/components/benchmarks/paid-media/page.module.css";
import { Close, Faq, Onward, Outcomes, Page, Section, Steps } from "@/components/kit/Kit";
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
 * Kept from the template, from the same registry entry: title, description
 * and canonical; the Service, BreadcrumbList and FAQPage JSON-LD; the FAQs,
 * word for word; /start?need=; and the links to the industry pages, the
 * related pages and the answers.
 *
 * Restore the template for this URL by deleting this folder.
 */

const SLUG = "paid-media";

const OUTCOMES = [
  {
    title: "Ads people stop for",
    body: "A standing supply of concepts, hooks and formats, made by our designers or briefed to your team, so a fresh ad is ready before the current one tires.",
  },
  {
    title: "Spend you can trace",
    body: "What the platforms claim is checked against your CRM or order data. The number you steer by is revenue you can find in your own books.",
  },
  {
    title: "Tests that build on each other",
    body: "Every round starts with a written guess and ends in a shared log. The next test starts from what the last one settled, not from a hunch.",
  },
];

const STEPS = [
  {
    when: "At the start",
    title: "Audit the account",
    body: "We read the structure, tracking and creative history, then reconcile platform conversions against your CRM so everyone knows how far the numbers disagree.",
  },
  {
    when: "First quarter",
    title: "Fix the signal, then test",
    body: "Platforms are sent the conversions that matter, qualified leads or margin. Creative and audience tests run in planned rounds, with holdouts where volume allows.",
  },
  {
    when: "Every week after",
    title: "Move the money",
    body: "Budget shifts toward what holds up under testing. You get pacing weekly and, each month, a plain account of what the spend bought.",
  },
];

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
    ...combosFor({ service: p.slug }).map((c) => ({ href: `/services/${c.service}/${c.industry}`, label: `${p.name} for ${industryBySlug(c.industry)!.name}` })),
    ...linked.filter((e) => e.kind === "industry").map((e) => ({ href: e.path, label: `${e.title} overview` })),
  ];
  const related = linked.filter((e) => e.kind !== "industry").map((e) => ({ href: e.path, label: e.title }));
  const answers = answersForService(p.slug).map((a) => ({ href: `/answers/${a.slug}`, label: a.question }));

  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <JsonLd data={faqLd(p.faqs)} />

      <Page>
        {/* No breadcrumb row in the design; the trail stays for assistive technology and appears when focused. */}
        <nav aria-label="Breadcrumb" className={page.trail}>
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/services">Services</Link>
            </li>
            <li aria-current="page">{p.name}</li>
          </ol>
        </nav>

        <PaidMediaHero start={start} />

        <Section id="outcomes" title="What you get">
          <Outcomes items={OUTCOMES} />
        </Section>

        <Section id="how" title="How it runs" paper lead={`${p.engagement.model}. ${p.engagement.duration}.`}>
          <Steps items={STEPS} />
        </Section>

        <Section id="faq" title="Questions">
          <Faq faqs={p.faqs} />
        </Section>

        <Section id="more" title="Keep reading">
          <div className={page.groups}>
            <div>
              <h3 className={page.label}>By industry</h3>
              <Onward links={industries} />
            </div>
            <div>
              <h3 className={page.label}>Related</h3>
              <Onward links={related} />
            </div>
            <div>
              <h3 className={page.label}>Short answers</h3>
              <Onward links={[...answers, { href: "/answers", label: "All answers" }]} />
            </div>
          </div>
        </Section>

        <Close title="Show us the account." body="Tell us what you spend and what it has to return. You’ll hear back from someone senior, not a sales sequence." href={start} />
      </Page>
    </>
  );
}
