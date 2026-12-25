"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { brand } from "@/config/brand";
import { BLUEPRINT_KEY, type BlueprintHandoff } from "@/content/intake";
import type { PillarId } from "@/content/pillars";
import { Arrow, Button } from "@/components/ui/Button";
import { getLenis } from "@/components/system/SmoothScroll";
import c from "@/components/optic/controls.module.css";
import s from "./consultant.module.css";

/*
 * The solutions consultant conversation. The transcript lives only in this
 * tab (sessionStorage); each request carries the conversation so far
 * (bounded by the server's limits) and the server keeps nothing. It is set as
 * type: two voices in one column, no bubbles. Continuing to the project brief carries a summary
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

export function ConsultantChat({ variant, initialPrompt, onClose }: { variant: "panel" | "page"; initialPrompt?: string; onClose?: () => void }) {
  const page = usePathname() ?? "/";
  const router = useRouter();
  const [state, setState] = useState<State>({ turns: [], last: null, mode: "rules" });
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hp, setHp] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const spoke = useRef(false);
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
    void ask(initialPrompt ? [{ role: "visitor", text: initialPrompt }] : []);
  }, [ask, initialPrompt]);

  // Bring what was just said to the top of what can be seen, so the reply
  // under it reads from its first line. In the drawer the
  // conversation scrolls; on its own page the page does, and only once the
  // visitor has written something.
  useEffect(() => {
    const box = body.current;
    const said = list.current?.querySelectorAll<HTMLElement>("[data-role='visitor']");
    const li = said?.[said.length - 1];
    if (!box || !li) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (variant === "page") {
      if (!spoke.current) return;
      const top = Math.max(0, window.scrollY + li.getBoundingClientRect().top - 72);
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(top, { duration: 0.9 });
      else window.scrollTo({ top, behavior });
      return;
    }
    const top = box.scrollTop + li.getBoundingClientRect().top - box.getBoundingClientRect().top + 8;
    box.scrollTo({ top: Math.max(0, top), behavior });
  }, [state.turns.length, busy, variant]);

  // In the drawer the cursor waits in the field, except where that would
  // throw up a keyboard over the first words.
  useEffect(() => {
    if (variant !== "panel") return;
    if (window.matchMedia("(hover: hover)").matches) input.current?.focus({ preventScroll: true });
    else root.current?.closest<HTMLElement>("[role='dialog']")?.focus({ preventScroll: true });
  }, [variant]);

  const send = (text: string) => {
    const t = text.trim().slice(0, 800);
    if (!t || busy) return;
    if (t === "Continue to the project brief") return handoff();
    setDraft("");
    spoke.current = true;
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
    spoke.current = false;
    setState({ turns: [], last: null, mode: "rules" });
    void ask([]);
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

  // The brief so far already carries the way to the project brief; it is not offered twice.
  const chips = (last?.suggestions ?? []).filter((x) => !(last?.ready && last.summary && x === "Continue to the project brief"));
  const leave = variant === "panel" ? onClose : undefined;

  return (
    <div ref={root} className={s.chat} data-variant={variant} data-spoken={visitorTurns > 0 || undefined} aria-labelledby={titleId} role={variant === "panel" ? undefined : "region"}>
      <header className={s.head}>
        <div>
          <h2 id={titleId}>{brand.name} Intelligence</h2>
          <p>Automated solutions consultant, {state.mode === "ai" ? "AI-assisted" : state.mode === "test" ? "test provider" : "guided answers"}</p>
        </div>
        {onClose && (
          <button type="button" className={s.close} onClick={onClose} aria-label="Close the consultant">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="m1.5 1.5 11 11m0-11-11 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </header>

      <div className={s.body} ref={body}>
        <p className={s.terms}>Answers come from our published services. No prices or commitments are made here. Your messages go to our server, and to an AI provider when AI replies are on, to write each answer.</p>
        <ol className={s.thread} ref={list} role="list" aria-live="polite" aria-relevant="additions" aria-label="Conversation">
          {state.turns.map((t, i) => (
            <li key={i} className={s.turn} data-role={t.role}>
              <span className="sr-only">{t.role === "visitor" ? "You" : "Consultant"}</span>
              <p>{t.text}</p>
            </li>
          ))}
          {busy && (
            <li className={s.turn} data-role="consultant" aria-label="The consultant is replying">
              <span className={s.writing} aria-hidden="true" />
            </li>
          )}
        </ol>

        {last && last.recommendations.length > 0 && !busy && (
          <section className={s.recs} aria-label="Recommended starting points">
            {last.recommendations.map((r) => (
              <article key={r.slug} className={s.rec}>
                <h3>
                  <Link href={r.href} onClick={leave}>
                    {r.name}
                  </Link>
                </h3>
                <p>{r.reason}</p>
                <p className={s.recFoot}>
                  {r.engagement}
                  {r.demo && (
                    <Link href={r.demo.href} onClick={leave}>
                      See it work
                    </Link>
                  )}
                </p>
              </article>
            ))}
          </section>
        )}

        {last?.ready && last.summary && !busy && (
          <section className={s.summary} aria-label="Your brief so far">
            <h3>Your brief so far</h3>
            <pre>{last.summary}</pre>
            <div className={s.actions}>
              <Button onClick={handoff} arrow>
                Continue to the project brief
              </Button>
              <Link href="/architect" onClick={leave}>
                Plan it with the Project Architect
              </Link>
            </div>
            <p>The summary carries into the brief; you review and edit everything before it is sent. A person replies.</p>
          </section>
        )}

        {chips.length > 0 && !busy && (
          <div className={s.replies} role="group" aria-label="Suggested replies">
            {chips.map((x) => (
              <button key={x} type="button" onClick={() => send(x)}>
                {x}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={s.foot}>
        {error && (
          <p className={s.error} role="alert">
            {error}
          </p>
        )}
        <form className={s.form} onSubmit={onSubmit}>
          <div className={`${c.field} ${s.field}`}>
            <label className="sr-only" htmlFor={`${titleId}-input`}>
              Your message
            </label>
            <textarea
              id={`${titleId}-input`}
              ref={input}
              rows={1}
              maxLength={800}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKey}
              placeholder={visitorTurns > 0 ? "Write a reply" : "What would you like to change?"}
            />
          </div>
          <input className={s.hp} tabIndex={-1} autoComplete="off" aria-hidden="true" name="website_url" value={hp} onChange={(e) => setHp(e.target.value)} />
          <button type="submit" className={s.send} disabled={busy || !draft.trim()} aria-label="Send">
            <Arrow />
          </button>
        </form>
        <div className={s.base}>
          <p>No brief is sent until you submit it.</p>
          {visitorTurns > 0 && (
            <button type="button" className={s.again} onClick={restart}>
              Start over
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
