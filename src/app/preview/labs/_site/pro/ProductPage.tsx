import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { KIND_NAME, LICENCE_STATUS, PRODUCTS, STATUS_NAME, type Product } from "@/content/labs/products";
import { LabsChrome } from "../LabsChrome";
import { displayTitle, KIND_LABEL, licenceOf, previewOf } from "../discovery/catalog";
import { checkoutHref, editionOptions, NUMERALS, PRO, priceSummary, productHref, resolveRefs } from "./data";
import { EditionChooser } from "./EditionChooser";
import { RegisterPrompt } from "./RegisterPrompt";
import s from "./pro.module.css";

/* One Labs Pro product page. The same order for every product, so they can
   be compared; the showcase in the middle is each category's own
   composition (passed in by the route), so they never look alike:
   head and status, the showcase, free and Pro side by side, what it is built
   from (included free), premium previews (only when they exist), editions
   and the proposed licence, compatibility and versioning, what is still
   open, then the quiet route to the service. */

export async function ProductPage({ product: p, showcase }: { product: Product; showcase: ReactNode }) {
  const n = PRODUCTS.findIndex((x) => x.slug === p.slug);
  const built = resolveRefs(p.builtFrom);
  const related = resolveRefs(p.related);
  const options = await editionOptions(p);
  const next = PRODUCTS[n + 1] ?? PRODUCTS[0];

  return (
    <LabsChrome division="pro">
      <main id="main" className={s.page} style={{ "--pro-accent": p.accent } as CSSProperties} data-kind={p.kind}>
        <header className={s.head}>
          <p className={s.where}>
            <Link href={PRO}>Labs Pro</Link>
            <span aria-hidden="true">/</span>
            <span>
              {NUMERALS[n]} · {KIND_NAME[p.kind]}
            </span>
          </p>
          <h1 className={s.title}>
            {p.name}
            {p.workingTitle ? <span className={s.working}>Working title</span> : null}
          </h1>
          <p className={s.lede}>{p.lede}</p>
          <dl className={s.status}>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={s.dot} aria-hidden="true" />
                {STATUS_NAME[p.status]}
              </dd>
            </div>
            <div>
              <dt>Released version</dt>
              <dd>None yet</dd>
            </div>
            <div>
              <dt>Licence</dt>
              <dd>{LICENCE_STATUS}</dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>{priceSummary(options)}</dd>
            </div>
          </dl>
        </header>

        {showcase}

        <section className={s.ledger} aria-labelledby="ledger-h">
          <h2 id="ledger-h" className={s.sectionTitle}>
            Free, and what Pro adds
          </h2>
          <div className={s.ledgerFree}>
            <p className={s.ledgerLabel}>Free today, and staying free</p>
            <ul>
              {p.free.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <ol className={s.ledgerPro}>
            {p.pro.map((x, i) => (
              <li key={x.title}>
                <span className={s.ledgerNo} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={s.ledgerTitle}>{x.title}</h3>
                <p>{x.text}</p>
              </li>
            ))}
          </ol>
          <p className={s.ledgerNote}>Planned scope. Pro is additional work built on the free resources; nothing free is cut down, locked or moved behind payment to make room for it.</p>
        </section>

        {built.length ? (
          <section className={s.built} aria-labelledby="built-h">
            <h2 id="built-h" className={s.sectionTitle}>
              Built from
            </h2>
            <ul className={s.builtList} data-count={built.length}>
              {built.map((e) => (
                <li key={e.href}>
                  <Link href={e.href} className={s.builtLink}>
                    <span className={s.builtImg} style={{ backgroundImage: `url(${previewOf(e)})` }} aria-hidden="true" />
                    <span className={s.builtMeta}>
                      {KIND_LABEL[e.kind]} · v{e.version} · {licenceOf(e)}
                      {e.fictional ? " · Fictional brand" : ""}
                    </span>
                    <span className={s.builtName}>{displayTitle(e)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className={s.previews} aria-labelledby="previews-h">
          <h2 id="previews-h" className={s.sectionTitle}>
            Premium previews
          </h2>
          {p.previews.length ? (
            <ul className={s.previewList}>
              {p.previews.map((v) => (
                <li key={v.src}>
                  <figure>
                    {v.kind === "video" ? (
                      <video src={v.src} poster={v.poster} width={v.width} height={v.height} controls muted playsInline preload="none" aria-label={v.alt} />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element -- a sized preview from the private repository
                      <img src={v.src} alt={v.alt} width={v.width} height={v.height} loading="lazy" decoding="async" />
                    )}
                    <figcaption>
                      <span className={s.premiumFlag}>Premium-only work</span> {v.caption} Version {v.version}, captured {v.captured}.
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.previewsNone}>None yet. Everything shown on this page is the free work the product is built from. Previews of premium-only work appear here, marked as such, once that work exists.</p>
          )}
        </section>

        <section className={s.buy} aria-labelledby="editions-h" id="editions">
          <div className={s.buyHead}>
            <h2 id="editions-h" className={s.sectionTitle}>
              Editions and licence
            </h2>
            <p className={s.buyLede}>Editions differ by who may use the work and how, not by what is in it. The licence scopes are proposed and under counsel review.</p>
          </div>
          <EditionChooser options={options} checkoutBase={checkoutHref(p.slug)} />
        </section>

        <section className={s.spec} aria-labelledby="spec-h">
          <h2 id="spec-h" className={s.sectionTitle}>
            Compatibility and versions
          </h2>
          <dl className={s.specList}>
            {p.compatibility.rows.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
            <div>
              <dt>Versioning</dt>
              <dd>{p.versioning.scheme}</dd>
            </div>
            <div>
              <dt>Updates</dt>
              <dd>{p.versioning.updates}</dd>
            </div>
            <div>
              <dt>Release notes</dt>
              <dd>{p.versioning.notes}</dd>
            </div>
          </dl>
          <ul className={s.specNotes}>
            {p.compatibility.notes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>

        <section className={s.open} aria-labelledby="open-h">
          <h2 id="open-h" className={s.sectionTitle}>
            Not decided yet
          </h2>
          <ul>
            {p.open.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>

        <RegisterPrompt id={`product-${p.slug}`} />

        {related.length ? (
          <nav className={s.alsoFree} aria-labelledby="also-h">
            <h2 id="also-h" className={s.smallHead}>
              Also free in Labs
            </h2>
            <ul>
              {related.map((e) => (
                <li key={e.href}>
                  <Link href={e.href}>{displayTitle(e)}</Link> <span>{KIND_LABEL[e.kind]}</span>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <footer className={s.pageFoot}>
          <p className={s.service}>
            {p.service.line} <Link href={p.service.href}>See {p.service.name.toLowerCase()}</Link>.
          </p>
          <Link href={productHref(next.slug)} className={s.nextLink}>
            <span className={s.nextLabel}>Next in Labs Pro</span>
            <span className={s.nextName}>{next.name}</span>
          </Link>
        </footer>
      </main>
    </LabsChrome>
  );
}
