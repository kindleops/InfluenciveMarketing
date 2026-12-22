"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import env from "../../material/environments.module.css";
import { Bench } from "./Bench";
import { Month } from "./Month";
import { allowed, SLOTS, type Plan } from "./model";
import { Cross, Ring, src } from "./parts";
import { TAKES, type Frames, type Job, type Shoot, type Take } from "./types";
import s from "./social.module.css";

type Pick = { setup: string; take: Take };

/** The light table (the whole sheet, or one frame picked up from it) and the month it fills. */
export function Day({ shoot, frames, plan: first, head }: { shoot: Shoot; frames: Frames; plan: Plan; head: ReactNode }) {
  const [plan, setPlan] = useState<Plan>(first);
  const [picked, setPicked] = useState<Pick | null>(null);
  const [fresh, setFresh] = useState<number | null>(null);
  const table = useRef<HTMLDivElement>(null);
  const from = useRef<DOMRect | null>(null);
  const back = useRef<string | null>(null);
  const hand = useRef<0 | 1 | null>(null);

  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const pick = useCallback((setup: string, take: Take) => {
    const el = table.current?.querySelector(`[data-frame="${setup}-${take}"]`);
    from.current = el?.getBoundingClientRect() ?? null;
    back.current = setup;
    setPicked({ setup, take });
  }, []);

  // Marks the table as answering, for the specs.
  useEffect(() => {
    if (table.current) table.current.dataset.live = "";
  }, []);

  // The picked frame travels from its place on the sheet to the middle of the table.
  const open = !!picked;
  useEffect(() => {
    const t = table.current;
    if (!t) return;
    if (!open) {
      if (back.current) t.querySelector<HTMLButtonElement>(`[data-setup="${back.current}"]`)?.focus({ preventScroll: true });
      back.current = null;
      return;
    }
    // The heading above has done its work: the bench takes the screen, so nothing it decides is under the fold.
    const top = t.getBoundingClientRect().top;
    if (top < 0 || top > 80) t.scrollIntoView({ block: "start", behavior: "instant" });
    t.querySelector<HTMLElement>("[data-bench-title]")?.focus({ preventScroll: true });
    const gate = t.querySelector<HTMLElement>("[data-gate]");
    const a = from.current;
    if (!gate || !a || still()) return;
    const b = gate.getBoundingClientRect();
    gate.animate([{ transform: `translate(${a.left - b.left}px, ${Math.max(-400, Math.min(400, a.top - b.top))}px) scale(${a.width / b.width})` }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(0.2, 0.7, 0.1, 1)" });
  }, [open]);

  // Stepping from one setup to the next keeps the keyboard on the button that did it.
  const at = picked?.setup;
  useEffect(() => {
    if (at && hand.current != null) table.current?.querySelector<HTMLButtonElement>(`[data-step="${hand.current}"]`)?.focus({ preventScroll: true });
    hand.current = null;
  }, [at]);

  const leads = useMemo(() => new Set(Object.values(plan)), [plan]);

  const put = useCallback(
    (setup: string, job: Job) => {
      const fits = SLOTS.map((x, i) => i).filter((i) => SLOTS[i]!.job === job && allowed(shoot, plan, i, setup) === "yes");
      const slot = fits.find((i) => !plan[i]) ?? fits[0];
      if (slot == null) return;
      setPlan({ ...plan, [slot]: setup });
      setFresh(slot);
    },
    [plan, shoot],
  );
  const take = useCallback((slot: number) => setPlan((p) => Object.fromEntries(Object.entries(p).filter(([i]) => Number(i) !== slot))), []);
  const fill = useCallback((slot: number, setup: string) => {
    setPlan((p) => ({ ...p, [slot]: setup }));
    setFresh(slot);
  }, []);

  return (
    <>
      <div className={`${env.dusk} ${s.open}`}>
        <div className={s.wrap}>{head}</div>
      </div>
      <div className={`${env.porcelain} ${s.table}`} ref={table} data-open={open || undefined}>
        {picked ? (
          <Bench
            key={picked.setup}
            shoot={shoot}
            frames={frames}
            setup={picked.setup}
            first={picked.take}
            plan={plan}
            onBack={() => setPicked(null)}
            onPick={(k, step) => {
              from.current = null;
              hand.current = step ?? null;
              back.current = k;
              setPicked({ setup: k, take: shoot.setups.find((x) => x.key === k)!.cover });
            }}
            onPut={put}
            onTake={take}
          />
        ) : (
          <div className={s.sheet}>
            <p className={s.legend}>
              <span>
                <i data-mark="ring">
                  <Ring />
                </i>
                in the month
              </span>
              <span>
                <i data-mark="cross">
                  <Cross />
                </i>
                no job
              </span>
              <span data-js="">Pick up any frame.</span>
            </p>
            <ol className={s.strips} role="list">
              {shoot.setups.map((x, i) => {
                const idle = !Object.keys(x.posts).length;
                return (
                  <li key={x.key} className={s.half}>
                    <button
                      type="button"
                      data-setup={x.key}
                      aria-label={`${x.name}. Frames ${i * 3 + 1} to ${i * 3 + 3}${idle ? ", no job" : leads.has(x.key) ? ", in the month" : ""}`}
                      onClick={(e) => {
                        const f = (e.target as HTMLElement).closest<HTMLElement>("[data-take]");
                        pick(x.key, (f?.dataset.take as Take | undefined) ?? x.cover);
                      }}
                    >
                      <span className={s.edge} aria-hidden="true">
                        <b>{x.name}</b>
                      </span>
                      <span className={s.frames}>
                        {TAKES.map((t) => (
                          <span key={t} data-take={t} data-frame={`${x.key}-${t}`} className={s.frame}>
                            <img src={src(shoot.id, x.key, t, true)} alt="" width={420} height={280} loading="lazy" decoding="async" />
                            {t === x.cover && !idle && leads.has(x.key) && <Ring />}
                            {t === x.cover && idle && <Cross />}
                          </span>
                        ))}
                      </span>
                      <span className={s.nums} aria-hidden="true">
                        {TAKES.map((t, j) => (
                          <span key={t}>{i * 3 + j + 1}</span>
                        ))}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
      <Month shoot={shoot} frames={frames} plan={plan} fresh={fresh} onFill={fill} onTake={take} />
    </>
  );
}
