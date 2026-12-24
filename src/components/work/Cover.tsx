import type { CSSProperties } from "react";
import type { WorkItem } from "@/content/work";
import { ShotImg } from "./Shot";
import s from "./Cover.module.css";

/** A capture with a band fills the frame with that band instead of its top edge; see WorkShot.band. */
const bandStyle = ([top, bottom]: [number, number]) =>
  ({ "--cover-h": `${100000 / (bottom - top)}%`, "--cover-y": `${(-100 * top) / (bottom - top)}%` }) as CSSProperties;

/** The lead desktop capture of an entry, for its catalog card; null when it has none. */
export function WorkCover({ item, eager = false }: { item: WorkItem; eager?: boolean }) {
  const shot = item.shots?.find((x) => x.form !== "mobile");
  if (!shot) return null;
  return <ShotImg shot={shot} sizes="(min-width: 1100px) 67vw, 110vw" eager={eager} className={s.cover} style={shot.band && bandStyle(shot.band)} />;
}
