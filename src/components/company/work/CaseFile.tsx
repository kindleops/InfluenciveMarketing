import Link from "next/link";
import {
  WORK_KIND,
  WORK_STAGE,
  workName,
  type WorkItem,
  type WorkShot,
} from "@/content/work";
import { Bench } from "../Bench";
import { Band, Head } from "../Kit";
import { Sheet } from "../Lower";
import { Browser, Tick } from "../Parts";
import { Walkthrough, type WalkStep } from "./Walkthrough";
import s from "./case.module.css";

/*
 * A case file in the company pages' frame. The hero carries the entry's own
 * screen: its captures to step through, or, for an entry without captures,
 * a window drawn from what it describes. Below: what it does as a bench you
 * choose from, how it is built on one ruled sheet, where it stands, and the
 * way on. Everything comes from src/content/work; nothing is added here.
 */

const name = (src: string) =>
  src
    .split("/")
    .pop()!
    .replace(/(-sm)?\.webp$/, "");

/** The captures as walkthrough steps: the showcase's own order, or every desktop screen paired with its phone. */
export function walkSteps(item: WorkItem): { steps: WalkStep[]; rail: string } {
  const shots = item.shots ?? [];
  const by = (n?: string) =>
    n ? shots.find((x) => name(x.src) === n) : undefined;
  const sc = item.showcase;
  if (sc?.type === "lifecycle")
    return {
      rail: "Agreement lifecycle",
      steps: sc.steps.map((x) => ({
        label: x.station,
        title: x.title,
        caption: x.caption,
        shot: by(x.shot),
        phone: by(x.mobile),
      })),
    };
  if (sc?.type === "chapters")
    return {
      rail: "Chapters",
      steps: sc.chapters.map((x) => ({
        label: x.title,
        title: x.title,
        caption: x.caption,
        shot: by(x.shot),
        phone: by(x.mobile),
      })),
    };
  if (sc?.type === "reel") {
    const reel: WalkStep[] = sc.reel.map((x) => ({
      label: x.label,
      title: x.title,
      caption: x.caption,
      shot: by(x.shot),
      phone: by(x.mobile),
    }));
    const duet: WalkStep[] = sc.duet.map((x) => {
      const shot = by(x.shot);
      const phone = shot?.form === "mobile";
      return {
        label: x.title,
        title: x.title,
        caption: x.caption,
        shot: phone ? undefined : shot,
        phone: phone ? shot : undefined,
      };
    });
    return { rail: "Screens", steps: [...reel, ...duet] };
  }
  const steps = shots
    .filter((x) => x.form !== "mobile")
    .map((x) => {
      const base = name(x.src);
      const phone = by(base.replace(/-desktop$/, "-mobile"));
      const label = base
        .replace(`${item.slug}-`, "")
        .replace(/-desktop$/, "")
        .replace(/-/g, " ");
      return {
        label: label.charAt(0).toUpperCase() + label.slice(1),
        title: x.caption,
        caption: phone?.caption ?? "",
        shot: x,
        phone,
      };
    });
  return { rail: "Screens", steps };
}

/** The hero's screen for an entry with captures. */
export function CaseCaptures({ item }: { item: WorkItem }) {
  const { steps, rail } = walkSteps(item);
  const all: WorkShot[] = item.shots ?? [];
  return (
    <div className={s.captures}>
      <Walkthrough
        steps={steps}
        rail={rail}
        url={`${item.slug}.localhost`}
        all={all}
      />
      <p className={s.disclose}>
        Local runs on synthetic data. Select the screen to enlarge it.
      </p>
    </div>
  );
}

/**
 * The hero's screen for an entry without captures, drawn from what it
 * describes: the parts of the system, and the checks that run against it
 * (or, for a concept, what would be measured from a baseline).
 */
export function CaseWindow({ item }: { item: WorkItem }) {
  const concept = item.kind === "concept";
  const parts = item.system.slice(0, 4);
  return (
    <Browser
      url={concept ? `plan.example/${item.slug}` : `localhost:3000/checks`}
      className={s.window}
    >
      <div className={s.plan} data-only={concept ? undefined : ""}>
        <div className={s.planHead}>
          <p className={s.planTitle}>
            {concept
              ? `${item.title}: the system we would build`
              : `${item.title}: the system and its checks`}
          </p>
          <p className={s.planMeta}>
            {concept
              ? "Concept · no client named"
              : `${item.system.length} parts · ${item.signals.length} checks`}
          </p>
        </div>
        {concept && (
          <ul className={s.parts} role="list">
            {parts.map((p) => (
              <li key={p.name}>
                <p className={s.partName}>{p.name}</p>
                <p className={s.partText}>{p.detail}</p>
              </li>
            ))}
          </ul>
        )}
        <div className={s.checks}>
          <p className={s.checksHead}>
            {concept
              ? "Would measure, from a baseline"
              : "Checks that run against it"}
          </p>
          <ul role="list">
            {item.signals.map((x) => (
              <li key={x}>
                {concept ? (
                  <span className={s.dash} aria-hidden="true" />
                ) : (
                  <Tick done />
                )}
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Browser>
  );
}

/** Everything under the hero. */
export function CaseBody({
  item,
  related,
  next,
}: {
  item: WorkItem;
  related: { slug: string; name: string }[];
  next?: WorkItem;
}) {
  const kind = WORK_KIND[item.kind];
  const stage =
    item.stageLabel ?? (item.stage ? WORK_STAGE[item.stage] : undefined);
  const caps = item.capabilities ?? [];
  const arch = item.architecture;
  const status = item.status;
  const concept = item.kind === "concept";

  return (
    <>
      {caps.length > 0 ? (
        <Band id="does" label="caps-title" light="silver" at="right">
          <Head
            id="caps-title"
            title={["What it does,", "as verified."]}
            lead="Each item says how it was checked: run locally on synthetic data, or read in the source and not run."
            side
          />
          <Bench
            label="Capabilities"
            items={caps.map((c) => ({
              key: c.name,
              name: c.name,
              panel: (
                <>
                  <h3>{c.name}</h3>
                  <p>{c.detail}</p>
                  <p className={s.basis}>
                    <b>How it was checked.</b> {c.basis}
                  </p>
                </>
              ),
            }))}
          />
        </Band>
      ) : (
        <Band id="approach" label="approach-title" light="silver" at="right">
          <Head
            id="approach-title"
            title={
              concept
                ? ["The approach", "we would take."]
                : ["How it was built,", "in order."]
            }
            lead={item.challenge.split(/(?<=[.!?])\s/)[0]}
            side
          />
          <Bench
            label={concept ? "The approach" : "How it was built"}
            items={item.approach.map((a) => ({
              key: a.step,
              name: a.step,
              panel: (
                <>
                  <h3>{a.step}</h3>
                  <p>{a.detail}</p>
                </>
              ),
            }))}
          />
        </Band>
      )}

      {arch && (
        <Band id="built" label="arch-title" tight>
          <Head id="arch-title" title={["How it is built.", arch.title]} side />
          {arch.flow && (
            <ol className={s.flow} aria-label="Flow">
              {arch.flow.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ol>
          )}
          <Sheet
            columns={["Layer", "What is in it"]}
            rows={[
              ...arch.layers.map((l) => ({
                title: l.name,
                text: l.items.join(" · "),
              })),
              ...(arch.rules && arch.rules.items.length
                ? [
                    {
                      title: arch.rules.title,
                      text: arch.rules.items.join(" · "),
                    },
                  ]
                : []),
              ...(arch.facts && arch.facts.length
                ? [
                    {
                      title: "Counted in the source",
                      text: arch.facts.join(" · "),
                    },
                  ]
                : []),
            ]}
          />
        </Band>
      )}

      {!arch &&
        !caps.length &&
        item.kind !== "concept" &&
        item.system.length > 0 && (
          <Band id="built" label="arch-title" tight>
            <Head
              id="arch-title"
              title={["How it is built.", "Part by part."]}
              side
            />
            <Bench
              label="Parts"
              items={item.system.map((x) => ({
                key: x.name,
                name: x.name,
                panel: (
                  <>
                    <h3>{x.name}</h3>
                    <p>{x.detail}</p>
                  </>
                ),
              }))}
            />
          </Band>
        )}

      {status ? (
        <Band id="status" label="status-title" tight>
          <div className={s.status}>
            <div>
              <h2 id="status-title" className={s.h2}>
                Where it stands
              </h2>
              {stage && <p className={s.stage}>{stage}</p>}
              <p className={s.line}>{status.line}</p>
            </div>
            <div>
              <h3 className={s.h3}>Not verified</h3>
              <ul className={s.list} role="list">
                {status.notVerified.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <details className={s.more}>
                <summary>How the captures were made</summary>
                <p>{status.disclosure}</p>
                {status.redactions && status.redactions.length > 0 && (
                  <ul
                    className={s.list}
                    role="list"
                    aria-label="Left out before publishing"
                  >
                    {status.redactions.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                )}
              </details>
            </div>
          </div>
        </Band>
      ) : (
        <Band id="status" label="status-title" tight>
          <div className={s.status}>
            <div>
              <h2 id="status-title" className={s.h2}>
                {concept ? "What this is" : "What supports this"}
              </h2>
              <p className={s.line}>{kind.note}</p>
            </div>
            <ul className={s.evidence} role="list">
              {item.evidence.map((e) => (
                <li key={e.claim}>
                  <p className={s.claim}>{e.claim}</p>
                  <p className={s.support}>
                    {e.support}
                    {e.ref && (
                      <>
                        {" "}
                        <code>{e.ref}</code>
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Band>
      )}

      {(related.length > 0 || (next && next.slug !== item.slug)) && (
        <nav className={s.onward} aria-label="More">
          <div className={s.onwardWrap}>
            {related.length > 0 && (
              <div className={s.uses}>
                <p className={s.usesHead}>The services it uses</p>
                <ul role="list">
                  {related.map((r) => (
                    <li key={r.slug}>
                      <Link href={`/services/${r.slug}`}>{r.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {next && next.slug !== item.slug && (
              <Link href={`/work/${next.slug}`} className={s.next}>
                <span className={s.nextLabel}>
                  Next: {WORK_KIND[next.kind].label}
                </span>
                <span className={s.nextName}>
                  {workName(next)}
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
                  </svg>
                </span>
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
