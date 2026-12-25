import o from "@/components/optic/optic.module.css";
import { Bench } from "./Bench";
import { LEDGERS } from "./shops";
import s from "./prism.module.css";

/*
 * The analytics service's flagship: an optical bench. Three systems count the
 * same month's ad orders and enter as three beams at three heights; panes of
 * glass settle the reasons one at a time until the beams are one; a prism
 * splits that one, and the page of a ledger under it says who is credited,
 * by whichever attribution model the visitor chooses.
 *
 * On /services/marketing-analytics, where it holds the page's credit
 * comparison, and on its industry page.
 */
type Props = {
  industry: string;
  identity?: { mark: string; name: string; line?: string; color?: string };
};

export function Prism({ industry, identity }: Props) {
  const own = LEDGERS[industry];
  if (!own) return null;
  const l = { ...own, name: identity?.name ?? own.name };
  return (
    <section id="tool" className={`${o.room} ${s.root}`} data-ground="void" aria-labelledby="tool-title">
      <Bench l={l} guide={industry === "service" ? { href: "/guides/marketing-attribution-models", label: "How the common models differ" } : undefined} />
    </section>
  );
}
