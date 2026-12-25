import type { Metadata } from "next";
import { SignProPage } from "@/components/optic/work/SignProPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { WORK_STAGE, getWork, workName, type WorkItem } from "@/content/work";
import { breadcrumbLd, organization } from "@/seo/jsonld";
import { abs, pageMetadata } from "@/seo/site";

/*
 * /work/signpro. The page is composed in components/optic/work; its title,
 * description, share image and structured data come from the content entry
 * and are the ones work/[slug] gives every other case file.
 *
 * This static segment takes the path from work/[slug].
 */

function entry(): WorkItem {
  const item = getWork("signpro");
  if (!item) throw new Error("The SignPro entry is missing from content/work.");
  return item;
}

export function generateMetadata(): Metadata {
  const item = entry();
  return pageMetadata({ title: workName(item), description: item.metaDescription ?? item.summary, path: `/work/${item.slug}` });
}

/** What the software is and where it stands, with its screenshots. No ratings, offers or prices. */
function softwareLd(item: WorkItem) {
  const shots = (item.shots ?? []).map((x) => abs(x.src));
  const status = item.stageLabel ?? (item.stage ? WORK_STAGE[item.stage] : undefined);
  return {
    "@context": "https://schema.org",
    name: workName(item),
    description: item.metaDescription ?? item.summary,
    url: abs(`/work/${item.slug}`),
    creator: organization,
    ...(status ? { creativeWorkStatus: status } : {}),
    ...(item.disciplines.length ? { keywords: item.disciplines.join(", ") } : {}),
    "@type": "WebApplication",
    applicationCategory: "BusinessApplication",
    image: shots[0],
    screenshot: shots,
  };
}

export default function Page() {
  const item = entry();
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: workName(item), path: `/work/${item.slug}` },
        ])}
      />
      <JsonLd data={softwareLd(item)} />
      <SignProPage item={item} />
    </>
  );
}
