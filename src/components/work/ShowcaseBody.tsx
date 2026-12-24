import Link from "next/link";
import { WORK_STAGE, type WorkItem } from "@/content/work";
import { Eyebrow } from "@/components/ui/Typography";
import { Section } from "@/components/ui/Surface";
import { Architecture } from "./Architecture";
import { ChapterReel } from "./ChapterReel";
import { FilmReel } from "./FilmReel";
import { Lifecycle } from "./Lifecycle";
import { WorkGallery } from "./WorkGallery";
import s from "./ShowcaseBody.module.css";

/** A long statement reads as one large sentence, then the rest at body size. */
function splitLead(text: string): [string, string] {
  if (text.length < 220) return [text, ""];
  const i = text.search(/(?<=[.!?])\s/);
  return i < 0 ? [text, ""] : [text.slice(0, i), text.slice(i + 1)];
}

/**
 * The case-file body for own products and internal systems: captures or an
 * individual walkthrough, what it is, what it does as verified, how it is
 * built, where it stands, and the services behind it. Everything comes from
 * src/content/work; nothing is added here.
 */
export function ShowcaseBody({ item, related }: { item: WorkItem; related: { slug: string; name: string }[] }) {
  let n = 0;
  const idx = () => String(++n).padStart(2, "0");
  const shots = item.shots ?? [];
  const sc = item.showcase;
  const [lead, rest] = splitLead(item.challenge);
  const stage = item.stageLabel ?? (item.stage ? WORK_STAGE[item.stage] : undefined);

  const head = (id: string, eyebrow: string, title: string, lede?: string) => (
    <div className={s.head}>
      <Eyebrow index={idx()}>{eyebrow}</Eyebrow>
      <div>
        <h2 id={id} className={s.h2}>
          {title}
        </h2>
        {lede && <p className={s.lede}>{lede}</p>}
      </div>
    </div>
  );

  const media = sc ? (
    sc.type === "lifecycle" ? (
      <Lifecycle showcase={sc} shots={shots} />
    ) : sc.type === "chapters" ? (
      <ChapterReel showcase={sc} shots={shots} />
    ) : (
      <FilmReel showcase={sc} shots={shots} />
    )
  ) : shots.length ? (
    <WorkGallery shots={shots} />
  ) : null;

  const architecture = () =>
    item.architecture && (
      <Section tone="raised" labelledBy="architecture-title">
        {head("architecture-title", "Architecture", "How it is built", shots.length ? undefined : item.status?.disclosure)}
        <Architecture arch={item.architecture} />
      </Section>
    );

  return (
    <>
      {media && (
        <Section tone="dark" labelledBy="captures-title">
          {head("captures-title", sc ? "Walkthrough" : "Captures", sc ? sc.title : "The software, running", sc ? sc.intro : `${shots.length} screens, desktop and phone. Select any screen to enlarge it.`)}
          {media}
          {item.status && (
            <p className={s.note}>
              <b>Captures.</b> {item.status.disclosure}
            </p>
          )}
        </Section>
      )}

      <Section tone="dark" labelledBy="what-title">
        {head("what-title", "Overview", "What it is")}
        <div>
          <p className={s.statement}>{lead}</p>
          {rest && <p className={s.statementRest}>{rest}</p>}
        </div>
      </Section>

      {!shots.length && architecture()}

      {item.capabilities && item.capabilities.length > 0 && (
        <Section tone="dark" labelledBy="caps-title">
          {head(
            "caps-title",
            shots.length ? "Capabilities" : "Principles",
            shots.length ? "What it does, as verified" : "Engineering principles, as verified",
            "Each item says how it was checked: run locally on synthetic data, or read in the source and not run.",
          )}
          <ul className={s.caps}>
            {item.capabilities.map((c) => (
              <li key={c.name} className={s.cap}>
                <h3 className={s.capName}>{c.name}</h3>
                <p className={s.capDetail}>{c.detail}</p>
                <p className={s.basis}>{c.basis}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {shots.length > 0 && architecture()}

      {item.status && (
        <Section tone="dark" labelledBy="status-title">
          {head("status-title", "Status", "Where it stands")}
          <div className={s.status}>
            <div>
              {stage && <p className={s.stage}>{stage}</p>}
              <p className={s.stateLine}>{item.status.line}</p>
            </div>
            <div>
              <div className={s.block}>
                <h3 className={s.subhead}>Not verified</h3>
                <ul className={s.plain}>
                  {item.status.notVerified.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
              <div className={s.block}>
                <h3 className={s.subhead}>Disclosure</h3>
                <p className={s.disclosure}>{item.status.disclosure}</p>
              </div>
              {item.status.redactions && item.status.redactions.length > 0 && (
                <div className={s.block}>
                  <h3 className={s.subhead}>Left out before publishing</h3>
                  <ul className={s.plain}>
                    {item.status.redactions.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </Section>
      )}

      {related.length > 0 && (
        <Section tone="dark" labelledBy="services-title" spacing="tight">
          {head("services-title", "Services", "The services behind it")}
          <ul className={s.related}>
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/services/${r.slug}`}>{r.name}</Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
