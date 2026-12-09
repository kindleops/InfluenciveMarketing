"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PButton } from "../ui";
import s from "./files.module.css";

const ACCEPT = ".pdf,.png,.jpg,.jpeg,.gif,.webp,.svg,.txt,.csv,.md,.markdown,.docx,.xlsx,.pptx,.zip,.fig,.sketch";

/**
 * Upload one file through the authorized upload route, with real progress
 * (XMLHttpRequest upload events). Deliberately not a <form>: it sits next to
 * other forms (onboarding answers) without changing what they submit.
 * The server re-checks everything; this only gives early, honest feedback.
 */
export function Uploader({
  maxBytes,
  extensions,
  onboardingItemId,
  projectId,
  category,
  categories,
  label = "Upload a file",
  compact,
  /** Staff only: the client company. */
  companyId,
  /** Staff only: offer an internal-only option. */
  allowInternal,
}: {
  maxBytes: number;
  /** Allowed extensions (without dots). Client uploads pass the launch-safe list from the server. */
  extensions?: string[];
  onboardingItemId?: string;
  projectId?: string;
  category?: string;
  categories?: { value: string; label: string }[];
  label?: string;
  compact?: boolean;
  companyId?: string;
  allowInternal?: boolean;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const fieldId = useId();
  const catId = useId();
  const visId = useId();
  const hintId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [cat, setCat] = useState(category ?? categories?.[0]?.value ?? "");
  const [visibility, setVisibility] = useState("shared");
  const [progress, setProgress] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ text: string; tone?: "error" | "ok" } | null>(null);
  const mb = Math.round(maxBytes / 1048576);

  const pick = (f: File | null) => {
    setMsg(null);
    setFile(f);
    if (f && f.size > maxBytes) setMsg({ text: `${f.name} is larger than ${mb} MB. Share a link to it in a message instead.`, tone: "error" });
  };

  const send = () => {
    if (!file || file.size > maxBytes || progress !== null) return;
    const body = new FormData();
    body.set("file", file);
    if (onboardingItemId) body.set("onboardingItemId", onboardingItemId);
    if (projectId) body.set("projectId", projectId);
    if (cat) body.set("category", cat);
    if (companyId) body.set("companyId", companyId);
    if (allowInternal) body.set("visibility", visibility);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/files");
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onerror = () => {
      setProgress(null);
      setMsg({ text: "The upload was interrupted. Check your connection and try again.", tone: "error" });
    };
    xhr.onload = () => {
      setProgress(null);
      const r = (xhr.response ?? {}) as { ok?: boolean; error?: string; file?: { name: string; status: string } };
      if (xhr.status >= 200 && xhr.status < 300 && r.ok) {
        setMsg({
          text: r.file?.status === "quarantined" ? `${r.file.name} uploaded. It’s held for a safety review before anyone opens it.` : `${r.file?.name ?? "File"} uploaded.`,
          tone: "ok",
        });
        setFile(null);
        if (input.current) input.current.value = "";
        router.refresh();
      } else setMsg({ text: r.error ?? "The upload didn’t go through. Nothing was stored.", tone: "error" });
    };
    setMsg(null);
    setProgress(0);
    xhr.send(body);
  };

  const busy = progress !== null;
  return (
    <div className={s.uploader} data-compact={compact ? "" : undefined} role="group" aria-label={label}>
      <div className={s.pickRow}>
        <label className="sr-only" htmlFor={fieldId}>
          {label}
        </label>
        <input
          ref={input}
          id={fieldId}
          className={s.fileInput}
          type="file"
          accept={extensions ? extensions.map((e) => `.${e}`).join(",") : ACCEPT}
          disabled={busy}
          aria-describedby={hintId}
          onChange={(e) => pick(e.currentTarget.files?.[0] ?? null)}
        />
        {categories && categories.length > 1 && (
          <>
            <label className={s.label} htmlFor={catId}>
              Category
            </label>
            <select id={catId} className={s.select} value={cat} disabled={busy} onChange={(e) => setCat(e.target.value)}>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </>
        )}
        {allowInternal && (
          <>
            <label className={s.label} htmlFor={visId}>
              Visible to
            </label>
            <select id={visId} className={s.select} value={visibility} disabled={busy} onChange={(e) => setVisibility(e.target.value)}>
              <option value="shared">Client and studio</option>
              <option value="internal">Studio only</option>
            </select>
          </>
        )}
        <PButton size="sm" variant="secondary" icon="paperclip" onClick={send} disabled={!file || busy || file.size > maxBytes} pending={busy}>
          {busy ? "Uploading…" : "Upload"}
        </PButton>
      </div>
      {busy && <progress className={s.progress} max={100} value={progress ?? 0} aria-label={`Uploading ${file?.name ?? "file"}`} />}
      <p id={hintId} className={s.hint} data-error={msg?.tone === "error" ? "" : undefined} data-ok={msg?.tone === "ok" ? "" : undefined} aria-live="polite">
        {msg?.text ?? `${extensions && !extensions.includes("docx") ? "PDF, images (PNG, JPEG, GIF, WEBP), text or CSV" : "PDF, images, text, CSV, Office documents, ZIP, Figma or Sketch"} · up to ${mb} MB. Never upload passwords or keys.`}
      </p>
    </div>
  );
}
