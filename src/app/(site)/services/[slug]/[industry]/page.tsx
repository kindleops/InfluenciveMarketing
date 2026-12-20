import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Chapters } from "@/components/decisions/chapters/Chapters";
import { COMBO_DEMOS } from "@/components/decisions/defs/combos";
import { Flagship } from "@/components/decisions/flagship/Flagship";
import { directionFor } from "@/components/decisions/material/direction";
import { Hero, firstSentence } from "@/components/decisions/page/Hero";
import { Sheet } from "@/components/decisions/page/Interactive";
import { Block, Editorial, Questions } from "@/components/decisions/page/Lower";
import { Measure } from "@/components/decisions/page/Measure";
import { measureItems } from "@/components/decisions/page/measures";
import lower from "@/components/decisions/page/lower.module.css";
import { Stage } from "@/components/decisions/stage/Stage";
import { Close, Page } from "@/components/kit/Kit";
import { PointerLight } from "@/components/premium/Premium";
import { JsonLd } from "@/components/seo/blocks";
import { CHAPTERS } from "@/content/commercial/chapters";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, serviceLd } from "@/seo/jsonld";
import {
  combosFor,
  comboTitle,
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
 *   0. Art direction (components/decisions/material/direction.ts): the
 *      page's environment, its chapters' score and its hero's treatment,
 *      deterministic per service and industry.
 *   1. The hero: the service for the industry in two tones, and the work
 *      itself as a short film in the software it is done in, set at a
 *      fictional business in the industry (components/decisions/defs/combos).
 *   2. Why the service changes here. Pages with chapters
 *      (content/commercial/chapters) make the case in three chapters, each
 *      with its own visual, then list what gets measured; the others keep
 *      the case in prose beside each measure shown in the tool it is read in.
 *   3. Where we start and what goes wrong, on one paper sheet with two views.
 *   4. Questions and the onward index; the close.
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
  const sameIndustry = combosFor({ industry: c.industry }).filter(
    (x) => x.service !== c.service,
  );
  const related = resolveRelated(
    {
      services: [service.slug],
      industries: [ind.slug],
      ...pick(service.related, ind.related),
    },
    path,
  ).slice(0, 8);
  // One sentence of lead; a very short first sentence takes its pair with it, so it never reads as cut off.
  const first = firstSentence(c.lead);
  const lead =
    first.length < 60
      ? `${first} ${firstSentence(c.lead.slice(first.length).trim())}`.trim()
      : first;
  // A short opening sentence that only sets up the next one is not pulled out on its own.
  const angleFirst = firstSentence(c.angle[0]);
  const angleLine =
    angleFirst.length < 60
      ? `${angleFirst} ${firstSentence(c.angle[0].slice(angleFirst.length).trim())}`.trim()
      : angleFirst;
  const industryWord = sentence(ind.name, false);
  const serviceWord = sentence(service.name, true);
  const chapters = CHAPTERS[`${c.service}/${c.industry}`];
  // The page's art direction: its environment, its chapters' score, its hero.
  const look = directionFor(c.service, c.industry);
  const angleTitle = (
    <>
      What changes about {sentence(service.name, false, true)}{" "}
      <em>in {industryWord}.</em>
    </>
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
      <Page>
        <Hero
          crumbs={trail}
          title={[`${serviceWord} for ${industryWord}.`, demo.tagline]}
          lead={lead}
          primary={{ label: "Start a project", href: start }}
          secondary={{ label: "Where we start", href: "#priorities" }}
          look={{
            envClass: look.envClass,
            ...look.hero,
            seed: look.seed,
            flip: look.flip,
            style: look.style,
          }}
        >
          <Stage
            id="demo"
            scenes={demo.scenes}
            identity={demo.identity}
            label={demo.label}
          />
        </Hero>

        <Flagship
          service={c.service}
          industry={c.industry}
          identity={demo.identity}
        />

        <PointerLight>
          {chapters ? (
            <Chapters
              id="angle"
              title={angleTitle}
              chapters={chapters}
              measures={c.measures}
              direction={look}
            />
          ) : (
            <Block id="angle" title={angleTitle}>
              <div className={lower.angle}>
                <Editorial
                  line={angleLine}
                  body={[
                    c.angle[0].slice(angleLine.length).trim(),
                    ...c.angle.slice(1),
                  ].filter(Boolean)}
                />
                <Measure
                  account={demo.identity?.name}
                  items={measureItems(c.service, c.measures)}
                />
              </div>
            </Block>
          )}

          <Block
            id="priorities"
            paper
            title={
              <>
                Where we start, <em>and what goes wrong.</em>
              </>
            }
          >
            <Sheet
              label="Priorities and pitfalls"
              views={[
                {
                  key: "priorities",
                  label: "Where we start",
                  items: c.priorities,
                },
                {
                  key: "pitfalls",
                  label: "What goes wrong",
                  items: c.pitfalls,
                },
              ]}
            />
          </Block>
        </PointerLight>

        <Questions
          faqs={c.faqs}
          groups={[
            {
              label: "The full picture",
              links: [
                {
                  label: `${service.name}: the full service`,
                  href: `/services/${service.slug}`,
                },
                {
                  label: `Marketing for ${ind.name}`,
                  href: `/industries/${ind.slug}`,
                },
              ],
            },
            {
              label: `${service.name}, other industries`,
              links: sameService.map((x) => ({
                label: comboTitle(x),
                href: `/services/${x.service}/${x.industry}`,
              })),
            },
            {
              label: `For ${ind.name}`,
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

        <Close
          title={`Tell us where ${service.name} stands today.`}
          body="A senior strategist reads every brief and replies with a first view."
          href={start}
        />
      </Page>
    </>
  );
}

/** Sentence case for names in running text: acronyms and mixed-case words (SaaS, B2B) keep their capitals. */
function sentence(name: string, capitalFirst: boolean, keepFirst = false) {
  return name
    .split(" ")
    .map((w, i) => {
      if (/[A-Z].*[A-Z]/.test(w) || /\d/.test(w)) return w;
      if (i === 0 && (capitalFirst || keepFirst))
        return capitalFirst ? w : w.toLowerCase();
      return w.toLowerCase();
    })
    .join(" ");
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
