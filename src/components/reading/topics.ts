/** The anchor for a topic on the answers index, e.g. "AI & automation" → "ai-automation". */
export const topicId = (t: string) =>
  t
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
