"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import { useSearchParams } from "next/navigation";
import { brand } from "@/config/brand";
import { FLOWS } from "@/content/flows";
import { PILLARS, type PillarId } from "@/content/pillars";
import {
  BLUEPRINT_KEY,
  DETAIL_LIMITS,
  MIN_SUBMIT_MS,
  PILLAR_NEED,
  companySizes,
  labelOf,
  needs,
  sanitizeAttribution,
  sanitizeBlueprint,
  sanitizeCarryIn,
  sanitizeDetails,
  scopes,
  stackOptions,
  timelines,
  validIds,
  type Attribution,
  type BlueprintHandoff,
  type CarryIn,
  type Details,
} from "@/content/intake";
import { Button } from "@/components/ui/Button";
import { getLenis } from "@/components/system/SmoothScroll";
import styles from "./IntakeFlow.module.css";

/**
 * Project intake — a consultation, not a contact form.
 * One question at a time, keyboard-first, draft saved locally, and every
 * answer summarised in the rail so the visitor always knows where they are.
 *
 * Six answers are required. Everything deeper (stack, challenges, outcomes)
 * sits behind "Add detail" on one optional step, so a quick visitor is never
 * slowed down. Page context (?need, ?pillar, ?service, ?flow, ?from, UTM
 * tags) and a Project Architect blueprint are carried in, shown, and sent.
 *
 * The result screen only says "sent" when the API confirms delivery.
 */

export type IntakeService = { slug: string; name: string; need: string; pillar: PillarId | null };

type Answers = {
  building: string;
  needs: string[];
  size: string;
  scope: string;
  timeline: string;
  name: string;
  email: string;
  company: string;
  role: string;
  website: string;
  details: Details;
};

const EMPTY_DETAILS: Details = { stack: [], stackOther: "", challenges: "", outcomes: "", notes: "" };
const EMPTY: Answers = {
  building: "",
  needs: [],
  size: "",
  scope: "",
  timeline: "",
  name: "",
  email: "",
  company: "",
  role: "",
  website: "",
  details: EMPTY_DETAILS,
};

const DRAFT_KEY = "intake-draft-v2";
const LEGACY_DRAFT_KEY = "intake-draft-v1";
/** First-touch attribution, if a site-wide script has stored it. */
const ATTRIBUTION_KEY = "ascndix:attribution";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LETTERS = "ABCDEFGH";
const FLOW_IDS = FLOWS.map((f) => f.id);

/** Known ?from= values we can name on the page. Anything else is sent as
    attribution but never shown, so a link can't put words on the page. */
const FROM_LABELS: Record<string, string> = {
  architect: "Project Architect",
  consultant: "Solutions consultant",
  home: "Home page",
  automations: "Automation examples",
  services: "Services",
  build: "Build",
  automate: "Automate",
  grow: "Grow",
};

type StepId = "building" | "needs" | "size" | "scope" | "timeline" | "detail" | "contact" | "review";

const STEPS: { id: StepId; label: string; question: string; hint?: string }[] = [
  { id: "building", label: "Objective", question: "What are you building, or trying to change?", hint: "In a sentence or two: the company, and what you want to be different." },
  { id: "needs", label: "Needs", question: "What do you need help with?", hint: "Choose all that apply." },
  { id: "size", label: "Size", question: "How large is the company?" },
  { id: "scope", label: "Scope", question: "What is the approximate scope?", hint: "A range is fine. It helps us propose the right shape of engagement." },
  { id: "timeline", label: "Timeline", question: "When would you like to start?" },
  { id: "detail", label: "Detail", question: "Add detail, if you like.", hint: "All optional. Open only what's useful, or skip straight on." },
  { id: "contact", label: "Contact", question: "Where should we reply?" },
  { id: "review", label: "Review", question: "Ready when you are." },
];

const NEED_GROUPS: { pillar: PillarId; line: string }[] = [
  { pillar: "build", line: "Sites, apps and APIs" },
  { pillar: "automate", line: "Agents and workflows" },
  { pillar: "grow", line: "Search, brand and demand" },
];
/** Display order of needs (grouped by pillar), which the A–H keys follow. */
const NEED_ORDER = [...NEED_GROUPS.flatMap((g) => needs.filter((n) => n.pillar === g.pillar)), ...needs.filter((n) => n.pillar === null)];

type DetailKey = "stack" | "challenges" | "outcomes" | "notes";
const DETAIL_SECTIONS: { id: DetailKey; label: string; hint: string }[] = [
  { id: "stack", label: "Current tech stack", hint: "The systems this work touches." },
  { id: "challenges", label: "Current challenges", hint: "What's slow, manual, broken or risky today." },
  { id: "outcomes", label: "Desired outcomes", hint: "What would be different if this worked." },
  { id: "notes", label: "Anything else", hint: "Constraints, links, what's been tried." },
];

type ContactKey = "name" | "email" | "company";
type Errors = { step?: string; fields?: Partial<Record<ContactKey, string>> };

type Outcome =
  | { kind: "idle" }
  | { kind: "sending" }
  /** Received: saved in the studio's CRM, delivered to its inbox, or both. */
  | { kind: "delivered"; delivered: boolean; persisted: boolean }
  /** Not sent: dev build without delivery, inbox not connected, or not confirmed. */
  | { kind: "unsent"; reason: "dev" | "not_configured" | "unconfirmed" }
  /** Sending failed; the visitor can retry from the review step. */
  | { kind: "failed"; reason: "delivery_failed" | "network" | "error" };

const pillarName = (id: PillarId) => PILLARS.find((p) => p.id === id)?.name ?? id;

function detailSummary(d: Details): string {
  const parts: string[] = [];
  if (d.stack.length || d.stackOther) parts.push("Stack");
  if (d.challenges) parts.push("Challenges");
  if (d.outcomes) parts.push("Outcomes");
  if (d.notes) parts.push("Notes");
  return parts.join(", ");
}

function summary(id: StepId, a: Answers): string {
  switch (id) {
    case "building":
      return a.building;
    case "needs":
      return NEED_ORDER.filter((n) => a.needs.includes(n.id))
        .map((n) => n.label)
        .join(", ");
    case "size":
      return a.size ? labelOf(companySizes, a.size) : "";
    case "scope":
      return a.scope ? labelOf(scopes, a.scope) : "";
    case "timeline":
      return a.timeline ? labelOf(timelines, a.timeline) : "";
    case "detail":
      return detailSummary(a.details);
    case "contact":
      return a.email;
    default:
      return "";
  }
}

function validate(id: StepId, a: Answers): Errors | null {
  switch (id) {
    case "building":
      return a.building.trim().length < 3 ? { step: "A short description helps us prepare." } : null;
    case "needs":
      return a.needs.length ? null : { step: "Choose at least one. “Multiple / Not sure” is fine." };
    case "size":
      return a.size ? null : { step: "Choose the closest range." };
    case "scope":
      return a.scope ? null : { step: "Choose a range, or “Not sure yet”." };
    case "timeline":
      return a.timeline ? null : { step: "Choose a timeline." };
    case "contact": {
      const fields: Partial<Record<ContactKey, string>> = {};
      if (!a.name.trim()) fields.name = "Please add your name.";
      if (!EMAIL.test(a.email.trim())) fields.email = "Please add a valid work email.";
      if (!a.company.trim()) fields.company = "Please add your company.";
      return Object.keys(fields).length ? { step: "A few details are missing.", fields } : null;
    }
    default:
      return null;
  }
}

/** Server field → the step that asks for it. */
const FIELD_STEP: Record<string, StepId> = {
  building: "building",
  needs: "needs",
  size: "size",
  scope: "scope",
  timeline: "timeline",
  name: "contact",
  email: "contact",
  company: "contact",
};

function briefText(a: Answers, carry: string[], bp: BlueprintHandoff | null): string {
  const d = a.details;
  const stack = [...d.stack.map((s) => labelOf(stackOptions, s)), ...(d.stackOther ? [d.stackOther] : [])];
  const rows: (string | null)[] = [
    `Building: ${a.building}`,
    `Needs: ${summary("needs", a)}`,
    `Company size: ${summary("size", a)}`,
    `Scope: ${summary("scope", a)}`,
    `Timeline: ${summary("timeline", a)}`,
    stack.length ? `Current stack: ${stack.join(", ")}` : null,
    d.challenges ? `Current challenges: ${d.challenges}` : null,
    d.outcomes ? `Desired outcomes: ${d.outcomes}` : null,
    d.notes ? `Anything else: ${d.notes}` : null,
    carry.length ? `Started from: ${carry.join("; ")}` : null,
    bp ? `Project Architect blueprint: ${bp.pillars.map(pillarName).join(", ")} | ${bp.components.join("; ")}` : null,
    "",
    `${a.name}${a.role ? ` · ${a.role}` : ""} · ${a.company}`,
    `${a.email}${a.website ? ` · ${a.website}` : ""}`,
  ];
  return rows
    .filter((l): l is string => l !== null)
    .join("\n");
}

function readDraft(): Answers {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<Answers>;
      return { ...EMPTY, ...d, needs: Array.isArray(d.needs) ? d.needs.filter((n) => validIds.needs.includes(n)) : [], details: { ...EMPTY_DETAILS, ...sanitizeDetails(d.details) } };
    }
    // The previous intake kept "context" as one text field.
    const legacy = localStorage.getItem(LEGACY_DRAFT_KEY);
    if (legacy) {
      const d = JSON.parse(legacy) as Partial<Answers> & { context?: string };
      const { context, ...rest } = d;
      return { ...EMPTY, ...rest, needs: Array.isArray(d.needs) ? d.needs.filter((n) => validIds.needs.includes(n)) : [], details: { ...EMPTY_DETAILS, notes: typeof context === "string" ? context : "" } };
    }
  } catch {}
  return EMPTY;
}

function readBlueprint(): BlueprintHandoff | null {
  try {
    const raw = sessionStorage.getItem(BLUEPRINT_KEY);
    return raw ? sanitizeBlueprint(JSON.parse(raw), { flows: FLOW_IDS }) : null;
  } catch {
    return null;
  }
}

function readAttribution(params: URLSearchParams): Attribution {
  let stored: Attribution = {};
  try {
    const raw = sessionStorage.getItem(ATTRIBUTION_KEY);
    if (raw) stored = sanitizeAttribution(JSON.parse(raw));
  } catch {}
  let referrer = "";
  try {
    // Origin and path only: a referrer's query string can carry personal data.
    if (document.referrer) {
      const u = new URL(document.referrer);
      referrer = `${u.origin}${u.pathname}`;
    }
  } catch {}
  const fromUrl = sanitizeAttribution({
    utm_source: params.get("utm_source"),
    utm_medium: params.get("utm_medium"),
    utm_campaign: params.get("utm_campaign"),
    utm_term: params.get("utm_term"),
    utm_content: params.get("utm_content"),
    referrer,
    landingPath: `${window.location.pathname}${window.location.search}`,
  });
  // UTM tags on this URL win; otherwise keep whatever was stored first-touch.
  const hasUtm = Object.keys(fromUrl).some((k) => k.startsWith("utm_"));
  return hasUtm ? { ...stored, ...fromUrl } : { ...fromUrl, ...stored };
}

const NO_SERVICES: IntakeService[] = [];

export function IntakeFlow({ services = NO_SERVICES }: { services?: IntakeService[] }) {
  const params = useSearchParams();
  const [a, setA] = useState<Answers>(EMPTY);
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });
  const [honey, setHoney] = useState("");
  const [updates, setUpdates] = useState(false);
  const [carry, setCarry] = useState<CarryIn>({});
  const [attribution, setAttribution] = useState<Attribution>({});
  const [blueprint, setBlueprint] = useState<BlueprintHandoff | null>(null);
  const [noteHidden, setNoteHidden] = useState(false);
  const [open, setOpen] = useState<Set<DetailKey>>(new Set());
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
  const startedAt = useRef(0);

  // Restore the draft, then apply what the visitor arrived with: query
  // context, a Project Architect blueprint, attribution. Pre-fills are
  // additive and never overwrite an answer already given.
  useEffect(() => {
    if (!startedAt.current) startedAt.current = performance.now();
    let draft = readDraft();
    const ctx = sanitizeCarryIn(
      { need: params.get("need"), pillar: params.get("pillar"), service: params.get("service"), flow: params.get("flow"), from: params.get("from") },
      { flows: FLOW_IDS, services: services.map((s) => s.slug) },
    );
    const bp = readBlueprint();

    const add = new Set<string>();
    if (ctx.need) add.add(ctx.need);
    if (ctx.pillar) add.add(PILLAR_NEED[ctx.pillar]);
    const svc = ctx.service ? services.find((s) => s.slug === ctx.service) : undefined;
    if (svc && validIds.needs.includes(svc.need)) add.add(svc.need);
    if (ctx.flow) add.add("automation");
    if (bp) bp.pillars.forEach((p) => add.add(PILLAR_NEED[p]));
    const merged = [...draft.needs, ...[...add].filter((n) => validIds.needs.includes(n) && !draft.needs.includes(n))];
    draft = { ...draft, needs: merged };

    if (bp) {
      const stack = stackOptions.filter((s) => (bp.systems as string[]).includes(s.label)).map((s) => s.id as string);
      const timeline = timelines.find((t) => t.label === bp.timing)?.id ?? "";
      draft = {
        ...draft,
        building: draft.building || bp.objectiveNote || bp.objectives.join("; "),
        timeline: draft.timeline || timeline,
        details: { ...draft.details, stack: [...new Set([...draft.details.stack, ...stack])] },
      };
    }

    // Browser-only state (storage, URL, referrer) can only be read after mount.
    setA(draft);
    setCarry(ctx);
    setBlueprint(bp);
    setAttribution(readAttribution(new URLSearchParams(params.toString())));
    setOpen((prev) => {
      const next = new Set(prev);
      const d = draft.details;
      if (d.stack.length || d.stackOther) next.add("stack");
      if (d.challenges) next.add("challenges");
      if (d.outcomes) next.add("outcomes");
      if (d.notes) next.add("notes");
      return next;
    });
  }, [params, services]);

  useEffect(() => {
    if (!mounted.current || a === EMPTY) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(a));
    } catch {}
  }, [a]);

  // Move focus to the new question on every step change (never on load).
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    // Keep the question in view: if the panel's top has scrolled under the
    // header, bring it back.
    const top = formRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 96) {
      const y = window.scrollY + top - 110;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { duration: 0.9 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, [step]);

  // A result screen takes focus so it is announced and read first.
  useEffect(() => {
    if (outcome.kind === "delivered" || outcome.kind === "unsent") resultRef.current?.focus();
  }, [outcome.kind]);

  const current = STEPS[step];
  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => {
    setA((prev) => ({ ...prev, [k]: v }));
    setErrors({});
  };
  const setDetail = <K extends keyof Details>(k: K, v: Details[K]) => {
    setA((prev) => ({ ...prev, details: { ...prev.details, [k]: v } }));
  };
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const go = useCallback((to: number) => {
    setErrors({});
    setStep(to);
    setFurthest((f) => Math.max(f, to));
  }, []);

  const showErrors = useCallback((e: Errors) => {
    setErrors(e);
    // On the contact step, put the cursor in the first field to fix.
    const first = e.fields && (["name", "email", "company"] as const).find((k) => e.fields?.[k]);
    if (first) requestAnimationFrame(() => document.getElementById(`intake-${first}`)?.focus());
  }, []);

  const next = useCallback(() => {
    const err = validate(current.id, a);
    if (err) {
      showErrors(err);
      return;
    }
    go(Math.min(step + 1, STEPS.length - 1));
  }, [a, current.id, go, showErrors, step]);

  const back = () => go(Math.max(0, step - 1));

  const carryLines = useMemo(() => {
    const lines: string[] = [];
    if (carry.flow) lines.push(`Automation example — ${FLOWS.find((f) => f.id === carry.flow)?.title ?? carry.flow}`);
    const svc = carry.service ? services.find((s) => s.slug === carry.service) : undefined;
    if (svc) lines.push(`Service — ${svc.name}`);
    if (carry.pillar) lines.push(`${pillarName(carry.pillar)} pillar`);
    if (carry.from && FROM_LABELS[carry.from] && !((carry.from === "architect" || carry.from === "consultant") && blueprint)) lines.push(FROM_LABELS[carry.from]);
    if (!lines.length && carry.need) lines.push(labelOf(needs, carry.need));
    return lines;
  }, [blueprint, carry, services]);

  const preselected = useMemo(() => {
    const ids = new Set<string>();
    if (carry.need) ids.add(carry.need);
    if (carry.pillar) ids.add(PILLAR_NEED[carry.pillar]);
    const svc = carry.service ? services.find((s) => s.slug === carry.service) : undefined;
    if (svc) ids.add(svc.need);
    if (carry.flow) ids.add("automation");
    return NEED_ORDER.filter((n) => ids.has(n.id)).map((n) => n.label);
  }, [carry, services]);

  const removeBlueprint = () => {
    setBlueprint(null);
    try {
      sessionStorage.removeItem(BLUEPRINT_KEY);
    } catch {}
  };

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (outcome.kind === "sending") return;
    for (let i = 0; i < STEPS.length - 1; i++) {
      const err = validate(STEPS[i].id, a);
      if (err) {
        go(i);
        showErrors(err);
        return;
      }
    }
    setOutcome({ kind: "sending" });
    // Never send sooner than MIN_SUBMIT_MS after the form opened: the server
    // treats faster submissions as automated, so wait out the remainder.
    const elapsed = performance.now() - startedAt.current;
    if (elapsed < MIN_SUBMIT_MS) await new Promise((r) => setTimeout(r, MIN_SUBMIT_MS - elapsed + 50));

    let res: Response;
    try {
      res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          building: a.building,
          needs: a.needs,
          size: a.size,
          scope: a.scope,
          timeline: a.timeline,
          name: a.name,
          email: a.email,
          company: a.company,
          role: a.role,
          website: a.website,
          details: a.details,
          context: { ...carry, blueprint },
          attribution,
          updates,
          elapsedMs: Math.round(performance.now() - startedAt.current),
          _hp: honey,
        }),
      });
    } catch {
      setOutcome({ kind: "failed", reason: "network" });
      return;
    }

    let data: { ok?: boolean; delivered?: boolean; persisted?: boolean; error?: string; fields?: string[] } = {};
    try {
      data = await res.json();
    } catch {}

    if (res.ok && data.ok) {
      if (data.delivered === true || data.persisted === true) {
        setOutcome({ kind: "delivered", delivered: data.delivered === true, persisted: data.persisted === true });
        try {
          localStorage.removeItem(DRAFT_KEY);
          localStorage.removeItem(LEGACY_DRAFT_KEY);
          sessionStorage.removeItem(BLUEPRINT_KEY);
        } catch {}
      } else {
        setOutcome({ kind: "unsent", reason: data.delivered === false ? "dev" : "unconfirmed" });
      }
      return;
    }
    if (data.error === "not_configured") return setOutcome({ kind: "unsent", reason: "not_configured" });
    if (data.error === "rate_limited") return setOutcome({ kind: "failed", reason: "error" });
    if (data.error === "validation" && data.fields?.length) {
      setOutcome({ kind: "idle" });
      const target = STEPS.findIndex((s) => s.id === FIELD_STEP[data.fields![0]]);
      if (target >= 0) {
        go(target);
        showErrors(validate(STEPS[target].id, a) ?? { step: "Please check this answer." });
        return;
      }
    }
    setOutcome({ kind: "failed", reason: data.error === "delivery_failed" ? "delivery_failed" : "error" });
  };

  // Choice shortcuts: press A, B, C… on option steps.
  const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    const target = e.target as HTMLElement;
    const typing = target.tagName === "TEXTAREA" || (target.tagName === "INPUT" && (target as HTMLInputElement).type !== "checkbox" && (target as HTMLInputElement).type !== "radio");
    if (e.key === "Enter" && !e.shiftKey && target.tagName !== "TEXTAREA" && target.tagName !== "BUTTON" && target.tagName !== "A") {
      e.preventDefault();
      if (current.id === "review") submit();
      else next();
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    const idx = LETTERS.indexOf(e.key.toUpperCase());
    if (idx < 0) return;
    if (current.id === "needs" && NEED_ORDER[idx]) set("needs", toggle(a.needs, NEED_ORDER[idx].id));
    else if (current.id === "size" && companySizes[idx]) set("size", companySizes[idx].id);
    else if (current.id === "scope" && scopes[idx]) set("scope", scopes[idx].id);
    else if (current.id === "timeline" && timelines[idx]) set("timeline", timelines[idx].id);
  };

  const progress = step / (STEPS.length - 1);
  const mailto = useMemo(() => {
    const body = briefText(a, carryLines, blueprint).slice(0, 1800);
    return `mailto:${brand.email}?subject=${encodeURIComponent(`Project inquiry — ${a.company || "new project"}`)}&body=${encodeURIComponent(body)}`;
  }, [a, blueprint, carryLines]);

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(briefText(a, carryLines, blueprint));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  /* ---- Result screens --------------------------------------------------- */

  if (outcome.kind === "delivered") {
    // An approved booking page, when one is configured; otherwise we reply with times (the manual path).
    const booking = /^https:\/\//.test(process.env.NEXT_PUBLIC_BOOKING_URL ?? "") ? process.env.NEXT_PUBLIC_BOOKING_URL! : null;
    return (
      <div className={`glass ${styles.done}`} data-level="3" role="status">
        <span className={styles.doneMark} aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 10 10" fill="none">
            <path d="M2 5.2 4.1 7.3 8 2.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 ref={resultRef} tabIndex={-1} className={styles.doneTitle}>
          Thank you, {a.name.split(" ")[0]}.
        </h2>
        <p className={styles.doneLead}>
          {outcome.delivered ? "Your brief was delivered." : "Your brief is saved in our system and waiting for review."} Here is what happens next.
        </p>
        <ol className={styles.nextSteps} role="list">
          <li>
            <span>01</span>We review your answers{blueprint ? ", your blueprint" : ""} and any links you shared.
          </li>
          <li>
            <span>02</span>
            {booking ? (
              <>
                Pick a time for a first conversation now, or we reply to <b>{a.email}</b> with times.
              </>
            ) : (
              <>
                We reply to <b>{a.email}</b> to arrange a first conversation.
              </>
            )}
          </li>
          <li>
            <span>03</span>If there is a fit, we propose a focused diagnostic to scope the work.
          </li>
        </ol>
        <div className={styles.doneActions}>
          {booking && (
            <Button href={booking} arrow>
              Book a first conversation
            </Button>
          )}
          <Button href="/work" variant="secondary" arrow>
            Explore our work meanwhile
          </Button>
        </div>
      </div>
    );
  }

  if (outcome.kind === "unsent") {
    const why =
      outcome.reason === "dev"
        ? "This is a development build with no inquiry delivery configured, so the server only logged your answers. Nothing reached us."
        : outcome.reason === "not_configured"
          ? "Our inquiry inbox isn't connected right now, so this form couldn't send. Nothing reached us."
          : "We couldn't confirm that your brief was delivered, so please don't assume it arrived.";
    return (
      <div className={`glass ${styles.done}`} data-level="3" role="status" data-state="unsent">
        <span className={`${styles.doneMark} ${styles.warnMark}`} aria-hidden="true">
          !
        </span>
        <h2 ref={resultRef} tabIndex={-1} className={styles.doneTitle}>
          Your brief wasn’t sent.
        </h2>
        <p className={styles.doneLead}>{why}</p>
        {brand.email ? (
          <p className={styles.doneLead}>
            Please email us at{" "}
            <a href={`mailto:${brand.email}`} className={styles.mailLink}>
              {brand.email}
            </a>
            . Your answers are saved in this browser, and the button below opens an email with them filled in.
          </p>
        ) : (
          <p className={styles.doneLead}>Your answers are saved in this browser. Copy your brief and try again later.</p>
        )}
        <div className={styles.doneActions}>
          {brand.email && (
            <Button href={mailto} arrow>
              Email your brief
            </Button>
          )}
          <Button variant="secondary" onClick={copyBrief}>
            {copied ? "Copied" : "Copy brief"}
          </Button>
          <button type="button" className={styles.back} onClick={() => setOutcome({ kind: "idle" })}>
            ← Back to your answers
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {copied ? "Brief copied to the clipboard." : ""}
        </p>
      </div>
    );
  }

  /* ---- The flow --------------------------------------------------------- */

  const stepError = errors.step ?? null;
  const hintId = current.hint ? "intake-hint" : undefined;
  const describedBy = [hintId, stepError ? "intake-error" : undefined].filter(Boolean).join(" ") || undefined;
  const showNote = !noteHidden && carryLines.length > 0;

  return (
    <div className={styles.wrap}>
      {(showNote || blueprint) && (
        <div className={styles.carry}>
          {showNote && (
            <div className={styles.note} role="note" aria-label="Where you started">
              <span className={styles.noteDot} aria-hidden="true" />
              <p>
                <span className={styles.noteLabel}>Starting from:</span> <b>{carryLines.join(" · ")}</b>
                {preselected.length > 0 && (
                  <span className={styles.noteSub}>
                    {" "}
                    {carryLines.length === 1 && carryLines[0] === preselected.join(", ") ? "Pre-selected" : `${preselected.join(", ")} ${preselected.length > 1 ? "are" : "is"} pre-selected`} under Needs; change it any time.
                  </span>
                )}
              </p>
              <button type="button" className={styles.noteClose} onClick={() => setNoteHidden(true)} aria-label="Hide this note">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          )}
          {blueprint && (
            <section className={styles.blueprint} aria-labelledby="intake-bp-title">
              <div className={styles.bpHead}>
                <p id="intake-bp-title" className={styles.bpTitle}>
                  <span className={styles.bpTag}>Attached</span> {blueprint.origin === "consultant" ? "Summary from the solutions consultant" : "Project Architect blueprint"}
                </p>
                <button type="button" className={styles.bpRemove} onClick={removeBlueprint}>
                  Remove
                </button>
              </div>
              <p className={styles.bpPillars}>
                {blueprint.pillars.map(pillarName).join(" + ")}
                {blueprint.teams.length > 0 && <span> · {blueprint.teams.join(", ")}</span>}
              </p>
              <ul className={styles.bpList} role="list">
                {blueprint.components.slice(0, 4).map((c) => (
                  <li key={c}>{c}</li>
                ))}
                {blueprint.components.length > 4 && <li className={styles.bpMore}>+{blueprint.components.length - 4} more</li>}
              </ul>
              <p className={styles.bpFoot}>
                {blueprint.origin === "consultant"
                  ? "Sent with your inquiry. A summary of what you told the consultant: a starting point for the first call, not a quote or a commitment."
                  : blueprint.source === "ai"
                  ? "Sent with your inquiry. Drafted by the AI-assisted planner from your description and edited by you: preliminary, unverified, a starting point for the first call."
                  : "Sent with your inquiry. Rules-based, from your answers: a starting point for the first call."}
              </p>
            </section>
          )}
        </div>
      )}

      <div className={styles.shell} style={{ "--progress": progress } as CSSProperties}>
        {/* Rail: where you are, and what you've said. */}
        <nav className={styles.rail} aria-label="Intake progress">
          <div className={styles.bar} aria-hidden="true">
            <span />
          </div>
          <ol role="list">
            {STEPS.map((s, i) => {
              const sum = summary(s.id, a);
              const reachable = i <= furthest;
              return (
                <li key={s.id} data-state={i === step ? "current" : i < step ? "done" : "todo"}>
                  <button type="button" disabled={!reachable} onClick={() => go(i)} aria-current={i === step ? "step" : undefined}>
                    <span className={styles.railIdx}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={styles.railLabel}>
                      {s.label}
                      {s.id === "detail" && <i> · optional</i>}
                    </span>
                    {sum && i !== step && <span className={styles.railSum}>{sum}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <form ref={formRef} className={`glass ${styles.panel}`} data-level="3" data-pointer-light="" onSubmit={submit} onKeyDown={onKeyDown} noValidate aria-labelledby="intake-question">
          <div className={styles.mobileProgress}>
            <span>
              <span className="sr-only">Step </span>
              {String(step + 1).padStart(2, "0")} <span aria-hidden="true">/</span>
              <span className="sr-only"> of </span> {String(STEPS.length).padStart(2, "0")}
            </span>
            <i aria-hidden="true">
              <b />
            </i>
          </div>

          {/* Honeypot — invisible to people, tempting to bots. */}
          <div className={styles.hp} aria-hidden="true">
            <label>
              Leave empty
              <input tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} />
            </label>
          </div>

          <fieldset className={styles.step} key={current.id}>
            <legend className="sr-only">{current.question}</legend>
            <p className={styles.stepIdx} aria-hidden="true">
              {String(step + 1).padStart(2, "0")} — {current.label}
              {current.id === "detail" && " · optional"}
            </p>
            <h2 id="intake-question" ref={headingRef} tabIndex={-1} className={styles.question}>
              {current.question}
            </h2>
            {current.hint && (
              <p id="intake-hint" className={styles.hint}>
                {current.hint}
              </p>
            )}

            <div className={styles.field}>
              {current.id === "building" && (
                <textarea
                  className={styles.textarea}
                  rows={3}
                  maxLength={600}
                  placeholder="e.g. A B2B platform for logistics teams. We want onboarding to stop taking two weeks of email."
                  value={a.building}
                  onChange={(e) => set("building", e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      next();
                    }
                  }}
                  aria-label={current.question}
                  aria-invalid={Boolean(stepError)}
                  aria-describedby={describedBy}
                />
              )}

              {current.id === "needs" && (
                <div className={styles.needGroups} role="group" aria-label={current.question} aria-describedby={describedBy}>
                  {NEED_GROUPS.map((g) => (
                    <div key={g.pillar} className={styles.needGroup} role="group" aria-labelledby={`need-group-${g.pillar}`}>
                      <p id={`need-group-${g.pillar}`} className={styles.groupLabel}>
                        <b>{pillarName(g.pillar)}</b>
                        <span>{g.line}</span>
                      </p>
                      <div className={styles.options} data-cols="1">
                        {needs
                          .filter((n) => n.pillar === g.pillar)
                          .map((n) => (
                            <NeedOption key={n.id} id={n.id} label={n.label} on={a.needs.includes(n.id)} letter={LETTERS[NEED_ORDER.findIndex((x) => x.id === n.id)]} onToggle={() => set("needs", toggle(a.needs, n.id))} />
                          ))}
                      </div>
                    </div>
                  ))}
                  <div className={styles.options} data-cols="1">
                    {needs
                      .filter((n) => n.pillar === null)
                      .map((n) => (
                        <NeedOption key={n.id} id={n.id} label={n.label} on={a.needs.includes(n.id)} letter={LETTERS[NEED_ORDER.findIndex((x) => x.id === n.id)]} onToggle={() => set("needs", toggle(a.needs, n.id))} />
                      ))}
                  </div>
                </div>
              )}

              {(current.id === "size" || current.id === "scope" || current.id === "timeline") && (
                <div className={styles.options} data-cols={current.id === "timeline" ? "1" : "2"} role="radiogroup" aria-label={current.question} aria-describedby={describedBy}>
                  {(current.id === "size" ? companySizes : current.id === "scope" ? scopes : timelines).map((o, i) => {
                    const key = current.id as "size" | "scope" | "timeline";
                    const on = a[key] === o.id;
                    return (
                      <label key={o.id} className={styles.option} data-on={on || undefined}>
                        <input type="radio" name={key} checked={on} onChange={() => set(key, o.id)} />
                        <span className={styles.key} aria-hidden="true">
                          {LETTERS[i]}
                        </span>
                        <span className={styles.optLabel}>
                          {o.label}
                          {"hint" in o && <small>{o.hint}</small>}
                        </span>
                        <span className={styles.radio} aria-hidden="true" />
                      </label>
                    );
                  })}
                </div>
              )}

              {current.id === "detail" && (
                <div className={styles.details}>
                  {DETAIL_SECTIONS.map((s) => {
                    const isOpen = open.has(s.id);
                    const panelId = `detail-${s.id}`;
                    const d = a.details;
                    const filled =
                      s.id === "stack"
                        ? [...d.stack.map((x) => labelOf(stackOptions, x)), ...(d.stackOther ? [d.stackOther] : [])].join(", ")
                        : d[s.id];
                    return (
                      <div key={s.id} className={styles.detail} data-open={isOpen || undefined}>
                        <button
                          type="button"
                          className={styles.detailToggle}
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() =>
                            setOpen((prev) => {
                              const n = new Set(prev);
                              if (n.has(s.id)) n.delete(s.id);
                              else n.add(s.id);
                              return n;
                            })
                          }
                        >
                          <span className={styles.detailPlus} aria-hidden="true" />
                          <span className={styles.detailLabel}>
                            {s.label}
                            <small>{filled && !isOpen ? filled : s.hint}</small>
                          </span>
                          <span className={styles.detailAction} aria-hidden="true">
                            {isOpen ? "Close" : filled ? "Edit" : "Add"}
                          </span>
                        </button>
                        <div id={panelId} className={styles.detailBody} hidden={!isOpen}>
                          {s.id === "stack" ? (
                            <>
                              <div className={styles.chips} role="group" aria-label="Systems you use today">
                                {stackOptions.map((o) => {
                                  const on = d.stack.includes(o.id);
                                  return (
                                    <label key={o.id} className={styles.chip} data-on={on || undefined}>
                                      <input type="checkbox" checked={on} onChange={() => setDetail("stack", toggle(d.stack, o.id))} />
                                      {o.label}
                                    </label>
                                  );
                                })}
                              </div>
                              <label className={styles.input}>
                                <span>
                                  Other systems <i>— optional</i>
                                </span>
                                <input
                                  type="text"
                                  maxLength={DETAIL_LIMITS.stackOther}
                                  placeholder="e.g. an in-house ERP, Monday.com, a Postgres database"
                                  value={d.stackOther}
                                  onChange={(e) => setDetail("stackOther", e.target.value)}
                                />
                              </label>
                            </>
                          ) : (
                            <textarea
                              className={`${styles.textarea} ${styles.textareaSm}`}
                              rows={3}
                              maxLength={DETAIL_LIMITS[s.id]}
                              aria-label={s.label}
                              placeholder={
                                s.id === "challenges"
                                  ? "e.g. Every new customer means re-typing the same details into three systems."
                                  : s.id === "outcomes"
                                    ? "e.g. Requests answered the same day, and a weekly report nobody has to assemble."
                                    : "Constraints, links, what's been tried, anything we should read first."
                              }
                              value={d[s.id]}
                              onChange={(e) => setDetail(s.id, e.target.value)}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {current.id === "contact" && (
                <div className={styles.contact}>
                  {(
                    [
                      ["name", "Name", "text", "name", true],
                      ["email", "Work email", "email", "email", true],
                      ["company", "Company", "text", "organization", true],
                      ["role", "Role", "text", "organization-title", false],
                      ["website", "Website", "url", "url", false],
                    ] as const
                  ).map(([k, label, type, ac, req]) => {
                    const err = req ? errors.fields?.[k as ContactKey] : undefined;
                    return (
                      <div key={k} className={styles.input}>
                        <label htmlFor={`intake-${k}`}>
                          <span>
                            {label}
                            {!req && <i> — optional</i>}
                          </span>
                        </label>
                        <input
                          id={`intake-${k}`}
                          type={type}
                          autoComplete={ac}
                          required={req}
                          aria-required={req || undefined}
                          maxLength={200}
                          value={a[k]}
                          onChange={(e) => set(k, e.target.value)}
                          aria-invalid={Boolean(err) || undefined}
                          aria-describedby={err ? `intake-${k}-error` : undefined}
                        />
                        {err && (
                          <span id={`intake-${k}-error`} className={styles.fieldError}>
                            {err}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {current.id === "review" && (
                <dl className={styles.review}>
                  {STEPS.slice(0, -1).map((s, i) => {
                    const val = s.id === "contact" ? `${a.name} · ${a.email} · ${a.company}` : summary(s.id, a) || (s.id === "detail" ? "None added" : "—");
                    return (
                      <div key={s.id}>
                        <dt>{s.label}</dt>
                        <dd>{val}</dd>
                        <button type="button" onClick={() => go(i)} aria-label={`Edit ${s.label.toLowerCase()}`}>
                          Edit
                        </button>
                      </div>
                    );
                  })}
                  {carryLines.length > 0 && (
                    <div>
                      <dt>Started from</dt>
                      <dd>{carryLines.join(" · ")}</dd>
                      <span />
                    </div>
                  )}
                  {blueprint && (
                    <div>
                      <dt>Blueprint</dt>
                      <dd>
                        Attached · {blueprint.pillars.map(pillarName).join(" + ")} · {blueprint.components.length} components
                      </dd>
                      <button type="button" onClick={removeBlueprint}>
                        Remove
                      </button>
                    </div>
                  )}
                </dl>
              )}
              {current.id === "review" && (
                <div className={styles.consent}>
                  <p>
                    Sending this brief lets us reply to you about it. We use your details only for that, and nothing is shared. See the <a href="/privacy">privacy notice</a>.
                  </p>
                  <label>
                    <input type="checkbox" checked={updates} onChange={(e) => setUpdates(e.target.checked)} />
                    <span>Also send me occasional updates. Optional; you can stop them at any time.</span>
                  </label>
                </div>
              )}
            </div>

            <p id="intake-error" className={styles.error} role="alert" aria-live="assertive">
              {stepError}
            </p>
            {outcome.kind === "failed" && (
              <p className={styles.error} role="alert">
                {outcome.reason === "network"
                  ? "We couldn't reach the server, so nothing was sent. Check your connection and try again"
                  : outcome.reason === "delivery_failed"
                    ? "We couldn't deliver your brief, so nothing reached us. Please try again"
                    : "Something went wrong and your brief wasn't sent. Please try again"}
                {brand.email ? (
                  <>
                    , or email us at <a href={mailto}>{brand.email}</a>.
                  </>
                ) : (
                  "."
                )}
              </p>
            )}
          </fieldset>

          <div className={styles.actions}>
            {step > 0 ? (
              <button type="button" className={styles.back} onClick={back}>
                ← Back
              </button>
            ) : (
              <span />
            )}
            <div className={styles.actionsRight}>
              <span className={styles.enterHint} aria-hidden="true">
                Press <kbd>Enter ↵</kbd>
              </span>
              {current.id === "review" ? (
                // Distinct keys: if React reused the Continue button's element and
                // flipped its type to "submit" mid-click, the click that opens
                // the review would also send the brief.
                <Button key="send" type="submit" size="lg" arrow magnetic disabled={outcome.kind === "sending"}>
                  {outcome.kind === "sending" ? "Sending…" : outcome.kind === "failed" ? "Try again" : "Send brief"}
                </Button>
              ) : (
                <Button key="next" type="button" size="lg" arrow onClick={next}>
                  {current.id === "detail" && !detailSummary(a.details) ? "Skip" : "Continue"}
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function NeedOption({ id, label, on, letter, onToggle }: { id: string; label: string; on: boolean; letter: string; onToggle: () => void }) {
  return (
    <label className={styles.option} data-on={on || undefined} data-need={id}>
      <input type="checkbox" checked={on} onChange={onToggle} />
      <span className={styles.key} aria-hidden="true">
        {letter}
      </span>
      <span className={styles.optLabel}>{label}</span>
      <span className={styles.check} aria-hidden="true" />
    </label>
  );
}
