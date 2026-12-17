"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { brand } from "@/config/brand";
import { BLUEPRINT_KEY, type BlueprintHandoff } from "@/content/intake";
import type { PillarId } from "@/content/pillars";
import s from "./consultant.module.css";

/*
 * The solutions consultant conversation. The transcript lives only in this
 * tab (sessionStorage); each request carries the conversation so far
 * (bounded by the server's limits) and the server keeps nothing. Continuing to the project brief carries a summary
 * (never the transcript) into the normal intake, where the visitor reviews
 * everything before it is sent. Nothing here books, sends or quotes.
 */

type Turn = { role: "visitor" | "consultant"; text: string };
type Rec = { slug: string; name: string; reason: string; href: string; demo?: { href: string; title: string }; engagement: string };
type Reply = { text: string; recommendations: Rec[]; ask: string | null; ready: boolean; suggestions: string[]; summary: string | null; need: string; slots: { systems: string[]; timeline?: string; budget?: string; role?: string; challenge?: string } };
type State = { turns: Turn[]; last: Reply | null; mode: string };

const STORE = "studio:consultant";
const PILLAR_OF: Record<string, PillarId> = {
  "web-app-development": "build",
  "frontend-development": "build",
  "backend-development": "build",
  "web-design": "build",
  "ai-automation": "automate",
  "ai-agent-development": "automate",
  "workflow-automation": "automate",
  "custom-ai-development": "automate",
};

function load(): State | null {
  try {
    const raw = sessionStorage.getItem(STORE);
    if (!raw) return null;
    const v = JSON.parse(raw) as State;
    return Array.isArray(v.turns) ? v : null;
  } catch {
    return null;
  }
}
function save(v: State | null) {
  try {
    if (v) sessionStorage.setItem(STORE, JSON.stringify(v));
    else sessionStorage.removeItem(STORE);
  } catch {}
}

/** Optional opening turn, rendered on the server so the first frame is complete (used by /intelligence). */
export type ConsultantOpening = { text: string; suggestions: string[] };

function openingState(o: ConsultantOpening): State {
  return {
    turns: [{ role: "consultant", text: o.text }],
    last: { text: o.text, recommendations: [], ask: null, ready: false, suggestions: o.suggestions, summary: null, need: "unsure", slots: { systems: [] } },
    mode: "rules",
  };
}

export function ConsultantChat({ variant, initialPrompt, onClose, opening }: { variant: "panel" | "page"; initialPrompt?: string; onClose?: () => void; opening?: ConsultantOpening }) {
  const page = usePathname() ?? "/";
  const router = useRouter();
  const [state, setState] = useState<State>(() => (opening ? openingState(opening) : { turns: [], last: null, mode: "rules" }));
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hp, setHp] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const started = useRef(false);
  const titleId = useId();

  const ask = useCallback(
    async (turns: Turn[]) => {
      setBusy(true);
      setError(null);
      try {
        const res = await fetch("/api/consultant", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ turns, page, _hp: hp }),
        });
        const data = (await res.json().catch(() => null)) as { ok: boolean; reply?: Reply; mode?: string; error?: string } | null;
        if (!res.ok || !data?.ok || !data.reply) {
          setError(data?.error === "rate_limited" ? "That's a lot of questions in a short time. Please wait a few minutes, or continue to the project brief." : "The consultant couldn't answer just now. You can still continue to the project brief.");
          return;
        }
        const next: State = { turns: [...turns, { role: "consultant", text: data.reply.text }], last: data.reply, mode: data.mode ?? "rules" };
        setState(next);
        save(next);
      } catch {
        setError("You appear to be offline. Your conversation is kept on this device.");
      } finally {
        setBusy(false);
      }
    },
    [page, hp],
  );

  // Restore or open the conversation.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const prev = load();
    if (prev?.turns.length) {
      setState(prev);
      if (initialPrompt) void ask([...prev.turns, { role: "visitor", text: initialPrompt }]);
      return;
    }
    if (opening) {
      if (initialPrompt) void ask([...openingState(opening).turns, { role: "visitor", text: initialPrompt }]);
      return;
    }
    void ask(initialPrompt ? [{ role: "visitor", text: initialPrompt }] : []);
  }, [ask, initialPrompt, opening]);

  // Bring the newest turn to the top of the conversation area (not the page):
  // a long reply plus its recommendations should read from its first line.
  useEffect(() => {
    const box = body.current;
    const li = list.current?.lastElementChild as HTMLElement | null | undefined;
    if (!box || !li) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = box.scrollTop + li.getBoundingClientRect().top - box.getBoundingClientRect().top - 12;
    box.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  }, [state.turns.length, busy]);

  const send = (text: string) => {
    const t = text.trim().slice(0, 800);
    if (!t || busy) return;
    if (t === "Continue to the project brief") return handoff();
    setDraft("");
    const turns: Turn[] = [...state.turns, { role: "visitor", text: t }];
    setState((v) => ({ ...v, turns }));
    void ask(turns);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(draft);
    }
  };

  const restart = () => {
    save(null);
    if (opening) {
      setState(openingState(opening));
    } else {
      setState({ turns: [], last: null, mode: "rules" });
      void ask([]);
    }
    input.current?.focus();
  };

  function handoff() {
    const r = state.last;
    const recs = r?.recommendations ?? [];
    const slots = r?.slots ?? { systems: [] };
    const bp: BlueprintHandoff = {
      v: 1,
      objectives: slots.challenge ? [slots.challenge.slice(0, 80)] : [],
      objectiveNote: (r?.summary ?? slots.challenge ?? "").slice(0, 300),
      teams: [],
      systems: (slots.systems ?? []).slice(0, 30),
      constraints: [slots.budget ? `Budget: ${slots.budget}` : null, slots.role ? `Role: ${slots.role}` : null].filter((x): x is string => Boolean(x)).map((x) => x.slice(0, 80)),
      timing: (slots.timeline ?? "").slice(0, 40),
      pillars: Array.from(new Set(recs.map((x) => PILLAR_OF[x.slug] ?? "grow"))) as PillarId[],
      components: recs.map((x) => x.name.slice(0, 100)),
      guardrails: [],
      questions: [],
      flows: [],
      source: "rules",
      origin: "consultant",
    };
    try {
      if (bp.components.length || bp.pillars.length) sessionStorage.setItem(BLUEPRINT_KEY, JSON.stringify(bp));
    } catch {}
    const q = new URLSearchParams({ from: "consultant", ...(r?.need ? { need: r.need } : {}), ...(recs[0] ? { service: recs[0].slug } : {}) });
    onClose?.();
    router.push(`/start?${q}`);
  }

  const last = state.last;
  const visitorTurns = state.turns.filter((t) => t.role === "visitor").length;

  // The summary card already carries the hand-off button; don't repeat it as a chip.
  const chips = (last?.suggestions ?? []).filter((x) => !(last?.ready && last.summary && x === "Continue to the project brief"));
  const starters = variant === "page" && visitorTurns === 0 && chips.length > 0 && !busy;

  return (
    <div className={s.chat} data-variant={variant} aria-labelledby={titleId} role={variant === "panel" ? undefined : "region"}>
      <header className={s.head}>
        <span className={s.orb} aria-hidden="true" />
        <div className={s.headText}>
          <h2 id={titleId}>{brand.name} Intelligence</h2>
          {variant !== "page" && <p>Solutions consultant · {state.mode === "ai" ? "AI-assisted" : state.mode === "test" ? "test provider" : "guided"}</p>}
        </div>
        {visitorTurns > 0 && (
          <button type="button" className={s.ghost} onClick={restart}>
            Start over
          </button>
        )}
        {onClose && (
          <button type="button" className={s.close} onClick={onClose} aria-label="Close the consultant">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        )}
      </header>

      <div className={s.body} ref={body}>
      <ol className={s.thread} ref={list} aria-live="polite" aria-relevant="additions" aria-label="Conversation">
        {state.turns.map((t, i) => (
          <li key={i} className={s.turn} data-role={t.role}>
            <span className={s.who}>{t.role === "visitor" ? "You" : "Consultant"}</span>
            <p>{t.text}</p>
          </li>
        ))}
        {busy && (
          <li className={s.turn} data-role="consultant" aria-label="The consultant is replying">
            <span className={s.who}>Consultant</span>
            <span className={s.typing} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </li>
        )}
      </ol>

      {/* The dedicated page opens on the common starting points, set out in the conversation. */}
      {starters && (
        <div className={s.starters} role="group" aria-label="Suggested replies">
          {chips.map((x) => (
            <button key={x} type="button" onClick={() => send(x)}>
              {x}
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
              </svg>
            </button>
          ))}
        </div>
      )}

      {last && last.recommendations.length > 0 && !busy && (
        <section className={s.recs} aria-label="Recommended starting points">
          {last.recommendations.map((r) => (
            <article key={r.slug} className={s.rec}>
              <h3>
                <Link href={r.href} onClick={variant === "panel" ? onClose : undefined}>
                  {r.name}
                </Link>
              </h3>
              <p>{r.reason}</p>
              <div className={s.recFoot}>
                <span>{r.engagement}</span>
                {r.demo && (
                  <Link href={r.demo.href} onClick={variant === "panel" ? onClose : undefined}>
                    See it work →
                  </Link>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {last?.ready && last.summary && !busy && (
        <section className={s.summary} aria-label="Your brief so far">
          <h3>Your brief so far</h3>
          <pre>{last.summary}</pre>
          <div className={s.actions}>
            <button type="button" className={s.primary} onClick={handoff}>
              Continue to the project brief
            </button>
            <Link href="/architect" className={s.secondary} onClick={variant === "panel" ? onClose : undefined}>
              Plan it with the Project Architect
            </Link>
          </div>
          <p className={s.fine}>The summary carries into the brief; you review and edit everything before it is sent. Someone senior replies personally.</p>
        </section>
      )}
      </div>

      {error && (
        <p className={s.error} role="alert">
          {error}
        </p>
      )}

      {chips.length > 0 && !busy && !starters && (
        <div className={s.chips} role="group" aria-label="Suggested replies">
          {chips.map((x) => (
            <button key={x} type="button" onClick={() => send(x)}>
              {x}
            </button>
          ))}
        </div>
      )}

      <form className={s.form} onSubmit={onSubmit}>
        <label className={s.sr} htmlFor={`${titleId}-input`}>
          Your message
        </label>
        <textarea
          id={`${titleId}-input`}
          ref={input}
          rows={2}
          maxLength={800}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          placeholder="Describe your business and what you'd like to change…"
          autoFocus={variant === "panel"}
        />
        <input className={s.hp} tabIndex={-1} autoComplete="off" aria-hidden="true" name="website_url" value={hp} onChange={(e) => setHp(e.target.value)} />
        <button type="submit" className={s.send} disabled={busy || !draft.trim()} aria-label="Send">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
          </svg>
        </button>
      </form>
      <p className={s.disclaimer}>Answers come from our published services. No prices or commitments are made here, and nothing is sent until you submit a brief. This conversation stays on your device.</p>
    </div>
  );
}
