"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { EditionOption } from "./data";
import { LicenceCard } from "./LicenceCard";
import s from "./pro.module.css";

/* The edition chooser: native radio buttons, one per edition, each with its
   scope, seats, licence and price line. The price line comes from
   priceFor() on the server and is "Price not set" in this repository. The
   choice is carried to the checkout review in its link; nothing is stored.
   Enterprise is arranged by conversation, so its action is a contact line,
   not a checkout. */

export function EditionChooser({ options, checkoutBase, contactHref = "/start" }: { options: EditionOption[]; checkoutBase: string; contactHref?: string }) {
  const [chosen, setChosen] = useState(options[0]?.edition.key ?? "personal");
  const name = useId();
  const current = options.find((o) => o.edition.key === chosen) ?? options[0];
  if (!current) return null;
  return (
    <div className={s.chooser}>
      <fieldset className={s.editionsSet}>
        <legend className={s.editionsLegend}>Choose an edition</legend>
        <div className={s.editions}>
          {options.map((o) => (
            <label key={o.edition.key} className={s.edition} data-on={o.edition.key === chosen ? "" : undefined}>
              <input type="radio" name={name} value={o.edition.key} checked={o.edition.key === chosen} onChange={() => setChosen(o.edition.key)} className={s.editionInput} />
              <span className={s.editionName}>{o.edition.name}</span>
              <span className={s.editionScope}>{o.edition.scope}</span>
              <span className={s.editionMeta}>
                <span>{o.edition.seats}</span>
                <span>{o.scope.name}</span>
              </span>
              <span className={s.editionPrice}>{o.price.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={s.chosen}>
        <LicenceCard scope={current.scope} alternatives={current.alternatives} id="chosen-licence" />
        <div className={s.chosenAct}>
          <div className={s.chosenLive} aria-live="polite">
            <p className={s.priceNote}>{current.price.note}</p>
            {current.edition.byAgreement ? (
              <p className={s.actLine}>
                Enterprise terms are agreed in writing. <Link href={contactHref}>Start a conversation</Link>.
              </p>
            ) : (
              <Link href={`${checkoutBase}&edition=${current.edition.key}`} className={s.primary}>
                Review the order
              </Link>
            )}
          </div>
          <p className={s.actSmall}>The review shows the order and the licence to accept. Checkout is not connected in this preview, so nothing can be bought.</p>
        </div>
      </div>
    </div>
  );
}
