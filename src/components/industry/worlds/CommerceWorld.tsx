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
    film.seek(0);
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
        <div className={s.tell} data-state={state(0)} inert={at !== 0}>
          <h3>One vase, before it is an order</h3>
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
          </div>
          <Button size="lg" arrow onClick={() => (film.still ? film.seek(1) : film.run(0, 1, LAST))}>
            Place the order, {usd(order.total)}
          </Button>
        </div>
        {tellings(order).map((t, i) => (
          <div key={t.title} className={s.tell} data-state={state(i + 1)} aria-hidden={at !== i + 1}>
            <h3>{t.title}</h3>
            <p className={o.lede}>{t.text}</p>
          </div>
        ))}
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

const BODY = "M120 20H180C178 40 172 60 172 110C172 150 250 180 252 250C254 330 244 410 222 470C214 492 200 500 180 502H120C100 500 86 492 78 470C56 410 46 330 48 250C50 180 128 150 128 110C128 60 122 40 120 20Z";
const DRIP = "M0 398C40 410 80 386 120 402S200 388 240 404S290 396 300 400V0H0Z";

/** The vase: glaze to two thirds, raw clay below. Light from the upper left, its warm return on the right. */
function Vase({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="40 14 220 490" className={className}>
      <defs>
        <clipPath id={`${id}-b`}>
          <path d={BODY} />
        </clipPath>
        <linearGradient id={`${id}-g`} x1="0.1" y1="0" x2="0.5" y2="1">
          <stop offset="0" style={{ stopColor: "var(--g1)" }} />
          <stop offset="1" style={{ stopColor: "var(--g2)" }} />
        </linearGradient>
        <linearGradient id={`${id}-s`}>
          <stop offset="0.14" stopColor="#0b1030" stopOpacity="0.4" />
          <stop offset="0.32" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="0.44" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.72" stopColor="#0b1030" stopOpacity="0.34" />
          <stop offset="0.82" stopColor="#0b1030" stopOpacity="0.5" />
          <stop offset="0.87" stopColor="#f4b094" stopOpacity="0.2" />
        </linearGradient>
        <filter id={`${id}-f`} x="-0.2" y="-0.2" width="1.4" height="1.4">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <g clipPath={`url(#${id}-b)`}>
        <rect width="300" height="540" fill="#cfae8f" />
        {Array.from({ length: 44 }, (_, i) => (
          <circle key={i} cx={56 + ((i * 53) % 190)} cy={408 + ((i * 29) % 90)} r={0.7 + (i % 3) * 0.35} fill="#7d5d43" opacity="0.6" />
        ))}
        <path d={DRIP} transform="translate(0 4)" fill="#5d4532" opacity="0.35" />
        <path d={DRIP} fill={`url(#${id}-g)`} />
        <rect width="300" height="540" fill={`url(#${id}-s)`} />
        <path d="M104 196C82 222 74 262 76 318" fill="none" stroke="#fff" strokeWidth="15" strokeLinecap="round" opacity="0.5" filter={`url(#${id}-f)`} />
        <path d="M137 44C136 70 137 98 133 122" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.5" filter={`url(#${id}-f)`} />
      </g>
      <ellipse cx="150" cy="21" rx="29.5" ry="6" fill="#17131a" />
      <path d="M120.5 20.5Q150 31 179.5 20.5" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.4" />
    </svg>
  );
}

/** The carafe that is bought with it: clear glass, a cork collar. */
function Carafe({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="8 4 104 162" className={className}>
      <defs>
        <linearGradient id={id}>
          <stop offset="0" stopColor="#7d84c6" stopOpacity="0.5" />
          <stop offset="0.2" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="0.5" stopColor="#c9cdf2" stopOpacity="0.32" />
          <stop offset="0.86" stopColor="#8087c9" stopOpacity="0.5" />
          <stop offset="1" stopColor="#f4b094" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <path d="M42 8h36v40c20 11 30 34 28 66-2 32-15 50-46 50s-44-18-46-50C12 82 22 59 42 48z" fill={`url(#${id})`} stroke="#5a61a6" strokeOpacity="0.55" strokeWidth="1.2" />
      <path d="M41 27h38v19c-12 5-26 5-38 0z" fill="#a97b55" />
      <path d="M41 27h12v21l-12-2z" fill="#d3a97f" />
      <path d="M26 78c-6 14-7 34-3 52" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
      <ellipse cx="60" cy="8.500" rx="18" ry="3" fill="#fff" fillOpacity="0.7" stroke="#5a61a6" strokeOpacity="0.6" />
    </svg>
  );
}

const Shop: Thing = ({ order }) => (
  <>
    <p className={s.wordmark}>Hollowfield</p>
    <Carafe id="cw-beside" className={s.besideIt} />
    {order.c.qty > 1 && <Vase id="cw-second" className={s.second} />}
    <Vase id="cw-first" className={s.vase} />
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
        <dt>Tax, 8 in 100</dt>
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
                  <Vase id={`cw-${back ? "b" : "s"}${loc}${i}`} />
                </span>
              ))}
              {Array.from({ length: carafes }, (_, i) => (
                <span key={`c${i}`} data-carafe="" data-mine={i < hers ? "" : undefined}>
                  <Carafe id={`cw-c${loc}${i}`} />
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
      const vase = p.lines.some((l) => l.sku === x.vase.sku);
      const carafe = p.lines.some((l) => l.sku === x.carafe.sku);
      return (
        <div key={p.loc} className={s.carton}>
          {vase && <Vase id={`cw-box${p.loc}`} className={s.inBox} />}
          {carafe && <Carafe id={`cw-glass${p.loc}`} className={s.inBox} />}
          <svg viewBox="0 0 400 300" preserveAspectRatio="none">
            <defs>
              <linearGradient id={`cw-kraft${p.loc}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#e2c39d" />
                <stop offset="0.55" stopColor="#c9a47b" />
                <stop offset="1" stopColor="#b98f69" />
              </linearGradient>
              <linearGradient id={`cw-tissue${p.loc}`} x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0" stopColor="#fff" />
                <stop offset="1" stopColor="#d5d3e8" />
              </linearGradient>
            </defs>
            <path d="M36 90C40 60 52 50 66 44c10-5 14-22 26-20 14 2 20 22 38 20 16-2 18-34 38-34 16 0 22 26 40 28 14 2 22-16 40-14 18 1 24 24 40 24 14 0 20-14 34-8 18 7 26 22 34 50z" fill={`url(#cw-tissue${p.loc})`} />
            <path d="M92 24c2 22-10 34-8 60M168 10c-6 26 8 44 2 72M248 24c8 20-6 38 2 60M322 40c-8 14 2 26-4 44M130 44c6 12 0 24 6 40M208 38c-4 14 4 28 0 46" fill="none" stroke="#a9a7cc" strokeOpacity="0.55" strokeWidth="1.5" />
            <path d="M22 78h356v214H22z" fill={`url(#cw-kraft${p.loc})`} />
            <path d="M22 78h356v9H22z" fill="#7c5a3a" opacity="0.28" />
            <path d="M22 78-6 140l50 3L64 78zM378 78l28 62-50 3-20-65z" fill="#e9cfae" />
            <path d="m44 143 20-65h5L48 146zM356 143l-20-65h-5l21 68z" fill="#6d4c30" opacity="0.25" />
            <path d="M178 78h44v214h-44z" fill="#fff" opacity="0.2" />
          </svg>
          <p>{cap(p.lines.map((l) => (l.sku === "carafe" ? "one carafe" : `${l.qty > 1 ? "two vases" : "one vase"} in ${GLAZES[x.c.glaze].name}`)).join(", "))}</p>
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
    <Vase id="cw-back" className={s.small} />
  </div>
);

const Letter: Thing = ({ order: x }) => (
  <div className={`${s.paper} ${s.letter}`}>
    <p className={s.wordmark}>Hollowfield</p>
    <p className={s.big}>Your refund is on its way, and here is one that stands taller</p>
    <p>
      We’ve refunded {usd(x.refund)} for the vase. If you wanted more height, the tall one comes in {GLAZES[x.c.glaze].name} too.
    </p>
    <Vase id="cw-tall" className={s.tall} />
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

