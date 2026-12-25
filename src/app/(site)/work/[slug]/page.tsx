import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { WORK_STAGE, getWork, work, workName, type WorkItem } from "@/content/work";
import { Agntei } from "@/components/optic/cases/Agntei";
import { Biluxr } from "@/components/optic/cases/Biluxr";
import { Concept } from "@/components/optic/cases/Concept";
import { Plain } from "@/components/optic/cases/Plain";
import { Reivesti } from "@/components/optic/cases/Reivesti";
import { ThisWebsite } from "@/components/optic/cases/ThisWebsite";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, organization } from "@/seo/jsonld";
import { abs, pageMetadata } from "@/seo/site";

type Props = { params: Promise<{ slug: string }> };

/* Only published, complete entries get a route; anything else is a 404,
   never rendered on demand. */
export const dynamicParams = false;

export function generateStaticParams() {
  return work.map((w) => ({ slug: w.slug }));
}

/** The capture a shared link shows, where it is not the first of the set. */
const COVER: Record<string, string> = { biluxr: "biluxr-home-desktop", reivesti: "reivesti-platform-home-desktop" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getWork((await params).slug);
  if (!item) return {};
  const meta = pageMetadata({ title: workName(item), description: item.metaDescription ?? item.summary, path: `/work/${item.slug}` });
  const cover = item.shots?.find((x) => x.src.endsWith(`/${COVER[item.slug]}.webp`)) ?? item.shots?.find((x) => x.form !== "mobile");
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

/** The entries with a page of their own. A concept is told by its working example. */
const OWN: Record<string, (props: { item: WorkItem }) => ReactNode> = { agntei: Agntei, biluxr: Biluxr, reivesti: Reivesti, "this-website": ThisWebsite };

export default async function WorkDetail({ params }: Props) {
  const item = getWork((await params).slug);
  if (!item) notFound();
  const Page = OWN[item.slug] ?? (item.kind === "concept" ? Concept : Plain);
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: workName(item), path: `/work/${item.slug}` },
        ])}
      />
      {!!item.capabilities?.length && <JsonLd data={softwareLd(item)} />}
      <Page item={item} />
    </>
  );
}
