import Link from "next/link";
import { Close, Page } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import type { Entry } from "@/seo/registry";
import type { Demo } from "../defs/types";
import { Stage } from "../stage/Stage";
import { Hero, firstSentence } from "./Hero";
import { Block } from "./Lower";
import s from "./lower.module.css";

/*
 * The index of a decision family (/use-cases, /compare, /alternatives). The
 * hero's film is made of each page's own opening scene, one tab per page,
 * so the index shows what every page holds; below it, every page with its
 * summary, and the close.
 */
export function DecisionsHub({
  path,
  name,
  title,
  lead,
  entries,
  demos,
  label,
  short,
  close,
}: {
  path: string;
  name: string;
  title: [string, string];
  lead: string;
  entries: Entry[];
  demos: Record<string, Demo>;
  label: string;
  /** A short tab name for each page. */
  short: (e: Entry) => string;
  close: { title: string; body: string; href: string; cta?: string };
}) {
  const scenes = entries
    .filter((e) => demos[e.slug])
    .map((e) => {
      const first = demos[e.slug].scenes[0];
      return { ...first, key: e.slug, label: short(e), caption: demos[e.slug].tagline };
    });
  return (
    <>
      <JsonLd data={collectionLd({ name, description: lead, path, items: entries.map((e) => ({ name: e.title, path: e.path })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name, path }])} />
      <Page>
        <Hero crumbs={[{ name, path }]} title={title} lead={lead} primary={{ label: "See every page", href: "#index" }} secondary={{ label: "Start a project", href: close.href }}>
          <Stage id="demo" scenes={scenes} label={label} />
        </Hero>
        <Block id="index" paper title={<>Every page, <em>and what it covers.</em></>}>
          <ol className={s.index}>
            {entries.map((e, i) => (
              <li key={e.slug}>
                <Link href={e.path} className={s.indexLink}>
                  <span className={s.indexNum}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={s.indexText}>
                    <b>{e.title}</b>
                    <span>{firstSentence(e.summary)}</span>
                  </span>
                  <span className={s.indexGo} aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Block>
        <Close title={close.title} body={close.body} href={close.href} cta={close.cta} />
      </Page>
    </>
  );
}
