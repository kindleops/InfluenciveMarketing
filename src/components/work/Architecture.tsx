import type { WorkArchitecture } from "@/content/work";
import s from "./Architecture.module.css";

/**
 * The drawn architecture of a product: an optional left-to-right flow, the
 * layers from top to bottom, and the rules and counted facts beside them.
 * Lists all the way down, so it reads in order without the drawing.
 */
export function Architecture({ arch }: { arch: WorkArchitecture }) {
  const aside = !!(arch.rules?.items.length || arch.facts?.length);
  return (
    <div className={s.arch} data-aside={aside || undefined}>
      <div>
        <h3 className={s.title}>{arch.title}</h3>
        {arch.flow && (
          <>
            <ol className={s.flow} aria-label="Flow">
              {arch.flow.map((f) => (
                <li key={f}>
                  <span>{f}</span>
                </li>
              ))}
            </ol>
            {arch.flowNote && <p className={s.flowNote}>{arch.flowNote}</p>}
          </>
        )}
        <ol className={s.layers} aria-label="Layers, top to bottom">
          {arch.layers.map((l) => (
            <li key={l.name} className={s.layer}>
              <p className={s.layerName}>{l.name}</p>
              <ul className={s.nodes}>
                {l.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      {aside && (
        <div className={s.aside}>
          {arch.rules && arch.rules.items.length > 0 && (
            <div className={s.box}>
              <p className={s.boxTitle}>{arch.rules.title}</p>
              <ul className={s.list}>
                {arch.rules.items.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}
          {arch.facts && arch.facts.length > 0 && (
            <div className={s.box}>
              <p className={s.boxTitle}>Counted in the source</p>
              <ul className={`${s.list} ${s.facts}`}>
                {arch.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
