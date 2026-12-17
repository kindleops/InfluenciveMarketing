import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WORK_KIND, WORK_KIND_ORDER, WORK_STAGE, getWork, work, workName, workOfKind, type WorkItem } from "@/content/work";
import { published } from "@/seo/registry";
import { Page } from "@/components/kit/Kit";
import { Close, Hero } from "@/components/company/Kit";
import { CaseBody, CaseCaptures, CaseWindow } from "@/components/company/work/CaseFile";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, organization } from "@/seo/jsonld";
import { abs, pageMetadata } from "@/seo/site";

type Props = { params: Promise<{ slug: string }> };

/* Only published, complete entries get a route; anything else is a 404,
   never rendered on demand. */
export const dynamicParams = false;

export function generateStaticParams() {
  return work.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getWork((await params).slug);
  if (!item) return {};
  const meta = pageMetadata({ title: workName(item), description: item.metaDescription ?? item.summary, path: `/work/${item.slug}` });
  const cover = item.shots?.find((x) => x.form !== "mobile");
  if (!cover) return meta;
  const images = [{ url: cover.src, width: 1600, height: 1000, alt: cover.alt }];
  return { ...meta, openGraph: { ...meta.openGraph, images }, twitter: { ...meta.twitter, images: [cover.src] } };
}

/**
 * Structured data for own products and internal systems: what the software
 * is and where it stands, with its screenshots. No ratings, offers or prices.
 */
function softwareLd(item: WorkItem) {
  const path = `/work/${item.slug}`;
  const shots = (item.shots ?? []).map((x) => abs(x.src));
  const status = item.stageLabel ?? (item.stage ? WORK_STAGE[item.stage] : undefined);
  const base = {
    "@context": "https://schema.org",
    name: workName(item),
    description: item.metaDescription ?? item.summary,
    url: abs(path),
    creator: organization,
    ...(status ? { creativeWorkStatus: status } : {}),
    ...(item.disciplines.length ? { keywords: item.disciplines.join(", ") } : {}),
  };
  if (!shots.length) return { ...base, "@type": "CreativeWork", about: item.archetype };
  return {
    ...base,
    "@type": item.slug === "agntei" ? "SoftwareApplication" : "WebApplication",
    applicationCategory: "BusinessApplication",
    image: shots[0],
    screenshot: shots,
  };
}

/** The headline's second line: what kind of entry this is, and where it stands. */
function standing(item: WorkItem): string {
  const kind = WORK_KIND[item.kind].label;
  if (item.kind === "concept") return "An engagement concept.";
  const stage = item.stageLabel ?? (item.stage ? WORK_STAGE[item.stage] : undefined);
  if (stage) return `${kind}, ${stage.toLowerCase()}.`;
  return item.kind === "internal" ? `An ${kind.toLowerCase()}, in use.` : `${kind}.`;
}

export default async function WorkDetail({ params }: Props) {
  const item = getWork((await params).slug);
  if (!item) notFound();

  /* The catalog's order, so "next" walks the catalog as it is listed. */
  const order = WORK_KIND_ORDER.flatMap((k) => workOfKind(k));
  const next = order[(order.indexOf(item) + 1) % order.length];
  const showcase = !!item.capabilities?.length;
  const related = (item.services ?? []).map((slug) => published.services.find((p) => p.slug === slug)).filter((p): p is NonNullable<typeof p> => !!p);
  const path = `/work/${item.slug}`;
  const name = workName(item);

  return (
    <Page>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name, path },
        ])}
      />
      {showcase && <JsonLd data={softwareLd(item)} />}
      <Hero
        id="case-title"
        crumbs={[
          { name: "Work", path: "/work" },
          { name, path },
        ]}
        title={[`${name}.`, standing(item)]}
        lead={item.summary}
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "All work", href: "/work" }}
        light="matte"
      >
        {item.shots?.length ? <CaseCaptures item={item} /> : <CaseWindow item={item} />}
      </Hero>

      <CaseBody item={item} related={related} next={next} />

      <Close
        title={item.kind === "concept" ? "Is this your company?" : "Have something worth building?"}
        lead="Tell us what you are building or trying to change: six short questions, plus optional detail."
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "Plan it with the Project Architect", href: "/architect" }}
      />
    </Page>
  );
}
