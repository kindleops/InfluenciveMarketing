import Link from "next/link";
import { Close, Page } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { HUB_LINES } from "@/content/hub-lines";
import type { Entry } from "@/seo/registry";
import type { Demo } from "../defs/types";
import { Stage } from "../stage/Stage";
import { Hero } from "./Hero";
import { Block } from "./Lower";
import s from "./lower.module.css";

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
}: {
  path: string;
  name: string;
  title: [string, string];
  lead: string;
  entries: Entry[];
  /** The index's own film. */
  demo: Demo;
  close: { title: string; body: string; href: string; cta?: string };
}) {
  return (
    <>
      <JsonLd data={collectionLd({ name, description: lead, path, items: entries.map((e) => ({ name: e.title, path: e.path })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name, path }])} />
      <Page>
        <Hero crumbs={[{ name, path }]} title={title} lead={lead} primary={{ label: "See every page", href: "#index" }} secondary={{ label: "Start a project", href: close.href }}>
          <Stage id="demo" scenes={demo.scenes} label={demo.label} />
        </Hero>
        <Block id="index" paper title={<>Every page, <em>and what it covers.</em></>}>
          <ul className={s.index}>
            {entries.map((e) => (
              <li key={e.slug}>
                <Link href={e.path} className={s.indexLink}>
                  <span className={s.indexText}>
                    <b>{e.title}</b>
                    <span>{HUB_LINES[e.path] ?? e.summary}</span>
                  </span>
                  <span className={s.indexGo} aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Block>
        <Close title={close.title} body={close.body} href={close.href} cta={close.cta} />
      </Page>
    </>
  );
}
