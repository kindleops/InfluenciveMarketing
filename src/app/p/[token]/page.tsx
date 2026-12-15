import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { after } from "next/server";
import { getDb } from "@/server/db";
import { proposalByToken, recordView } from "@/server/proposals";
import { drainAll } from "@/server/handlers";
import { brand } from "@/config/brand";
import { Ascent } from "@/components/brand/Ascent";
import { ProposalDocument } from "@/components/proposals/ProposalDocument";
import { PrintButton } from "@/components/proposals/PrintButton";
import { ClientActions, FocusOnArrival } from "@/components/proposals/ClientActions";
import { acceptanceStatement, longDate, parseAcceptance } from "@/components/proposals/model";
import { acceptAction, askQuestion, declineAction } from "./actions";
import s from "@/components/proposals/client.module.css";

/** Link-preview crawlers (chat apps, mail scanners) should not count as the client opening the proposal. */
const PREVIEW_AGENT = /bot|crawl|spider|slurp|preview|facebookexternalhit|slack|discord|whatsapp|telegram|skype|linkedin|embedly|outlook|google-safety|proofpoint|mimecast|barracuda/i;

/**
 * A shared proposal, by secret link. Server-rendered from the approved
 * version only. Invalid or withdrawn links are indistinguishable from a
 * page that does not exist.
 */
/** One lookup per request, shared by the metadata and the page. */
const lookup = cache(async (token: string) => {
  const db = await getDb();
  return db ? { db, pp: await proposalByToken(db, token) } : null;
});

/**
 * Every proposal and expired-proposal screen: never indexed, cached or
 * followed. A link that opens nothing sets no robots tag of its own: its
 * notFound() response already carries Next's noindex tag, and a second one
 * from here would be added to the head after hydration (streamed metadata).
 * Every /p response also sends X-Robots-Tag (next.config.ts).
 */
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const found = await lookup((await params).token);
  if (!found?.pp) return {};
  return { robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } } };
}

export default async function SharedProposal({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = await lookup(token);
  if (!found) notFound();
  const { db, pp } = found;
  if (!pp) notFound();
  const { proposal: p, content: c, version, state } = pp;

  if (state === "expired") {
    return (
      <main id="proposal-main" className={s.screen}>
        <div className={s.screenCard}>
          <Ascent variant="mark" className={s.screenMark} />
          <h1 className={s.screenTitle}>This proposal has expired</h1>
          <p className={s.screenBody}>
            The proposal {brand.name} prepared for {c.clientName} was valid until {longDate(p.expires_at)}. Prices and timing may have changed since, so please ask the studio for an updated proposal.
          </p>
          <dl className={s.screenMeta}>
            <div>
              <dt>Proposal</dt>
              <dd>{p.ref}</dd>
            </div>
            <div>
              <dt>Version</dt>
              <dd>{version}</dd>
            </div>
            <div>
              <dt>Valid until</dt>
              <dd>{longDate(p.expires_at)}</dd>
            </div>
          </dl>
          {brand.email && (
            <p className={s.screenBody}>
              <a className={s.screenLink} href={`mailto:${brand.email}?subject=${encodeURIComponent(`Updated proposal: ${p.ref}`)}`}>
                Ask {brand.name} for an updated proposal
              </a>
            </p>
          )}
        </div>
      </main>
    );
  }

  if (state === "declined") {
    return (
      <main id="proposal-main" className={s.screen}>
        <FocusOnArrival className={s.screenCard} labelledBy="declined-title">
          <Ascent variant="mark" className={s.screenMark} />
          <h1 className={s.screenTitle} id="declined-title">
            Proposal declined
          </h1>
          <p className={s.screenBody}>
            {p.ref} (version {version}) for {c.clientName} has been declined and is closed. Thank you for letting us know. If circumstances change, ask the studio for an updated proposal.
          </p>
          {brand.email && (
            <p className={s.screenBody}>
              <a className={s.screenLink} href={`mailto:${brand.email}?subject=${encodeURIComponent(`About ${p.ref}`)}`}>
                Contact {brand.name}
              </a>
            </p>
          )}
        </FocusOnArrival>
      </main>
    );
  }

  if (state === "open") {
    const ua = (await headers()).get("user-agent") ?? "";
    if (!PREVIEW_AGENT.test(ua)) {
      after(async () => {
        try {
          await recordView(db, token);
          await drainAll(db);
        } catch {
          // A missed view record never blocks the client from reading.
        }
      });
    }
  }

  const accepted = state === "accepted" ? parseAcceptance(p.acceptance) : null;

  return (
    <main id="proposal-main">
      <ProposalDocument
        content={c}
        refCode={p.ref}
        title={p.title}
        version={version}
        validUntil={p.expires_at}
        toolbar={
          <>
            {state === "open" && (
              <a href="#respond-title" className={s.button} data-variant="primary">
                Respond to this proposal
              </a>
            )}
            <PrintButton />
          </>
        }
        banner={
          state === "accepted" ? (
            <FocusOnArrival className={s.banner} labelledBy="accepted-title">
              <div className={s.bannerInner}>
                <p className={s.bannerKicker}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                  Accepted
                </p>
                <h2 className={s.bannerTitle} id="accepted-title">
                  {accepted
                    ? `Accepted by ${accepted.name}${accepted.title ? `, ${accepted.title}` : ""} on ${longDate(accepted.at)}`
                    : `Accepted on ${longDate(p.accepted_at) ?? "record"}`}
                </h2>
                <p className={s.bannerBody}>
                  This records commercial acceptance of version {accepted?.version ?? version}. It is not a signed contract: {brand.name} will send an agreement for signature.
                </p>
              </div>
            </FocusOnArrival>
          ) : undefined
        }
      >
        {state === "open" ? (
          <ClientActions
            statement={acceptanceStatement(version, p.ref, c.clientName)}
            ask={askQuestion.bind(null, token)}
            accept={acceptAction.bind(null, token)}
            decline={declineAction.bind(null, token)}
          />
        ) : undefined}
      </ProposalDocument>
    </main>
  );
}
