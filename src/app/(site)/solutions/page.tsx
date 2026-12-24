import type { Metadata } from "next";
import Link from "next/link";
import { Close, Page } from "@/components/kit/Kit";
import { SOLUTIONS_HUB } from "@/components/decisions/defs/hubs";
import { Hero } from "@/components/decisions/page/Hero";
import { Block } from "@/components/decisions/page/Lower";
import { Systems } from "@/components/decisions/page/Systems";
import s from "@/components/decisions/page/lower.module.css";
import { Stage } from "@/components/decisions/stage/Stage";
import { JsonLd } from "@/components/seo/JsonLd";
import { HUB_LINES } from "@/content/hub-lines";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { allEntries } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Solutions: business systems we build and run",
  description: "Ten business systems, each built from services you can inspect: customer acquisition, AI workforces, custom operating systems, process automation, search visibility and more.",
  path: "/solutions",
});

const LEAD = "Each of the ten is assembled from services you can inspect, and says what it fixes, what it is made of, and whether it is available now or by arrangement.";

/*
 * The Solutions index, in the decision family's form: its own film (an
 * inquiry matched to a system, then that system's outline), the ten
 * systems grouped by what they do, the six outcome pages, and the close.
 */
export default function SolutionsHub() {
  const outcomes = allEntries().filter((e) => e.kind === "solution");
  const start = { label: "Start a project", href: "/start?from=/solutions" };
  return (
    <>
      <JsonLd data={collectionLd({ name: "Solutions", description: LEAD, path: "/solutions", items: outcomes.map((e) => ({ name: e.title, path: e.path })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Solutions", path: "/solutions" }])} />
      <Page>
        <Hero id="page-title" crumbs={[{ name: "Solutions", path: "/solutions" }]} title={["Business systems,", "built and run."]} lead={LEAD} primary={{ label: "See the systems", href: "#systems" }} secondary={{ label: "Managed services", href: "/managed-services" }}>
          <Stage id="demo" scenes={SOLUTIONS_HUB.scenes} label={SOLUTIONS_HUB.label} />
        </Hero>
        <Block id="systems" paper title={<>Ten systems, <em>by what they fix.</em></>}>
          <Systems />
        </Block>
        <Block id="outcomes" title={<>Or start from <em>a single result.</em></>}>
          <ul className={s.outcomes}>
            {outcomes.map((e) => (
              <li key={e.slug}>
                <Link href={e.path} className={s.outcomeLink}>
                  <b>{e.title}</b>
                  <span>{HUB_LINES[e.path] ?? e.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Block>
        <Close title="Not sure which system fits?" body="Describe the problem in your own words. The answer may be one part of a system, not all of it." href={start.href} secondary={{ label: "Ask Intelligence", href: "/intelligence" }} />
      </Page>
    </>
  );
}
