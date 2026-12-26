"use client";

import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { Choice, Segments } from "@/components/optic/controls";
import c from "@/components/optic/controls.module.css";
import { useFilm, type Act } from "@/components/optic/film";
import o from "@/components/optic/optic.module.css";
import { HERO_SERIFS } from "@/components/pages/fonts";
import { Button } from "@/components/ui/Button";
import { derive, GLAZES, LOC, STOCK, usd, type Config, type Glaze, type Order } from "./commerce";
import s from "./commerce.module.css";

/*
 * One order of an invented homewares shop, followed through every system it
 * touches. The visitor chooses the vase; from there each step lays the thing
 * that system makes of it on the table: the receipt, the shelf, the carton,
 * the label, the letter that comes back, and at the end what the order left.
 * Everything is worked out from the choice (./commerce.ts).
 */

const STEPS = ["Shop", "Payment", "Stock", "Packing", "Carrier", "Return", "Refund", "Message", "Margin"];
const LAST = STEPS.length - 1;
const ACT: Act[] = [{ key: "order", label: "One order", beats: LAST, delay: (b) => (b === 0 ? 3600 : 4200) }];
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const pounds = (grams: number) => `${(grams / 453.6).toFixed(1)} lb`;
const units = (n: number, name: string) => `${n === 1 ? "one" : "two"} ${name}${n > 1 ? "s" : ""}`;

export function Experience() {
  const film = useFilm("order", ACT, { starts: 0.45 });
  const [cfg, setCfg] = useState<Config>({ glaze: "tide", qty: 1, ship: "standard" });
  const order = derive(cfg);
  const at = film.beat;
  const change = (patch: Partial<Config>) => {
    film.seek(at);
    setCfg((x) => ({ ...x, ...patch }));
  };
  const replay = () => (film.still ? film.seek(0) : film.run(0, 0, LAST));
  const state = (i: number) => (i === at ? "now" : i < at ? "past" : "next");

  return (
    <div {...film.rootProps} className={s.order} style={{ ...HERO_SERIFS, "--at": at } as CSSProperties} data-glaze={cfg.glaze} data-demo="" aria-label="One order of an invented shop, followed through every system">
      <div className={s.table} aria-hidden="true">
        {THINGS.map((Thing, i) => (
          <div key={STEPS[i]} className={s.thing} data-state={state(i)} data-thing={STEPS[i].toLowerCase()}>
            <Thing order={order} />
          </div>
        ))}
      </div>

      <div className={s.told}>
        <div className={s.tells}>
          <div className={s.tell} data-state={state(0)} aria-hidden={at !== 0}>
            <h3>One vase, before it is an order</h3>
            <p className={o.lede}>It comes in four glazes and ships with a carafe. So far nothing is paid for, packed or promised.</p>
          </div>
          {tellings(order).map((t, i) => (
            <div key={t.title} className={s.tell} data-state={state(i + 1)} aria-hidden={at !== i + 1}>
              <h3>{t.title}</h3>
              <p className={o.lede}>{t.text}</p>
            </div>
          ))}
        </div>
        {/* What was ordered stays in reach at every step: change it, and the step shows what becomes of it. */}
        <div className={s.choose}>
          <fieldset className={s.glazes}>
            <legend>Glaze</legend>
            {(Object.keys(GLAZES) as Glaze[]).map((g) => (
              <label key={g}>
                <input type="radio" name="glaze" value={g} checked={cfg.glaze === g} onChange={() => change({ glaze: g })} style={{ "--g1": GLAZES[g].light, "--g2": GLAZES[g].dark } as CSSProperties} />
                <span>{GLAZES[g].name}</span>
              </label>
            ))}
          </fieldset>
          <Segments
            label="How many"
            value={String(cfg.qty)}
            onChange={(q) => change({ qty: q === "2" ? 2 : 1 })}
            options={[
              { key: "1", label: "One" },
              { key: "2", label: "Two" },
            ]}
          />
          <fieldset className={`${c.choices} ${s.ship}`}>
            <legend className="sr-only">Delivery</legend>
            <Choice name="ship" checked={cfg.ship === "standard"} onChange={() => change({ ship: "standard" })}>
              Ground, free over $100
            </Choice>
            <Choice name="ship" checked={cfg.ship === "express"} onChange={() => change({ ship: "express" })}>
              Next day, $12
            </Choice>
          </fieldset>
          <Button size="lg" arrow onClick={() => (film.still ? film.seek(1) : film.run(0, 1, LAST))}>
            Place the order, {usd(order.total)}
          </Button>
        </div>
      </div>

      <div className={s.way}>
        <ol className={s.stations} role="list">
          {STEPS.map((name, i) => (
            <li key={name} data-state={state(i)}>
              <button type="button" onClick={() => film.seek(i)} aria-current={i === at ? "step" : undefined}>
                {name}
              </button>
            </li>
          ))}
        </ol>
        <p className={s.where} aria-hidden="true">
          {STEPS[at]}
        </p>
        <p className="sr-only" aria-live="polite" data-demo-step="">
          <span>{film.playing ? "" : `Step ${at + 1}: ${STEPS[at]}`}</span>
        </p>
        <div className={s.keys}>
          <Key label="Previous step" d="M9 2.5 4.5 7 9 11.5" onClick={() => film.seek(at - 1)} off={at === 0} />
          {!film.still && <Key label={film.playing ? "Pause" : film.ended ? "Play again" : "Play"} d={film.playing ? "M4.5 2.5v9M9.5 2.5v9" : "M4.4 2.4 11 7l-6.6 4.6z"} solid={!film.playing} onClick={film.toggle} />}
          <Key label="Next step" d="M5 2.5 9.5 7 5 11.5" onClick={() => film.seek(at + 1)} off={at === LAST} />
          <Key label="Replay from the start" d="M2.6 7a4.4 4.4 0 1 0 1.4-3.2M3.4 1.6v2.6H6" onClick={replay} />
        </div>
      </div>
    </div>
  );
}

function Key({ label, d, solid, off, onClick }: { label: string; d: string; solid?: boolean; off?: boolean; onClick: () => void }) {
  return (
    <button type="button" className={o.transport} aria-label={label} disabled={off} onClick={onClick}>
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <path d={d} fill={solid ? "currentColor" : "none"} stroke="currentColor" strokeWidth={solid ? 1 : 1.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/* ---- What happens at each step, in words ------------------------------------ */
function tellings(x: Order): { title: string; text: ReactNode }[] {
  const two = x.parcels.length > 1;
  const vases = units(x.c.qty, "vase");
  return [
    { title: "Paid for, and not yet charged", text: `The card is authorized for ${usd(x.total)}. The money moves when the parcel does, and not before.` },
    { title: two ? "Set aside in two places" : "Set aside in one place", text: two ? `No single place holds both, so ${LOC[x.vase.loc].name} gives the ${x.c.qty > 1 ? "vases" : "vase"} and ${LOC[x.carafe.loc].name} the carafe.` : `${cap(LOC[x.vase.loc].name)} holds the whole order, so it travels as one parcel. The shop shows what is left at once.` },
    { title: two ? "Packed as two parcels" : "Packed as one parcel", text: two ? `Each place gets its own list. The customer hears that two parcels are coming, before the first one does.` : `One list, one carton: ${vases} and a carafe, ${pounds(x.parcels[0].grams)}.` },
    { title: "On its way, and now charged", text: `Picked up on Tuesday at 4:05 pm, and only then is the card charged. Delivered on ${x.c.ship === "express" ? "Wednesday" : "Thursday"} at 2:12 pm.` },
    { title: "One vase comes back", text: `Four days later, inside the thirty she has. The label goes out at once, and the reason is kept with her order.` },
    { title: "Refunded, and for sale again", text: `The vase passes inspection and goes back on the shelf. ${usd(x.refund)} goes back to her card, tax included.` },
    { title: "The next message knows", text: `She is not asked to review what she returned. She is shown the taller one, and promotions rest for a week.` },
    { title: "What the order left", text: `${usd(x.left)} of ${usd(x.subtotal)}, before delivery and fees. That is the number an ad has to live on.` },
  ];
}

/* ---- The things on the table ------------------------------------------------- */
type Thing = (p: { order: Order }) => ReactNode;

/** One of the shop's things, photographed alone (public/optic/industry): the vase of the opening in its glaze, the carafe, the open carton. */
function Photo({ of, w, h, className }: { of: string; w: number; h: number; className?: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={`/optic/industry/${of}.avif`} />
      <img src={`/optic/industry/${of}.webp`} alt="" width={w} height={h} loading="lazy" decoding="async" className={className} />
    </picture>
  );
}
const Vase = ({ in: glaze, className }: { in: Glaze; className?: string }) => <Photo of={`vase-${glaze}`} w={475} h={1100} className={className} />;
const Carafe = ({ className }: { className?: string }) => <Photo of="carafe" w={519} h={760} className={className} />;

const Shop: Thing = ({ order }) => (
  <>
    <p className={s.wordmark}>Hollowfield</p>
    <Carafe className={s.besideIt} />
    {order.c.qty > 1 && <Vase in={order.c.glaze} className={s.second} />}
    <Vase in={order.c.glaze} className={s.vase} />
  </>
);

const Receipt: Thing = ({ order: x }) => (
  <div className={`${s.paper} ${s.receipt}`}>
    <p className={s.wordmark}>Hollowfield</p>
    <dl>
      {x.lines.map((l) => (
        <div key={l.sku}>
          <dt>
            {l.name}
            {l.qty > 1 ? ", two" : ""}
          </dt>
          <dd>{usd(l.price * l.qty)}</dd>
        </div>
      ))}
      <div>
        <dt>Delivery</dt>
        <dd>{x.shipping ? usd(x.shipping) : "Free"}</dd>
      </div>
      <div>
        <dt>Sales tax</dt>
        <dd>{usd(x.tax)}</dd>
      </div>
    </dl>
    <p className={s.total}>{usd(x.total)}</p>
    <p>Authorized on the card ending 4242</p>
  </div>
);

/** What stands at each place. Those that belong to the order step forward in their color. */
function Shelf({ order: x, back }: { order: Order; back?: boolean }) {
  const places = back ? [x.vase.loc] : ([0, 1] as const);
  return (
    <div className={s.shelves} data-back={back ? "" : undefined}>
      {places.map((loc) => {
        const line = (sku: string) => x.lines.find((l) => l.sku === sku && l.loc === loc);
        const vases = STOCK[x.vase.sku][loc] - (back ? x.vase.qty - 1 : 0);
        const carafes = back ? 0 : STOCK[x.carafe.sku][loc];
        const mine = back ? 1 : (line(x.vase.sku)?.qty ?? 0);
        const hers = back ? 0 : (line(x.carafe.sku)?.qty ?? 0);
        return (
          <div key={loc} className={s.shelf}>
            <div>
              {Array.from({ length: vases }, (_, i) => (
                <span key={`v${i}`} data-mine={(back ? i === 0 : i >= vases - mine) ? "" : undefined}>
                  <Vase in={x.c.glaze} />
                </span>
              ))}
              {Array.from({ length: carafes }, (_, i) => (
                <span key={`c${i}`} data-carafe="" data-mine={i < hers ? "" : undefined}>
                  <Carafe />
                </span>
              ))}
            </div>
            <p>{LOC[loc].name}</p>
          </div>
        );
      })}
    </div>
  );
}

const Cartons: Thing = ({ order: x }) => (
  <div className={s.cartons} data-n={x.parcels.length}>
    {x.parcels.map((p) => {
      const vases = p.lines.find((l) => l.sku === x.vase.sku)?.qty ?? 0;
      const carafe = p.lines.some((l) => l.sku === x.carafe.sku);
      return (
        <div key={p.loc} className={s.carton}>
          {vases > 1 && <Vase in={x.c.glaze} className={`${s.inBox} ${s.behind}`} />}
          {vases > 0 && <Vase in={x.c.glaze} className={s.inBox} />}
          {carafe && <Carafe className={`${s.inBox} ${s.small}`} />}
          <Photo of="carton" w={1200} h={678} className={s.box} />
          {x.parcels.length > 1 && (
            <p>{cap(p.lines.map((l) => (l.sku === "carafe" ? "one carafe" : `${l.qty > 1 ? "two vases" : "one vase"} in ${GLAZES[x.c.glaze].name}`)).join(", "))}</p>
          )}
        </div>
      );
    })}
  </div>
);

function Bars({ code }: { code: string }) {
  let x = 0;
  const bars = [...code.replace(/\s/g, "")].flatMap((ch, i) => {
    const n = ch.charCodeAt(0);
    return [1 + (n % 3), 1 + ((n >> 2) % 2), 2 + ((n + i) % 2)].map((w, j) => {
      const at = x;
      x += w + 1;
      return j === 1 ? null : <rect key={`${i}-${j}`} x={at} width={w} height="10" />;
    });
  });
  return (
    <svg className={s.bars} viewBox={`0 0 ${x} 10`} preserveAspectRatio="none">
      {bars}
    </svg>
  );
}

const Labels: Thing = ({ order: x }) => (
  <div className={s.labels} data-n={x.parcels.length}>
    {x.parcels.map((p, i) => (
      <div key={p.loc} className={`${s.paper} ${s.label}`}>
        <p className={s.big}>{x.c.ship === "express" ? "Next day" : "Ground"}</p>
        <p>
          Hollowfield, {LOC[p.loc].name}
          <br />
          {LOC[p.loc].city}
        </p>
        <p className={s.to}>
          Ada Lindqvist
          <br />
          118 Alder Street
          <br />
          Columbus, OH 43215
        </p>
        <Bars code={p.tracking} />
        <p>
          {x.parcels.length > 1 ? `Parcel ${i + 1} of ${x.parcels.length}, ` : ""}
          {pounds(p.grams)}
        </p>
      </div>
    ))}
  </div>
);

const ComesBack: Thing = ({ order: x }) => (
  <div className={`${s.paper} ${s.slip}`}>
    <p>Return, day 4 of 30</p>
    <blockquote>Smaller than I expected</blockquote>
    <p>
      Ada Lindqvist
      <br />
      {x.vase.name}
    </p>
    <Vase in={x.c.glaze} className={s.small} />
  </div>
);

const Letter: Thing = ({ order: x }) => (
  <div className={`${s.paper} ${s.letter}`}>
    <p className={s.wordmark}>Hollowfield</p>
    <p className={s.big}>Your refund is on its way, and here is one that stands taller</p>
    <p>
      We’ve refunded {usd(x.refund)} for the vase. If you wanted more height, the tall one comes in {GLAZES[x.c.glaze].name} too.
    </p>
    <Vase in={x.c.glaze} className={s.tall} />
  </div>
);

const Ledger: Thing = ({ order: x }) => (
  <div className={`${s.paper} ${s.ledger}`}>
    <dl>
      {[
        ["Sold", usd(x.subtotal)],
        ["Came back", usd(-x.vase.price)],
        ["Cost of what she kept", usd(-x.cost)],
      ].map(([k, v]) => (
        <Fragment key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </Fragment>
      ))}
    </dl>
    <p className={s.left}>{usd(x.left)}</p>
  </div>
);

const THINGS: Thing[] = [Shop, Receipt, ({ order }) => <Shelf order={order} />, Cartons, Labels, ComesBack, ({ order }) => <Shelf order={order} back />, Letter, Ledger];

