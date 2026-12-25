"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { useSimulation, type Step } from "@/components/demo/sim";
import s from "./commerce.module.css";

/*
 * Commerce, connected. A storefront on paper and the machinery behind it on
 * slate: one order from a fictional homewares brand travels through payment,
 * stock, fulfilment, a return and the next message, and the merchandiser's
 * numbers are computed from the same example orders. Deterministic; every
 * figure is derived from the data at the bottom of this file.
 */

type Glaze = "OAT" | "SLT" | "EMB";
type Loc = 0 | 1;
type Config = { glaze: Glaze; qty: 1 | 2 | 3; ship: "standard" | "express" };

/* ---- Money and the order ---------------------------------------------- */

const usd = (cents: number) => {
  const neg = cents < 0;
  const [i, d] = (Math.abs(cents) / 100).toFixed(2).split(".");
  return `${neg ? "−" : ""}$${i.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${d}`;
};
const taxOf = (cents: number) => Math.round(cents * TAX);

function derive(c: Config) {
  const mug = `TIDE-${c.glaze}`;
  const lines = [
    { sku: mug, name: `Tide mug · ${GLAZE[c.glaze].name}`, qty: c.qty as number },
    { sku: "ARC-CRF", name: "Arc carafe", qty: 1 },
  ].map((l) => ({ ...l, price: SKU[l.sku].price, loc: 0 as Loc }));
  const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
  const shipping = c.ship === "express" ? 1200 : subtotal >= FREE_OVER ? 0 : 695;
  const tax = taxOf(subtotal);
  const total = subtotal + shipping + tax;

  // Allocation: one location for the whole order if one can fill it (North DC first); otherwise each line from North DC, then City Store.
  const whole = ([0, 1] as Loc[]).find((loc) => lines.every((l) => STOCK[l.sku][loc] >= l.qty));
  for (const l of lines) l.loc = whole ?? (STOCK[l.sku][0] >= l.qty ? 0 : 1);
  const reason =
    whole !== undefined
      ? `${LOC[whole].name} holds every line, so the order ships as one parcel.`
      : "No single location holds every line, so each line is filled from North DC first, then City Store.";
  const parcels = ([0, 1] as Loc[])
    .map((loc) => ({ loc, lines: lines.filter((l) => l.loc === loc) }))
    .filter((p) => p.lines.length)
    .map((p, i) => ({ ...p, tracking: `EX 7Q41 0926 1042 0${i + 1}`, grams: 250 + p.lines.reduce((a, l) => a + SKU[l.sku].grams * l.qty, 0) }));

  const ret = lines[0];
  const refund = ret.price + taxOf(ret.price);
  return { c, mug, lines, subtotal, shipping, tax, total, parcels, reason, ret, refund, net: total - refund, service: c.ship === "express" ? "Express · next day" : "Ground · 3–5 days" };
}
type Order = ReturnType<typeof derive>;

/* ---- The journey ------------------------------------------------------- */

const STEPS: Step[] = [
  { id: "bag", label: "In the bag", ms: 2600 },
  { id: "order", label: "Order placed", ms: 2400 },
  { id: "pay", label: "Payment authorized", ms: 2400 },
  { id: "stock", label: "Stock reserved", ms: 3000 },
  { id: "pick", label: "Picked", ms: 2200 },
  { id: "label", label: "Packed and labeled", ms: 2800 },
  { id: "ship", label: "Shipped and delivered", ms: 2600 },
  { id: "return", label: "Return requested", ms: 2600 },
  { id: "refund", label: "Refund and restock", ms: 3000 },
  { id: "next", label: "The next message", ms: 3000 },
];

const PORTS: { id: string; name: string; acts: number[]; value: (o: Order, i: number) => string }[] = [
  { id: "store", name: "Storefront", acts: [0, 1], value: (o, i) => (i < 1 ? `Cart ${usd(o.subtotal)}` : "HF-1042") },
  { id: "pay", name: "Payments", acts: [2, 6, 8], value: (o, i) => (i < 2 ? "Idle" : i < 6 ? `Auth ${usd(o.total)}` : i < 8 ? "Captured" : `Refund ${usd(o.refund)}`) },
  { id: "stock", name: "Inventory", acts: [3, 8], value: (o, i) => (i < 3 ? "Idle" : i < 8 ? `${o.c.qty + 1} reserved` : "+1 restocked") },
  { id: "wms", name: "Warehouse", acts: [4, 5], value: (o, i) => (i < 4 ? "Idle" : i < 5 ? "Picking" : `${o.parcels.length} packed`) },
  { id: "carrier", name: "Carrier", acts: [5, 6], value: (o, i) => (i < 5 ? "Idle" : i < 6 ? `${o.parcels.length} label${o.parcels.length > 1 ? "s" : ""}` : "Delivered") },
  { id: "returns", name: "Returns", acts: [7, 8], value: (_, i) => (i < 7 ? "Idle" : i < 8 ? "RMA open" : "Closed") },
  { id: "crm", name: "Lifecycle", acts: [9, 6], value: (_, i) => (i < 6 ? "Idle" : i < 9 ? "Shipped email" : "Fit guide") },
];

function events(o: Order): { step: number; t: string; text: string }[] {
  const mug = o.lines[0];
  const e = [
    { step: 0, t: "Tue 10:41", text: `cart.updated · ${o.lines.length} lines · ${usd(o.subtotal)}` },
    { step: 1, t: "Tue 10:42", text: `order.created · HF-1042 · ${usd(o.total)}` },
    { step: 2, t: "Tue 10:42", text: `payment.authorized · ${usd(o.total)}` },
    ...o.lines.map((l) => ({ step: 3, t: "Tue 10:42", text: `inventory.reserved · ${l.sku} ×${l.qty} · ${LOC[l.loc].short}` })),
    ...o.parcels.map((p) => ({ step: 4, t: "Tue 11:20", text: `pick.completed · ${LOC[p.loc].short} · ${((n) => `${n} unit${n > 1 ? "s" : ""}`)(p.lines.reduce((a, l) => a + l.qty, 0))}` })),
    ...o.parcels.map((p) => ({ step: 5, t: "Tue 11:34", text: `label.created · ${p.tracking}` })),
    { step: 6, t: "Tue 16:05", text: `payment.captured · ${usd(o.total)}` },
    { step: 6, t: "Thu 14:12", text: `shipment.delivered · ${o.parcels.length} of ${o.parcels.length}` },
    { step: 7, t: "Sat 09:30", text: `return.requested · RMA-1042-1 · ${mug.sku} ×1` },
    { step: 8, t: "Mon 15:02", text: `inventory.restocked · ${mug.sku} +1 · ${LOC[mug.loc].short}` },
    { step: 8, t: "Mon 15:02", text: `refund.issued · ${usd(o.refund)}` },
    { step: 9, t: "Mon 15:03", text: `review_request.skipped · ${mug.sku} (returned)` },
    { step: 9, t: "Wed 09:00", text: "message.scheduled · fit-guide" },
  ];
  return e;
}

/* ---- Shared illustration ------------------------------------------------ */

function Mug({ glaze, className }: { glaze: Glaze; className?: string }) {
  const g = GLAZE[glaze];
  return (
    <svg className={className} viewBox="0 0 200 180" aria-hidden="true">
      <ellipse cx="96" cy="166" rx="70" ry="8" fill="rgb(40 30 20 / 0.12)" />
      <path d="M150 62c26 0 32 18 30 32-2 18-16 30-34 32" fill="none" stroke={g.fill} strokeWidth="13" strokeLinecap="round" />
      <path d="M150 62c26 0 32 18 30 32-2 18-16 30-34 32" fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="3" strokeLinecap="round" />
      <path d="M38 34h116l-6 118c-.6 9-7 14-16 14H60c-9 0-15.4-5-16-14z" fill="#c8a582" />
      <path d="M38 34h116l-4.4 86c-8 2-12 10-19 9-7-1-9-9-17-9s-11 11-19 11-10-9-18-9-10 7-17 7c-6 0-10-5-15-6z" fill={g.fill} />
      <path d="M50 44c-1 30 0 60 3 80" stroke="rgb(255 255 255 / 0.22)" strokeWidth="6" strokeLinecap="round" fill="none" />
      <ellipse cx="96" cy="34" rx="58" ry="9" fill={g.rim} />
      <ellipse cx="96" cy="35" rx="51" ry="6" fill="rgb(30 20 12 / 0.28)" />
      {[
        [70, 150],
        [92, 156],
        [118, 148],
        [134, 157],
        [80, 160],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill="rgb(70 45 25 / 0.45)" />
      ))}
    </svg>
  );
}

function Carafe({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 160" aria-hidden="true">
      <path d="M44 14h32v34c18 10 26 30 24 60-2 26-14 42-40 42s-38-16-40-42c-2-30 6-50 24-60z" fill="rgb(255 255 255 / 0.35)" stroke="currentColor" strokeWidth="3" />
      <path d="M26 100c10 6 22 6 34 2s24-4 34 2c0 22-10 42-34 42s-34-20-34-46z" fill="#8a5a3c" opacity="0.75" />
      <path d="M40 14h40" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function Barcode({ code }: { code: string }) {
  let x = 0;
  const bars: ReactNode[] = [];
  [...code.replace(/\s/g, "")].forEach((ch, i) => {
    const n = ch.charCodeAt(0);
    [1 + (n % 3), 1 + ((n >> 2) % 2), 2 + ((n + i) % 2)].forEach((w, j) => {
      if (j !== 1) bars.push(<rect key={`${i}-${j}`} x={x} y="0" width={w} height="28" />);
      x += w + 1;
    });
  });
  return (
    <svg className={s.barcode} viewBox={`0 0 ${x} 28`} preserveAspectRatio="none" aria-hidden="true">
      {bars}
    </svg>
  );
}

/* ---- Hero: a product tile wired to the systems it touches -------------- */

export function Hero() {
  const root = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [pin, setPin] = useState<number | null>(null);
  const on = hover ?? pin;

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className={s.hero} data-run={run ? "" : undefined} data-on={on ?? undefined} role="group" aria-label="Example product tile from a fictional brand, wired to the five systems it touches">
      <svg className={s.wires} viewBox="0 0 1000 1040" preserveAspectRatio="none" aria-hidden="true">
        {HERO.map((h, i) => {
          const d = `M500 ${h.row} C 560 ${h.row}, 570 ${h.node}, 640 ${h.node}`;
          return (
            <g key={h.sys} data-wire={i} data-lit={on === i ? "" : undefined} style={{ "--i": i } as CSSProperties}>
              <path className={s.wire} d={d} pathLength={100} vectorEffect="non-scaling-stroke" />
              <path className={s.pulse} d={d} pathLength={100} vectorEffect="non-scaling-stroke" />
              <circle className={s.port} cx="500" cy={h.row} r="5" />
            </g>
          );
        })}
      </svg>

      <article className={s.tile} aria-label="Hollowfield Tide mug, Ember glaze (fictional brand)">
        <header className={s.tileHead}>
          <span className={s.wordmark}>Hollowfield</span>
          <span>Kitchen / Mugs</span>
        </header>
        <div className={s.tileArt}>
          <Mug glaze="EMB" className={s.tileMug} />
          <span className={s.tileTag}>New glaze</span>
        </div>
        <h3 className={s.tileName}>Tide mug</h3>
        <p className={s.tileSub}>Ember glaze · stoneware · 12 oz</p>
        <ul className={s.tileRows}>
          {HERO.map((h, i) => (
            <li key={h.sys} data-lit={on === i ? "" : undefined} style={{ top: `${(h.row / 1040) * 100}%` }}>
              {h.fact}
            </li>
          ))}
        </ul>
      </article>

      <div className={s.systems}>
        <p className={s.sysHead}>
          <i aria-hidden="true" />
          Systems in step
        </p>
        {HERO.map((h, i) => (
          <button
            key={h.sys}
            type="button"
            className={s.node}
            style={{ top: `${(h.node / 1040) * 100}%` }}
            aria-pressed={pin === i}
            data-lit={on === i ? "" : undefined}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            onClick={() => setPin(pin === i ? null : i)}
          >
            <span className={s.nodeName}>{h.sys}</span>
            <span className={s.nodeVal}>{h.value}</span>
          </button>
        ))}
        <p className={s.sysFoot}>Fictional brand · example data</p>
      </div>
    </div>
  );
}

/* ---- Experience --------------------------------------------------------- */

type View = "journey" | "merch";

export function Experience() {
  const sim = useSimulation(STEPS);
  const [cfg, setCfg] = useState<Config>({ glaze: "OAT", qty: 2, ship: "standard" });
  const [view, setView] = useState<View>("journey");
  const o = derive(cfg);
  const i = sim.index;

  const change = (patch: Partial<Config>) => {
    setCfg({ ...cfg, ...patch });
    sim.go(0);
  };
  const place = () => {
    sim.go(1);
    sim.play();
  };

  const status = i === 0 ? `Cart open · ${usd(o.subtotal)}` : i === 2 ? `Payment authorized · ${usd(o.total)}` : i === 8 ? `Refund issued · ${usd(o.refund)}` : `HF-1042 · ${STEPS[i].label}`;

  return (
    <section ref={sim.ref} className={s.frame} aria-label="Commerce system simulation: one order from a fictional brand through every system" data-demo="">
      <header className={s.bar}>
        <span className={s.barTitle}>
          <b>Hollowfield</b> commerce system
        </span>
        <ViewTabs value={view} onChange={setView} />
        <span className={s.barStatus}>
          <i aria-hidden="true" data-run={sim.playing ? "" : undefined} />
          <span>{status}</span>
        </span>
      </header>

      <div className={s.body} role="tabpanel" id="cw-panel" aria-labelledby={`cw-tab-${view}`}>
        {view === "journey" ? (
          <div className={s.journey}>
            <Storefront o={o} i={i} change={change} place={place} back={() => sim.go(0)} />
            <div className={s.machine}>
              <ol className={s.ports} aria-label="Systems (each opens its step)">
                {PORTS.map((p) => {
                  const state = p.acts.includes(i) ? "now" : i > Math.min(...p.acts) ? "done" : "idle";
                  return (
                    <li key={p.id} data-state={state}>
                      <button type="button" onClick={() => sim.go(p.acts[0])} aria-current={state === "now" ? "step" : undefined}>
                        <span className={s.portName}>{p.name}</span>
                        <span className={s.portVal}>{p.value(o, i)}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className={s.detail} key={`${i}-${cfg.glaze}-${cfg.qty}-${cfg.ship}`}>
                <Detail o={o} i={i} />
              </div>
              <Stream o={o} i={i} />
            </div>
          </div>
        ) : (
          <Merch o={o} i={i} />
        )}
      </div>

      <footer className={s.foot}>
        <span>Simulation · example data · nothing here is live</span>
        <div className={s.ticks} aria-hidden="true">
          {STEPS.map((st, n) => (
            <i key={st.id} data-state={n < i ? "done" : n === i ? "now" : "next"} style={n === i && sim.playing ? ({ "--p": sim.progress } as CSSProperties) : undefined} />
          ))}
        </div>
        <span className={s.stepName}>
          {String(i + 1).padStart(2, "0")} / {STEPS.length} · {sim.step.label}
        </span>
        <div className={s.controls}>
          <span className={s.sr} aria-live="polite" data-demo-step="">
            {sim.playing ? "" : `Step ${i + 1}: ${sim.step.label}`}
          </span>
          <button type="button" onClick={sim.prev} disabled={i === 0} aria-label="Previous step">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          {!sim.reduced && (
            <button type="button" data-primary="" onClick={sim.toggle} aria-label={sim.playing ? "Pause" : sim.done ? "Play again" : "Play"}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d={sim.playing ? "M5 3v10M11 3v10" : "M5 3l8 5-8 5z"} />
              </svg>
            </button>
          )}
          <button type="button" onClick={sim.next} disabled={i >= sim.count - 1} aria-label="Next step">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
          <button type="button" onClick={sim.replay} aria-label="Replay from the start">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8a5 5 0 1 0 1.5-3.6M3 3v3h3" />
            </svg>
          </button>
        </div>
      </footer>
    </section>
  );
}

function ViewTabs({ value, onChange }: { value: View; onChange: (v: View) => void }) {
  const tabs: { id: View; label: string }[] = [
    { id: "journey", label: "Order journey" },
    { id: "merch", label: "Merchandiser’s view" },
  ];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, n: number) => {
    const to = e.key === "ArrowRight" || e.key === "ArrowLeft" ? 1 - n : e.key === "Home" ? 0 : e.key === "End" ? 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    onChange(tabs[to].id);
    refs.current[to]?.focus();
  };
  return (
    <div className={s.tabs} role="tablist" aria-label="View">
      {tabs.map((t, n) => (
        <button
          key={t.id}
          ref={(el) => {
            refs.current[n] = el;
          }}
          id={`cw-tab-${t.id}`}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          aria-controls="cw-panel"
          tabIndex={value === t.id ? 0 : -1}
          onClick={() => onChange(t.id)}
          onKeyDown={(e) => onKey(e, n)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function Choice<T extends string | number>({ label, options, value, onChange, swatch }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; swatch?: (id: T) => string }) {
  return (
    <div className={s.choice}>
      <span className={s.choiceLabel} id={`cw-${label}`}>
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={`cw-${label}`} className={s.choiceRow}>
        {options.map((op) => (
          <button key={op.id} type="button" role="radio" aria-checked={value === op.id} onClick={() => onChange(op.id)}>
            {swatch && <i style={{ background: swatch(op.id) }} aria-hidden="true" />}
            {op.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* The customer's side: shop, order status, then returns and the inbox. */
function Storefront({ o, i, change, place, back }: { o: Order; i: number; change: (p: Partial<Config>) => void; place: () => void; back: () => void }) {
  const phase = i === 0 ? "shop" : i < 7 ? "order" : "after";
  const avail = STOCK[o.mug][0] + STOCK[o.mug][1];
  return (
    <div className={s.store} aria-label="Storefront (customer view)" role="region">
      <header className={s.storeHead}>
        <span className={s.wordmark}>Hollowfield</span>
        <span className={s.storeUrl}>shop.example.com</span>
        {phase !== "shop" && (
          <button type="button" className={s.linkBtn} onClick={back}>
            Change the order
          </button>
        )}
      </header>

      {phase === "shop" && (
        <div className={s.shop}>
          <div className={s.shopArt}>
            <Mug glaze={o.c.glaze} className={s.shopMug} />
          </div>
          <div className={s.shopInfo}>
            <h4 className={s.serif}>Tide mug</h4>
            <p className={s.price}>
              {usd(3400)} <span>{avail} available · 2 locations</span>
            </p>
            <Choice label="Glaze" value={o.c.glaze} onChange={(g) => change({ glaze: g })} options={(["OAT", "SLT", "EMB"] as Glaze[]).map((g) => ({ id: g, label: GLAZE[g].name }))} swatch={(g) => GLAZE[g].fill} />
            <Choice label="Quantity" value={o.c.qty} onChange={(q) => change({ qty: q })} options={[1, 2, 3].map((q) => ({ id: q as 1 | 2 | 3, label: String(q) }))} />
            <Choice
              label="Delivery"
              value={o.c.ship}
              onChange={(v) => change({ ship: v })}
              options={[
                { id: "standard", label: "Ground" },
                { id: "express", label: "Express $12" },
              ]}
            />
          </div>
          <div className={s.bag}>
            <p className={s.bagHead}>Your bag</p>
            {o.lines.map((l, n) => (
              <div className={s.bagLine} key={l.sku}>
                {n === 0 ? <Mug glaze={o.c.glaze} className={s.bagIcon} /> : <Carafe className={s.bagIcon} />}
                <span>
                  {l.name} <em>×{l.qty}</em>
                </span>
                <b>{usd(l.price * l.qty)}</b>
              </div>
            ))}
            <Totals o={o} />
            <button type="button" className={s.placeBtn} onClick={place}>
              Place order · {usd(o.total)}
            </button>
          </div>
        </div>
      )}

      {phase === "order" && (
        <div className={s.status}>
          <p className={s.kicker}>Order HF-1042</p>
          <h4 className={s.serif}>Thank you, Ada.</h4>
          <ol className={s.track}>
            {["Placed", "Paid", "Packed", "Shipped", "Delivered"].map((t, n) => (
              <li key={t} data-on={i >= [1, 2, 5, 6, 6][n] ? "" : undefined}>
                {t}
              </li>
            ))}
          </ol>
          {o.parcels.map((p, n) => (
            <div className={s.parcel} key={p.loc}>
              <span>
                Parcel {n + 1} · from {LOC[p.loc].name}
              </span>
              <span className={s.mono}>{i >= 5 ? p.tracking : "Tracking number on dispatch"}</span>
              <small>{p.lines.map((l) => `${l.name} ×${l.qty}`).join(" · ")}</small>
            </div>
          ))}
          {o.parcels.length === 1 && <div className={s.parcelGhost}>Kept together: one parcel, one delivery.</div>}
          <Totals o={o} />
        </div>
      )}

      {phase === "after" && (
        <div className={s.after}>
          <div className={s.returnCard}>
            <p className={s.kicker}>Returns · RMA-1042-1</p>
            <p>
              <b>Tide mug · {GLAZE[o.c.glaze].name} ×1</b>
              <br />
              Reason: “Smaller than I expected”
            </p>
            <p className={s.returnState} data-done={i >= 8 ? "" : undefined}>
              {i >= 8 ? `Refunded ${usd(o.refund)} to card •••• 4242` : "Return label emailed · drop off at any carrier point"}
            </p>
          </div>
          <div className={s.mail} data-on={i >= 9 ? "" : undefined}>
            {i >= 9 ? (
              <>
                <p className={s.mailHead}>
                  <b>Hollowfield</b> <span>Wed 9:00 am · to ada.lindqvist@example.com</span>
                </p>
                <p className={s.mailSubject}>Your refund is on its way, and here’s a mug that holds more</p>
                <p>
                  We’ve refunded {usd(o.refund)} for the Tide mug. If you wanted a bigger pour, the Tall Tide holds 16 oz and comes in {GLAZE[o.c.glaze].name.toLowerCase()} too. Your Arc carafe care guide is below.
                </p>
              </>
            ) : (
              <span>The customer’s next message appears here</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Totals({ o }: { o: Order }) {
  return (
    <dl className={s.totals}>
      <div>
        <dt>Subtotal</dt>
        <dd>{usd(o.subtotal)}</dd>
      </div>
      <div>
        <dt>Delivery {o.c.ship === "standard" && o.shipping === 0 ? "(free over $100)" : ""}</dt>
        <dd>{o.shipping ? usd(o.shipping) : "Free"}</dd>
      </div>
      <div>
        <dt>Tax (8%, example)</dt>
        <dd>{usd(o.tax)}</dd>
      </div>
      <div data-total="">
        <dt>Total</dt>
        <dd>{usd(o.total)}</dd>
      </div>
    </dl>
  );
}

function KV({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className={s.kv}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* The machinery: what the system acting at this step knows and decides. */
function Detail({ o, i }: { o: Order; i: number }) {
  const mug = o.lines[0];
  const head = (sys: string, title: string) => (
    <p className={s.dHead}>
      <span>{sys}</span>
      {title}
    </p>
  );
  switch (i) {
    case 0:
      return (
        <>
          {head("Storefront", "Cart, waiting for checkout")}
          <pre className={s.code} tabIndex={0} role="region" aria-label="Cart payload (scrollable)">{`{
  "cart": "c_8f2a",
  "lines": [
${o.lines.map((l) => `    { "sku": "${l.sku}", "qty": ${l.qty}, "price": ${(l.price / 100).toFixed(2)} }`).join(",\n")}
  ],
  "delivery": "${o.c.ship}",
  "subtotal": ${(o.subtotal / 100).toFixed(2)}
}`}</pre>
          <p className={s.note}>Change the glaze, quantity or delivery in the shop: allocation, labels, refund and the merchandiser’s numbers all recalculate from this cart.</p>
        </>
      );
    case 1:
      return (
        <>
          {head("Orders", "order.created · HF-1042")}
          <KV rows={[["Customer", "ada.lindqvist@example.com"], ...o.lines.map((l): [string, ReactNode] => [`${l.sku} ×${l.qty}`, usd(l.price * l.qty)]), ["Delivery", o.shipping ? usd(o.shipping) : "Free (over $100)"], ["Tax · 8% example", usd(o.tax)], ["Total", <b key="t">{usd(o.total)}</b>]]} />
        </>
      );
    case 2:
      return (
        <>
          {head("Payments", "Authorize now, capture on shipment")}
          <p className={s.big}>{usd(o.total)}</p>
          <ol className={s.states}>
            {["Created", "Authorised", "Captured", "Part refunded"].map((t, n) => (
              <li key={t} data-on={n <= 1 ? "" : undefined}>
                {t}
              </li>
            ))}
          </ol>
          <KV rows={[["Method", "Card •••• 4242 (test card)"], ["Risk check", "Low · 12 / 100"], ["Capture", "When the first parcel ships"], ["Reference", "pay_hf1042_a"]]} />
        </>
      );
    case 3:
      return (
        <>
          {head("Inventory", o.parcels.length > 1 ? "Reserve across two locations" : "One location fills the order")}
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">SKU</th>
                  <th scope="col">North DC</th>
                  <th scope="col">City Store</th>
                </tr>
              </thead>
              <tbody>
                {o.lines.map((l) => (
                  <tr key={l.sku}>
                    <th scope="row">
                      {l.sku} ×{l.qty}
                    </th>
                    {([0, 1] as Loc[]).map((loc) => (
                      <td key={loc} data-hit={l.loc === loc ? "" : undefined}>
                        {l.loc === loc ? `${STOCK[l.sku][loc]} → ${STOCK[l.sku][loc] - l.qty}` : STOCK[l.sku][loc]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={s.note}>
            <b>Rule:</b> one location for the whole order when one can fill it, North DC first; otherwise each line from North DC, then City Store. {o.reason}
          </p>
        </>
      );
    case 4:
      return (
        <>
          {head("Warehouse", "Pick lists by location")}
          <div className={s.cards}>
            {o.parcels.map((p) => (
              <div className={s.pick} key={p.loc}>
                <p>
                  {LOC[p.loc].name} <span>{p.loc === 0 ? "Wave 3 · picker J. Okafor" : "Back room · picker M. Reyes"}</span>
                </p>
                {p.lines.map((l) => (
                  <p key={l.sku} className={s.pickLine}>
                    <span className={s.mono}>{SKU[l.sku].bin[p.loc]}</span>
                    {l.sku} ×{l.qty}
                    <b aria-label="picked">✓</b>
                  </p>
                ))}
              </div>
            ))}
          </div>
        </>
      );
    case 5:
      return (
        <>
          {head("Carrier", `${o.parcels.length} label${o.parcels.length > 1 ? "s" : ""} · ${o.service}`)}
          <div className={s.cards}>
            {o.parcels.map((p, n) => (
              <div className={s.label} key={p.loc}>
                <p className={s.labelTop}>
                  <b>{o.c.ship === "express" ? "EXP" : "GND"}</b>
                  <span>
                    Parcel {n + 1} of {o.parcels.length} · {(p.grams / 1000).toFixed(2)} kg
                  </span>
                </p>
                <p>
                  <small>From</small> Hollowfield {LOC[p.loc].name}, {LOC[p.loc].city}
                </p>
                <p>
                  <small>To</small> Ada Lindqvist, 118 Alder St, Portland OR 97205
                </p>
                <Barcode code={p.tracking} />
                <p className={s.labelNo}>
                  {p.tracking} <em>example</em>
                </p>
              </div>
            ))}
          </div>
        </>
      );
    case 6:
      return (
        <>
          {head("Carrier", "Scans, capture and the shipped email")}
          <ol className={s.timeline}>
            <li>
              <span>Tue 11:34 am</span>Label created · {o.parcels.length} parcel{o.parcels.length > 1 ? "s" : ""}
            </li>
            <li>
              <span>Tue 4:05 pm</span>Picked up · payment captured {usd(o.total)}
            </li>
            <li>
              <span>Tue 4:06 pm</span>Lifecycle: “Your order is on its way” with tracking
            </li>
            <li>
              <span>Thu 2:12 pm</span>Delivered · {o.c.ship === "express" ? "next day service" : "within the 3–5 day window"}
            </li>
          </ol>
        </>
      );
    case 7:
      return (
        <>
          {head("Returns", "RMA-1042-1 · eligibility")}
          <KV rows={[["Item", `${mug.sku} ×1`], ["Reason", "Smaller than expected"], ["Window", "Day 4 of 30 ✓"], ["Return to", LOC[mug.loc].name], ["Return label", "EX 7Q41 0926 1042 R1 (example)"], ["Refund to", "Original card"]]} />
        </>
      );
    case 8:
      return (
        <>
          {head("Returns → Inventory → Payments", "Inspect, restock, refund")}
          <KV
            rows={[
              ["Inspection", "Resaleable"],
              [`Restock ${LOC[mug.loc].short}`, `${mug.sku} ${STOCK[mug.sku][mug.loc] - mug.qty} → ${STOCK[mug.sku][mug.loc] - mug.qty + 1}`],
              ["Item", usd(mug.price)],
              ["Tax returned", usd(taxOf(mug.price))],
              ["Delivery", "Not refunded"],
              ["Refund", <b key="r">{usd(o.refund)}</b>],
              ["Order net", `${usd(o.total)} − ${usd(o.refund)} = ${usd(o.net)}`],
            ]}
          />
        </>
      );
    default:
      return (
        <>
          {head("Lifecycle", "Rules evaluated after the refund")}
          <ul className={s.rules}>
            <li data-r="send">
              <b>Review request · Arc carafe</b>
              <span>Send on day 7 after delivery</span>
            </li>
            <li data-r="skip">
              <b>Review request · Tide mug</b>
              <span>Skipped: item returned</span>
            </li>
            <li data-r="hold">
              <b>Promotions</b>
              <span>Paused for 7 days after a refund</span>
            </li>
            <li data-r="send">
              <b>Fit guide · Tall Tide mug</b>
              <span>Return reason “smaller than expected” → send Wed 9:00 am</span>
            </li>
          </ul>
        </>
      );
  }
}

/* The last four events, in four fixed slots: text changes, nothing moves. */
function Stream({ o, i }: { o: Order; i: number }) {
  const seen = events(o).filter((e) => e.step <= i);
  const last = seen.slice(-4);
  const slots = [...Array(4 - last.length).fill(null), ...last];
  return (
    <ol className={s.stream} aria-label="Latest system events">
      {slots.map((e, n) => (
        <li key={n} data-new={e && e.step === i ? "" : undefined}>
          {e ? (
            <>
              <span>{e.t}</span>
              {e.text}
            </>
          ) : (
            <span>·</span>
          )}
        </li>
      ))}
    </ol>
  );
}

/* The merchandiser's view: margin and stock by collection from the example orders. */
function Merch({ o, i }: { o: Order; i: number }) {
  const [pick, setPick] = useState<Collection>("Kitchen");
  const sold: Record<string, number> = {};
  const add = (sku: string, q: number) => (sold[sku] = (sold[sku] ?? 0) + q);
  for (const [, lines] of ORDERS) for (const [sku, q] of lines) add(sku, q);
  for (const [sku, q] of PRIOR_RETURNS) add(sku, -q);
  if (i >= 1) for (const l of o.lines) add(l.sku, l.qty);
  if (i >= 8) add(o.mug, -1);
  const onHand = (sku: string): [number, number] => {
    const st = [...STOCK[sku]] as [number, number];
    if (i >= 3) for (const l of o.lines) if (l.sku === sku) st[l.loc] -= l.qty;
    if (i >= 8 && sku === o.mug) st[o.lines[0].loc] += 1;
    return st;
  };
  const rows = Object.keys(SKU).map((sku) => {
    const u = sold[sku] ?? 0;
    const st = onHand(sku);
    return { sku, col: SKU[sku].col, name: SKU[sku].name, u, rev: u * SKU[sku].price, cogs: Math.round(u * SKU[sku].cost), st };
  });
  const cols = COLLECTIONS.map((c) => {
    const r = rows.filter((x) => x.col === c);
    const rev = r.reduce((a, x) => a + x.rev, 0);
    const margin = rev - r.reduce((a, x) => a + x.cogs, 0);
    return { c, rev, margin, u: r.reduce((a, x) => a + x.u, 0), north: r.reduce((a, x) => a + x.st[0], 0), city: r.reduce((a, x) => a + x.st[1], 0) };
  });
  const tot = cols.reduce((a, x) => ({ rev: a.rev + x.rev, margin: a.margin + x.margin, stock: a.stock + x.north + x.city }), { rev: 0, margin: 0, stock: 0 });
  const maxRev = Math.max(...cols.map((x) => x.rev));
  const maxStock = Math.max(...cols.map((x) => x.north + x.city));
  const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "—");

  return (
    <div className={s.merch}>
      <div className={s.tiles}>
        {[
          ["Product revenue", usd(tot.rev)],
          ["Gross margin", usd(tot.margin)],
          ["Margin rate", pct(tot.margin, tot.rev)],
          ["Units on hand", String(tot.stock)],
        ].map(([k, v]) => (
          <div key={k}>
            <span>{k}</span>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <div className={s.merchGrid}>
        <div className={s.colList} role="group" aria-label="Collections">
          {cols.map((x) => (
            <button key={x.c} type="button" aria-pressed={pick === x.c} onClick={() => setPick(x.c)} className={s.colCard}>
              <span className={s.colName}>{x.c}</span>
              <span className={s.colStat}>
                {usd(x.rev)} · margin {pct(x.margin, x.rev)}
              </span>
              <span className={s.colBar} aria-hidden="true">
                <i style={{ width: `${(x.rev / maxRev) * 100}%` }} />
              </span>
              <span className={s.colStat}>
                Stock {x.north + x.city} · North {x.north} · City {x.city}
              </span>
              <span className={s.colBar} data-stock="" aria-hidden="true">
                <i style={{ width: `${(x.north / maxStock) * 100}%` }} />
                <i style={{ width: `${(x.city / maxStock) * 100}%` }} />
              </span>
            </button>
          ))}
        </div>
        <div className={s.skuWrap} tabIndex={0} role="region" aria-label={`${pick} by SKU (scrollable)`}>
          <table className={s.skuTable}>
            <caption>{pick}: by SKU</caption>
            <thead>
              <tr>
                <th scope="col">SKU</th>
                <th scope="col">Units</th>
                <th scope="col">Revenue</th>
                <th scope="col">Margin</th>
                <th scope="col">North</th>
                <th scope="col">City</th>
              </tr>
            </thead>
            <tbody>
              {rows
                .filter((r) => r.col === pick)
                .map((r) => (
                  <tr key={r.sku} data-this={r.sku === o.mug || r.sku === "ARC-CRF" ? "" : undefined}>
                    <th scope="row">
                      {r.sku}
                      <small>{r.name}</small>
                    </th>
                    <td>{r.u}</td>
                    <td>{usd(r.rev)}</td>
                    <td>{pct(r.rev - r.cogs, r.rev)}</td>
                    <td data-low={r.st[0] <= 2 ? "" : undefined}>{r.st[0]}</td>
                    <td data-low={r.st[1] <= 2 ? "" : undefined}>{r.st[1]}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className={s.merchNote}>
        Computed from {ORDERS.length + (i >= 1 ? 1 : 0)} example orders{i >= 1 ? " including HF-1042" : ""}, net of returns{i >= 8 ? " (HF-1042’s mug included)" : ""}. Margin is price less unit cost; delivery, tax and fees are excluded. Stock follows the journey’s current step.
      </p>
    </div>
  );
}

/* ---- Example data (fictional brand, fictional customers) ------------------ */

const TAX = 0.08;
const FREE_OVER = 10000;

const GLAZE: Record<Glaze, { name: string; fill: string; rim: string }> = {
  OAT: { name: "Oat", fill: "#dccaa8", rim: "#e9dcc2" },
  SLT: { name: "Slate", fill: "#5f6e7c", rim: "#7c8a97" },
  EMB: { name: "Ember", fill: "#b5532f", rim: "#cc6a45" },
};

const LOC: Record<Loc, { name: string; short: string; city: string }> = {
  0: { name: "North DC", short: "North DC", city: "Reno NV" },
  1: { name: "City Store", short: "City Store", city: "Portland OR" },
};

type Collection = "Kitchen" | "Table" | "Home";
const COLLECTIONS: Collection[] = ["Kitchen", "Table", "Home"];

/** Price and unit cost in cents; shipping weight in grams; pick bins per location. */
const SKU: Record<string, { name: string; col: Collection; price: number; cost: number; grams: number; bin: [string, string] }> = {
  "TIDE-OAT": { name: "Tide mug · Oat", col: "Kitchen", price: 3400, cost: 1140, grams: 450, bin: ["A-04-2", "S-02"] },
  "TIDE-SLT": { name: "Tide mug · Slate", col: "Kitchen", price: 3400, cost: 1140, grams: 450, bin: ["A-04-3", "S-02"] },
  "TIDE-EMB": { name: "Tide mug · Ember", col: "Kitchen", price: 3400, cost: 1140, grams: 450, bin: ["A-04-4", "S-03"] },
  "TALL-TIDE": { name: "Tall Tide mug", col: "Kitchen", price: 3800, cost: 1290, grams: 560, bin: ["A-05-1", "S-03"] },
  "ARC-CRF": { name: "Arc carafe", col: "Kitchen", price: 5800, cost: 2150, grams: 620, bin: ["A-07-1", "B-01"] },
  "LIN-NAP": { name: "Linen napkins, set of 4", col: "Table", price: 4200, cost: 1400, grams: 300, bin: ["C-01-1", "B-04"] },
  "SHL-BWL": { name: "Shallow bowl", col: "Table", price: 2800, cost: 920, grams: 520, bin: ["C-03-2", "S-05"] },
  "FLD-CDL": { name: "Field candle", col: "Home", price: 2600, cost: 780, grams: 380, bin: ["D-02-1", "S-07"] },
  "WVN-THR": { name: "Woven throw", col: "Home", price: 9600, cost: 3800, grams: 1100, bin: ["D-06-1", "B-09"] },
};

/** Units available to sell before HF-1042: [North DC, City Store]. */
const STOCK: Record<string, [number, number]> = {
  "TIDE-OAT": [18, 1],
  "TIDE-SLT": [3, 2],
  "TIDE-EMB": [1, 7],
  "TALL-TIDE": [22, 0],
  "ARC-CRF": [0, 9],
  "LIN-NAP": [26, 8],
  "SHL-BWL": [40, 12],
  "FLD-CDL": [64, 20],
  "WVN-THR": [7, 2],
};

/** The eleven example orders before HF-1042. */
const ORDERS: [string, [string, number][]][] = [
  ["HF-1031", [["TIDE-OAT", 2], ["LIN-NAP", 1]]],
  ["HF-1032", [["ARC-CRF", 1]]],
  ["HF-1033", [["FLD-CDL", 3]]],
  ["HF-1034", [["TIDE-SLT", 1], ["SHL-BWL", 4]]],
  ["HF-1035", [["WVN-THR", 1]]],
  ["HF-1036", [["TIDE-EMB", 2], ["ARC-CRF", 1]]],
  ["HF-1037", [["LIN-NAP", 2], ["FLD-CDL", 1]]],
  ["HF-1038", [["SHL-BWL", 2]]],
  ["HF-1039", [["TIDE-OAT", 1], ["TALL-TIDE", 1]]],
  ["HF-1040", [["WVN-THR", 1], ["FLD-CDL", 2]]],
  ["HF-1041", [["TALL-TIDE", 2], ["LIN-NAP", 1]]],
];
const PRIOR_RETURNS: [string, number][] = [["SHL-BWL", 1]];

/** Hero wiring: y of each tile fact and each system node, in a 1000 × 1040 field. */
const HERO = [
  { sys: "Payments", fact: "$34.00", value: "Authorized · $34.00", row: 700, node: 170 },
  { sys: "Inventory", fact: "8 available · 2 locations", value: "North 1 · City 7", row: 770, node: 330 },
  { sys: "Warehouse", fact: "Ships tomorrow", value: "Bin A-04-4 · wave 3", row: 840, node: 490 },
  { sys: "Carrier", fact: "Free delivery over $100", value: "Ground · 3–5 days", row: 910, node: 650 },
  { sys: "Lifecycle", fact: "Care guide after delivery", value: "Care guide · day 2", row: 980, node: 810 },
];
