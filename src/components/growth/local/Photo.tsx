import { Shot, type ShotId } from "@/components/optic/product/Shot";
import type { Photo as Kind } from "./model";

/*
 * The shop's photos, as a plumber in Phoenix would post them: the van at the
 * curb, a new water heater in a garage, a condenser on a roof, a kitchen
 * faucet, a repaired shutoff. `at` keeps the subject in a tile that is
 * narrower than the picture.
 */
const SHOTS: Record<Kind, { id: ShotId; at?: string }> = {
  van: { id: "tervale-van", at: "31% 46%" },
  heater: { id: "tervale-heater", at: "38% 30%" },
  ac: { id: "tervale-condenser" },
  sink: { id: "tervale-sink", at: "50% 60%" },
  valve: { id: "tervale-valve", at: "60% 50%" },
};

export function Photo({ kind }: { kind: Kind }) {
  return <Shot {...SHOTS[kind]} />;
}
