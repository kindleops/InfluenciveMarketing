import type { ReactNode } from "react";
import { Optic } from "@/components/optic/Optic";
import type { Hour } from "../material/direction";
import s from "./page.module.css";

/*
 * A decision page: the optical system (components/optic) at this family's
 * scale, under one hour of the sky from its opening to its close.
 */
export function Page({ hour = "dusk", children }: { hour?: Hour; children: ReactNode }) {
  return <Optic className={`${s.page} ${s[hour]}`}>{children}</Optic>;
}

/**
 * An instrument that lives on a service's own page and is shown here for one
 * industry: on this page its heading is in one ink and no larger than the
 * page's own.
 */
export function Kept({ children }: { children: ReactNode }) {
  return <div className={s.kept}>{children}</div>;
}
