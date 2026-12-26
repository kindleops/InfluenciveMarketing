import { Room, Sky } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Button } from "@/components/ui/Button";
import { ProductMoment } from "../ProductMoment";
import s from "../product.module.css";

/** What it becomes: scattered work, then one system people log into. */
export function Transformation() {
  return (
    <Room ground="sky" className={s.room} aria-labelledby="product-title">
      <Sky className={s.sky} />
      <ProductMoment>
        <h2 id="product-title" className={o.headline}>
          Five places to look become one
        </h2>
        <p className={o.lede}>
          Most operations live in inbox threads, spreadsheets and status meetings. The software we build gives that work one home.
        </p>
      </ProductMoment>
      {/* The header carries this invitation everywhere but on a phone. */}
      <p className={s.invite}>
        <Button href="/start" size="lg" arrow>
          Start a project
        </Button>
      </p>
    </Room>
  );
}
