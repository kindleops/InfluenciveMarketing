import Link from "next/link";
import { EDITION_DEFAULTS, KIND_NAME, LICENCE_SCOPES, LICENCE_STATUS, productBySlug } from "@/content/labs/products";
import { LIBRARY_EXAMPLE } from "@/content/labs/library.fixture";
import { LabsChrome } from "../_site/LabsChrome";
import { LabsJsonLd } from "../_site/LabsSeo";
import { labsMetadata } from "../_site/seo";
import { NotConnected } from "../_site/pro/NotConnected";
import { PRO, productHref } from "../_site/pro/data";
import s from "../_site/pro/pro.module.css";

/* noindex, nofollow at every stage: example data only (the SEO helper's "private" kind). */
export const metadata = labsMetadata("/library");

/* The library (design only): what an account holds once it has bought
   something. Rendered from a typed fixture that is example data throughout;
   when accounts and entitlements exist (Phase II commerce core), the same
   shape comes from the signed-in account. No amounts appear here. */

const date = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function Page() {
  const lib = LIBRARY_EXAMPLE;
  return (
    <LabsChrome division="pro">
      <LabsJsonLd path="/library" />
      <main id="main" className={s.page}>
        <header className={s.libTop}>
          <p className={s.where}>
            <Link href={PRO}>Labs Pro</Link>
            <span aria-hidden="true">/</span>
            <span>Library</span>
          </p>
          <h1 className={s.reviewTitle}>Library</h1>
          <p className={s.example}>
            <b>Example data.</b> No product has been released or sold, and accounts are not open. The buyer, studio, versions, files and dates below are illustrative, not release dates.
          </p>
          <dl className={s.account}>
            <div>
              <dt>Account</dt>
              <dd>{lib.account.name}</dd>
            </div>
            <div>
              <dt>Organisation</dt>
              <dd>{lib.account.organisation}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{lib.account.email}</dd>
            </div>
          </dl>
        </header>

        <ol className={s.shelf}>
          {lib.items.map((it) => {
            const p = productBySlug(it.product);
            const ed = (p && p.editions.find((e) => e.key === it.edition)) ?? EDITION_DEFAULTS[it.edition];
            const scope = LICENCE_SCOPES[it.certificate.scope];
            if (!p || !ed) return null;
            return (
              <li key={it.product} className={s.shelfItem} style={{ ["--pro-accent" as string]: p.accent }}>
                <header className={s.shelfHead}>
                  <p className={s.productKind}>{KIND_NAME[p.kind]}</p>
                  <h2 className={s.shelfName}>
                    <Link href={productHref(p.slug)}>{p.name}</Link>
                  </h2>
                  <dl className={s.shelfFacts}>
                    <div>
                      <dt>Edition</dt>
                      <dd>{ed.name}</dd>
                    </div>
                    <div>
                      <dt>Received</dt>
                      <dd>
                        {it.how === "purchase" ? "Purchase" : "Membership"}, {date(it.acquired)}
                      </dd>
                    </div>
                    <div>
                      <dt>Updates</dt>
                      <dd>{it.updatesUntil ? `Example period, to ${date(it.updatesUntil)}` : "While a member"}</dd>
                    </div>
                  </dl>
                </header>

                <div className={s.versions}>
                  <h3 className={s.smallHead}>Versions and downloads</h3>
                  <ol>
                    {it.versions.map((v, i) => (
                      <li key={v.version} className={s.version}>
                        <p className={s.versionNo}>
                          {v.version}
                          {i === 0 ? <span className={s.latest}>Latest</span> : null}
                        </p>
                        <p className={s.versionDate}>{date(v.date)}</p>
                        <p className={s.versionNotes}>{v.notes}</p>
                        <ul className={s.files}>
                          {v.files.map((f) => (
                            <li key={f.name}>
                              <code>{f.name}</code>
                              <span>
                                {f.format} · {f.size}
                              </span>
                              <NotConnected label="Download" what={f.name} />
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ol>
                </div>

                <figure className={s.cert}>
                  <div className={s.certPaper}>
                    <p className={s.certKicker}>Licence certificate · example</p>
                    <p className={s.certTitle}>{scope.name}</p>
                    <p className={s.certBody}>
                      for <b>{p.name}</b>, granted to <b>{it.certificate.licensee}</b>
                    </p>
                    <dl className={s.certList}>
                      <div>
                        <dt>Reference</dt>
                        <dd>{it.certificate.id}</dd>
                      </div>
                      <div>
                        <dt>Seats</dt>
                        <dd>{it.certificate.seats}</dd>
                      </div>
                      <div>
                        <dt>Issued</dt>
                        <dd>{date(it.certificate.issued)}</dd>
                      </div>
                      <div>
                        <dt>Terms</dt>
                        <dd>{it.certificate.terms}</dd>
                      </div>
                    </dl>
                    <p className={s.certFoot}>{LICENCE_STATUS}. Example data: not a licence.</p>
                  </div>
                  <figcaption className={s.certCap}>
                    <NotConnected label="Certificate as PDF" what={`certificate ${it.certificate.id}`} />
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ol>

        <section className={s.libMore} aria-labelledby="saved-h">
          <h2 id="saved-h" className={s.smallHead}>
            Saved resources
          </h2>
          <p>
            Favourites are kept in this browser today. With an account they would follow you between devices. <Link href="/preview/labs/collections/favourites">Your favourites in this browser</Link>.
          </p>
        </section>
      </main>
    </LabsChrome>
  );
}
