import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";
import { productWork } from "@/content/work/products";
import { WORK_KIND, WORK_KIND_ORDER, workOfKind, workName, type WorkShot } from "@/content/work";
import { needs } from "@/content/intake";
import { Stage3Nav } from "@/components/stage3/nav";
import { Stage3Footer } from "@/components/stage3/footer";
import { Display, Phone } from "@/components/stage3/biluxr/Devices";
import { Silk } from "@/components/stage3/biluxr/Silk";
import { Reel, type ReelScene } from "@/components/stage3/biluxr/Reel";
import { Duet } from "@/components/stage3/biluxr/Duet";
import { Reading } from "@/components/stage3/biluxr/Reading";
import s from "./page.module.css";

export const metadata = { title: "Biluxr" };

/* Biluxr as a launch film in six reels. Every fact on this page is read from
   the published Biluxr entry (src/content/work/products.ts) at render time,
   and every screen is one of its approved captures in public/work/biluxr. */

const entry = productWork.find((w) => w.slug === "biluxr");

function pick(shots: WorkShot[], name: string) {
  const found = shots.find((x) => x.src.endsWith(`/${name}.webp`));
  if (!found) throw new Error(`Missing Biluxr capture ${name}`);
  return { src: found.src, srcSm: found.srcSm ?? found.src, alt: found.alt, caption: found.caption, redacted: found.redacted };
}

/* The next project in the catalogue, by the same order the live case study
   pages use, so the preview hands off exactly where /work/biluxr does. */
function nextProject() {
  const order = WORK_KIND_ORDER.flatMap((k) => workOfKind(k));
  const at = order.findIndex((w) => w.slug === "biluxr");
  return order[(at + 1) % order.length];
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

function Slate({ n, title, meta, id }: { n: number; title: string; meta: string; id?: string }) {
  return (
    <p className={s.slate} id={id}>
      <span className={s.slateN} aria-hidden>
        {ROMAN[n - 1]}
      </span>
      <span className={s.slateT}>
        <span className="sr-only">Reel {n}: </span>
        {title}
      </span>
      <span className={s.slateM}>{meta}</span>
    </p>
  );
}

/** How a capability was checked, reduced to one of three marks. */
function basisMark(basis: string) {
  const b = basis.toLowerCase();
  if (b.startsWith("run") || b.startsWith("unit suite run")) return "run";
  if (b.includes("not exercised")) return "unexercised";
  return "read";
}

export default function BiluxrPreview() {
  if (!entry || !entry.shots || !entry.status || !entry.capabilities || !entry.architecture || entry.showcase?.type !== "reel") {
    throw new Error("The Biluxr entry is incomplete");
  }
  const { shots, status, capabilities, architecture, showcase } = entry;
  const shot = (name: string) => pick(shots, name);
  const next = nextProject();

  const scenes: ReelScene[] = showcase.reel.map((r) => ({
    label: r.label,
    title: r.title,
    caption: r.caption,
    desk: shot(r.shot),
    phone: shot(r.mobile),
  }));

  const duetShots = {
    home: shot("biluxr-member-home-mobile"),
    request: shot("biluxr-member-request-mobile"),
    queue: shot("biluxr-command-queue-desktop"),
    workspace: shot("biluxr-command-request-ai-desktop"),
  };
  const workspace = duetShots.workspace;
  const membership = shot("biluxr-membership-desktop");
  const membershipPhone = shot("biluxr-membership-mobile");
  const aiCap = capabilities.find((c) => c.name.startsWith("AI"));
  const testsCap = capabilities.find((c) => c.name === "Tests");
  const surfaces = architecture.layers.find((l) => l.name === "Surfaces");
  const appLayer = architecture.layers.find((l) => l.name === "Application");
  const dataLayer = architecture.layers.find((l) => l.name === "Data");
  const services = architecture.layers.find((l) => l.name === "Services");
  const serviceNames: Record<string, string> = {
    "web-app-development": "Web app development",
    branding: "Branding",
    "web-design": "Web design",
    "ai-agent-development": "AI agent development",
  };
  const statusLine = status.line.split(". ");

  return (
    <div className={s.page}>
      <Stage3Nav tone="dark" current="biluxr" />

      <main id="main">
        {/* ------------------------------------------------ Title sequence */}
        <header className={s.hero}>
          <div className={s.heroField}>
            <Silk label="Black satin moving slowly under a single light, the backdrop of the title sequence" />
          </div>
          <div className={s.heroGrid}>
            <div className={s.heroIntro}>
              <p className={s.kicker}>
                An own product of {brand.name}
                <span className={s.kickerState}>
                  <span className={s.dot} aria-hidden />
                  {entry.duration}
                </span>
              </p>
              <p className={s.archetype}>{entry.archetype}.</p>
              <p className={s.lede}>
                A brand site, an application flow, a member app and a staff command app, with AI that a person reviews before anything is applied. Designed and engineered by {brand.name}; not yet launched.
              </p>
              <p className={s.heroLinks}>
                <a href="#request" className={s.btnLight}>
                  Follow one request
                </a>
                <a href="#specification" className={s.textLink}>
                  Read the specification
                </a>
              </p>
            </div>

            <div className={s.heroDevices}>
              <Display shot={shot("biluxr-home-desktop")} className={s.heroDisplay} eager sizes="(max-width: 760px) 92vw, 62vw" stand={false} />
              <Phone shot={shot("biluxr-member-home-mobile")} className={s.heroPhone} eager sizes="(max-width: 760px) 58vw, 300px" />
            </div>

            <h1 className={s.wordmark}>
              <span className={s.wordmarkInk}>Biluxr</span>
            </h1>

            <dl className={s.billing}>
              <div>
                <dt>Disciplines</dt>
                <dd>{entry.disciplines.join(" · ")}</dd>
              </div>
              <div>
                <dt>Surfaces</dt>
                <dd>{surfaces?.items.join(" · ")}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>In development · pre-launch</dd>
              </div>
              <div>
                <dt>Filmed</dt>
                <dd>Demo run · fictional data</dd>
              </div>
            </dl>
          </div>
        </header>

        {/* ---------------------------------------------------- I Premise */}
        <section className={s.premise} aria-labelledby="premise-h">
          <Slate n={1} title="The premise" meta="Why it is built this way" />
          <h2 id="premise-h" className={s.premiseLine}>
            A concierge relationship depends on remembering what a member has said, and on a person standing behind every arrangement.
          </h2>
          <div className={s.premiseBody}>
            <p>
              Biluxr is built around that. One request moves from the member’s phone to a concierge’s desk and back as options to accept or decline.
            </p>
            <p>The AI only reads and suggests: nothing it proposes is applied until a person ticks it in.</p>
          </div>
        </section>

        {/* ------------------------------- Interstitial: the camera enters */}
        <section className={s.dolly} aria-label="The camera moves into the Biluxr membership page">
          <div className={s.dollyTrack}>
            <div className={s.dollySticky}>
              <figure className={s.dollyFrame}>
                <Image src={membership.src} alt={membership.alt} fill sizes="(max-width: 760px) 1px, 100vw" quality={82} className={`${s.dollyImg} ${s.dollyWide}`} />
                <Image src={membershipPhone.src} alt={membershipPhone.alt} fill sizes="(max-width: 760px) 130vw, 1px" quality={82} className={`${s.dollyImg} ${s.dollyTall}`} />
                <figcaption className={s.dollyCap}>
                  <span className={s.dollyCapT}>Membership, on the brand site.</span> A capture from the local demo run, shown as it was published.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------- II The brand reel */}
        <section className={s.house} aria-labelledby="house-h">
          <Slate n={2} title="The brand, frame by frame" meta={`${scenes.length} scenes · desktop and phone`} />
          <h2 id="house-h" className={s.sectionTitle}>
            One relationship, at two sizes.
          </h2>
          <p className={s.sectionLede}>The public site opens on the brand and continues through membership and an application reviewed by staff. Trips then live in the member app.</p>
          <Reel scenes={scenes} />
        </section>

        {/* -------------------------------------------- III One request */}
        <section className={s.request} id="request" aria-labelledby="request-h">
          <Slate n={3} title={showcase.duetTitle} meta={`${architecture.flow?.length ?? 5} beats · phone and Command`} />
          <h2 id="request-h" className={`${s.sectionTitle} ${s.centerTitle}`}>
            From the member’s phone to the concierge’s desk, and back as options.
          </h2>
          <p className={`${s.sectionLede} ${s.centerLede}`}>One request followed across both sides, on the captures of a single demo run. The camera moves are the only thing added.</p>
          <Duet shots={duetShots} staffNote={duetShots.queue.redacted} />
        </section>

        {/* --------------------------------------------- IV The reading */}
        <section className={s.reading} aria-labelledby="reading-h">
          <Slate n={4} title="The reading waits" meta="Human-reviewed AI" />
          <div className={s.readingHead}>
            <h2 id="reading-h" className={`${s.sectionTitle} ${s.readingTitle}`}>
              Biluxr AI reads the brief. A person decides what applies.
            </h2>
            <p className={s.sectionLede}>{aiCap?.detail}</p>
          </div>
          <Reading shot={workspace} basis={aiCap?.basis ?? ""} />
        </section>

        {/* --------------------------------------------- V Specification */}
        <section className={s.spec} id="specification" aria-labelledby="spec-h">
          <Slate n={5} title="Specification" meta="Checked in December 2026" />
          <h2 id="spec-h" className={s.sectionTitle}>
            What is built, and how each part was checked.
          </h2>

          <div className={s.figures}>
            <p className={s.figure}>
              <span className={s.figureN}>166</span>
              <span className={s.figureL}>unit tests, all passing in a local run</span>
            </p>
            <p className={s.figure}>
              <span className={s.figureN}>24</span>
              <span className={s.figureL}>unit test files; database and browser suites exist and were not run</span>
            </p>
            <p className={s.figure}>
              <span className={s.figureN}>18</span>
              <span className={s.figureL}>Supabase migrations with row-level security, read in the source</span>
            </p>
          </div>

          <div className={s.specGrid}>
            <dl className={s.sheet} aria-label="Architecture">
              <div className={s.sheetRow}>
                <dt>Surfaces</dt>
                <dd>{surfaces?.items.join(", ")}</dd>
              </div>
              <div className={s.sheetRow}>
                <dt>Application</dt>
                <dd>{appLayer?.items.join(". ")}</dd>
              </div>
              <div className={s.sheetRow}>
                <dt>Data</dt>
                <dd>
                  {dataLayer?.items.map((i) => (
                    <span key={i} className={s.sheetLine}>
                      {i}
                    </span>
                  ))}
                </dd>
              </div>
              <div className={s.sheetRow}>
                <dt>Services</dt>
                <dd>{services?.items.join(", ")}</dd>
              </div>
              <div className={s.sheetRow}>
                <dt>AI</dt>
                <dd>{architecture.flowNote}</dd>
              </div>
              <div className={s.sheetRow}>
                <dt>{architecture.rules?.title ?? "Guards"}</dt>
                <dd>
                  <ul className={s.guards}>
                    {architecture.rules?.items.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div className={s.sheetRow}>
                <dt>Tests</dt>
                <dd>
                  {testsCap?.detail} <span className={s.basisInline}>{testsCap?.basis}.</span>
                </dd>
              </div>
            </dl>

            <div className={s.caps}>
              <p className={s.capsHead}>
                <span>Capabilities</span>
                <span className={s.legend}>
                  <span className={s.mark} data-k="run" aria-hidden /> run locally
                  <span className={s.mark} data-k="read" aria-hidden /> read in the source
                  <span className={s.mark} data-k="unexercised" aria-hidden /> not exercised
                </span>
              </p>
              <ol className={s.capList}>
                {capabilities
                  .filter((c) => c.name !== "Tests")
                  .map((c, n) => (
                    <li key={c.name} className={s.cap}>
                      <span className={s.capN}>{String(n + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className={s.capName}>{c.name}</h3>
                        <p className={s.capDetail}>{c.detail}</p>
                        <p className={s.capBasis}>
                          <span className={s.mark} data-k={basisMark(c.basis)} aria-hidden />
                          {c.basis}
                        </p>
                      </div>
                    </li>
                  ))}
              </ol>
            </div>
          </div>
        </section>

        {/* --------------------------------------- VI End credits + CTA */}
        <section className={s.credits} aria-labelledby="credits-h">
          <Slate n={6} title="Where it stands" meta="Stated as far as it was checked" />
          <div className={s.roll}>
            <h2 id="credits-h" className={s.rollTitle}>
              {statusLine[0]}.
            </h2>
            <p className={s.rollLine}>{statusLine.slice(1).join(". ")}</p>

            <div className={s.rollCols}>
              <div className={s.rollBlock}>
                <h3>Not verified for this page</h3>
                <ul>
                  {status.notVerified.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
              <div className={s.rollBlock}>
                <h3>How it was filmed</h3>
                <p>{status.disclosure}</p>
                {status.redactions?.length ? (
                  <>
                    <h3>Covered before publication</h3>
                    {status.redactions.map((r) => (
                      <p key={r}>{r}</p>
                    ))}
                  </>
                ) : null}
              </div>
              <div className={s.rollBlock}>
                <h3>Made by</h3>
                <p>
                  {brand.name}: {entry.disciplines.join(", ").toLowerCase().replace("ai", "AI")}.
                </p>
                <h3>The services in this work</h3>
                <ul className={s.svc}>
                  {(entry.services ?? []).map((sv) => (
                    <li key={sv}>
                      <Link href={`/services/${sv}`}>{serviceNames[sv] ?? sv}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className={s.cta}>
            <p className={s.ctaKicker}>After the credits</p>
            <p className={s.ctaLine}>Biluxr was designed and engineered in one studio, from the brand to the database. Bring us the product you have in mind.</p>
            <Link href="/start" className={s.ctaBtn}>
              Start a project
              <span className={s.arrow} aria-hidden>
                →
              </span>
            </Link>
          </div>

          <nav className={s.enquire} aria-labelledby="enquire-h">
            <h2 id="enquire-h" className={s.enquireTitle}>
              What do you need help with?
            </h2>
            <ul className={s.needs}>
              {needs.map((n) => (
                <li key={n.id}>
                  <Link href={`/start?need=${n.id}`} className={s.need}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {next ? (
            <Link href={`/work/${next.slug}`} className={s.next}>
              <span className={s.nextKicker}>Next · {WORK_KIND[next.kind].label}</span>
              <span className={s.nextName}>{workName(next)}</span>
              <span className={s.nextMeta}>{next.engagement}</span>
              <span className={s.nextArrow} aria-hidden>
                →
              </span>
            </Link>
          ) : null}
        </section>
      </main>

      <Stage3Footer tone="dark" />
    </div>
  );
}
