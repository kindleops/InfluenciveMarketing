import type { WorkItem } from "@/content/work";
import { Close, Optic, Room } from "../Optic";
import o from "../optic.module.css";
import { Looking } from "./Looking";
import { Built, Capture, Does, Next, Stands, Words, cutsOf, inOrder, nextOf, plan } from "./parts";
import s from "./cases.module.css";

/** An entry that has just been released: the shared parts in order, until it gets a page of its own. */
export function Plain({ item }: { item: WorkItem }) {
  const first = item.shots?.find((x) => x.form !== "mobile")?.src.split("/").pop()?.replace(".webp", "");
  return (
    <Optic>
      <Looking shots={inOrder(item, first ? [first] : [])}>
        <Room as="header" bleed className={s.plain} aria-labelledby="page-title">
          <Words item={item} className={o.wrap} size={o.display} lead={item.summary} note={item.status?.disclosure ?? item.archetype} />
          {first && <Capture first wide={cutsOf(item)(first)} />}
        </Room>
        <Does item={item} lead={item.challenge} />
        {item.architecture && <Built arch={item.architecture} />}
        <Stands item={item} />
        <Next item={item} line={`${nextOf(item).archetype}.`} />
        <Close title="Tell us what you need built" lead="What it has to do, who will use it, and what it replaces." href="/start?from=work">
          {plan}
        </Close>
      </Looking>
    </Optic>
  );
}
