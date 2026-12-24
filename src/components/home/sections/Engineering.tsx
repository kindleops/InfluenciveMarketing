import { Room } from "@/components/optic/Optic";
import { BothSides } from "../BothSides";
import s from "../sides.module.css";

/** Can you build the software: both sides of it, one request running through them. */
export function Engineering() {
  return (
    <Room ground="void" className={s.room} aria-labelledby="eng-title">
      <BothSides />
    </Room>
  );
}
