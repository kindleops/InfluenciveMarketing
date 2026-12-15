import Link from "next/link";
import { KIND_NAME, LICENCE_SCOPES, PRODUCTS, STATUS_NAME, checkoutEditions, editionOf, productBySlug } from "@/content/labs/products";
import { priceFor, priceWords } from "@/content/labs/price-source";
import { LabsChrome } from "../../_site/LabsChrome";
import { LabsJsonLd } from "../../_site/LabsSeo";
import { labsMetadata } from "../../_site/seo";
import { CheckoutReview } from "../../_site/pro/CheckoutReview";
import { checkoutHref, PRO, productHref } from "../../_site/pro/data";
import s from "../../_site/pro/pro.module.css";

/* noindex, nofollow at every stage: a transactional page (the SEO helper's "private" kind). */
export const metadata = labsMetadata("/pro/checkout");

/* The checkout review (design only). Reads ?product= and ?edition= and shows
   the order and the licence to accept, with one action that, with no
   commerce backend, reports that the test checkout is not connected. The
   enterprise edition is arranged by agreement and says so, with the contact
   link; an unknown edition falls back to the first one with a checkout, and
   an unknown product shows the products to choose from. */

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Page({ searchParams }: Props) {
  const q = await searchParams;
  const p = productBySlug(one(q.product));
  const offered = p ? editionOf(p, one(q.edition)) : undefined;
  /* Enterprise is arranged by agreement: say so, never fall back to another edition. */
  const byAgreement = offered?.byAgreement ? offered : undefined;
  const edition = offered && !offered.byAgreement && offered.status !== "draft" ? offered : p && !byAgreement ? checkoutEditions(p)[0] : undefined;
  const price = p && edition ? priceWords(await priceFor(p.slug, edition.key)) : null;

  return (
    <LabsChrome division="pro" footer="compact">
      <LabsJsonLd path="/pro/checkout" />
      <main id="main" className={s.page}>
        <header className={s.reviewTop}>
          <p className={s.where}>
            <Link href={PRO}>Labs Pro</Link>
            <span aria-hidden="true">/</span>
            {p ? <Link href={productHref(p.slug)}>{p.name}</Link> : <span>Order</span>}
            <span aria-hidden="true">/</span>
            <span>Review</span>
          </p>
          <h1 className={s.reviewTitle}>{p && byAgreement ? "Arrange an enterprise licence" : "Review your order"}</h1>
          <p className={s.notConnected}>
            <span className={s.dot} aria-hidden="true" data-tone="off" />
            Design preview. Test checkout not connected: nothing can be bought, and nothing you do here is sent anywhere.
          </p>
        </header>

        {p && byAgreement ? (
          <section className={s.pick} aria-labelledby="agree-h">
            <h2 id="agree-h" className={s.sectionTitle}>
              {byAgreement.name} is arranged by agreement
            </h2>
            <p className={s.agreeText}>
              There is no checkout for the {byAgreement.name.toLowerCase()} edition of {p.name}. Seats, scope, security review and support targets are agreed in writing first.{" "}
              <Link href="/start">Start a conversation</Link>, or <Link href={`${productHref(p.slug)}#editions`}>compare the other editions</Link>.
            </p>
          </section>
        ) : p && edition && price ? (
          <CheckoutReview
            order={{
              product: p.slug,
              productName: p.name + (p.workingTitle ? " (working title)" : ""),
              kind: `${KIND_NAME[p.kind]} · ${STATUS_NAME[p.status].toLowerCase()}`,
              edition: edition.key,
              editionName: edition.name,
              editionScope: edition.scope,
              seats: edition.seats ?? "Not set",
              version: "No version released yet",
              updates: "For a stated period, set before release",
              price,
              scope: LICENCE_SCOPES[edition.licence_scope],
              alternatives: (edition.alternatives ?? []).map((a) => LICENCE_SCOPES[a]),
            }}
            change={
              <nav className={s.otherEditions} aria-label="Other editions">
                <span>Change the edition:</span>
                {checkoutEditions(p)
                  .filter((e) => e.key !== edition.key)
                  .map((e) => (
                    <Link key={e.key} href={checkoutHref(p.slug, e.key)}>
                      {e.name}
                    </Link>
                  ))}
              </nav>
            }
          />
        ) : (
          <section className={s.pick} aria-labelledby="pick-h">
            <h2 id="pick-h" className={s.sectionTitle}>
              Choose a product to review
            </h2>
            <ul>
              {PRODUCTS.map((x) => (
                <li key={x.slug}>
                  <Link href={checkoutHref(x.slug, "personal")}>{x.name}</Link> <span>{KIND_NAME[x.kind]}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </LabsChrome>
  );
}
