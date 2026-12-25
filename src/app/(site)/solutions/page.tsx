import type { Metadata } from "next";
import Link from "next/link";
import { SOLUTIONS_HUB } from "@/components/decisions/defs/hubs";
import { Hero } from "@/components/decisions/page/Hero";
import { Block, Index } from "@/components/decisions/page/Lower";
import { Page } from "@/components/decisions/page/Page";
import { Plates } from "@/components/decisions/page/Plates";
import { Systems } from "@/components/decisions/page/Systems";
import { HEIGHTS } from "@/components/decisions/stage/heights";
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
  description: "Ten business systems, each built from services you can inspect: customer acquisition, AI agents, custom operating systems, process automation, search visibility and more.",
  path: "/solutions",
});

const LEAD = "Ten systems, each put together from services you can look at one by one. Seven are available now; three are by arrangement.";

/** The results as people come for them. The first one's picture is unlike the watch the page opens on. */
const ORDER = ["lead-generation", "lower-acquisition-cost", "website-redesign", "rebrand", "marketing-attribution", "go-to-market-strategy"];

/*
 * The Solutions index, in the decision family's form: an open watch, its own
 * film (an inquiry matched to a system, then that system's outline), the ten
 * systems grouped by what they do, the six outcome pages with their
 * photographs, and the close.
 */
export default function SolutionsHub() {
  const outcomes = allEntries().filter((e) => e.kind === "solution");
  const pages = outcomes.map((e) => ({ href: e.path, title: e.title, text: HUB_LINES[e.path] ?? e.summary }));
  const plates = ORDER.flatMap((slug) => pages.filter((x) => x.href.endsWith(`/${slug}`))).flatMap((x) => {
    const photo = decisionStill("solution", x.href.split("/").pop()!);
    return photo ? [{ ...x, ...photo }] : [];
  });
  return (
    <>
      <JsonLd data={collectionLd({ name: "Solutions", description: LEAD, path: "/solutions", items: outcomes.map((e) => ({ name: e.title, path: e.path })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Solutions", path: "/solutions" }])} />
      <Page>
        <Hero id="page-title" crumbs={[{ name: "Solutions", path: "/solutions" }]} title="Business systems we build and keep running" lead={LEAD} primary={{ label: "See the systems", href: "#systems" }} secondary={{ label: "By result", href: "#outcomes-title" }} photo={photograph("solutions-movement")} film={SOLUTIONS_HUB.film}>
          <Stage id="demo" scenes={SOLUTIONS_HUB.scenes} label={SOLUTIONS_HUB.label} fit={HEIGHTS["/solutions"]} />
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
        <Close title="Describe the problem in your own words" lead="One part of a system may be all it takes. We will say so." href="/start?from=/solutions">
          <Link href="/intelligence" className={o.link}>
            Ask Intelligence
          </Link>
        </Close>
      </Page>
    </>
  );
}
