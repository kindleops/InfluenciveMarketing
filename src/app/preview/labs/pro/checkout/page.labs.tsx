import type { Metadata } from "next";
import Link from "next/link";
import { EDITIONS, KIND_NAME, LICENCE_SCOPES, PRODUCTS, editionById, productBySlug } from "@/content/labs/products";
import { priceFor, priceWords } from "@/content/labs/price-source";
import { LabsChrome } from "../../_site/LabsChrome";
import { CheckoutReview } from "../../_site/pro/CheckoutReview";
import { checkoutHref, PRO, productHref } from "../../_site/pro/data";
import s from "../../_site/pro/pro.module.css";

export const metadata: Metadata = { title: "Review your order · Labs Pro", description: "The order review design for Labs Pro: the order, the licence to accept, one action. Checkout is not connected." };

/* The checkout review (design only). Reads ?product= and ?edition= and shows
   the order and the licence to accept, with one action that, with no
   commerce backend, reports that the test checkout is not connected. An
   unknown product or edition shows the products to choose from instead. */

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Page({ searchParams }: Props) {
  const q = await searchParams;
  const p = productBySlug(one(q.product));
  const asked = editionById(one(q.edition));
  const edition = p && asked && p.editions.includes(asked.id) && !asked.byAgreement ? asked : p ? EDITIONS.find((e) => p.editions.includes(e.id) && !e.byAgreement) : undefined;

  return (
    <LabsChrome division="pro" footer="compact">
      <main id="main" className={s.page}>
        <header className={s.reviewTop}>
          <p className={s.where}>
            <Link href={PRO}>Labs Pro</Link>
            <span aria-hidden="true">/</span>
            {p ? <Link href={productHref(p.slug)}>{p.name}</Link> : <span>Order</span>}
            <span aria-hidden="true">/</span>
            <span>Review</span>
          </p>
          <h1 className={s.reviewTitle}>Review your order</h1>
          <p className={s.notConnected}>
            <span className={s.dot} aria-hidden="true" data-tone="off" />
            Design preview. Test checkout not connected: nothing can be bought, and nothing you do here is sent anywhere.
          </p>
        </header>

        {p && edition ? (
          <>
            <CheckoutReview
              order={{
                product: p.slug,
                productName: p.name + (p.workingTitle ? " (working title)" : ""),
                kind: `${KIND_NAME[p.kind]} · in development`,
                edition: edition.id,
                editionName: edition.name,
                editionScope: edition.scope,
                seats: edition.seats,
                version: "No version released yet",
                updates: "For a stated period, set before release",
                price: priceWords(priceFor(p.slug, edition.id)),
                scope: LICENCE_SCOPES[edition.licence],
                alternatives: (edition.alternatives ?? []).map((a) => LICENCE_SCOPES[a]),
              }}
            />
            <nav className={s.otherEditions} aria-label="Other editions">
              <span>Change the edition:</span>
              {EDITIONS.filter((e) => p.editions.includes(e.id) && !e.byAgreement && e.id !== edition.id).map((e) => (
                <Link key={e.id} href={checkoutHref(p.slug, e.id)}>
                  {e.name}
                </Link>
              ))}
            </nav>
          </>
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
