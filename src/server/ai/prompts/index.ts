import { architectPrompt } from "./architect";
import { opportunityBriefPrompt } from "./opportunity-brief";
import { proposalDraftPrompt } from "./proposal-draft";
import { promptRef } from "../types";

/** Every prompt version in use, for the intelligence overview. */
export const PROMPTS = [architectPrompt, opportunityBriefPrompt, proposalDraftPrompt([])].map((p) => ({
  ref: promptRef(p),
  id: p.id,
  version: p.version,
  task: p.task,
  title: p.title,
  purpose: p.purpose,
  tier: p.tier,
  effort: p.effort,
  maxTokens: p.maxTokens,
}));

export { architectPrompt, opportunityBriefPrompt, proposalDraftPrompt };
