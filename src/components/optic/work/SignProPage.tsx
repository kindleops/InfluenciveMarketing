import { createHash } from "node:crypto";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { brand } from "@/config/brand";
import { WORK_KIND_ORDER, workName, workOfKind, type WorkItem } from "@/content/work";
import { published } from "@/seo/registry";
import { Optic, Room, Sky } from "../Optic";
import o from "../optic.module.css";
import { Plus } from "../Plus";
import { Clause } from "./Clause";
import { Confirm } from "./Confirm";
import confirm from "./confirm.module.css";
import { Digest } from "./Digest";
import { agreementSerif } from "./fonts";
import { Log } from "./Log";
import { Notice } from "./Notice";
import { Opening } from "./Opening";
import { Policy } from "./Policy";
import { Retries } from "./Retries";
import { Screens, type Step } from "./Screens";
import screens from "./screens.module.css";
import { shotOf } from "./shots";
import s from "./signpro.module.css";

/*
 * /work/signpro. One contract, shown close enough to read, and claims a
 * reader can check by hand: the clause behind a finding, the days before a
 * date, the button that stays off, the digest of a sentence, the retry that
 * gets through. The claims, their basis, the captures and their alt text come
 * from the content entry (content/work/products.ts).
 */

const SENTENCE = "Client shall pay each undisputed invoice within thirty (30) days of receipt (Net 30).";
/* The two digests on the sample record, as the capture of the executed agreement shows them. */
const RECORD = [
  { label: "The sample record: source document", hex: "52cd8435f6d56c20665baf04c74b6fc847d2184be51917eb119b583fc5e7ee89" },
  { label: "The sample record: signed file", hex: "874ed55644578fd2f9fa7794b316835188bcc9f15b55c7ba1b44b09a1b14ffbe" },
];
/* Where the part that matters begins in each capture: for a phone, then for a tablet. */
const PARTS: Record<string, Pick<Step, "hand" | "lap" | "foot">> = {
  Command: { hand: [0, 0], lap: [290, 0] },
  Read: { hand: [0, 0], lap: [770, 190] },
  Sign: { hand: [0, 0], lap: [780, 400], foot: true },
  Confirm: { hand: [0, 0], lap: [780, 400], foot: true },
  Executed: { hand: [1170, 226], lap: [780, 160] },
  Audit: { hand: [1170, 448], lap: [780, 400] },
  Vault: { hand: [300, 500], lap: [290, 400] },
  Keys: { hand: [322, 548], lap: [300, 400] },
  Requests: { hand: [322, 270], lap: [300, 250] },
  Webhooks: { hand: [288, 268], lap: [300, 250] },
};

export function SignProPage({ item }: { item: WorkItem }) {
  const shot = shotOf(item);
  const show = item.showcase;
  const status = item.status;
  if (show?.type !== "lifecycle" || !status) throw new Error("The SignPro entry needs its lifecycle steps and its status.");
  const steps: Step[] = show.steps.map((p) => ({
    station: p.station,
    title: p.title,
    caption: p.caption,
    shot: shot(p.shot),
    ...(p.mobile ? { mobile: shot(p.mobile) } : {}),
    ...PARTS[p.station],
  }));
  const services = (item.services ?? []).map((slug) => published.services.find((p) => p.slug === slug)).filter((p): p is NonNullable<typeof p> => !!p);
  /* The next file in the catalogue's own order. */
  const order = WORK_KIND_ORDER.flatMap((k) => workOfKind(k));
  const next = order[(order.indexOf(item) + 1) % order.length];
  const nextShot = next.shots?.find((x) => x.src.endsWith("/agntei-mission-cockpit-desktop.webp")) ?? next.shots?.find((x) => x.form !== "mobile");

  return (
    <Optic className={`${agreementSerif.variable} ${s.page}`}>
      <Opening
        title={workName(item)}
        lead="Our own e-signature and agreement platform. It reads a contract, takes it to signature and keeps the dates the contract creates."
        note="Own product, in development. Every screen on this page is a local run with fictional companies."
        trail={[
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: workName(item), path: `/work/${item.slug}` },
        ]}
        start="/start"
      />

      <Room ground="porcelain" bleed aria-labelledby="clause-title">
        <div className={`${o.wrap} ${s.what}`}>
          <p className={o.title}>
            An agreement tends to be scattered: a file in an inbox, a signature somewhere else, renewal dates in a spreadsheet. SignPro keeps its whole life in one record, from the first reading of the document to the signed file and the obligations that follow.
          </p>
          <p className={o.body}>It is a Next.js app on PostgreSQL, with a developer API and an MCP server so other software can work with the same record.</p>
        </div>
        <Clause>
          <h2 id="clause-title" className={o.headline}>
            Every finding points to its clause
          </h2>
          <p className={o.lede}>
            Its built-in reader works by fixed rules. It flags what needs attention and keeps the wording it relied on.{" "}
            <a href="#screen-read" className={o.link}>
              See the screen
            </a>
          </p>
        </Clause>
      </Room>

      <Room tight>
        <Notice title="The clause becomes a date to keep" />
        <div className={`${o.wrap} ${s.refusal}`}>
          <h3 className={o.title}>One clause has no date, and SignPro says why</h3>
          <div>
            <p className={o.lede}>
              Termination for material breach. “This is a right rather than a scheduled event, so it has no date.”
            </p>
            <p className={`${o.small} ${s.aside}`}>
              SignPro’s own words, on Section 2.3.{" "}
              <a href="#screen-executed" className={o.link}>
                See the screen
              </a>
            </p>
          </div>
        </div>
      </Room>

      <Room ground="sky" tight id="confirm" className={confirm.room} aria-labelledby="confirm-title">
        <Sky sun={74} className={confirm.sky} />
        <Confirm shot={shot("signpro-execution-room-review-mobile")}>
          <h2 id="confirm-title" className={o.display}>
            The button stays off until the signer says who they are
          </h2>
          <p className={o.lede}>Tick the statement. This copy is rebuilt from the screen and sends nothing.</p>
        </Confirm>
      </Room>

      <Room ground="porcelain" tight>
        <Digest sentence={SENTENCE} first={createHash("sha256").update(SENTENCE).digest("hex")} record={RECORD}>
          <h2 id="digest-title" className={o.headline}>
            Change one word and the digest changes
          </h2>
          <p className={o.lede}>A digest is 64 characters worked out from every byte. An executed agreement carries two: the source and the signed file.</p>
        </Digest>
      </Room>

      <Room tight className={s.log} aria-labelledby="log-title">
        <Log
          shot={shot("signpro-dev-requests-desktop")}
          title="Every API call is logged, failures too"
          says="This one asked for an agreement that was not there. The log keeps it with the rest: the answer, the 10 milliseconds it took, and a request ID to quote."
        />
        <div className={s.retries}>
          <Retries title="A delivery that fails is tried eight more times" basis="Drawn from the waits in the source. No delivery was attempted." />
        </div>
      </Room>

      <Room ground="porcelain" tight className={s.policy} aria-labelledby="policy-title">
        <div className={`${o.wrap} ${s.split}`}>
          <h2 id="policy-title" className={o.headline}>
            People can only reach their own agreements
          </h2>
          <p className={o.lede}>Every user request runs in PostgreSQL under a <span className={s.whole}>least-privilege</span> role.</p>
        </div>
        <Policy says="A person who asks for their own agreement meets a policy that lets them reach the row. A person who asks for somebody else’s is stopped by the policy, and no row comes back. System work comes in under a role of its own." />
        <div className={o.wrap}>
          <p className={`${o.title} ${s.count}`}>
            Every mark is one of 473 policies and every cell one of 125 tables, built by 77 migration files. <span>Beside them, 171 test files and 51 end-to-end specs.</span>
          </p>
        </div>
      </Room>

      <Room tight className={screens.room} aria-labelledby="screens-title">
        <div className={o.wrap}>
          <h2 id="screens-title" className={o.headline}>
            All ten screens
          </h2>
        </div>
        <Screens steps={steps} />
      </Room>

      <Room ground="porcelain" tight aria-labelledby="stands-title">
        <div className={`${o.wrap} ${s.status}`}>
          <div className={s.stands}>
            <h2 id="stands-title" className={o.headline}>
              Where it stands
            </h2>
            <p className={o.lede}>{status.line}</p>
          </div>
          <div className={s.unchecked}>
            <h2 className={o.title}>Not verified yet</h2>
            <ul role="list">
              {status.notVerified.map((t) => (
                <li key={t} className={o.body}>
                  {t}
                </li>
              ))}
            </ul>
            <details className={o.ask}>
              <summary>
                How each claim was checked
                <Plus />
              </summary>
              <dl className={s.basis}>
                {item.capabilities?.map((c) => (
                  <div key={c.name}>
                    <dt>{c.name}</dt>
                    <dd>
                      {c.detail} <b>{c.basis}.</b>
                    </dd>
                  </div>
                ))}
                <div>
                  <dt>The captures</dt>
                  <dd>
                    {status.disclosure} {status.redactions?.join(" ")}
                  </dd>
                </div>
              </dl>
            </details>
          </div>
          <div className={s.foot}>
            <nav aria-labelledby="services-title" className={s.services}>
              <h2 id="services-title" className={o.sub}>
                The work behind it
              </h2>
              <ul role="list">
                {services.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/services/${p.slug}`}>{p.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className={s.start}>
              <Button href="/start?from=work" arrow>
                Start a project
              </Button>
              <p className={o.small}>
                Or{" "}
                <Link href="/architect" className={o.link}>
                  plan it with Project Architect
                </Link>{" "}
                or{" "}
                <Link href="/intelligence" className={o.link}>
                  ask {brand.name} Intelligence
                </Link>
              </p>
            </div>
          </div>
        </div>
      </Room>

      {nextShot && (
        <Room bleed aria-labelledby="next-title">
          <Link href={`/work/${next.slug}`} className={s.nextLink}>
            {/* A plain img: one wide crop of the capture, at its own pixels or fewer. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={nextShot.src} alt={nextShot.alt} width={1600} height={1000} loading="lazy" decoding="async" />
            <div className={o.wrap}>
              <h2 id="next-title" className={o.display}>
                {workName(next)}
              </h2>
              <p className={o.lede}>Our own product too: a command center for a workforce of AI agents.</p>
            </div>
          </Link>
        </Room>
      )}
    </Optic>
  );
}
