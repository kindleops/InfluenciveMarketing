import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { DutchOven, Skillet } from "../Art";
import s from "./store.module.css";

/*
 * Storefront & checkout: Hartwold's product page for its Dutch oven. The
 * shopper picks a colorway (the photograph, the name of the color and the
 * shipping line change with it), adds it to the cart, and the cart opens
 * over the page with free shipping reached and the skillet that goes with
 * it added in one tap. Hartwold is fictional.
 */

const SWATCHES = [
  { id: "clay", name: "Clay", hex: "#a9543a" },
  { id: "juniper", name: "Juniper", hex: "#3f5d4c", pick: true },
  { id: "ink", name: "Ink", hex: "#2a3140" },
  { id: "oat", name: "Oat", hex: "#cfc2a8" },
];

export function Store() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <header className={k.top}>
        <span className={s.word}>Hartwold</span>
        <span className={s.menu}>
          <span>Cookware</span>
          <span>Bakeware</span>
          <span>Care</span>
          <span>Journal</span>
        </span>
        <span className={`${k.push} ${s.bag}`}>
          Cart
          <span className={s.count}>
            <span className={m.out} style={at(1500, 140)}>0</span>
            <span className={m.out} style={at(2820, 140)}>
              <span className={m.pop} style={at(1540)}>1</span>
            </span>
            <span className={m.pop} style={at(2880)}>2</span>
          </span>
        </span>
      </header>

      <div className={s.body}>
        <div className={s.gallery}>
          <div className={s.photo}>
            <DutchOven id="qst-clay" enamel="clay" className={s.img} />
            <DutchOven id="qst-jun" enamel="juniper" className={`${s.img} ${m.fade}`} style={at(560, 380)} label="The Dutch Oven in Juniper green enamel, with a brass knob." />
          </div>
          <div className={s.thumbs} aria-hidden="true">
            <span data-on="" />
            <span />
            <span />
          </div>
        </div>

        <div className={s.info}>
          <p className={s.crumb}>Cookware · Dutch ovens</p>
          <p className={s.name}>The Dutch Oven, 5.5 qt</p>
          <p className={s.meta}>
            <span className={s.stars} aria-hidden="true">★★★★★</span> 4.8 · 1,214 reviews
          </p>
          <p className={s.price}>$245</p>
          <p className={s.colorLine}>
            Color:{" "}
            <span className={k.stack}>
              <b className={m.out} style={at(520, 140)}>Clay</b>
              <b className={m.swap} style={at(560)}>Juniper</b>
            </span>
          </p>
          <span className={s.swatches}>
            {SWATCHES.map((w) => (
              <span key={w.id} className={s.swatch} style={{ background: w.hex }} data-pick={w.pick ? "" : undefined} {...(w.pick ? cue(420) : {})}>
                {w.pick && <span className={`${s.ring} ${m.pop}`} style={at(500, 260)} />}
                {w.id === "clay" && <span className={`${s.ring} ${m.out}`} style={at(480, 160)} />}
              </span>
            ))}
          </span>
          <p className={s.ship}>
            <span className={k.stack}>
              <span className={m.out} style={at(520, 140)}>Ships Friday from Reno</span>
              <span className={m.swap} style={at(560)}>Ships tomorrow from Reno</span>
            </span>
            <span className={s.returns}> · Free returns for 30 days</span>
          </p>
          <span className={`${k.btn} ${s.add}`} {...cue(1300)}>
            <span className={m.press} style={at(1300)}>Add to cart</span>
          </span>
        </div>
      </div>

      {/* The cart, over the page. */}
      <div className={s.cart} style={at(1600, 420)}>
        <p className={s.cartHead}>
          Your cart{" "}
          <span className={`${k.soft} ${k.stack}`}>
            <span className={m.out} style={at(2820, 140)}>1 item</span>
            <span className={m.swap} style={at(2880)}>2 items</span>
          </span>
        </p>
        <div className={s.line}>
          <span className={s.lineImg}>
            <DutchOven id="qst-line" enamel="juniper" />
          </span>
          <span className={s.lineText}>
            <b>The Dutch Oven, 5.5 qt</b>
            <span>Juniper · Qty 1</span>
          </span>
          <span className={k.num}>$245</span>
        </div>
        <div className={s.free}>
          <p>Free shipping reached</p>
          <span className={s.track}>
            <span className={m.grow} style={at(1950, 600)} />
          </span>
        </div>
        <div className={s.pair}>
          <span className={s.lineImg}>
            <Skillet id="qst-sk" />
          </span>
          <span className={s.lineText}>
            <b>Carbon Steel Skillet, 10 in</b>
            <span>Goes with it · $95</span>
          </span>
          <span className={k.ghost} {...cue(2700)}>
            <span className={m.press} style={at(2700)}>
              <span className={m.out} style={at(2820, 140)}>Add</span>
              <span className={m.swap} style={at(2880)}>Added</span>
            </span>
          </span>
        </div>
        <p className={s.sub}>
          <span>Subtotal</span>
          <span className={`${k.stack} ${k.num}`}>
            <span className={m.out} style={at(2880, 140)}>$245.00</span>
            <span className={m.swap} style={at(2940)}>$340.00</span>
          </span>
        </p>
        <p className={s.fine}>Taxes calculated at checkout. Shipping is free.</p>
        <span className={`${k.btn} ${s.checkout}`}>
          <span>
            <span className={m.out} style={at(2880, 140)}>Checkout · $245</span>
            <span className={m.swap} style={at(2940)}>Checkout · $340</span>
          </span>
        </span>
      </div>
    </div>
  );
}
