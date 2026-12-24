"use client";

import { Film, type FilmAct } from "../film/Film";
import { AdsManagerAct, META_BEATS, META_CUES } from "./AdsManager";
import { AnalyticsAct, GA4_BEATS, GA4_CUES } from "./Analytics";
import { GOOGLE_BEATS, GOOGLE_CUES, GoogleAdsAct } from "./GoogleAds";
import { ACCOUNT } from "./model";

const ACTS: FilmAct[] = [
  { key: "google", label: "Google Ads", short: "Google", caption: "Budgets and bids", mark: "ads", beats: GOOGLE_BEATS, cues: GOOGLE_CUES },
  { key: "meta", label: "Ads Manager", short: "Meta", caption: "Creative in rotation", mark: "meta", beats: META_BEATS, cues: META_CUES },
  { key: "ga4", label: "GA4 and Looker", short: "Orders", caption: "Claims against orders", mark: "studio", beats: GA4_BEATS, cues: GA4_CUES },
];

export function PaidFilm({ id }: { id: string }) {
  return (
    <Film id={id} label={`Paid media demonstration: ${ACCOUNT.name}'s Google Ads, Ads Manager, GA4 and Looker Studio`} account={ACCOUNT} acts={ACTS} tall>
      {(act, stage) => (act === 0 ? <GoogleAdsAct {...stage} /> : act === 1 ? <AdsManagerAct {...stage} /> : <AnalyticsAct {...stage} />)}
    </Film>
  );
}
