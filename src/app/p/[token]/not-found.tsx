import Link from "next/link";
import { brand } from "@/config/brand";
import { Ascent } from "@/components/brand/Ascent";
import s from "@/components/proposals/client.module.css";

/**
 * A proposal link that does not open a proposal: unknown, withdrawn or
 * mistyped. It stays a 404 (notFound() in the page) and stays inside the
 * private proposal shell (app/p/layout.tsx: noindex, no referrer), in the
 * proposal's own screen style rather than the marketing 404. It says the same
 * thing for every such link, so it reveals nothing about whether a token ever
 * existed. One quiet link leads back to the home page, so it is not a dead end.
 */
export default function ProposalLinkNotFound() {
  return (
    <main id="proposal-main" className={s.screen}>
      <div className={s.screenCard}>
        <Ascent variant="mark" className={s.screenMark} />
        <h1 className={s.screenTitle}>This proposal link isn&rsquo;t available</h1>
        <p className={s.screenBody}>
          The link has expired or is not valid. Proposal links are private and can be withdrawn or replaced, so please ask your contact at {brand.name} for
          a new one.
        </p>
        {brand.email && (
          <p className={s.screenBody}>
            <a className={s.screenLink} href={`mailto:${brand.email}?subject=${encodeURIComponent("A new proposal link")}`}>
              Ask {brand.name} for a new link
            </a>
          </p>
        )}
        <p className={s.screenBody}>
          <Link className={s.screenBack} href="/">
            <span aria-hidden="true">←</span> Back to {brand.name}
          </Link>
        </p>
      </div>
    </main>
  );
}
