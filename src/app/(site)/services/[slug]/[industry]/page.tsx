import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Chapters } from "@/components/decisions/chapters/Chapters";
import { COMBO_DEMOS } from "@/components/decisions/defs/combos";
import { Flagship } from "@/components/decisions/flagship/Flagship";
import { groundsOf, instrumentFirst, hourOf } from "@/components/decisions/material/direction";
import { Hero } from "@/components/decisions/page/Hero";
import { Asks, Pair } from "@/components/decisions/page/Lower";
import { Kept, Page } from "@/components/decisions/page/Page";
import { HEIGHTS } from "@/components/decisions/stage/heights";
import { Stage } from "@/components/decisions/stage/Stage";
import { Close } from "@/components/optic/Optic";
import { industryStill } from "@/components/optic/stills";
import { JsonLd } from "@/components/seo/JsonLd";
import { CHAPTERS } from "@/content/commercial/chapters";
import { INDUSTRY_IN_WORDS, SERVICE_IN_WORDS, comboClose } from "@/content/commercial/combos-words";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, serviceLd } from "@/seo/jsonld";
import {
  combosFor,
  comboTitle,
  sentence,
  industryBySlug,
  publishedCombos,
  resolveRelated,
  serviceBySlug,
} from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * A service applied to one industry (/services/<service>/<industry>). Static
 * service folders (services/backend-development and the like) delegate their
 * nested pages here with the slug fixed.
 *
 *   1. The opening: the service for the industry, and the work itself as a
 *      short film in the software it is done in, set at a fictional
 *      business in the industry (components/decisions/defs/combos). The
 *      service sets the hour of the sky it stands in.
 *   2. Why the service changes here: three chapters, each with its picture
 *      (content/commercial/chapters), and what gets measured.
 *   3. The service's own instrument, where there is one, set at that business.
 *   4. Where we start, and the mistakes we see.
 *   5. Questions, every page this one leads on to, and the close.
 *
 * Kept from the page this replaces: metadata and canonical, the Service,
 * BreadcrumbList and FAQPage JSON-LD, every priority, pitfall, measure and
 * FAQ, and every internal link (the service, the industry, the sibling
 * pairings and the related library).
 */

type Props = { params: Promise<{ slug: string; industry: string }> };

export function generateStaticParams() {
  return publishedCombos.map((c) => ({
    slug: c.service,
    industry: c.industry,
  }));
}

const find = (service: string, industry: string) =>
  publishedCombos.find((c) => c.service === service && c.industry === industry);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, industry } = await params;
  const c = find(slug, industry);
  if (!c) return {};
  return pageMetadata({
    title: c.metaTitle,
    description: c.metaDescription,
    path: `/services/${slug}/${industry}`,
  });
}

export default async function ComboLanding({ params }: Props) {
  const { slug, industry } = await params;
  const c = find(slug, industry);
  if (!c) notFound();
  const service = serviceBySlug(c.service)!;
  const ind = industryBySlug(c.industry)!;
  const demo = COMBO_DEMOS[`${c.service}/${c.industry}`];
  if (!demo)
    throw new Error(
      `No demonstration for /services/${c.service}/${c.industry}`,
    );
  const path = `/services/${c.service}/${c.industry}`;
  const title = comboTitle(c);
  const start = `/start?need=${DISCIPLINE_NEED[service.discipline]}&from=${path}`;
  const trail = [
    { name: "Services", path: "/services" },
    { name: service.name, path: `/services/${service.slug}` },
    { name: ind.name, path },
  ];
  const sameService = combosFor({ service: c.service }).filter(
    (x) => x.industry !== c.industry,
  );
  const inIndustry = combosFor({ industry: c.industry });
  const sameIndustry = inIndustry.filter((x) => x.service !== c.service);
  // The service's and the industry's own pages are in the first group already.
  const related = resolveRelated(pick(service.related, ind.related), path).slice(
    0,
    8,
  );
  const industryWord = sentence(ind.name);
  const serviceWord = sentence(service.name, true);
  const chapters = CHAPTERS[`${c.service}/${c.industry}`];
  // The rooms take turns with the grounds the instrument begins and ends on.
  const ground = groundsOf(c.service);
  const angleTitle = `What changes about ${SERVICE_IN_WORDS[c.service] ?? sentence(service.name)} for ${INDUSTRY_IN_WORDS[c.industry] ?? industryWord}`;
  const close = comboClose(c.service, c.industry);
  const instrument = (
    <Kept>
      <Flagship service={c.service} industry={c.industry} identity={demo.identity} />
    </Kept>
  );

  return (
    <>
      <JsonLd
        data={serviceLd({
          name: title,
          description: c.metaDescription,
          path,
          serviceType: service.name,
          audience: ind.name,
        })}
      />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <Page hour={hourOf(c.service)}>
        <Hero
          crumbs={trail}
          title={`${serviceWord} for ${industryWord}`}
          film={demo.film}
          lead={c.lead}
          primary={{ label: "Start a project", href: start }}
          secondary={{ label: "Where we start", href: "#priorities" }}
          photo={industryStill(c.industry, inIndustry.indexOf(c))}
          business={demo.identity?.name}
          ground={ground.film}
        >
          <Stage
            id="demo"
            scenes={demo.scenes}
            identity={demo.identity}
            label={demo.label}
            fit={HEIGHTS[path]}
          />
        </Hero>

        {instrumentFirst(c.service) && instrument}

        <Chapters
          id="angle"
          ground={ground.angle}
          title={angleTitle}
          prose={c.angle}
          chapters={chapters}
          measures={c.measures}
        />

        {!instrumentFirst(c.service) && instrument}

        <Pair
          id="priorities"
          ground={ground.after}
          main={{ title: "Where we start", items: c.priorities }}
          side={{ title: "Mistakes we see", items: c.pitfalls }}
        />

        <Asks
          ground={ground.last}
          faqs={c.faqs}
          groups={[
            {
              label: "The full picture",
              links: [
                {
                  label: `${serviceWord}: the full service`,
                  href: `/services/${service.slug}`,
                },
                {
                  label: `Marketing for ${industryWord}`,
                  href: `/industries/${ind.slug}`,
                },
              ],
            },
            {
              label: `${serviceWord}, other industries`,
              links: sameService.map((x) => ({
                label: comboTitle(x),
                href: `/services/${x.service}/${x.industry}`,
              })),
            },
            {
              label: `For ${industryWord}`,
              links: sameIndustry.map((x) => ({
                label: comboTitle(x),
                href: `/services/${x.service}/${x.industry}`,
              })),
            },
            {
              label: "Related",
              links: related.map((e) => ({ label: e.title, href: e.path })),
            },
          ]}
        />

        <Close title={close.title} lead={close.body} href={start} />
      </Page>
    </>
  );
}

/** Library links shared by the parent service and industry. */
function pick(
  a: { guides?: string[]; playbooks?: string[] },
  b: { guides?: string[]; playbooks?: string[] },
) {
  return {
    guides: [...new Set([...(a.guides ?? []), ...(b.guides ?? [])])],
    playbooks: [...new Set([...(a.playbooks ?? []), ...(b.playbooks ?? [])])],
  };
}
