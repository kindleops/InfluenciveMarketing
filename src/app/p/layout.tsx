import type { Metadata } from "next";
import { connection } from "next/server";
import { brand } from "@/config/brand";
import { Ascent } from "@/components/brand/Ascent";
import "@/components/proposals/print.css";
import s from "@/components/proposals/client.module.css";

/**
 * Shared proposals: a standalone surface, outside the marketing site and the
 * workspace. The global tokens come from the root layout. Never indexed, and
 * the secret link is never sent onward as a referrer.
 *
 * The robots meta tag is set by the proposal page ([token]/page.tsx), not
 * here: a link that does not open a proposal is a notFound() response, for
 * which Next already emits its own robots noindex tag, and a second tag from
 * this layout duplicated it. Every response under /p also carries
 * X-Robots-Tag: noindex, nofollow, noarchive (next.config.ts headers).
 */
export const metadata: Metadata = {
  title: { absolute: `Proposal — ${brand.name}` },
  referrer: "no-referrer",
};

export default async function ProposalRoot({ children }: { children: React.ReactNode }) {
  // Per-request rendering: the strict CSP nonce (src/proxy.ts) needs it.
  await connection();
  return (
    <div className={s.shell}>
      <a href="#proposal-main" className="skip-link">
        Skip to proposal
      </a>
      <header className={s.topbar}>
        <span className={s.brand}>
          <Ascent variant="mark" className={s.brandMark} />
          {brand.name}
        </span>
        <span className={s.private}>Private proposal</span>
      </header>
      {children}
    </div>
  );
}
