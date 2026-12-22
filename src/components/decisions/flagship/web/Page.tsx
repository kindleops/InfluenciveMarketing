import type { CSSProperties, ReactNode } from "react";
import { position, step, type Block, type PageData, type Pic } from "./model";
import type { Site } from "./types";
import p from "./page.module.css";

/*
 * One page of the example site, drawn from its blocks. It is laid out by
 * container queries on its own width (1000 units, or 390 as a phone), so the
 * wall, the close view and the phone view are the same page. Nothing in it
 * is a real control: the page is a picture of a page, made of real text.
 */

type Ctx = { tk: Record<string, string>; hot: Set<string> };

/** Text with its records filled in, each marked with the record it came from. */
function Fill({ text, tk, hot }: { text: string } & Ctx): ReactNode {
  return text.split(/(\{\w+\})/).map((part, i) => {
    const k = /^\{(\w+)\}$/.exec(part)?.[1];
    return k ? (
      <span key={i} data-k={k} data-hot={hot.has(k) || undefined} className={p.val}>
        {tk[k]}
      </span>
    ) : (
      part
    );
  });
}

function Photo({ pic, box, className }: { pic: Pic; box: number; className?: string }) {
  const shape = pic.tall ? 0.75 : 1.5;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={pic.src} alt="" loading="lazy" decoding="async" draggable={false} data-fresh={pic.fresh || undefined} className={`${p.img} ${className ?? ""}`} style={{ aspectRatio: String(box), objectPosition: position(shape, box, pic.at) }} />;
}

export function Page({ page, site, tk, hot, phone }: { page: PageData; site: Site; phone: boolean } & Ctx) {
  const c: Ctx = { tk, hot };
  const { look } = site;
  const vars = { "--ink": look.ink, "--paper": look.paper, "--tint": look.tint, "--brand": look.brand, "--on": look.on, "--r": `${look.radius}px` } as CSSProperties;
  if (page.kind === "search") {
    const b = page.blocks[0] as Extract<Block, { t: "serp" }>;
    return (
      <div className={`${p.page} ${p.serp}`} data-page data-phone={phone || undefined}>
        <div className={p.serpBox}>
          <span>{site.name.toLowerCase()}</span>
        </div>
        <div className={p.hit} data-block="serp">
          <div className={p.hitTop}>
            <i style={{ background: look.brand }}>{site.name[0]}</i>
            <span>
              <b>{site.name}</b>
              {b.url}
            </span>
          </div>
          <b className={p.hitTitle}>{b.title}</b>
          <p>
            <Fill text={b.desc} {...c} />
          </p>
        </div>
        <div className={p.under}>
          {site.nav.map((n) => (
            <b key={n}>{n}</b>
          ))}
        </div>
        <div className={p.ghost}>
          <span>Other results</span>
          {[0, 1].map((i) => (
            <span key={i}>
              <i />
              <i />
              <i />
            </span>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className={p.page} data-page data-face={look.face} data-kind={page.kind} data-phone={phone || undefined} style={vars}>
      <div className={p.nav} data-block="nav">
        <b className={p.logo}>{site.name}</b>
        <span className={p.links}>
          {page.menu.map((m, i) => (
            <span key={m} data-hot={(i > 2 && hot.has("menu")) || undefined} className={i > 2 ? p.val : undefined}>
              {m}
            </span>
          ))}
        </span>
        <span className={p.burger} />
        {page.blocks.some((b) => b.t === "main" || b.t === "form") ? null : (
          <span className={p.act} data-act>
            {page.act}
          </span>
        )}
      </div>
      {page.blocks.map((b, i) => (
        <BlockView key={`${b.t}${i}`} b={b} c={c} site={site} page={page} phone={phone} />
      ))}
      <div className={p.foot} data-block="foot">
        <Fill text={page.foot} {...c} />
        <span>{site.host}</span>
      </div>
    </div>
  );
}

function BlockView({ b, c, site, page, phone }: { b: Block; c: Ctx; site: Site; page: PageData; phone: boolean }) {
  switch (b.t) {
    case "hero": {
      const how = page.kind === "new" ? "split" : site.look.hero;
      const box = how === "full" ? (phone ? 0.8 : 1000 / 570) : how === "split" ? (phone ? 1.25 : 0.86) : phone ? 1.2 : 936 / 345;
      return (
        <div className={p.hero} data-how={how} data-block="hero">
          <div className={p.heroText}>
            <b className={p.h1} data-step={step(b.title)} data-title>
              {b.title}
            </b>
            <p>{b.lead}</p>
          </div>
          <Photo pic={b.pic} box={box} />
        </div>
      );
    }
    case "cards":
      return (
        <div className={p.cards} data-how={site.look.cards} data-block="cards">
          <b className={p.h2}>{b.title}</b>
          <div>
            {b.items.map((x) => (
              <div key={x.name} className={p.card}>
                <Photo pic={x.pic} box={site.look.cards === "photo" || phone ? 4 / 3 : 1.5} />
                <b>{x.name}</b>
                <p>{x.line}</p>
                <em>
                  <Fill text={x.val} {...c} />
                </em>
              </div>
            ))}
          </div>
        </div>
      );
    case "say":
      return (
        <div className={p.say} data-block="say">
          <b className={p.h2}>{b.title}</b>
          <p>
            <Fill text={b.text} {...c} />
          </p>
        </div>
      );
    case "facts":
      return (
        <div className={p.facts} data-block="facts">
          {b.rows.map(([k, v]) => (
            <div key={k}>
              <span>{k}</span>
              <b>
                <Fill text={v} {...c} />
              </b>
            </div>
          ))}
        </div>
      );
    case "band":
      return (
        <div className={p.band} data-block="band">
          <p>
            <Fill text={b.text} {...c} />
          </p>
        </div>
      );
    case "head":
      return (
        <div className={p.head} data-block="head">
          {b.kicker ? <span>{b.kicker}</span> : null}
          <b className={p.h1} data-step={step(b.title) + 1}>
            {b.title}
          </b>
          <p>
            <Fill text={b.lead} {...c} />
          </p>
        </div>
      );
    case "rows":
      return (
        <div className={p.rows} data-block="rows">
          {b.items.map((x) => (
            <div key={x.name} className={p.row} data-plain={x.pic ? undefined : ""}>
              {x.pic ? <Photo pic={x.pic} box={1} /> : null}
              <div>
                <b>{x.name}</b>
                <p>
                  <Fill text={x.line} {...c} />
                </p>
              </div>
              <em>
                <Fill text={x.val} {...c} />
              </em>
            </div>
          ))}
        </div>
      );
    case "shot":
      return (
        <div className={p.shot} data-block="shot">
          <Photo pic={b.pic} box={phone ? 4 / 3 : page.kind === "entry" ? 1.6 : 2} />
        </div>
      );
    case "main":
      return (
        <div className={p.main} data-block="main">
          <p>
            <Fill text={b.body} {...c} />
          </p>
          <div className={p.box}>
            <dl>
              {b.rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>
                    <Fill text={v} {...c} />
                  </dd>
                </div>
              ))}
            </dl>
            <span className={p.act} data-act>
              <Fill text={b.act} {...c} />
            </span>
          </div>
        </div>
      );
    case "more":
      return (
        <div className={p.more} data-block="more">
          {b.items.map((x) => (
            <div key={x.name}>
              <Photo pic={x.pic} box={1} />
              <span>
                <b>{x.name}</b>
                {x.line}
              </span>
            </div>
          ))}
        </div>
      );
    case "form":
      return (
        <div className={p.main} data-block="form">
          <dl className={p.table}>
            {b.rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  <Fill text={v} {...c} />
                </dd>
              </div>
            ))}
          </dl>
          <div className={p.box}>
            {b.fields.map((f) => (
              <span key={f} className={p.field}>
                {f}
              </span>
            ))}
            <span className={p.act} data-act>
              {page.act}
            </span>
          </div>
        </div>
      );
    case "text":
      return (
        <div className={p.text} data-block="text">
          {b.paras.map((x) => (
            <p key={x}>
              <Fill text={x} {...c} />
            </p>
          ))}
        </div>
      );
    case "parts":
      return (
        <div className={p.parts} data-block="parts">
          {b.items.map((x) => (
            <div key={x.name} className={p.part}>
              <b>{x.name}</b>
              <p>
                <Fill text={x.text} {...c} />
              </p>
            </div>
          ))}
          {b.film ? (
            <div className={p.film} data-plays={b.film.plays || undefined}>
              <i />
              <span>
                <b>{b.film.name}</b>
                {b.film.plays ? "Plays when the page opens" : "A still, until somebody taps it"}
              </span>
            </div>
          ) : null}
          <p className={p.until}>
            Up until {b.until}. After that this address goes to {b.goes}.
          </p>
        </div>
      );
    default:
      return null;
  }
}
