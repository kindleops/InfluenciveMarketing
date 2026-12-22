import { route, type Lead } from "./leads";
import { remind, type Refill } from "./refills";
import type { Month, Outcome } from "./types";

/** One month, under one set of rules. The same rules always give the same month. */
export const replay = (m: Month, choice: readonly number[]): Outcome[] => (m.desk ? route(m.rows as readonly Lead[], m.desk, choice) : remind(m.rows as readonly Refill[], choice));
export const today = (m: Month) => m.rules.map((r) => r.today);
export const draft = (m: Month) => m.rules.map((r) => r.draft);
