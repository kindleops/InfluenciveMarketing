import { createHash } from "node:crypto";
import Link from "next/link";
import { brand } from "@/config/brand";
import { getWork, workName, type WorkItem } from "@/content/work";
import { published } from "@/seo/registry";
import { Close, Optic, Room, Sky } from "../Optic";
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
const PARTS: Record<string, Pick<Step, "hand" | "lap" | "foot" | "low">> = {
  Command: { hand: [0, 0], lap: [290, 22] },
  Read: { hand: [1172, 550], lap: ["right", 164] },
  Sign: { hand: [0, 0], lap: ["right", 400], foot: true },
  Confirm: { hand: [0, 0], lap: ["right", 400], foot: true, low: true },
  Executed: { hand: [1170, 226], lap: ["right", 149] },
  Audit: { hand: [1170, 448], lap: ["right", 400] },
  Vault: { hand: [300, 516], lap: [290, 400] },
  Keys: { hand: [322, 566], lap: [300, 400] },
  Requests: { hand: [322, 270], lap: [300, 262] },
  Webhooks: { hand: [300, 268], lap: [300, 250] },
};

const PLAN = "The plan of one mission: two tasks start first, fixing the focus order of a checkout form and adding visible focus styles, and a third then verifies the fixes. All three are paused.";

/* The phone and the contract of the opening, the next morning: the amendment is signed. */
function Dawn() {
  return (
    <picture className={s.dawn}>
      <source media="(max-width: 859px)" type="image/avif" srcSet="/optic/signpro/dawn-tall.avif" />
      <source media="(max-width: 859px)" type="image/webp" srcSet="/optic/signpro/dawn-tall.webp" />
      <source type="image/avif" srcSet="/optic/signpro/dawn-wide.avif" />
      <img
        src="/optic/signpro/dawn-wide.webp"
        alt="The same phone on the printed contract at first light. Its screen now shows Amendment No. 2 executed, and the next date to keep: notice of non-renewal, January 12, 2029"
        width={2000}
        height={820}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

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
  /* The next file, by name: its sentence and its picture are written for it. */
  const next = getWork("agntei");
  const plan = next?.shots?.find((x) => x.src.endsWith("/agntei-mission-cockpit-desktop.webp"));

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
            Each finding here points to its clause
          </h2>
          <p className={o.lede}>
            SignPro’s built-in reader works by fixed rules. It flags what needs attention and keeps the wording it relied on.{" "}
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
              SignPro’s own words, on <span className={s.whole}>Section 2.3.</span>{" "}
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
          <p className={o.lede}>Check the box. This copy is rebuilt from the screen and sends nothing.</p>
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
          title="Every call with a key is logged, failures too"
          says="This one asked for an agreement that was not there. The log keeps it with the rest: the answer, the 10 milliseconds it took, and a request ID to quote."
        />
        <div className={s.retries}>
          <Retries title="A delivery that fails is tried eight more times" basis="Drawn from the waits in the source. No delivery was attempted." />
        </div>
      </Room>

      <Room ground="porcelain" tight aria-labelledby="policy-title">
        <Policy says="A person who asks for an agreement in their own workspace meets a policy that lets them reach the row. A person who asks for one outside it is stopped by the policy, and no row comes back. System work comes in under a role of its own.">
          <h2 id="policy-title" className={o.headline}>
            People only reach agreements in their own workspace
          </h2>
        </Policy>
        <div className={`${o.wrap} ${s.count}`}>
          <p className={o.title}>Every mark is one of 473 policies, and every cell one of 125 tables</p>
          <p className={o.lede}>
            Every user request runs in PostgreSQL under a <span className={s.whole}>least-privilege</span> role. The tables are built by 77 migration files, and beside them are 171 test files and 51 <span className={s.whole}>end-to-end specs.</span> Counted on <span className={s.whole}>December 12, 2026.</span>
          </p>
        </div>
      </Room>

      <Room tight className={screens.room} aria-labelledby="screens-title">
        <div className={o.wrap}>
          <h2 id="screens-title" className={o.headline}>
            Ten screens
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
              <p className={o.body}>{item.evidence?.[0].support}</p>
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
        </div>
      </Room>

      {next && plan && (
        <Room className={s.nextRoom} aria-labelledby="next-title">
          <div className={`${o.wrap} ${s.next}`}>
            <div>
              <h2 id="next-title" className={o.display}>
                {workName(next)}
              </h2>
              <p className={o.lede}>Our own product too: a command center for a workforce of AI agents.</p>
              <Link href={`/work/${next.slug}`} className={`${o.link} ${s.see}`}>
                See {workName(next)}
              </Link>
            </div>
            <div className={s.plan}>
              {/* A plain img: the plan of one mission, cut from the capture at its own pixels. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={plan.src} alt={PLAN} width={1600} height={1000} loading="lazy" decoding="async" />
            </div>
          </div>
        </Room>
      )}

      <Close className={s.end} title="Tell us about the product you want built" lead="What it has to do, who will use it, and what it replaces." href="/start?from=work" sun={57} object={<Dawn />}>
        <Link href="/architect" className={o.link}>
          Plan it with Project Architect
        </Link>
        <Link href="/intelligence" className={o.link}>
          Ask {brand.name} Intelligence
        </Link>
      </Close>
    </Optic>
  );
}
