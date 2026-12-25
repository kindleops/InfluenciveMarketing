"use client";

import Link from "next/link";
import { useEffect, useId, useState, type CSSProperties, type FormEvent } from "react";
import { Field, Segments } from "@/components/optic/controls";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Button } from "@/components/ui/Button";
import type { CheckEvent, LiveCheckResult } from "@/server/seo-live-check";
import type { AuditRead } from "@/server/audit";
import s from "./livecheck.module.css";

/*
 * "Check your own site": a form at a front desk. A real check runs through
 * /api/seo-check (the public, read-only audit): each of robots.txt, the
 * homepage and the sitemap is shown as it is read, then the findings by area
 * with their severity and evidence, what passed, and what a public read
 * cannot see. Nothing is invented: a figure the check did not observe is not
 * shown. The desk grows with the result (no scroll inside the page's scroll),
 * and the count of findings is the sum of the counts by severity, notes
 * included.
 *
 * When the check is off (SEO_LIVE_CHECK), or before the page knows, the desk
 * offers the check by way of /start instead. That is also what the server HTML
 * carries, so the section works without script. Before a check has run, it
 * says what each file tells us and what is looked for in each area
 * (src/server/audit-findings.ts), so it is worth reading as it stands.
 */

type Phase = "idle" | "running" | "done";
type Reads = Partial<Record<AuditRead["file"], AuditRead>>;
const FILES: { file: AuditRead["file"]; label: string; tells: string }[] = [
  { file: "robots", label: "robots.txt", tells: "What crawlers may open" },
  { file: "homepage", label: "Homepage", tells: "Titles, headings, links" },
  { file: "sitemap", label: "Sitemap", tells: "The pages you list" },
];
const AREAS: { area: string; looks: string }[] = [
  { area: "Sitemap and indexability", looks: "Rules, tags or a missing sitemap that keep pages out of search" },
  { area: "Metadata", looks: "The title, the description and the preview a shared link shows" },
  { area: "Structured data", looks: "What the page tells engines about the business, and whether it parses" },
  { area: "Mobile", looks: "Whether the page is set up to fit a phone" },
  { area: "Accessibility signals", looks: "Image descriptions, heading order, form labels, page language" },
];
const SEVERITY = { high: "High", medium: "Medium", low: "Low", info: "Note" } as const;
const ORDER = { high: 0, medium: 1, low: 2, info: 3 } as const;

export function LiveCheck({ start }: { start: string }) {
  const [live, setLive] = useState(false);
  const [url, setUrl] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [reads, setReads] = useState<Reads>({});
  const [result, setResult] = useState<LiveCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"findings" | "passed" | "unknown">("findings");
  const panel = useId();

  useEffect(() => {
    let gone = false;
    fetch("/api/seo-check", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { live?: boolean }) => !gone && setLive(j.live === true))
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, []);

  async function run(e: FormEvent) {
    e.preventDefault();
    if (phase === "running") return;
    setPhase("running");
    setReads({});
    setResult(null);
    setError(null);
    setView("findings");
    try {
      const res = await fetch("/api/seo-check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
      if (!res.ok || !res.body) {
        const j = (await res.json().catch(() => ({}))) as { message?: string };
        setError(j.message ?? "The check could not run.");
        setPhase("idle");
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const ev = JSON.parse(line) as CheckEvent;
          if (ev.type === "read") setReads((r) => ({ ...r, [ev.read.file]: ev.read }));
          else if (ev.type === "result") setResult(ev.result);
          else setError(ev.message);
        }
      }
      setPhase("done");
    } catch {
      setError("The check could not run. Try again in a moment.");
      setPhase("idle");
    }
  }

  const findings = [...(result?.findings ?? [])].sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);
  const areas = [...new Set(findings.map((f) => f.area))];
  const counts = { high: 0, medium: 0, low: 0, info: 0 };
  for (const f of findings) counts[f.severity]++;
  /** Nothing has been read: the rows say what each file is read for. */
  const fresh = phase === "idle" && Object.keys(reads).length === 0;

  return (
    <Room ground="porcelain" tight id="check" aria-labelledby="check-title">
      <div className={`${o.wrap} ${s.desk}`} data-live={live ? "" : undefined} data-phase={phase} data-testid="live-check">
        <h2 id="check-title" className={o.headline} aria-label="Check your own site.">
          Check your own site
        </h2>
        {live ? (
          <>
          <p className={`${o.lede} ${s.lead}`}>A real check reads your robots.txt, homepage and sitemap the way a search engine does, and says what it finds, area by area.</p>
          <form className={s.form} onSubmit={run} noValidate>
            <Field label="Website address" large bad={!!error}>
              {(id) => (
                <input
                  id={id}
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder="yourcompany.com"
                  value={url}
                  maxLength={300}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                />
              )}
            </Field>
            <Button type="submit" size="lg" disabled={phase === "running" || !url.trim()}>
              {phase === "running" ? "Checking" : "Run the check"}
            </Button>
          </form>
          </>
        ) : (
          <div className={s.offer}>
            <p>We read your robots.txt, homepage and sitemap and walk you through what we find.</p>
            <Button href={start} size="lg" arrow>
              Check your site
            </Button>
          </div>
        )}

        <div className={s.body}>
          <div className={s.side}>
            <ol className={s.reads} role="list" aria-label="What was read">
              {FILES.map(({ file, label, tells }) => {
                const r = reads[file];
                const state = r ? (r.ok ? "ok" : "miss") : phase === "running" ? "reading" : "idle";
                return (
                  <li key={file} className={s.read} data-state={state}>
                    <span className={s.readName}>{label}</span>
                    <span className={s.readValue}>{fresh ? tells : describe(file, r, result, phase)}</span>
                    {r && <span className={s.readMs}>{r.ms} ms</span>}
                  </li>
                );
              })}
              {fresh && <li className={s.unread}>Not read yet.{live && " Nothing you type is stored."}</li>}
              {result && (
                <li className={s.read}>
                  <span className={s.readName}>{result.site}</span>
                  <span className={s.readValue}>
                    Read {new Date(result.checkedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}. Nothing was stored.
                  </span>
                </li>
              )}
            </ol>
            <p className={o.small}>It only reads: nothing on your site changes. Rankings, traffic and AI citations need access we only get with you.</p>
          </div>

          <div className={s.out} aria-live="polite" aria-busy={phase === "running"}>
            {error && (
              <p className={s.error} role="alert">
                {error}
              </p>
            )}
            {!result && !error && (
              <>
                <h3 className={s.outHead}>{phase === "running" ? "Reading the site" : "What we look for"}</h3>
                <ul role="list" className={s.looks}>
                  {AREAS.map(({ area, looks }, i) => (
                    <li key={area} style={{ "--i": i } as CSSProperties}>
                      <span className={s.look}>{area}</span>
                      <span>{looks}</span>
                    </li>
                  ))}
                </ul>
                <p className={o.small}>Every finding comes with its severity and the evidence for it, next to what passed and what a public read cannot see.</p>
              </>
            )}
            {result && (
              <>
                <div className={s.tally}>
                  <Segments
                    label="Results"
                    tabs={`${panel}-r`}
                    value={view}
                    onChange={setView}
                    options={[
                      { key: "findings", label: `Findings ${findings.length}` },
                      { key: "passed", label: `Passed ${result.passed.length}` },
                      { key: "unknown", label: `Unknown ${result.unknown.length}` },
                    ]}
                  />
                  <p className={s.counts}>
                    {(["high", "medium", "low", "info"] as const)
                      .filter((k) => k !== "info" || counts.info > 0)
                      .map((k) => (
                        <span key={k} data-sev={counts[k] > 0 ? k : undefined}>
                          {counts[k]} {k === "info" ? (counts.info === 1 ? "note" : "notes") : SEVERITY[k].toLowerCase()}
                        </span>
                      ))}
                  </p>
                </div>
                {result.blocked && <p className={s.blocked}>{result.blocked}</p>}
                <div role="tabpanel" id={`${panel}-r-findings`} aria-labelledby={`${panel}-r-findings-tab`} hidden={view !== "findings"}>
                  {findings.length ? (
                    areas.map((a) => (
                      <section key={a} className={s.area} aria-label={a}>
                        <h4 className={s.areaHead}>{a}</h4>
                        <ul role="list">
                          {findings
                            .filter((f) => f.area === a)
                            .map((f) => (
                              <li key={f.id} className={s.finding}>
                                <span className={s.sev} data-sev={f.severity}>
                                  {SEVERITY[f.severity]}
                                </span>
                                <div>
                                  <p className={s.fTitle}>{f.title}</p>
                                  <code className={s.fEvidence}>{f.evidence}</code>
                                  <p className={s.fAction}>{f.action}</p>
                                </div>
                              </li>
                            ))}
                        </ul>
                      </section>
                    ))
                  ) : (
                    <p className={s.blocked}>Nothing to flag on what a public read can see.</p>
                  )}
                </div>
                <div role="tabpanel" id={`${panel}-r-passed`} aria-labelledby={`${panel}-r-passed-tab`} hidden={view !== "passed"}>
                  <ul role="list" className={s.list}>
                  {result.passed.map((p) => (
                    <li key={`${p.area}-${p.check}`}>
                      <span>{p.check}</span>
                      <span className={s.listNote}>
                        {p.area} · {p.evidence}
                      </span>
                    </li>
                  ))}
                  </ul>
                </div>
                <div role="tabpanel" id={`${panel}-r-unknown`} aria-labelledby={`${panel}-r-unknown-tab`} hidden={view !== "unknown"}>
                  <ul role="list" className={s.list}>
                    {result.unknown.map((u) => (
                      <li key={u}>{u}</li>
                    ))}
                  </ul>
                  <p className={s.next}>
                    <Link href={start} className={o.link}>
                      Go through it with us
                    </Link>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Room>
  );
}

function describe(file: AuditRead["file"], r: AuditRead | undefined, result: LiveCheckResult | null, phase: Phase): string {
  if (!r) return phase === "running" ? "Reading" : "Not read";
  if (r.file === "robots") {
    if (!r.ok) return r.status ? `Not found (${r.status})` : "Not found";
    if (result && !result.read.robots.allowsCrawling) return "Found · blocks all crawlers";
    return result ? `Found · allows crawling${result.read.robots.sitemapsDeclared ? " · declares a sitemap" : ""}` : "Found";
  }
  if (r.file === "homepage") return `${r.status ?? "No answer"}${r.ok ? " OK" : ""} · ${r.bytes < 1024 ? "under 1" : Math.round(r.bytes / 1024)} KB${result?.read.homepage?.https === false ? " · not HTTPS" : ""}`;
  if (r.ok && r.kind === "index") return `Sitemap index · ${r.sitemaps ?? 0} sitemap${r.sitemaps === 1 ? "" : "s"}`;
  if (r.ok) return `Found · ${r.urls ?? 0} URL${r.urls === 1 ? "" : "s"} listed`;
  const declared = result?.read.sitemap.declared;
  if (r.status == null || (r.status !== 404 && r.status !== 410)) return `Couldn't be read${r.status ? ` (${r.status})` : ""}`;
  return declared ? `Declared, not found (${r.status})` : "Not found";
}
