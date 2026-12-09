import Link from "next/link";
import type { Qualification } from "@/server/qualification";
import { Notice, Prov, Table } from "@/components/workspace/ui";
import { stamp } from "@/components/workspace/format";
import s from "./crm.module.css";

export function isQualification(v: unknown): v is Qualification {
  return Boolean(v && typeof v === "object" && (v as { method?: unknown }).method === "rules-v1" && Array.isArray((v as { facts?: unknown }).facts));
}

/**
 * The latest qualification, with every statement's provenance visible. This
 * is rules-based analysis of what the prospect supplied, not a model's
 * opinion, and the screen says so.
 */
export function QualificationView({ q, version, createdAt }: { q: Qualification; version: number; createdAt: string }) {
  return (
    <div className={s.stack}>
      <div className={s.row}>
        <span className={s.method}>rules-v1 — no AI model</span>
        <span className={s.sub}>
          Version {version} · {stamp(createdAt)}
        </span>
      </div>
      <Notice title="How to read this">
        Deterministic rules applied to what the prospect supplied and, when present, a public audit. Nothing is guessed about revenue, budget or decision makers. Each line says where it came from.
      </Notice>

      <div>
        <h3 className={s.h3}>Summary</h3>
        <p className={s.p}>{q.summary}</p>
      </div>

      <dl className={s.levels}>
        <div className={s.level}>
          <dt>Fit (inference)</dt>
          <dd>{q.fit.level}</dd>
        </div>
        <div className={s.level}>
          <dt>Readiness (inference)</dt>
          <dd>{q.readiness.level}</dd>
        </div>
        <div className={s.level}>
          <dt>Complexity (inference)</dt>
          <dd>{q.scope.complexity}</dd>
        </div>
      </dl>

      <div>
        <h3 className={s.h3}>Recommended next action</h3>
        <p className={s.p}>
          <b>{q.nextAction.action}.</b> {q.nextAction.reason}
        </p>
      </div>

      <div>
        <h3 className={s.h3}>Facts</h3>
        <Table head={["Fact", "Value", "Source", "Evidence"]} rows={q.facts.map((f) => [f.label, f.value, <Prov key="p" p={f.provenance} />, <span key="e" className={s.muted}>{f.evidence}</span>])} />
      </div>

      {q.edits && q.edits.length > 0 && (
        <div>
          <h3 className={s.h3}>Corrected by people</h3>
          <ul className={s.ul}>
            {q.edits.map((e, i) => (
              <li key={i}>
                {e.label}
                {e.previous ? ` (was “${e.previous.value}”, ${e.previous.provenance})` : " (added)"}
                <small>
                  {e.by} · {stamp(e.at)}
                  {e.note ? ` · ${e.note}` : ""}
                </small>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className={s.h3}>Requirements</h3>
        <ul className={s.ul}>
          {q.requirements.map((r, i) => (
            <li key={i}>
              {r.text} <Prov p={r.provenance} />
              <small>{r.evidence}</small>
            </li>
          ))}
        </ul>
      </div>

      {q.missing.length > 0 && (
        <div>
          <h3 className={s.h3}>Missing information</h3>
          <ul className={s.ul}>
            {q.missing.map((m, i) => (
              <li key={i}>
                {m.item}
                <small>{m.why}</small>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className={s.h3}>Discovery questions</h3>
        <ol className={s.ul}>
          {q.questions.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ol>
      </div>

      <div>
        <h3 className={s.h3}>Suggested services</h3>
        {q.services.length ? (
          <ul className={s.ul}>
            {q.services.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className={s.link}>
                  {x.label}
                </Link>{" "}
                <span className={s.muted}>({x.pillar})</span>
                <small>{x.reason}</small>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.p}>No service matched the needs selected. Discovery decides.</p>
        )}
      </div>

      {q.approach?.length > 0 && (
        <div>
          <h3 className={s.h3}>Suggested approach</h3>
          <ol className={s.ul}>
            {q.approach.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ol>
        </div>
      )}

      <div>
        <h3 className={s.h3}>Scope and complexity</h3>
        <p className={s.p}>
          Stated range: {q.scope.band} <Prov p="provided" /> · Complexity: {q.scope.complexity} <Prov p="inferred" />
        </p>
        <ul className={s.ul}>
          {q.scope.reasoning.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className={s.h3}>Readiness: {q.readiness.level}</h3>
        <ul className={s.ul}>
          {q.readiness.reasons.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className={s.h3}>Fit: {q.fit.level}</h3>
        {q.fit.reasons.length ? (
          <ul className={s.ul}>
            {q.fit.reasons.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        ) : (
          <p className={s.p}>No specific reasons recorded.</p>
        )}
      </div>

      <div>
        <h3 className={s.h3}>Risks</h3>
        {q.risks.length ? (
          <ul className={s.ul}>
            {q.risks.map((r, i) => (
              <li key={i}>
                {r.risk}
                <small>Evidence: {r.evidence}</small>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.p}>No risks identified by the rules. That is not the same as no risk.</p>
        )}
      </div>
    </div>
  );
}
