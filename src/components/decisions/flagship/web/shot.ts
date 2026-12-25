import { existsSync } from "node:fs";
import path from "node:path";

/** Whether a photograph of the series is there yet, in both frames. Read while the page is built. */
export const shot = (...names: string[]) => names.every((n) => ["wide", "tall"].every((f) => existsSync(path.join(/* turbopackIgnore: true */ process.cwd(), "public/optic/still", `${n}-${f}.avif`))));
