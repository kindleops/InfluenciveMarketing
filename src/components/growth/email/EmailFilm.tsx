"use client";

import { Film, type FilmAct } from "../film/Film";
import { DELIVER_BEATS, DELIVER_CUES, DeliverAct } from "./Deliver";
import { FLOW_BEATS, FLOW_CUES, FlowAct } from "./Flow";
import { ACCOUNT } from "./model";
import { SEGMENT_BEATS, SEGMENT_CUES, SegmentAct } from "./Segment";

const ACTS: FilmAct[] = [
  { key: "flow", label: "Flow", short: "Flow", caption: "Timed to the tin", mark: "flow", beats: FLOW_BEATS, cues: FLOW_CUES },
  { key: "segment", label: "Segment", short: "Segment", caption: "Built condition by condition", mark: "segment", beats: SEGMENT_BEATS, cues: SEGMENT_CUES },
  { key: "deliver", label: "Deliverability", short: "Inbox", caption: "Authenticated and watched", mark: "envelope", beats: DELIVER_BEATS, cues: DELIVER_CUES },
];

export function EmailFilm({ id }: { id: string }) {
  return (
    <Film id={id} label={`Email marketing demonstration: ${ACCOUNT.name}'s replenishment flow, segment and deliverability`} account={ACCOUNT} acts={ACTS}>
      {(act, stage) => (act === 0 ? <FlowAct {...stage} /> : act === 1 ? <SegmentAct {...stage} /> : <DeliverAct {...stage} />)}
    </Film>
  );
}
