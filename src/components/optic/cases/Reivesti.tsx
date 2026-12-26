import type { WorkItem } from "@/content/work";
import { Close, Optic, Room } from "../Optic";
import o from "../optic.module.css";
import { Drawing } from "./Drawing";
import { Looking, LookAll } from "./Looking";
import { Built, Capture, Does, Next, Stands, Words, cutsOf, cx, inOrder, plan } from "./parts";
import s from "./reivesti.module.css";

/*
 * /work/reivesti. Daylight and blueprint. The first screen is one listing's
 * own drawing, and its sky, hills and road carry on under the title; then the
 * idea behind it, to be tried; then the two sides of the product.
 */

export function Reivesti({ item }: { item: WorkItem }) {
  const cut = cutsOf(item);
  const shots = inOrder(item, ["reivesti-rentals-listing-mobile", "reivesti-rentals-search-mobile", "reivesti-rentals-listing-desktop", "reivesti-dashboard-home-desktop", "reivesti-rentals-home-desktop"]);
  return (
    <Optic className={s.page}>
      <Looking shots={shots}>
        <Room as="header" bleed ground="porcelain" className={s.open} data-daylight="" aria-labelledby="page-title">
          <Words
            item={item}
            className={cx(o.wrap, s.words)}
            lead="Our own real-estate platform. Its rentals marketplace has no photograph of this building, so it drew the front from the dimensions on record."
            note="Own product, in development. Sample homes and fictional people throughout."
          />
          <Capture first className={s.house} wide={cut("reivesti-rentals-listing-mobile", [0, 441, 1170, 780])} />
        </Room>

        <Room tight className={s.blue} aria-labelledby="drawing-title">
          <Drawing />
        </Room>

        <Room bleed ground="porcelain" className={s.day} aria-labelledby="search-title">
          <div className={cx(o.wrap, s.dayGrid)}>
            <div className={s.dayWords}>
              <h2 id="search-title" className={o.headline}>
                A search that keeps its place
              </h2>
              <p className={o.lede}>Beds, price, pets, parking, lease length and move-in date live in the address of the page. Send the link, and the other person sees the same homes.</p>
              <p className={o.body}>Beside the list is a map with clustered price pins. Each result opens a listing with its drawings, a request to view and an application.</p>
            </div>
            <Capture className={s.search} wide={cut("reivesti-rentals-search-mobile", [0, 150, 1170, 1825])} />
          </div>
        </Room>

        <Room bleed className={s.desk} aria-labelledby="desk-title">
          <div className={cx(o.wrap, s.deskWords)}>
            <h2 id="desk-title" className={o.headline}>
              Behind the listings, a desk for the owners
            </h2>
            <p className={o.lede}>Wholesalers, investors, operators, managers and lenders each get their own view of the deals, the portfolio and the rentals. The day begins with what is late.</p>
          </div>
          <Capture className={s.queue} wide={cut("reivesti-dashboard-home-desktop", [276, 66, 1324, 860])} hand={cut("reivesti-dashboard-home-mobile", [0, 170, 1170, 1511])} />
        </Room>

        <Does item={item} lead="A rental listing is only as useful as the record behind it, so the marketplace lists homes from the system their managers use. Every line says how it was checked.">
          <LookAll first="/work/reivesti/reivesti-rentals-listing-mobile.webp">See all thirteen screens</LookAll>
        </Does>
        {item.architecture && <Built arch={item.architecture} className={s.blue} />}
        <Stands item={item} />
        <Next item={item} line="The page you are on, and the system behind it: the content, the intake, the client portal and the checks each page has to pass." see="See how it is built" ground="void" className={s.next}>
          <Capture framed className={s.nextShot} wide={{ src: "/work/this-website/portal-approvals-desktop.webp", w: 2880, h: 1800, at: [1443, 420, 1362, 880], alt: "The client portal on demo data: one approval, open to be read" }} hand={{ src: "/work/this-website/portal-approvals-mobile.webp", w: 1170, h: 1992, at: [50, 1040, 1070, 636], alt: "" }} />
        </Next>
        <Close title="Tell us about the records your business runs on" lead="Where they live today, who needs to see them, and what they should become on a screen." href="/start?from=work" sun={62}>
          {plan}
        </Close>
      </Looking>
    </Optic>
  );
}
