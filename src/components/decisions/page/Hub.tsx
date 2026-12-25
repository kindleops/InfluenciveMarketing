import { Close, Crumbs } from "@/components/optic/Optic";
import { photograph } from "@/components/optic/stills";
import { JsonLd } from "@/components/seo/JsonLd";
import { HUB_LINES } from "@/content/hub-lines";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import type { Entry } from "@/seo/registry";
import type { Demo } from "../defs/types";
import type { Hour } from "../material/direction";
import { Stage } from "../stage/Stage";
import { Film, Hero } from "./Hero";
import { Block, Index } from "./Lower";
import { Page } from "./Page";
import { Plates } from "./Plates";
import { sentence } from "./words";

/*
 * The index of a decision family (/use-cases, /compare, /alternatives). It
 * opens on its pages, each with its photograph; then the index's own film
 * (defs/hubs.tsx): the decision the family helps with, not a reel of the
 * pages' first scenes. Until every page has its photograph the film leads
 * and the pages follow as a list.
 */
export function DecisionsHub({
  path,
  name,
  title,
  lead,
  entries,
  demo,
  film,
  still,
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
  /** The heading over the film once the photographs have the first screen. */
  film: string;
  /** The id of a page's photograph, by its address. */
  still: (path: string) => string;
  close: { title: string; body: string; href: string; cta?: string };
  /** The hour its pages share. */
  hour?: Hour;
}) {
  const pages = entries.map((e) => ({ href: e.path, title: e.title, text: HUB_LINES[e.path] ?? e.summary }));
  const plates = pages.flatMap((x) => {
    const photo = photograph(still(x.href));
    return photo ? [{ ...x, ...photo }] : [];
  });
  const stage = <Stage id="demo" scenes={demo.scenes} label={demo.label} />;
  return (
    <>
      <JsonLd data={collectionLd({ name, description: lead, path, items: entries.map((e) => ({ name: e.title, path: e.path })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name, path }])} />
      <Page hour={hour}>
        {plates.length === pages.length ? (
          <>
            <Plates plates={plates} opening labelledby="hero-title">
              <Crumbs trail={[{ name: "Home", path: "/" }, { name, path }]} />
              <h1 id="hero-title">{sentence(title.join(" "))}</h1>
              <p>{lead}</p>
            </Plates>
            <Film id="film-title" title={film}>
              {stage}
            </Film>
          </>
        ) : (
          <>
            <Hero crumbs={[{ name, path }]} title={title} lead={lead} primary={{ label: "See every page", href: "#index" }} secondary={{ label: "Start a project", href: close.href }}>
              {stage}
            </Hero>
            <Block id="index" ground="porcelain" title="Every page, and what it covers">
              <Index items={pages} />
            </Block>
          </>
        )}
        <Close title={close.title} lead={close.body} href={close.href} action={close.cta} />
      </Page>
    </>
  );
}
