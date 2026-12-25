import type { Metadata } from "next";
import Link from "next/link";
import { SOLUTIONS_HUB } from "@/components/decisions/defs/hubs";
import { Hero } from "@/components/decisions/page/Hero";
import { Block, Index } from "@/components/decisions/page/Lower";
import { Page } from "@/components/decisions/page/Page";
import { Plates } from "@/components/decisions/page/Plates";
import { Systems } from "@/components/decisions/page/Systems";
import { Stage } from "@/components/decisions/stage/Stage";
import { Close } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { decisionStill, photograph } from "@/components/optic/stills";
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
 * The Solutions index, in the decision family's form: an open watch, its own
 * film (an inquiry matched to a system, then that system's outline), the ten
 * systems grouped by what they do, the six outcome pages with their
 * photographs, and the close.
 */
export default function SolutionsHub() {
  const outcomes = allEntries().filter((e) => e.kind === "solution");
  const pages = outcomes.map((e) => ({ href: e.path, title: e.title, text: HUB_LINES[e.path] ?? e.summary }));
  const plates = pages.flatMap((x) => {
    const photo = decisionStill("solution", x.href.split("/").pop()!);
    return photo ? [{ ...x, ...photo }] : [];
  });
  return (
    <>
      <JsonLd data={collectionLd({ name: "Solutions", description: LEAD, path: "/solutions", items: outcomes.map((e) => ({ name: e.title, path: e.path })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Solutions", path: "/solutions" }])} />
      <Page>
        <Hero id="page-title" crumbs={[{ name: "Solutions", path: "/solutions" }]} title={["Business systems,", "built and run."]} lead={LEAD} primary={{ label: "See the systems", href: "#systems" }} secondary={{ label: "Managed services", href: "/managed-services" }} photo={photograph("solutions-movement")} film="An inquiry, matched to the system that fixes it">
          <Stage id="demo" scenes={SOLUTIONS_HUB.scenes} label={SOLUTIONS_HUB.label} />
        </Hero>
        <Block id="systems" ground="porcelain" title="Ten systems, by what they fix">
          <Systems />
        </Block>
        {plates.length === pages.length ? (
          <Plates plates={plates} labelledby="outcomes-title">
            <h2 id="outcomes-title">Or start from a single result</h2>
          </Plates>
        ) : (
          <Block id="outcomes" ground="void" title="Or start from a single result">
            <Index items={pages} />
          </Block>
        )}
        <Close title="Not sure which system fits?" lead="Describe the problem in your own words. The answer may be one part of a system, not all of it." href="/start?from=/solutions">
          <Link href="/intelligence" className={o.link}>
            Ask Intelligence
          </Link>
        </Close>
      </Page>
    </>
  );
}
