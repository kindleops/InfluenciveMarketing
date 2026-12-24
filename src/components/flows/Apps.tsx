import type { CSSProperties, ReactNode } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LOGOS, type LogoSlug } from "@/content/logos";
import type { Screen } from "@/content/flow-screens";
import { ProductArt, productOf } from "./ProductArt";
import { SlackMark } from "./SlackMark";
import a from "./apps.module.css";

/*
 * The tools a flow touches, drawn the way their owners draw them: each app's
 * own navigation, type scale, colors of state and primary action, so a
 * visitor recognizes Shopify, Stripe, QuickBooks, Gmail, Slack and the rest
 * at a glance. Filled with the step's data. Cue attributes (data-cue,
 * data-after, data-before, data-type, data-scroll) are the Director's targets.
 * Marks belong to their owners and stand for integrations.
 */

const d = (i: number) => ({ "--d": `${i * 70 + 120}ms` }) as CSSProperties;

/** A mark in its owner's color (or the color given). */
function Mark({ slug, size = 18, color }: { slug: LogoSlug; size?: number; color?: string }) {
  return (
    <span className={a.mark} style={{ color: color ?? `#${LOGOS[slug].hex}` }}>
      <BrandLogo slug={slug} size={size} />
    </span>
  );
}

type IconName = "home" | "orders" | "tag" | "user" | "chart" | "mega" | "pct" | "search" | "bell" | "gear" | "inbox" | "star" | "send" | "file" | "clock" | "plus" | "check" | "card" | "bank" | "bolt" | "doc" | "grid" | "list" | "chev" | "pin" | "back" | "mail";
const ICON: Record<IconName, string> = {
  home: "M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4Z",
  orders: "M4 7h16l-1.5 12h-13ZM8.5 7a3.5 3.5 0 0 1 7 0",
  tag: "M4 4h7.5L20 12.5 12.5 20 4 11.5ZM8.5 8.5h.01",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  chart: "M5 19V11M10 19V5M15 19v-6M20 19V9",
  mega: "M4 10v4l3 .5L9 19h2l-1-4 9 3V6L7 9.5Z",
  pct: "M6 18 18 6M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm9 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15ZM10 20.5h4",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.5-3 1.5-1-1.5-3-1.8.4-1.4-1L16 5h-3l-.6 1.7-1.7.1L9 5.6 6.5 7.4l.4 1.8-1 1.4L4 11v3l1.8.5.4 1.6-1 1.6L7 19.6l1.6-1 1.5.7.4 1.7h3l.5-1.7 1.6-.6 1.5 1 2.1-2.1-.9-1.6.6-1.5Z",
  inbox: "M4 13.5 6.5 5h11l2.5 8.5V19H4Zm0 0h4.5l1 2h5l1-2H20",
  star: "m12 4 2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7L9.6 9Z",
  send: "M4 12 20 4l-6 16-2.5-6.5Z",
  file: "M6 3h8l4 4v14H6ZM14 3v4h4",
  clock: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-12v4.5l3 2",
  plus: "M12 5v14M5 12h14",
  check: "m5 12.5 4.5 4.5L19 7.5",
  card: "M3.5 6.5h17v11h-17ZM3.5 10h17",
  bank: "M4 9.5 12 5l8 4.5M5.5 10v7M10 10v7M14 10v7M18.5 10v7M4 19h16",
  bolt: "M13 3 5 13.5h6L10 21l8-10.5h-6Z",
  doc: "M7 4h10v16H7ZM9.5 8.5h5M9.5 12h5M9.5 15.5h3",
  grid: "M4 4h7v7H4Zm9 0h7v7h-7ZM4 13h7v7H4Zm9 0h7v7h-7Z",
  list: "M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01",
  chev: "m9 6 6 6-6 6",
  pin: "M12 21s-6-6.2-6-11a6 6 0 1 1 12 0c0 4.8-6 11-6 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  back: "M15 6 9 12l6 6",
  mail: "M4 6h16v12H4Zm0 0 8 6.5L20 6",
};
function Icon({ n, size = 15 }: { n: IconName; size?: number }) {
  return (
    <svg className={a.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON[n]} />
    </svg>
  );
}

function Nav({ items, on, className }: { items: [IconName, string, string?][]; on: string; className?: string }) {
  return (
    <nav className={className}>
      {items.map(([ic, label, count]) => (
        <span key={label} data-on={label === on || undefined}>
          <Icon n={ic} />
          <span className={a.navLabel}>{label}</span>
          {count && <em>{count}</em>}
        </span>
      ))}
    </nav>
  );
}

function Badge({ t = "muted", children }: { t?: "ok" | "warn" | "bad" | "info" | "muted"; children: ReactNode }) {
  return (
    <span className={a.badge} data-t={t}>
      {children}
    </span>
  );
}

/* The messages above the bot's in a channel: colleagues', in an order that
   differs from channel to channel. */
const FILLERS = [
  { who: "Sasha Brandt", c: "s", text: "Thanks, all. Picking this up after lunch." },
  { who: "Theo Lindqvist", c: "t", text: "Moving standup to 9:30 tomorrow, same link." },
  { who: "Ines Moreau", c: "i", text: "Notes from the review are pinned in this channel." },
];
/** What the channel already held: three messages, the last of them just before the bot's. */
function chatter(channel: string, last: string) {
  const at = [...channel].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 1009, 0) % FILLERS.length;
  const [h, m, half] = last.split(/[: ]/);
  const end = (+h % 12) * 60 + +m + (half === "PM" ? 720 : 0);
  const clock = (min: number) => `${Math.floor(min / 60) % 12 || 12}:${String(min % 60).padStart(2, "0")} ${min < 720 ? "AM" : "PM"}`;
  return [96, 41, 0].map((ago, i) => ({ ...FILLERS[(at + 1 + i) % FILLERS.length], time: clock(end - ago) }));
}

const initials = (s: string) =>
  s
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/** Every screen type this file draws. The rest stay with Screens.tsx. */
export const APP_TYPES = new Set<Screen["t"]>(["order", "payment", "agent", "receipt", "email", "chat", "form", "crm", "calendar", "ticket", "doc", "table", "chart", "commits", "issue", "incident"]);

export function AppBody({ screen: x }: { screen: Screen }) {
  switch (x.t) {
    /* ---- Shopify admin: an order ------------------------------------- */
    case "order": {
      const sub = x.items.reduce((s, [, , p]) => s + Number(p.replace(/[^0-9.]/g, "")), 0);
      return (
        <div className={a.shopify}>
          <header className={a.shTop}>
            <span className={a.shLogo}>
              <Mark slug="shopify" size={17} color="#95bf47" />
              <b>shopify</b>
            </span>
            <span className={a.shSearch}>
              <Icon n="search" size={13} /> Search <kbd>⌘ K</kbd>
            </span>
            <span className={a.shStore}>
              <i>NH</i>
              <span className={a.hideS}>Quillfern Home</span>
            </span>
          </header>
          <div className={a.shBody}>
            <Nav
              className={a.shNav}
              on="Orders"
              items={[
                ["home", "Home"],
                ["orders", "Orders", "3"],
                ["tag", "Products"],
                ["user", "Customers"],
                ["mega", "Marketing"],
                ["pct", "Discounts"],
                ["chart", "Analytics"],
              ]}
            />
            <div className={a.shMain}>
              <div className={a.shHead} style={d(0)}>
                <Icon n="back" size={14} />
                <b>{x.id}</b>
                {x.badges.map(([l, t]) => (
                  <Badge key={l} t={t === "muted" ? "muted" : t === "warn" ? "warn" : "ok"}>
                    {l}
                  </Badge>
                ))}
                <span className={a.shBtns}>
                  <span>Refund</span>
                  <span>Edit</span>
                  <span className={a.hideS}>More actions</span>
                </span>
              </div>
              <p className={a.shWhen} style={d(0)}>
                December 16, 2026 at 2:02 pm from Online Store
              </p>
              <div className={a.pane} data-scroll="pane">
                <div className={a.shGrid}>
                  <div className={a.shCol}>
                    <section className={a.shCard} style={d(1)}>
                      <p className={a.shCardH}>
                        <Badge t="warn">{x.itemsLabel ?? `Unfulfilled (${x.items.length})`}</Badge>
                      </p>
                      {x.items.map(([name, q, price], i) => {
                        const kind = productOf(name);
                        const [title, variant] = name.split(" · ");
                        const unit = Number(price.replace(/[^0-9.]/g, "")) / Number(q);
                        return (
                          <div key={name} className={a.shLine} data-cue={`item${i}`} style={d(i + 2)}>
                            <span className={a.shThumb} data-product={kind ?? undefined}>
                              {kind ? <ProductArt kind={kind} size={48} /> : null}
                              <i>{q}</i>
                            </span>
                            <span className={a.grow}>
                              <b className={a.link}>{title}</b>
                              <small>{variant ?? "Standard"}</small>
                            </span>
                            <span className={a.shQty}>
                              ${unit.toFixed(2)} × {q}
                            </span>
                            <b className={a.num}>{price}</b>
                          </div>
                        );
                      })}
                      <div className={a.shFoot}>
                        <span className={a.shGhost}>Create shipping label</span>
                        <span className={a.shPrimary} data-cue="fulfill">
                          Fulfill items
                        </span>
                      </div>
                    </section>
                    <section className={a.shCard} style={d(5)}>
                      <p className={a.shCardH}>
                        <Badge>Paid</Badge>
                      </p>
                      <div className={a.shSum}>
                        <span>Subtotal</span>
                        <span>{x.items.reduce((s, [, q]) => s + Number(q), 0)} items</span>
                        <b>${sub.toLocaleString("en-US", { minimumFractionDigits: 2 })}</b>
                        <span>Shipping</span>
                        <span>Standard</span>
                        <b>$0.00</b>
                        <span>
                          <b>Total</b>
                        </span>
                        <span />
                        <b>{x.total}</b>
                      </div>
                    </section>
                  </div>
                  <div className={a.shCol}>
                    <section className={a.shCard} style={d(2)}>
                      <p className={a.shCardT}>Customer</p>
                      <p className={a.link}>{x.customer.split(" · ")[0]}</p>
                      <small className={a.dim}>{x.customer.split(" · ")[1] ?? "1 order"}</small>
                      <p className={a.shCardT}>Shipping address</p>
                      <small className={a.dim}>
                        2140 Larkin St
                        <br />
                        San Francisco CA 94109
                      </small>
                    </section>
                    <section className={a.shCard} style={d(3)} data-cue="risk">
                      <p className={a.shCardT}>{x.side?.[0] ?? "Fraud analysis"}</p>
                      <span className={a.shRisk}>
                        <i data-on="" />
                        <i />
                        <i />
                      </span>
                      <small className={a.okText}>{x.side?.[1] ?? "Low · recommendation: fulfill"}</small>
                    </section>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {x.toast !== false && (
            <div className={a.shToast} data-after="arrive">
              {x.toast ?? `New order ${x.id} · ${x.total}`}
            </div>
          )}
        </div>
      );
    }

    /* ---- Stripe dashboard: a payment --------------------------------- */
    case "payment": {
      const amt = Number(x.amount.replace(/[^0-9.]/g, ""));
      const fee = amt * 0.029 + 0.3;
      const fmt = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      return (
        <div className={a.stripe}>
          <Nav
            className={a.stNav}
            on="Transactions"
            items={[
              ["home", "Home"],
              ["bank", "Balances"],
              ["card", "Transactions"],
              ["user", "Customers"],
              ["tag", "Product catalog"],
              ["chart", "Reports"],
            ]}
          />
          <div className={a.stMain}>
            <header className={a.stTop}>
              <span className={`${a.stAcct} ${a.hideS}`}>
                <i>Q</i>
                <b>Quillfern Home</b>
              </span>
              <span className={a.stSearch}>
                <Icon n="search" size={13} /> Search
              </span>
              <span className={a.stTest}>
                <Icon n="bell" size={14} />
                <Icon n="gear" size={14} />
              </span>
            </header>
            <div className={a.stContent}>
              <p className={a.stKicker} style={d(0)}>
                <Icon n="card" size={13} /> {x.label ?? "Payment"}
                <span className={a.stId}>pi_3QkX9f2…</span>
              </p>
              <div className={a.stAmount} data-cue="amount" style={d(0)}>
                <b>{x.amount}</b> <span>USD</span>
                <span data-before="capture">
                  <Badge t="info">Pending</Badge>
                </span>
                <span data-after="capture" className={a.pop}>
                  <Badge t="ok">Succeeded ✓</Badge>
                </span>
              </div>
              <div className={a.stMeta} style={d(1)}>
                <span>
                  <small>Last update</small>Dec 16, 2:02 PM
                </span>
                <span>
                  <small>Customer</small>
                  <b className={a.stLink}>{x.customer}</b>
                </span>
                <span data-cue="method">
                  <small>Payment method</small>
                  <b>
                    <i className={a.visa}>VISA</i> {x.method.replace(/^Visa /, "")}
                  </b>
                </span>
                <span data-cue="risk" className={a.hideS}>
                  <small>{x.riskLabel ?? "Risk evaluation"}</small>
                  <b className={a.stRisk}>
                    <i />
                    {x.risk} <em>12</em>
                  </b>
                </span>
              </div>
              <div className={a.stCols}>
                <section style={d(2)}>
                  <p className={a.stH}>Timeline</p>
                  <ul className={a.stTimeline}>
                    {x.events.map((e, i) => (
                      <li key={e} style={d(i + 3)} {...(i > 0 ? { "data-after": "capture" } : {})}>
                        <i data-done={i === 0 || undefined} />
                        <span>
                          {e}
                          <small>Dec 16, 2:02:{String(31 + i * 2).padStart(2, "0")} PM</small>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
                <section style={d(3)} className={a.hideS}>
                  <p className={a.stH}>Payment breakdown</p>
                  <dl className={a.stDl}>
                    <dt>Payment amount</dt>
                    <dd>{x.amount}</dd>
                    <dt>Stripe processing fees</dt>
                    <dd>-{fmt(fee)}</dd>
                    <dt>
                      <b>Net amount</b>
                    </dt>
                    <dd>
                      <b>{fmt(amt - fee)}</b>
                    </dd>
                  </dl>
                </section>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* ---- The agent's run console (our own software) ------------------ */
    case "agent":
      return (
        <div className={a.agent}>
          <div className={a.agSide}>
            <p className={a.agApp}>
              <span className={a.agOrb} /> Agents
            </p>
            <p className={a.agSec}>Runs</p>
            {["run_8f21", "run_8f20", "run_8f1e"].map((r, i) => (
              <span key={r} data-on={i === 0 || undefined}>
                <i data-s={i === 0 ? "live" : "ok"} />
                {r}
                <small>{i === 0 ? "now" : `${i * 3}m`}</small>
              </span>
            ))}
          </div>
          <div className={a.agMain}>
            <header className={a.agHead} style={d(0)}>
              <b>{x.task}</b>
              <span data-before="out">
                <Badge t="info">Running</Badge>
              </span>
              <span data-after="out" className={a.pop}>
                <Badge t="ok">Completed</Badge>
              </span>
              <span className={`${a.agStats} ${a.hideS}`}>
                <span>
                  <small>Latency</small>0.64 s
                </span>
                <span>
                  <small>Tokens</small>1,284
                </span>
                <span>
                  <small>Cost</small>$0.004
                </span>
              </span>
            </header>
            <div className={a.agTrace}>
              <div className={a.agStep} style={d(1)}>
                <span className={a.agKind}>input</span>
                <p className={a.agInput}>
                  <span data-type="input">{x.input}</span>
                </p>
              </div>
              <div className={a.agStep} data-after="t1">
                <span className={a.agKind} data-k="tool">
                  tool
                </span>
                <p>
                  <code>lookup_history</code>
                  <span className={a.dim}> → 3 prior records</span>
                  <em className={a.agMs}>112 ms</em>
                </p>
              </div>
              <div className={a.agStep} data-after="t2">
                <span className={a.agKind} data-k="tool">
                  tool
                </span>
                <p>
                  <code>check_policy</code>
                  <span className={a.dim}> → within limits</span>
                  <em className={a.agMs}>86 ms</em>
                </p>
              </div>
              <p className={a.agThinking} data-before="out" data-after="t1">
                <i />
                <i />
                <i />
              </p>
              <div className={a.agStep} data-after="out">
                <span className={a.agKind} data-k="out">
                  output
                </span>
                <pre className={a.agJson}>
                  {"{ "}
                  {x.out.map(([k, v], i) => (
                    <span key={k}>
                      <em>&quot;{k}&quot;</em>: <b>&quot;{v}&quot;</b>
                      {i < x.out.length - 1 ? ", " : " "}
                    </span>
                  ))}
                  {"}"}
                </pre>
              </div>
              <p className={a.agVerdict} data-t={x.tone} data-after="out" data-cue="verdict">
                <Icon n="check" size={14} />
                {x.verdict}
              </p>
              <div className={`${a.agFall} ${a.hideS}`} data-after="out">
                {(
                  [
                    ["model.plan", "ai", 0, 22],
                    ["lookup_history", "tool", 22, 18],
                    ["check_policy", "tool", 40, 14],
                    ["model.decide", "ai", 54, 40],
                  ] as const
                ).map(([n, k, x0, w], i) => (
                  <span key={n}>
                    {n}
                    <b>
                      <i data-k={k} style={{ "--x": `${x0}%`, "--w": `${w}%`, "--d": `${i * 120}ms` } as CSSProperties} />
                    </b>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    /* ---- QuickBooks Online: a sales receipt or a bill ---------------- */
    case "receipt": {
      const bill = x.doc.startsWith("Bill");
      const [docType, docNo] = [x.doc.replace(/ [A-Z]+-\d+$/, ""), x.doc.match(/[A-Z]+-\d+$/)?.[0] ?? ""];
      return (
        <div className={a.qbo}>
          <header className={a.qbTop}>
            <Icon n="clock" size={15} />
            <b>
              {docType} <span className={a.dim}>#{docNo}</span>
            </b>
            <span className={a.qbHelp}>
              <Icon n="gear" size={15} />
              Help
              <span className={a.qbX}>×</span>
            </span>
          </header>
          <div className={a.qbForm}>
            <div className={a.qbFields} style={d(0)}>
              <label>
                <small>{bill ? "Vendor" : "Customer"}</small>
                <span className={a.qbInput}>{x.party}</span>
              </label>
              <label className={a.hideS}>
                <small>{bill ? "Bill date" : "Payment date"}</small>
                <span className={a.qbInput}>12/16/2026</span>
              </label>
              <label className={a.hideS}>
                <small>{bill ? "Terms" : "Deposit to"}</small>
                <span className={a.qbInput}>{bill ? "Net 30" : "Undeposited Funds"}</span>
              </label>
              <span className={a.qbAmount}>
                <small>{bill ? "BALANCE DUE" : "AMOUNT"}</small>
                <b>{x.total}</b>
              </span>
            </div>
            <div className={a.qbTable}>
              <span className={a.qbTh}>#</span>
              <span className={a.qbTh}>{bill ? "Category" : "Product/service"}</span>
              <span className={`${a.qbTh} ${a.hideS}`}>Qty</span>
              <span className={`${a.qbTh} ${a.r}`}>Amount</span>
              {x.lines.map(([name, amt], i) => (
                <span key={name} className={a.qbRow} data-cue={`line${i}`} style={d(i + 1)}>
                  <span className={a.dim}>{i + 1}</span>
                  <span className={a.qbItem}>
                    {productOf(name) && <ProductArt kind={productOf(name)!} size={22} className={a.qbArt} />}
                    {name}
                  </span>
                  <span className={a.hideS}>{name.match(/× (\d+)/)?.[1] ?? 1}</span>
                  <span className={a.r}>{amt}</span>
                </span>
              ))}
            </div>
            <p className={a.qbSaved} data-after="save">
              <Badge t="ok">✓ {x.badge}</Badge>
            </p>
          </div>
          <footer className={a.qbFoot}>
            <span>Cancel</span>
            <span className={a.hideS}>Print or Preview</span>
            <span className={a.qbSave} data-cue="save">
              <span data-before="save">Save and close</span>
              <span data-after="save">Saved</span>
            </span>
          </footer>
        </div>
      );
    }

    /* ---- Gmail ------------------------------------------------------- */
    case "email": {
      const store = x.folder === "Sent" && x.subject.toLowerCase().includes("order");
      return (
        <div className={a.gmail}>
          <header className={a.gmTop}>
            <span className={a.gmLogo}>
              <Mark slug="gmail" size={18} color="#ea4335" />
              <b>Gmail</b>
            </span>
            <span className={a.gmSearch}>
              <Icon n="search" size={14} /> Search mail
            </span>
            <span className={a.gmMe}>{initials(x.folder === "Inbox" ? "Accounts Payable" : x.from)}</span>
          </header>
          <div className={a.gmBody}>
            <div className={a.gmSide}>
              <span className={a.gmCompose}>
                <Icon n="doc" size={15} /> Compose
              </span>
              {(
                [
                  ["inbox", "Inbox", "12"],
                  ["star", "Starred"],
                  ["clock", "Snoozed"],
                  ["send", "Sent"],
                  ["file", "Drafts", "2"],
                ] as [IconName, string, string?][]
              ).map(([ic, f, c]) => (
                <span key={f} data-on={f === x.folder || undefined}>
                  <Icon n={ic} size={14} />
                  {f}
                  {c && <em>{c}</em>}
                </span>
              ))}
            </div>
            <div className={a.gmMain}>
              {/* The store's email keeps its subject and sender in view; only the
                  message body below them scrolls. */}
              <div className={store ? a.gmFixed : a.pane}>
                <p className={a.gmSubject} style={d(0)}>
                  {x.subject} <span className={a.gmChip}>{x.folder}</span>
                </p>
                <div className={a.gmFrom} style={d(1)}>
                  <span className={a.gmAv}>{initials(x.from)}</span>
                  <span className={a.grow}>
                    <b>{x.from}</b>
                    <small>to {x.to}</small>
                  </span>
                  <small className={a.dim}>{x.time ?? "2:03 PM"} (0 minutes ago)</small>
                </div>
                {store ? (
                  <div className={a.gmClip}>
                    <div className={`${a.gmHtml} ${a.pane}`} data-scroll="pane" style={d(2)}>
                    <p className={a.gmBrand}>QUILLFERN HOME</p>
                    <p className={a.gmBig}>Thanks for your order</p>
                    <p className={a.gmPara}>
                      <span data-type="body">{x.body[0]}</span> {x.body.slice(1).join(" ")}
                    </p>
                    <div className={a.gmItems}>
                      {(
                        [
                          ["duvet", "Linen duvet cover", "$540.00"],
                          ["sheets", "Sateen sheet set", "$420.00"],
                          ["pillows", "Pillowcase pair × 2", "$280.00"],
                        ] as const
                      ).map(([k, n, p], i) => (
                        <span key={n} style={d(i + 3)}>
                          <ProductArt kind={k} size={40} />
                          <span className={a.grow}>{n}</span>
                          <b>{p}</b>
                        </span>
                      ))}
                    </div>
                    </div>
                  </div>
                ) : (
                  <div className={a.gmText}>
                    <p className={a.gmPara} style={d(2)}>
                      {x.folder === "Inbox" ? x.body[0] : <span data-type="body">{x.body[0]}</span>}
                    </p>
                    {x.body.slice(1).map((p, i) => (
                      <p key={i} className={a.gmPara} style={d(i + 3)}>
                        {p}
                      </p>
                    ))}
                    {x.attach && (
                      <span className={a.gmAttach} data-cue="attach" style={d(4)}>
                        <span className={a.gmPdf}>
                          <i>PDF</i>
                          <span />
                          <span />
                          <span />
                        </span>
                        <span className={a.gmAttachName}>
                          <b>{x.attach}</b>
                          <small data-after="attach">{x.attachNote ?? "Read by agent"}</small>
                        </span>
                      </span>
                    )}
                  </div>
                )}
              </div>
              {x.folder !== "Inbox" && (
                <div className={a.gmActions} data-dock="">
                  <span className={a.gmSend} data-cue="send" data-before="send">
                    Send
                  </span>
                  <span className={a.gmSent} data-after="send">
                    Message sent <u>Undo</u> <u>View message</u>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    /* ---- Slack ------------------------------------------------------- */
    case "chat": {
      return (
        <div className={a.slack}>
          <div className={a.skRail}>
            <span className={a.skWs}>N</span>
            <span data-on="">
              <Icon n="home" size={15} />
              <small>Home</small>
            </span>
            <span>
              <Icon n="mail" size={15} />
              <small>DMs</small>
            </span>
            <span>
              <Icon n="bell" size={15} />
              <small>Activity</small>
            </span>
          </div>
          <div className={a.skSide}>
            <p className={a.skName}>Quillfern</p>
            <p className={a.skSec}>Channels</p>
            {["general", x.channel, "announcements", "random"].map((c) => (
              <span key={c} data-on={c === x.channel || undefined}>
                <b>#</b> {c}
              </span>
            ))}
            <p className={a.skSec}>Apps</p>
            <span>
              <i className={a.skBotDot} /> Automations
            </span>
          </div>
          <div className={a.skMain}>
            <header className={a.skHead}>
              <b># {x.channel}</b>
              <span className={a.skMembers}>
                <i />
                <i />
                <i />
                14
              </span>
            </header>
            <div className={a.skMsgs}>
              {chatter(x.channel, x.before ?? "1:48 PM").map((m) => (
                <div key={m.who} className={a.skMsg}>
                  <span className={a.skAv} data-c={m.c}>
                    {initials(m.who)}
                  </span>
                  <div>
                    <p>
                      <b>{m.who}</b> <small>{m.time}</small>
                    </p>
                    <p>{m.text}</p>
                  </div>
                </div>
              ))}
              <div className={a.skMsg} data-after="post">
                <span className={a.skAv} data-c="bot">
                  <Icon n="bolt" size={15} />
                </span>
                <div className={a.grow}>
                  <p>
                    <b>Automations</b> <span className={a.skApp}>APP</span> <small>{x.time ?? "2:02 PM"}</small>
                  </p>
                  <p>{x.text}</p>
                  {x.fields && (
                    <div className={a.skBlock}>
                      {x.fields.map(([k, v]) => (
                        <span key={k}>
                          <b>{k}</b>
                          {v}
                        </span>
                      ))}
                    </div>
                  )}
                  {x.actions && (
                    <div className={a.skActions} data-before="approve">
                      {x.actions.map((act, i) => (
                        <span key={act} data-primary={i === 0 || undefined} {...(i === 0 ? { "data-cue": "approve" } : {})}>
                          {act}
                        </span>
                      ))}
                    </div>
                  )}
                  {x.approved && (
                    <p className={a.skApproved} data-after="approve">
                      <Icon n="check" size={13} /> {x.approved}
                    </p>
                  )}
                  {!x.actions && (
                    <span className={a.skReact} data-cue="react">
                      <span data-before="react">☺︎ +</span>
                      <span data-after="react">✅ 1</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className={a.skCompose}>
              Message #{x.channel}
              <span>
                <SlackMark size={12} />
              </span>
            </div>
          </div>
        </div>
      );
    }

    /* ---- Typeform: results ------------------------------------------- */
    case "form":
      return (
        <div className={a.typeform}>
          <header className={a.tfTop}>
            <span className={a.tfLogo}>
              <Mark slug="typeform" size={16} color="#262627" />
              <b className={a.hideS}>My workspace</b> <span className={a.dim}>›</span> <b>{x.title}</b>
            </span>
            <span className={a.tfTabs}>
              <span className={a.hideS}>Create</span>
              <span className={a.hideS}>Connect</span>
              <span className={a.hideS}>Share</span>
              <span data-on="">Results</span>
            </span>
          </header>
          <div className={a.tfSub}>
            <span>Insights</span>
            <span>Summary</span>
            <span data-on="">
              Responses <em>128</em>
            </span>
          </div>
          <div className={a.tfBody}>
            <div className={a.tfList}>
              {["Dana Ortiz · now", "Marcus Webb · 2h", "Ruth Adeyemi · 1d"].map((r, i) => (
                <span key={r} data-on={i === 0 || undefined}>
                  <b>{r.split(" · ")[0]}</b>
                  <small>{r.split(" · ")[1]}</small>
                </span>
              ))}
            </div>
            <div className={a.tfMain}>
              <div className={a.pane} data-scroll="pane">
                {x.answers.map(([q, ans], i) => (
                  <div key={q} className={a.tfQa} data-cue={`a${i}`} style={d(i)}>
                    <small>
                      <span className={a.tfNum}>{i + 1}</span>
                      <span className={a.tfArrow}>→</span> {q}
                    </small>
                    <b>{ans}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    /* ---- HubSpot: a contact or deal record --------------------------- */
    case "crm":
      return (
        <div className={a.hubspot}>
          <header className={a.hsTop}>
            <Mark slug="hubspot" size={17} color="#ff7a59" />
            <span className={a.hsSearch}>
              <Icon n="search" size={13} /> Search HubSpot
            </span>
            <span className={a.hsUp}>Upgrade</span>
          </header>
          <div className={a.hsBody}>
            <div className={a.hsLeft}>
              <p className={a.hsBack}>
                <Icon n="back" size={12} /> {x.kind === "Deal" ? "Deals" : "Contacts"}
              </p>
              <div className={a.hsWho} style={d(0)}>
                <span className={a.hsAv} data-deal={x.kind === "Deal" || undefined}>
                  {x.kind === "Deal" ? <Icon n="pct" size={16} /> : initials(x.name)}
                </span>
                <b>{x.name}</b>
                <small>{x.sub}</small>
              </div>
              <div className={a.hsIcons} style={d(1)}>
                {(["doc", "mail", "bell", "check", "clock"] as IconName[]).map((ic, i) => (
                  <span key={ic}>
                    <Icon n={ic} size={13} />
                    <small>{["Note", "Email", "Call", "Task", "Meet"][i]}</small>
                  </span>
                ))}
              </div>
            </div>
            <div className={a.hsMain}>
              <div className={a.hsTabs}>
                <span data-on="">Overview</span>
                <span>Activities</span>
              </div>
              {x.stage && (
                <div className={a.hsStages} style={d(1)}>
                  {x.stage.map((st, i) => (
                    <span key={st} data-on={i <= (x.at ?? 0) || undefined} {...(i === (x.at ?? 0) ? { "data-cue": "advance" } : {})}>
                      {st}
                    </span>
                  ))}
                </div>
              )}
              <p className={a.hsH}>{x.kind === "Deal" ? "About this deal" : "About this contact"}</p>
              <div className={a.hsProps}>
                {x.props.map(([k, v], i) => (
                  <span key={k} style={d(i + 2)} {...(i === 0 ? { "data-cue": "p0" } : {})} {...(v === "Unassigned" ? { "data-cue": "owner" } : {})}>
                    <small>{k}</small>
                    {v === "Unassigned" ? (
                      <b>
                        <span data-before="owner" className={a.dim}>
                          Unassigned
                        </span>
                        <span data-after="owner" className={a.pop}>
                          {x.assign ?? "AE · West"}
                        </span>
                      </b>
                    ) : (
                      <b>{v}</b>
                    )}
                  </span>
                ))}
              </div>
              <div className={a.hsFeed}>
                <span style={d(5)}>
                  <i>
                    <Icon n="bolt" size={12} />
                  </i>
                  {x.kind === "Deal" ? "Deal created by Automations from a booked discovery call" : `Form submission: ${x.props.find(([k]) => k === "Source")?.[1] ?? "Demo form"}`}
                  <small>{x.when ?? "Today 2:02 PM"}</small>
                </span>
                <span style={d(6)} className={a.hideS}>
                  <i>
                    <Icon n="user" size={12} />
                  </i>
                  {x.kind === "Deal" ? "Associated contact: Dana Ortiz" : "Contact created and deduplicated"}
                  <small>{x.when ?? "Today 2:02 PM"}</small>
                </span>
              </div>
            </div>
          </div>
          <div className={a.hsToast} data-after="saved">
            <Icon n="check" size={13} />
            {x.toast ?? (x.kind === "Contact" ? "Contact created" : x.kind === "Deal" ? "Deal created" : "Company updated")}
          </div>
        </div>
      );

    /* ---- Google Calendar: week view ---------------------------------- */
    case "calendar": {
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
      const col = Math.max(0, days.findIndex((dd) => x.day.startsWith(dd)));
      const date = Number(x.day.split(" ")[1]) || 17;
      const start = date - col;
      // Today is Wednesday, December 16, 2026 (the day of the order and the
      // commits elsewhere on the page) unless the screen says otherwise; the
      // line marks it when it is in view, and Google's blue circle marks it.
      const todayCol = x.today ? days.findIndex((dd) => x.today!.startsWith(dd)) : -1;
      const nowCol = x.today ? todayCol : 16 - start;
      const onCol = x.today ? todayCol : col;
      // A narrow window shows three days, as Google's 3-day view does, the
      // booked day and the one before it in view.
      const first = Math.min(Math.max(col - 1, 0), 2);
      const out = (c: number) => c < first || c > first + 2 || undefined;
      return (
        <div className={a.gcal}>
          <header className={a.gcTop}>
            <span className={a.gcLogo}>
              <Mark slug="googlecalendar" size={18} color="#4285f4" />
              <b>Calendar</b>
            </span>
            <span className={a.gcToday}>Today</span>
            <span className={a.dim}>‹ ›</span>
            <b className={a.gcMonth}>December 2026</b>
            <span className={a.gcView}>Week ▾</span>
          </header>
          <div className={a.gcBody}>
            <div className={a.gcSide}>
              <span className={a.gcCreate}>
                <Icon n="plus" size={16} /> Create
              </span>
              <div className={a.gcMini}>
                {Array.from({ length: 21 }, (_, i) => (
                  <i key={i} data-on={i + 7 === (x.today ? start + onCol : date) || undefined}>
                    {i + 7}
                  </i>
                ))}
              </div>
              <p className={a.gcSuggest}>Suggested by agent</p>
              <span className={a.gcChip} data-cue="chip">
                <b>{x.title}</b>
                <small>{x.time}</small>
              </span>
            </div>
            <div className={a.gcWeek} style={{ "--first": first } as CSSProperties}>
              <div className={a.gcDays}>
                <span />
                {days.map((dd, i) => (
                  <span key={dd} data-on={i === onCol || undefined} data-out={out(i)}>
                    <small>{dd.toUpperCase()}</small>
                    <b>{start + i}</b>
                  </span>
                ))}
              </div>
              <div className={a.gcGrid}>
                {["9 AM", "10 AM", "11 AM", "12 PM", "1 PM"].map((h, i) => (
                  <span key={h} className={a.gcHour} style={{ "--r": i } as CSSProperties}>
                    {h}
                  </span>
                ))}
                <span className={a.gcEv} data-c="g" data-out={out((col + 2) % 5)} style={{ "--c": (col + 2) % 5, "--r": 0.1, "--h": 0.9 } as CSSProperties}>
                  Team sync
                </span>
                <span className={a.gcEv} data-c="p" data-out={out((col + 4) % 5)} style={{ "--c": (col + 4) % 5, "--r": 2.5, "--h": 1 } as CSSProperties}>
                  1:1 · Priya
                </span>
                <span className={a.gcEv} data-c="g" data-out={out((col + 1) % 5)} style={{ "--c": (col + 1) % 5, "--r": 3.2, "--h": 0.8 } as CSSProperties}>
                  Lunch &amp; learn
                </span>
                <span className={a.gcSlot} data-cue="slot" style={{ "--c": col, "--r": 1.5, "--h": 0.5 } as CSSProperties} />
                <span className={a.gcEv} data-c="new" data-after="drop" data-last={col === 4 || undefined} style={{ "--c": col, "--r": 1.5, "--h": 0.5 } as CSSProperties}>
                  <b>{x.title}</b>
                  <small>
                    {x.time.split(" – ")[0]}
                    {x.time.includes(" – ") && <span className={a.gcEnd}> – {x.time.split(" – ")[1]}</span>}
                  </small>
                </span>
                {nowCol >= 0 && nowCol < 5 && <span className={a.gcNow} data-out={out(nowCol)} style={{ "--c": nowCol, "--now": x.now ?? 1.2 } as CSSProperties} />}
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* ---- Zendesk agent workspace ------------------------------------- */
    case "ticket":
      return (
        <div className={a.zendesk}>
          <div className={a.zdRail}>
            <Mark slug="zendesk" size={16} color="#fff" />
            <Icon n="home" size={15} />
            <Icon n="list" size={15} />
            <Icon n="user" size={15} />
            <Icon n="chart" size={15} />
          </div>
          <div className={a.zdMain}>
            <header className={a.zdTabs}>
              <span data-on="">
                {x.subject} <small>{x.id}</small>
              </span>
              <span className={a.hideS}>+ Add</span>
            </header>
            <div className={a.zdBody}>
              <div className={`${a.zdProps} ${a.hideS}`}>
                <label>
                  <small>Requester</small>
                  <span>{x.requester}</span>
                </label>
                <label>
                  <small>Assignee</small>
                  <span>Support / Tier 1</span>
                </label>
                <label>
                  <small>Tags</small>
                  <span className={a.zdTags}>
                    {x.tags.map((t) =>
                      t === "solved" ? null : (
                        <i key={t} data-ai={t === "ai-draft" || undefined}>
                          {t}
                        </i>
                      ),
                    )}
                  </span>
                </label>
                <label>
                  <small>Priority</small>
                  <span>Normal</span>
                </label>
              </div>
              <div className={a.zdConvo}>
                <p className={a.zdSubject} style={d(0)}>
                  {x.subject}
                  <span data-after="submit" className={a.pop}>
                    {x.solved && <Badge t="ok">Solved</Badge>}
                  </span>
                  {!x.solved && <Badge t={x.draft ? "info" : "warn"}>{x.draft ? "Open" : "New"}</Badge>}
                </p>
                <div className={a.zdMsg} data-cue="message" style={d(1)}>
                  <span className={a.zdAv}>{initials(x.requester)}</span>
                  <div>
                    <p>
                      <b>{x.requester}</b> <small>Today 1:41 PM · via email</small>
                    </p>
                    <p>{x.message}</p>
                  </div>
                </div>
                {x.draft && x.solved && (
                  <div className={a.zdMsg} data-public="" style={d(2)}>
                    <span className={a.zdAv} data-agent="">
                      T1
                    </span>
                    <div>
                      <p>
                        <b>Support</b> <small>Today 2:05 PM</small>
                      </p>
                      <p>{x.draft}</p>
                    </div>
                  </div>
                )}
                {x.draft && !x.solved && (
                  <div className={a.zdEditor} style={d(2)}>
                    <p className={a.zdMode}>
                      <span data-on="">Public reply</span>
                      <span>Internal note</span>
                      <Badge t="info">AI draft · needs approval</Badge>
                    </p>
                    <p>
                      <span data-type="draft">{x.draft}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
            <footer className={a.zdFoot}>
              <span className={a.hideS}>Close tab ▾</span>
              {x.solved ? (
                <span className={a.zdSubmit} data-cue="submit">
                  <span data-before="submit">Submit as Solved</span>
                  <span data-after="submit">✓ Solved</span>
                </span>
              ) : (
                <span className={a.zdSubmit}>Submit as Open</span>
              )}
            </footer>
          </div>
        </div>
      );

    /* ---- Notion page -------------------------------------------------- */
    case "doc":
      return (
        <div className={a.notion}>
          <div className={a.noSide}>
            <p className={a.noWs}>
              <i>Q</i> Quillfern
            </p>
            <span>
              <Icon n="search" size={13} /> Search
            </span>
            <span>
              <Icon n="home" size={13} /> Home
            </span>
            <p className={a.noSec}>Teamspaces</p>
            {[x.space ?? "Support handbook", x.title, ...(x.space ? ["Templates", "Archive"] : ["Refunds", "Escalations"])].map((p) => (
              <span key={p} data-on={p === x.title || undefined}>
                <Icon n="doc" size={13} /> {p}
              </span>
            ))}
          </div>
          <div className={a.noMain}>
            <p className={a.noCrumb}>
              {x.space ?? "Support handbook"} / <b>{x.title}</b>
              <span>Edited 2d ago · Share</span>
            </p>
            <div className={a.pane} data-scroll="pane">
              <div className={a.noPage}>
                <span className={a.noIcon}>{x.icon}</span>
                <p className={a.noTitle}>{x.title}</p>
                {x.blocks.map((b, i) => (
                  <p key={i} className={a.noBlock} {...(x.hl.includes(i) ? { "data-cue": "hl", "data-hlb": "" } : {})} style={d(i)}>
                    {x.hl.includes(i) && <span className={a.noHl} data-after="hl" />}
                    <span className={a.noText}>{b}</span>
                  </p>
                ))}
                <p className={a.noCite} data-after="hl">
                  <Icon n="pin" size={12} /> {x.note ?? "Cited by the agent in the reply"}
                </p>
              </div>
            </div>
          </div>
        </div>
      );

    /* ---- Airtable / Google Sheets / Snowflake ------------------------ */
    case "table": {
      if (x.app === "sheets") {
        return (
          <div className={a.sheets}>
            <header className={a.gsTop}>
              <Mark slug="googlesheets" size={20} color="#0f9d58" />
              <span>
                <b>{x.title}</b>
                <small className={a.hideS}>File Edit View Insert Format Data Tools Extensions Help</small>
              </span>
              <span className={a.gsShare}>Share</span>
            </header>
            <div className={a.gsBar}>
              <i>fx</i>
              <span data-cue="formula">{x.rows[x.hl]?.[x.rows[x.hl].length - 1]}</span>
            </div>
            <div className={a.gsGrid} style={{ "--cols": x.cols.length } as CSSProperties}>
              <span className={a.gsCorner} />
              {x.cols.map((_, i) => (
                <span key={i} className={a.gsCol}>
                  {String.fromCharCode(65 + i)}
                </span>
              ))}
              <span className={a.gsRow}>1</span>
              {x.cols.map((c) => (
                <span key={c} className={a.gsHead}>
                  {c}
                </span>
              ))}
              {x.rows.map((r, ri) => (
                <Row key={ri} n={ri + 2}>
                  {r.map((cell, ci) => (
                    <span
                      key={ci}
                      className={a.gsCell}
                      data-row={ri === x.hl ? "hl" : undefined}
                      data-sel={ri === x.hl && ci === r.length - 1 ? "" : undefined}
                      style={d(ri)}
                      {...(ci === 0 && ri < x.hl ? { "data-cue": `row${ri}` } : {})}
                      {...(ci === 0 && ri === x.hl ? { "data-cue": "match" } : {})}
                    >
                      {ri === x.hl && ci === r.length - 1 ? <span data-type="cell">{cell}</span> : cell}
                    </span>
                  ))}
                </Row>
              ))}
              {[0, 1].map((k) => (
                <Row key={`e${k}`} n={x.rows.length + 2 + k}>
                  {x.cols.map((c) => (
                    <span key={c} className={a.gsCell} />
                  ))}
                </Row>
              ))}
            </div>
            <footer className={a.gsTabs}>
              <span>+</span>
              <span data-on="">{x.title}</span>
              <span>Vendors</span>
            </footer>
          </div>
        );
      }
      return (
        <div className={a.airtable} data-app={x.app}>
          <header className={a.atTop}>
            {x.app === "airtable" ? <Mark slug="airtable" size={18} color="#fff" /> : <Mark slug="snowflake" size={18} color="#fff" />}
            <b>{x.app === "airtable" ? "Purchasing" : "Worksheets"}</b>
            <span className={a.atTabs}>
              <span data-on="">Data</span>
              <span className={a.hideS}>Automations</span>
              <span className={a.hideS}>Interfaces</span>
            </span>
          </header>
          <div className={a.atTables}>
            {[x.title, ...["Purchase orders", "Vendors", "Receiving"].filter((tb) => tb !== x.title).slice(0, 2)].map((tb, i) => (
              <span key={tb} data-on={i === 0 || undefined} className={i === 2 ? a.hideS : undefined}>
                {tb}
              </span>
            ))}
          </div>
          <div className={a.atTools}>
            <span>
              <Icon n="grid" size={13} /> Grid view
            </span>
            <span className={a.hideS}>Hide fields</span>
            <span className={a.hideS}>Filter</span>
            <span>Sort</span>
            {x.sql && <code className={a.atSql}>{x.sql}</code>}
          </div>
          <div className={a.atGrid} style={{ "--cols": x.cols.length } as CSSProperties}>
            <span className={a.atTh} />
            {x.cols.map((c) => (
              <span key={c} className={a.atTh}>
                {c}
              </span>
            ))}
            {x.rows.map((r, ri) => (
              <Row key={ri} n={ri + 1} cls={a.atNum}>
                {r.map((cell, ci) => (
                  <span
                    key={ci}
                    className={a.atTd}
                    data-row={ri === x.hl ? "hl" : undefined}
                    style={d(ri)}
                    {...(ci === 0 && ri < x.hl ? { "data-cue": `row${ri}` } : {})}
                    {...(ci === 0 && ri === x.hl ? { "data-cue": "match" } : {})}
                  >
                    {x.cols[ci] === "Status" || x.cols[ci] === "STATUS" ? <i className={a.atChip} data-s={cell.toLowerCase()}>{cell}</i> : cell}
                  </span>
                ))}
              </Row>
            ))}
          </div>
          <p className={a.atCount}>{x.rows.length} records</p>
        </div>
      );
    }

    /* ---- Sentry issue ------------------------------------------------- */
    case "chart": {
      const max = Math.max(...x.series);
      const peak = x.series.indexOf(max);
      const [type, ...rest] = x.issue.split(": ");
      return (
        <div className={a.sentry}>
          <div className={a.seSide}>
            <Mark slug="sentry" size={18} color="#fff" />
            <Icon n="list" size={15} />
            <Icon n="bolt" size={15} />
            <Icon n="chart" size={15} />
            <Icon n="bell" size={15} />
          </div>
          <div className={a.seMain}>
            <p className={a.seCrumb}>Issues › checkout-api</p>
            <div className={a.seHead} style={d(0)}>
              <span className={a.grow}>
                <b className={a.seType}>{type}</b>
                <span className={a.seMsg}>{rest.join(": ")}</span>
                <small className={a.dim}>{x.where}</small>
              </span>
              <span className={`${a.seCounts} ${a.hideS}`}>
                <span>
                  <small>Events</small>
                  <b>412</b>
                </span>
                <span>
                  <small>Users</small>
                  <b>188</b>
                </span>
              </span>
            </div>
            <p className={a.seTags}>
              <Badge t="bad">Unresolved</Badge>
              <Badge t="warn">Regression</Badge>
              <span className={a.seBtn}>Resolve</span>
              <span className={`${a.seBtn} ${a.hideS}`}>Archive</span>
            </p>
            <div className={a.seChart}>
              <small className={a.dim}>Events · last 30 minutes</small>
              <div className={a.seBars}>
                {x.series.map((v, i) => (
                  <i key={i} data-hot={v > max / 3 || undefined} {...(i === peak ? { "data-cue": "spike" } : {})} style={{ "--h": `${Math.max(4, (v / max) * 100)}%`, ...d(i / 2) } as CSSProperties}>
                    {i === peak && (
                      <span className={a.seTip} data-after="tip">
                        {x.events}
                      </span>
                    )}
                  </i>
                ))}
              </div>
            </div>
            <p className={a.seFirst}>
              <Icon n="clock" size={12} /> First seen 3 minutes after release <code>a91f3c2</code>
            </p>
          </div>
        </div>
      );
    }

    /* ---- GitHub commits (dark) --------------------------------------- */
    case "commits": {
      const [org, repo] = x.repo.split("/");
      return (
        <div className={a.github}>
          <header className={a.ghTop}>
            <Mark slug="github" size={20} color="#f0f6fc" />
            <span>
              {org} / <b>{repo}</b>
            </span>
          </header>
          <nav className={a.ghTabs}>
            <span>Code</span>
            <span>Issues</span>
            <span>Pull requests</span>
            <span className={a.hideS}>Actions</span>
            <span data-on="">Commits</span>
          </nav>
          <div className={a.ghBody}>
            <p className={a.ghDay}>
              <Icon n="clock" size={13} /> Commits on Dec 16, 2026
            </p>
            <div className={a.ghList}>
              {x.items.map(([sha, msg, who, flag], i) => (
                <div key={sha} className={a.ghCommit} data-cue={`c${i}`} data-flag={flag || undefined} style={d(i)}>
                  <span className={a.grow}>
                    <b>
                      {msg}{" "}
                      {flag && (
                        <span data-after="suspect" className={a.pop}>
                          <Badge t="bad">suspect</Badge>
                        </span>
                      )}
                    </b>
                    <small>
                      <i className={a.ghAv} data-c={i} /> {who} committed {9 + i * 14} minutes ago
                    </small>
                  </span>
                  <span className={`${a.ghVerified} ${a.hideS}`}>Verified</span>
                  <code>{sha}</code>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    /* ---- Linear issue (dark) ----------------------------------------- */
    case "issue":
      return (
        <div className={a.linear}>
          <div className={a.liSide}>
            <p className={a.liWs}>
              <i>Q</i> Quillfern
            </p>
            <span>
              <Icon n="inbox" size={13} /> Inbox
            </span>
            <span>
              <Icon n="user" size={13} /> My issues
            </span>
            <p className={a.liSec}>Your teams</p>
            <span data-on="">
              <Mark slug="linear" size={12} color="#8a8f98" /> {x.team}
            </span>
            <span className={a.liIndent}>Issues</span>
            <span className={a.liIndent}>Cycles</span>
          </div>
          <div className={a.liMain}>
            <p className={a.liCrumb}>
              {x.team} › {x.key}
            </p>
            <div className={a.liCols}>
              <div className={a.liDoc}>
                <p className={a.liTitle} style={d(0)}>
                  <span data-type="title">{x.title}</span>
                </p>
                <p className={a.liBody} style={d(1)}>
                  {x.body}
                </p>
                <p className={a.liActivity} style={d(2)}>
                  <i /> Agent created the issue from Sentry · just now
                </p>
              </div>
              <div className={a.liProps} style={d(1)}>
                <span>
                  <small>Status</small>
                  <b>
                    <i className={a.liTodo} /> {x.status}
                  </b>
                </span>
                <span data-cue="priority" className={a.liPick}>
                  <small>Priority</small>
                  <b data-before="urgent" className={a.dim}>
                    — No priority
                  </b>
                  <b data-after="urgent" className={`${a.liUrgent} ${a.pop}`}>
                    <i>!</i> {x.priority}
                  </b>
                </span>
                <span>
                  <small>Labels</small>
                  <b>
                    {x.labels.map((l) => (
                      <i key={l} className={a.liLabel}>
                        {l}
                      </i>
                    ))}
                  </b>
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    /* ---- PagerDuty incident ------------------------------------------ */
    case "incident":
      return (
        <div className={a.pagerduty}>
          <header className={a.pdTop}>
            <Mark slug="pagerduty" size={16} color="#06ac38" />
            <span className={a.pdNav}>
              <span data-on="">Incidents</span>
              <span>Services</span>
              <span className={a.hideS}>People</span>
              <span className={a.hideS}>Automation</span>
              <span className={a.hideS}>Analytics</span>
            </span>
          </header>
          <div className={a.pdBody}>
            <p className={a.pdCrumb}>Incidents › #4128</p>
            <div className={a.pdHead} style={d(0)}>
              <span className={a.pdPulse}>
                <Badge t="bad">Triggered</Badge>
              </span>
              <b className={a.pdTitle}>{x.title}</b>
            </div>
            <div className={a.pdMeta} style={d(1)}>
              <span>
                <small>Urgency</small>
                <b className={a.badText}>{x.urgency}</b>
              </span>
              <span>
                <small>Service</small>
                <b>{x.service}</b>
              </span>
              <span>
                <small>Assigned to</small>
                <b>{x.oncall}</b>
              </span>
            </div>
            <p className={a.pdBtns} style={d(2)}>
              <span>Acknowledge</span>
              <span>Resolve</span>
              <span className={a.hideS}>Reassign</span>
            </p>
            <div className={a.pdTimeline}>
              {x.steps.map(([s1, s2], i) => (
                <span key={s1} style={d(i + 3)} {...(i === 1 ? { "data-after": "page", "data-cue": "notify" } : {})}>
                  <i data-on={i < 2 || undefined} />
                  {s1} <small>{s2}</small>
                </span>
              ))}
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
}

/** A grid row with its row header; the cells sit in the parent grid. */
function Row({ n, cls, children }: { n: number; cls?: string; children: ReactNode }) {
  return (
    <>
      <span className={cls ?? a.gsRow}>{n}</span>
      {children}
    </>
  );
}

/** The mark shown in the address bar: Slack draws its own. */
export function AppFavicon({ name, slug, mono }: { name: string; slug?: LogoSlug; mono?: string }) {
  if (name === "Slack") return <SlackMark size={12} />;
  if (slug) return <Mark slug={slug} size={12} />;
  return <b className={a.favMono}>{mono}</b>;
}
