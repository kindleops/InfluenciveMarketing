import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { work, workName, workOfKind, WORK_KIND_ORDER, type WorkArchitecture, type WorkItem, type WorkShot } from "@/content/work";
import { published } from "@/seo/registry";
import { Fold } from "../Fold";
import { Crumbs, Room, type Ground } from "../Optic";
import o from "../optic.module.css";
import { Plus } from "../Plus";
import { Look } from "./Looking";
import s from "./cases.module.css";

/*
 * The parts of a case: the words of an opening, a capture cut to what
 * matters, what the product does, how it is built, where it stands and the
 * way to the next one. Each page (Agntei.tsx, Biluxr.tsx …) sets them in its
 * own order on its own ground. Every fact and every alt text comes from the
 * content entry (content/work).
 */

export const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/* ---- Captures --------------------------------------------------------------- */

/** One picture and the part of it to show: left, top, width and height in its own pixels. `opens`: the whole capture, where the picture is a part saved on its own (it has an AVIF beside it). */
export type Cut = { src: string; alt: string; caption?: string; w: number; h: number; at?: readonly [number, number, number, number]; look?: boolean; opens?: string };

/** Finds a capture in the entry by its file name, so no path or alt text is typed twice. */
export const cutsOf = (item: WorkItem) => (name: string, at?: Cut["at"]): Cut => {
  const x = item.shots?.find((k) => k.src.endsWith(`/${name}.webp`));
  if (!x) throw new Error(`The ${item.slug} entry has no capture called ${name}.`);
  const hand = x.form === "mobile";
  return { src: x.src, alt: x.alt, caption: x.caption, w: hand ? 1170 : 1600, h: hand ? 1992 : 1000, at, look: true };
};

/** The captures in the order the page shows them, then the rest. */
export const inOrder = (item: WorkItem, names: string[]): WorkShot[] => {
  const shots = item.shots ?? [];
  const lead = names.map((n) => shots.find((x) => x.src.endsWith(`/${n}.webp`))).filter((x): x is WorkShot => !!x);
  return [...lead, ...shots.filter((x) => !lead.includes(x))];
};

const avif = (c: Cut) => c.src.replace(/webp$/, "avif");

const box = (c: Cut, p: string) => {
  const [x, y, w, h] = c.at ?? [0, 0, c.w, c.h];
  return { [`--${p}w`]: w, [`--${p}h`]: h, [`--${p}s`]: `${(c.w / w) * 100}%`, [`--${p}x`]: `${(-x / w) * 100}%`, [`--${p}y`]: `${(-y / h) * 100}%` };
};

/**
 * A capture, cut to what matters. `hand` is what a phone gets instead:
 * another part, or the product's own phone screen. `framed`: whole on every
 * side, in a frame of its own.
 */
export function Capture({ wide, hand = wide, alt, first, framed, className, children }: { wide: Cut; hand?: Cut; alt?: string; first?: boolean; framed?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={cx(s.cut, framed && s.framed, className)} data-form={!wide.src.includes("-mobile") ? "desk" : (wide.at?.[3] ?? wide.h) > 1000 ? "phone" : undefined} style={{ ...box(wide, "w"), ...box(hand, "h") } as CSSProperties}>
      <picture>
        {hand.src !== wide.src && (
          <>
            {hand.opens && <source media="(max-width: 43.6875em)" type="image/avif" srcSet={avif(hand)} width={hand.w} height={hand.h} />}
            <source media="(max-width: 43.6875em)" srcSet={hand.src} width={hand.w} height={hand.h} />
          </>
        )}
        {wide.opens && <source type="image/avif" srcSet={avif(wide)} />}
        <img src={wide.src} alt={alt ?? wide.alt} width={wide.w} height={wide.h} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" />
      </picture>
      {children}
      {(wide.look ?? !!wide.opens) && <Look src={wide.opens ?? wide.src} label={wide.caption ?? wide.alt} />}
    </div>
  );
}

/* ---- The opening's words ------------------------------------------------------ */

export function Words({ item, lead, note, className, size = o.monument, children }: { item: WorkItem; lead: ReactNode; note: ReactNode; className?: string; size?: string; children?: ReactNode }) {
  const name = workName(item);
  return (
    <div className={cx(s.words, className)}>
      <Crumbs
        trail={[
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name, path: `/work/${item.slug}` },
        ]}
      />
      <h1 id="page-title" className={cx(size, s.name)}>
        {name}
      </h1>
      <div className={s.say}>
        <p className={o.lede}>{lead}</p>
        <div className={o.actions}>
          <Button href="/start" size="lg" arrow>
            Start a project
          </Button>
          <Link href="/work" className={o.link}>
            All work
          </Link>
        </div>
        <p className={cx(o.small, s.note)}>{note}</p>
      </div>
      {children}
    </div>
  );
}

/* ---- What it does --------------------------------------------------------------- */

export function Does({ item, title = "What it does", lead, ground = "porcelain", className, children }: { item: WorkItem; title?: string; lead: ReactNode; ground?: Ground; className?: string; children?: ReactNode }) {
  return (
    <Room ground={ground} tight className={className} aria-labelledby="does-title">
      <div className={o.wrap}>
        <div className={s.head}>
          <h2 id="does-title" className={o.headline}>
            {title}
          </h2>
          <div>
            <p className={o.lede}>{lead}</p>
            {children}
          </div>
        </div>
        <ul className={s.does} role="list">
          {item.capabilities?.map((c) => (
            <li key={c.name}>
              <h3 className={o.sub}>{c.name}</h3>
              <p>{c.detail}</p>
              <p className={s.basis}>{c.basis}</p>
            </li>
          ))}
        </ul>
      </div>
    </Room>
  );
}

/* ---- How it is built -------------------------------------------------------------- */

/** `lit`: the step of the path a person decides. */
export function Built({ arch, ground = "void", lit, className }: { arch: WorkArchitecture; ground?: Ground; lit?: string; className?: string }) {
  return (
    <Room ground={ground} tight className={cx(s.built, className)} aria-labelledby="built-title">
      <div className={o.wrap}>
        <Fold id="built" title="How it is built" className={o.headline} bare>
        <div className={s.builtHead}>
          <p className={o.lede}>{arch.title}.</p>
          {arch.flowNote && <p className={o.body}>{arch.flowNote}</p>}
        </div>
        {arch.flow && (
          <ol className={s.flow} role="list" style={{ "--n": arch.flow.length } as CSSProperties}>
            {arch.flow.map((f) => (
              <li key={f} className={o.sub} data-lit={f === lit ? "" : undefined}>
                {f}
              </li>
            ))}
          </ol>
        )}
        <div className={s.layers}>
          <dl>
            {arch.layers.map((l) => (
              <div key={l.name}>
                <dt className={o.sub}>{l.name}</dt>
                <dd>
                  {l.items.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          {(arch.rules || arch.facts) && (
            <div className={s.rules}>
              {arch.rules && (
                <>
                  <h3 className={o.sub}>{arch.rules.title}</h3>
                  <ul role="list">
                    {arch.rules.items.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </>
              )}
              {arch.facts && (
                <>
                  <h3 className={o.sub}>Counted in the source</h3>
                  <ul role="list">
                    {arch.facts.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
        </Fold>
      </div>
    </Room>
  );
}

/* ---- Where it stands ---------------------------------------------------------------- */

export function Stands({ item, ground = "porcelain", className }: { item: WorkItem; ground?: Ground; className?: string }) {
  const status = item.status;
  const services = (item.services ?? []).map((slug) => published.services.find((p) => p.slug === slug)).filter((p): p is NonNullable<typeof p> => !!p);
  if (!status) return null;
  return (
    <Room ground={ground} tight className={className} aria-labelledby="stands-title">
      <div className={cx(o.wrap, s.stands)}>
        <div>
          <h2 id="stands-title" className={o.headline}>
            Where it stands
          </h2>
          <p className={o.lede}>{status.line}</p>
        </div>
        <div className={s.unchecked}>
          <h2 className={o.title}>Not verified</h2>
          <ul role="list">
            {status.notVerified.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <details className={o.ask}>
            <summary>
              Where the screens come from
              <Plus />
            </summary>
            <p>
              {status.disclosure} {status.redactions?.join(" ")} {item.evidence[0]?.support}
            </p>
          </details>
        </div>
        {services.length > 0 && (
          <nav aria-labelledby="services-title" className={s.services}>
            <h2 id="services-title" className={o.sub}>
              The services behind it
            </h2>
            <ul role="list">
              {services.map((p) => (
                <li key={p.slug}>
                  <Link href={`/services/${p.slug}`}>{p.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </Room>
  );
}

/* ---- The next one ----------------------------------------------------------------------- */

/** The entry after this one, in the order /work lists them; the last leads back to the first. */
export const nextOf = (item: WorkItem) => {
  const order = WORK_KIND_ORDER.flatMap((k) => workOfKind(k));
  return order[(order.indexOf(item) + 1) % order.length] ?? work[0];
};

export function Next({ item, line, see, ground = "void", className, children }: { item: WorkItem; line: string; see?: string; ground?: Ground; className?: string; children?: ReactNode }) {
  const next = nextOf(item);
  return (
    <Room ground={ground} tight className={cx(s.next, className)} data-alone={children ? undefined : ""} aria-labelledby="next-title">
      <div className={o.wrap}>
        <div className={s.nextWords}>
          <h2 id="next-title" className={o.display}>
            {workName(next)}
          </h2>
          <p className={o.lede}>{line}</p>
          <Link href={`/work/${next.slug}`} className={cx(o.link, s.see)}>
            {see ?? `See ${workName(next)}`}
          </Link>
        </div>
        {children}
      </div>
    </Room>
  );
}

/** The second way to begin, beside the start button of every case. */
export const plan = (
  <>
    <Link href="/architect" className={o.link}>
      Plan it with Project Architect
    </Link>
    <Link href="/intelligence" className={o.link}>
      Ask a question first
    </Link>
  </>
);
