import { Plus } from "@/components/optic/Plus";
import s from "./social.module.css";

/**
 * The heading of a room that waits behind it on a phone. Everywhere else, and
 * without script, the room stands open and the button is not there.
 */
export function Behind({ id, title, className, open, onTurn }: { id: string; title: string; className?: string; open: boolean; onTurn: () => void }) {
  return (
    <div className={s.behind}>
      <h3 id={id} className={className}>
        {title}
      </h3>
      <button type="button" aria-expanded={open} aria-labelledby={id} onClick={onTurn}>
        <Plus />
      </button>
    </div>
  );
}
