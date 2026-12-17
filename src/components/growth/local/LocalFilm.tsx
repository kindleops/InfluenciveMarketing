"use client";

import { Film, type FilmAct } from "../film/Film";
import { ACCOUNT } from "./model";
import { PROFILE_BEATS, PROFILE_CUES, ProfileAct } from "./Profile";
import { GRID_BEATS, GRID_CUES, RankGridAct } from "./RankGrid";
import { REVIEW_BEATS, REVIEW_CUES, ReviewsAct } from "./Reviews";

const ACTS: FilmAct[] = [
  { key: "profile", label: "Business Profile", short: "Profile", caption: "Complete and current", mark: "google", beats: PROFILE_BEATS, cues: PROFILE_CUES },
  { key: "grid", label: "Rank grid", short: "Map", caption: "Block by block", mark: "pin", beats: GRID_BEATS, cues: GRID_CUES },
  { key: "reviews", label: "Reviews and listings", short: "Reviews", caption: "Answered, in agreement", mark: "star", beats: REVIEW_BEATS, cues: REVIEW_CUES },
];

export function LocalFilm({ id }: { id: string }) {
  return (
    <Film id={id} label={`Local SEO demonstration: ${ACCOUNT.name}'s Business Profile, rank grid, reviews and listings`} account={ACCOUNT} acts={ACTS}>
      {(act, stage) => (act === 0 ? <ProfileAct {...stage} /> : act === 1 ? <RankGridAct {...stage} /> : <ReviewsAct {...stage} />)}
    </Film>
  );
}
