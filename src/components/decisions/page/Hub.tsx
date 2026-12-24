import { Close } from "@/components/optic/Optic";
import { JsonLd } from "@/components/seo/JsonLd";
import { HUB_LINES } from "@/content/hub-lines";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import type { Entry } from "@/seo/registry";
import type { Demo } from "../defs/types";
import type { Hour } from "../material/direction";
import { Stage } from "../stage/Stage";
import { Hero } from "./Hero";
import { Block, Index } from "./Lower";
import { Page } from "./Page";

/*
 * The index of a decision family (/use-cases, /compare, /alternatives). The
 * hero's film is the index's own (defs/hubs.tsx): the decision the family
 * helps with, not a reel of the pages' first scenes. Below it, every page
 * with what it covers, and the close.
 */
export function DecisionsHub({
  path,
  name,
  title,
  lead,
  entries,
  demo,
  close,
  hour,
}: {
  path: string;
  name: string;
  title: [string, string];
  lead: string;
  entries: Entry[];
  /** The index's own film. */
  demo: Demo;
  close: { title: string; body: string; href: string; cta?: string };
  /** The hour its pages share. */
  hour?: Hour;
}) {
  return (
    <>
      <JsonLd data={collectionLd({ name, description: lead, path, items: entries.map((e) => ({ name: e.title, path: e.path })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name, path }])} />
      <Page hour={hour}>
        <Hero crumbs={[{ name, path }]} title={title} lead={lead} primary={{ label: "See every page", href: "#index" }} secondary={{ label: "Start a project", href: close.href }}>
          <Stage id="demo" scenes={demo.scenes} label={demo.label} />
        </Hero>
        <Block id="index" ground="porcelain" title="Every page, and what it covers">
          <Index items={entries.map((e) => ({ href: e.path, title: e.title, text: HUB_LINES[e.path] ?? e.summary }))} />
        </Block>
        <Close title={close.title} lead={close.body} href={close.href} action={close.cta} />
      </Page>
    </>
  );
}
