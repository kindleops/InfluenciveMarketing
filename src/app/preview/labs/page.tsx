import Link from "next/link";
import catalog from "@/content/labs/catalog.generated.json";
import { DIVISIONS, LabsChrome } from "./_site/LabsChrome";
import type { CatalogEntry } from "./_site/LabsHeader";
import { HomeHero } from "./_site/HomeHero";
import { ResourceIndex } from "./_site/ResourceIndex";
import { Featured } from "./_site/Featured";
import s from "./_site/home.module.css";

export const metadata = { title: { absolute: "Ascervon Labs · local preview" } };

const KIND_OF_DIVISION: Record<string, string> = { ui: "component", brand: "kit", tools: "tool", templates: "site", playgrounds: "playground" };

export default function LabsHome() {
  const entries = catalog as CatalogEntry[];
  const count = (k: string) => entries.filter((e) => e.kind === k).length;
  const founding = entries.filter((e) => e.collection === "C0");
  return (
    <LabsChrome division="home">
      <main id="main">
        <HomeHero
          counts={DIVISIONS.filter((d) => KIND_OF_DIVISION[d.id]).map((d) => ({ label: d.label, href: d.href, n: count(KIND_OF_DIVISION[d.id]), line: d.line }))}
        />

        <div className={s.wrap}>
          <Featured />

          <section className={s.release} aria-labelledby="release-title">
            <div className={s.releaseHead}>
              <p className={s.releaseTag}>Collection C0 · version 0.1 · local preview, not yet released</p>
              <h2 id="release-title" className={s.h2}>
                The Founding Collection
              </h2>
              <p className={s.lede}>
                The first independently releasable collection: components, brand kits, tools, a playground and a complete example website. Each item is
                installed into a clean app and checked in three browser engines before it is listed.
              </p>
            </div>
            <ol className={s.ledger}>
              {founding.map((e) => (
                <li key={e.href}>
                  <Link href={e.href} className={s.ledgerRow}>
                    <span className={s.ledgerCode}>{e.code ?? ""}</span>
                    <span className={s.ledgerTitle}>{e.title}</span>
                    <span className={s.ledgerKind}>{e.kind === "site" ? "Website" : e.kind === "kit" ? "Brand kit" : e.kind[0].toUpperCase() + e.kind.slice(1)}</span>
                    <span className={s.ledgerVer}>v{e.version}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <ResourceIndex />

          <section className={s.tutorials} id="tutorials" aria-labelledby="tut-title">
            <h2 id="tut-title" className={s.h2}>
              Tutorials
            </h2>
            <p className={s.lede}>
              Every resource ships with a tutorial on its own page: how it works, the decisions behind it, and how to use it in your project. A full Academy will
              follow; these come first.
            </p>
            <ul className={s.tutList}>
              {entries
                .filter((e) => e.kind === "component" || e.kind === "tool")
                .map((e) => (
                  <li key={e.href}>
                    <Link href={`${e.href}#tutorial`}>{e.title}</Link>
                  </li>
                ))}
            </ul>
          </section>

          <section className={s.terms} aria-labelledby="terms-title">
            <h2 id="terms-title" className={s.h2}>
              Terms of Labs
            </h2>
            <dl className={s.termsList}>
              <dt>Free</dt>
              <dd>No account, no email and no payment to use, copy or download anything here.</dd>
              <dt>Local</dt>
              <dd>Tools and studios run in your browser. Nothing you type or upload leaves your device.</dd>
              <dt>Verified</dt>
              <dd>Each component is installed from its registry file into a clean app, built, and checked in Chromium, Firefox and WebKit, with results on its page.</dd>
              <dt>Original</dt>
              <dd>Written by Ascervon. No code, artwork or shaders copied from other libraries or sites.</dd>
              <dt>Honest</dt>
              <dd>Every brand is fictional and labelled so. Example data is labelled. No invented numbers, users or reviews.</dd>
              <dt>Licensed</dt>
              <dd>Code under MIT. Brand kits under CC BY 4.0, with their tokens under MIT. Each page states its licence.</dd>
            </dl>
          </section>

          <p className={s.service}>
            Labs is made by the people who design and engineer production software at Ascervon. When you need something like this built for real,{" "}
            <Link href="/start">start a project</Link>.
          </p>
        </div>
      </main>
    </LabsChrome>
  );
}
