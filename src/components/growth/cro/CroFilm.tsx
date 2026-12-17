"use client";

import { Film, type FilmAct } from "../film/Film";
import { ExperimentAct, TEST_BEATS, TEST_CUES } from "./Experiment";
import { HEAT_BEATS, HEAT_CUES, HeatmapAct } from "./Heatmap";
import { ACCOUNT } from "./model";
import { RESULT_BEATS, RESULT_CUES, ResultsAct } from "./Results";

const ACTS: FilmAct[] = [
  { key: "heatmap", label: "Heatmap", short: "Heatmap", caption: "Where visitors stall", mark: "hotjar", beats: HEAT_BEATS, cues: HEAT_CUES },
  { key: "test", label: "Test plan", short: "Test", caption: "Sample set before it runs", mark: "flask", beats: TEST_BEATS, cues: TEST_CUES },
  { key: "results", label: "Results", short: "Results", caption: "Called at the planned sample", mark: "chart", beats: RESULT_BEATS, cues: RESULT_CUES },
];

export function CroFilm({ id }: { id: string }) {
  return (
    <Film id={id} label={`Conversion rate optimization demonstration: ${ACCOUNT.name}'s heatmap, test plan and results`} account={ACCOUNT} acts={ACTS}>
      {(act, stage) => (act === 0 ? <HeatmapAct {...stage} /> : act === 1 ? <ExperimentAct {...stage} /> : <ResultsAct {...stage} />)}
    </Film>
  );
}
