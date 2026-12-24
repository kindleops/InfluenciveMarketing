import {
  BEATS,
  ISSUES,
  MEMBERS,
  clusterOf,
  crawlOrder,
  indexOf,
  inlinks,
  kindOf,
  outlinks,
  statusOf,
  type BeatKey,
  type NodeId,
  type Tone,
} from "./model";
import type { OrganicSite, Slot } from "./types";

/*
 * What a node shows in each stage: its tone, a chip, whether it is the
 * focus or set back, and its label. Pure functions of the instrument's
 * state, so the server renders the same first frame the client starts from.
 */

export type St = {
  beat: number;
  fixed: boolean;
  cluster: number;
  query: number;
  version: number;
  path: number;
  selected: NodeId | null;
  /** How many URLs the crawl has reached (all, once it has finished). */
  reached: number;
};

export type Look = { tone: Tone | "q0" | "q1" | "q2" | "q3" | "accent" | "none"; chip?: string; em?: "focus" | "dim"; label: string; seen: boolean };

/** A path's last part: the label in the graph. */
export function short(path: string) {
  if (path === "/") return "/";
  const tail = path.replace(/\/$/, "").split("/").pop() ?? path;
  return `/${tail}`;
}

export const beatKey = (st: St): BeatKey => BEATS[st.beat].key;

export function look(id: NodeId, s: OrganicSite, st: St): Look {
  const beat = beatKey(st);
  const kind = kindOf(id);
  if (kind === "query") {
    const i = Number(id.slice(1));
    const c = s.clusters[i];
    return { tone: id as Look["tone"], label: c.queries[0], seen: true, em: beat === "intent" && i !== st.cluster ? "dim" : undefined };
  }
  if (kind === "goal") return { tone: "accent", label: s.attribution.conversion, seen: true, em: "focus" };
  const slot = id as Slot;
  const page = s.pages[slot];
  const label = short(page.path);
  const order = crawlOrder(st.fixed);
  const seen = order.findIndex((o) => o.id === slot) < st.reached;
  const status = statusOf(slot, s, st.fixed);
  switch (beat) {
    case "crawl": {
      const chip =
        slot === "dup"
          ? "canonical"
          : slot === "redirect"
            ? "301"
            : slot === "gone"
              ? "404"
              : slot === "blocked"
                ? "robots.txt"
                : slot === "tag"
                  ? "noindex"
                  : slot === "orphan" && !st.fixed
                    ? "sitemap only"
                    : undefined;
      // A 200 is the norm: only what a crawl flags takes a colour.
      return { tone: status.tone === "ok" ? "none" : status.tone, chip, label, seen };
    }
    case "intent": {
      const c = clusterOf(slot);
      if (c < 0) return { tone: "muted", label, seen: true, em: "dim" };
      const competing = !st.fixed && (slot === "blog" || slot === "c12");
      return {
        tone: `q${c}` as Look["tone"],
        label,
        seen: true,
        chip: competing ? "competing" : undefined,
        em: c === st.cluster ? undefined : "dim",
      };
    }
    case "architecture":
      return {
        tone: kind === "root" || kind === "pillar" ? "accent" : ISSUES.includes(slot) && slot !== "orphan" ? "muted" : "none",
        label,
        seen: true,
        chip: slot === "orphan" && !st.fixed ? "no links in" : undefined,
      };
    case "links": {
      const n = inlinks(slot, st.fixed);
      const tone: Look["tone"] = slot === "gone" && !st.fixed ? "bad" : slot === "redirect" && !st.fixed ? "warn" : slot === "orphan" && n === 0 ? "warn" : kind === "issue" ? "muted" : "none";
      return { tone, label, seen: true, chip: slot === "home" ? undefined : `${n} in` };
    }
    case "schema": {
      const on = slot === s.schema.page;
      const errors = s.schema.lines.filter((l) => l.bad?.level === "error").length;
      return { tone: on ? (st.fixed ? "ok" : "bad") : "none", label, seen: true, em: on ? "focus" : "dim", chip: on ? (st.fixed ? "valid" : `${errors} ${errors === 1 ? "error" : "errors"}`) : undefined };
    }
    case "index": {
      const ix = indexOf(slot, st.fixed);
      return { tone: ix.lane === 0 ? "ok" : ix.lane === 1 ? "muted" : slot === "gone" ? "bad" : "warn", label, seen: true };
    }
    case "result": {
      const on = slot === s.serp[st.query]?.page;
      return { tone: on ? "accent" : "none", label, seen: true, em: on ? "focus" : "dim" };
    }
    case "revision": {
      const on = slot === s.revision.page;
      return { tone: on ? "accent" : "none", label, seen: true, em: on ? "focus" : "dim", chip: on ? ["draft", "in review", "published"][st.version] : undefined };
    }
    case "attribution": {
      const pi = s.attribution.paths.findIndex((p) => p.landing === slot);
      if (pi >= 0) return { tone: pi === st.path ? "accent" : "none", label, seen: true, chip: String(s.attribution.paths[pi].count), em: pi === st.path ? "focus" : undefined };
      if (slot === s.attribution.via) return { tone: "accent", label, seen: true, em: "focus" };
      return { tone: "none", label, seen: true, em: "dim" };
    }
  }
}

/** The facts a node's card lists, in the current stage's terms first. */
export function facts(id: NodeId, s: OrganicSite, st: St): { k: string; v: string; tone?: Tone }[] {
  const kind = kindOf(id);
  if (kind === "query") {
    const c = s.clusters[Number(id.slice(1))];
    return [
      { k: "Intent", v: c.intent },
      { k: "Group", v: c.label },
      { k: "Also", v: c.queries.slice(1).join(" · ") },
    ];
  }
  if (kind === "goal") return [{ k: "Counted", v: s.attribution.counted }];
  const slot = id as Slot;
  const order = crawlOrder(st.fixed);
  const o = order.find((x) => x.id === slot);
  const status = statusOf(slot, s, st.fixed);
  const c = clusterOf(slot);
  const ix = indexOf(slot, st.fixed);
  const out: { k: string; v: string; tone?: Tone }[] = [
    { k: "Status", v: status.code === "—" ? status.text : `${status.code} · ${status.text}`, tone: status.tone },
    { k: "Depth", v: o?.depth == null ? "Not linked" : o.depth === 0 ? "Home" : `${o.depth} ${o.depth === 1 ? "click" : "clicks"} from home` },
    { k: "Links", v: `${inlinks(slot, st.fixed)} in · ${outlinks(slot, st.fixed)} out` },
    { k: "Intent", v: c >= 0 ? `${s.clusters[c].intent} · ${s.clusters[c].label}` : "Not a search target" },
    { k: "Index", v: ix.state, tone: ix.lane === 0 ? "ok" : ix.lane === 1 ? "muted" : "warn" },
  ];
  if (slot === s.schema.page) out.push({ k: "Schema", v: `${s.schema.types} · ${st.fixed ? "valid" : "errors"}`, tone: st.fixed ? "ok" : "bad" });
  return out;
}

export const membersOf = (i: number) => MEMBERS[i];
