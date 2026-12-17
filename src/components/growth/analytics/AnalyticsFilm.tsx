"use client";

import { Film, type FilmAct } from "../film/Film";
import { ATTR_BEATS, ATTR_CUES, AttributionAct } from "./Attribution";
import { ACCOUNT } from "./model";
import { REPORT_BEATS, REPORT_CUES, ReportAct } from "./Report";
import { WAREHOUSE_BEATS, WAREHOUSE_CUES, WarehouseAct } from "./Warehouse";

const ACTS: FilmAct[] = [
  { key: "warehouse", label: "BigQuery", short: "Data", caption: "Joined, loaded, checked", mark: "googlebigquery", beats: WAREHOUSE_BEATS, cues: WAREHOUSE_CUES },
  { key: "report", label: "Looker Studio", short: "Report", caption: "One report, live controls", mark: "studio", beats: REPORT_BEATS, cues: REPORT_CUES },
  { key: "attribution", label: "Attribution", short: "Credit", caption: "Models compared, then tested", mark: "ga4", beats: ATTR_BEATS, cues: ATTR_CUES },
];

export function AnalyticsFilm({ id }: { id: string }) {
  return (
    <Film id={id} label={`Marketing analytics demonstration: ${ACCOUNT.name}'s warehouse, report and attribution`} account={ACCOUNT} acts={ACTS}>
      {(act, stage) => (act === 0 ? <WarehouseAct {...stage} /> : act === 1 ? <ReportAct {...stage} /> : <AttributionAct {...stage} />)}
    </Film>
  );
}
