import type { Metadata } from "next";
import Link from "next/link";
import { KIND_NAME, LICENCE_SCOPES, LICENCE_STATUS, MEMBERSHIP, PRODUCTS } from "@/content/labs/products";
import { LabsChrome } from "../_site/LabsChrome";
import { NUMERALS, productHref } from "../_site/pro/data";
import { Plate } from "../_site/pro/Plates";
import s from "../_site/pro/pro.module.css";

export const metadata: Metadata = {
  title: "Labs Pro",
  description: "Five products in development, each built from the free Ascervon Labs collection: a component collection, brand identity production kits, a website template, a motion library and a design-system package. Nothing is on sale yet.",
};

/* Labs Pro: the commercial side of Labs (F-18D §5 to §8). Named "Pro", not
   "store": it is the premium layer of Labs (and the planned membership's
   name), while a shared Ascervon storefront for several brands is a separate
   decision (CE3). Everything here is in development: no prices, no checkout,
   licences under counsel review. The products hang as five numbered plates,
   each composed from the free work it is built from, then the rules that do
   not change, the planned membership, and how buying is planned to work. */

const RULES = [
  { title: "Free stays free", text: "Every free component, tool, kit and site keeps its licence. Code released under MIT is never relicensed, cut down or moved behind payment." },
  { title: "Pro adds, it does not subtract", text: "Each product is a larger piece of work built on the free collection: more scope, production files, a broader licence, updates and support." },
  { title: "Nothing free is gated", text: "Previews, demonstrations, documentation and source on the page need no account, no email and no payment." },
  { title: "No pressure", text: "No pop-ups, countdowns or claims of scarcity. A licence is shown in full before payment, and cancelling anything recurring is as easy as starting it." },
];

const HOW = [
  { title: "Choose an edition", text: "Personal, team, agency or enterprise: the same work, licensed for different use." },
  { title: "Read the licence", text: "The full text, shown and accepted before payment, with a plain summary beside it." },
  { title: "Pay through a hosted checkout", text: "Access is granted only when the payment provider confirms the payment to the server, never from the browser alone." },
  { title: "Keep a library", text: "Downloads by version, release notes and a licence certificate for each purchase." },
];

export default function Page() {
  return (
    <LabsChrome division="pro">
      <main id="main" className={s.page}>
        <header className={s.indexHead}>
          <p className={s.where}>
            <Link href="/preview/labs">Ascervon Labs</Link>
            <span aria-hidden="true">/</span>
            <span>Pro</span>
          </p>
          <h1 className={s.indexTitle}>
            Labs <span>Pro</span>
          </h1>
          <p className={s.indexLede}>Larger work, built from the free collection. Five products are in development: each takes something Labs gives away and finishes it for production use.</p>
          <p className={s.indexHonest}>Nothing here is on sale. No prices are set, the licences are with counsel, and checkout is not connected.</p>
        </header>

        <ol className={s.products}>
          {PRODUCTS.map((p, i) => (
            <li key={p.slug} className={s.product} data-n={i + 1} style={{ ["--pro-accent" as string]: p.accent }}>
              <Link href={productHref(p.slug)} className={s.productPlate} tabIndex={-1} aria-hidden="true">
                <Plate kind={p.kind} />
              </Link>
              <div className={s.productText}>
                <span className={s.productNo} aria-hidden="true">
                  {NUMERALS[i]}
                </span>
                <p className={s.productKind}>
                  {KIND_NAME[p.kind]} · <span className={s.dot} aria-hidden="true" />
                  In development
                </p>
                <h2 className={s.productName}>
                  <Link href={productHref(p.slug)}>{p.name}</Link>
                  {p.workingTitle ? <span className={s.working}>Working title</span> : null}
                </h2>
                <p className={s.productSummary}>{p.summary}</p>
                <Link href={productHref(p.slug)} className={s.productAct} aria-label={`See ${p.name}`}>
                  See what it adds
                </Link>
              </div>
            </li>
          ))}
        </ol>

        <section className={s.rules} aria-labelledby="rules-h">
          <h2 id="rules-h" className={s.sectionTitle}>
            What does not change
          </h2>
          <ul>
            {RULES.map((r) => (
              <li key={r.title}>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.member} aria-labelledby="member-h">
          <div className={s.memberHead}>
            <p className={s.where}>
              <span className={s.dot} aria-hidden="true" data-tone="planned" />
              {MEMBERSHIP.status}
            </p>
            <h2 id="member-h" className={s.memberTitle}>
              {MEMBERSHIP.name} membership
            </h2>
            <p className={s.memberRule}>{MEMBERSHIP.rule}</p>
          </div>
          <ol className={s.tiers}>
            {MEMBERSHIP.tiers.map((t) => (
              <li key={t.id} className={s.tier}>
                <h3 className={s.tierName}>{t.name}</h3>
                <p className={s.tierWho}>{t.who}</p>
                <ul>
                  {t.covers.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <p className={s.tierLicence}>
                  {LICENCE_SCOPES[t.licence].name} · {LICENCE_STATUS.toLowerCase()}
                </p>
              </li>
            ))}
          </ol>
          <ul className={s.memberNotes}>
            <li>{MEMBERSHIP.keep}</li>
            <li>{MEMBERSHIP.cancel}</li>
            <li>{MEMBERSHIP.never}</li>
          </ul>
        </section>

        <section className={s.how} aria-labelledby="how-h">
          <h2 id="how-h" className={s.sectionTitle}>
            How buying is planned to work
          </h2>
          <ol>
            {HOW.map((h, i) => (
              <li key={h.title}>
                <span className={s.ledgerNo} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{h.title}</h3>
                <p>{h.text}</p>
              </li>
            ))}
          </ol>
          <p className={s.howLinks}>
            Designs, with nothing connected: <Link href={`/preview/labs/pro/checkout?product=${PRODUCTS[0].slug}&edition=team`}>the order review</Link> and <Link href="/preview/labs/library">the library, with example data</Link>.
          </p>
        </section>
      </main>
    </LabsChrome>
  );
}
