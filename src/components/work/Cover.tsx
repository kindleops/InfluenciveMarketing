import type { WorkItem } from "@/content/work";
import { ShotImg } from "./Shot";
import s from "./Cover.module.css";

/** The lead desktop capture of an entry, for its catalogue card; null when it has none. */
export function WorkCover({ item, eager = false }: { item: WorkItem; eager?: boolean }) {
  const shot = item.shots?.find((x) => x.form !== "mobile");
  if (!shot) return null;
  return <ShotImg shot={shot} sizes="(min-width: 1100px) 56vw, 92vw" eager={eager} className={s.cover} />;
}
