"use client";

import { useState, useTransition } from "react";
import { deleteFile } from "@/app/portal/actions";
import { PButton } from "../ui";
import s from "./files.module.css";

/** Delete one of your own uploads (soft delete; the studio keeps the audit record). */
export function DeleteFile({ id, name }: { id: string; name: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className={s.row}>
      <PButton
        size="sm"
        variant="ghost"
        icon="x"
        pending={pending}
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`Delete ${name}? The studio keeps a record that it was deleted.`)) return;
          start(async () => {
            setError(null);
            const r = await deleteFile(id);
            if (!r.ok) setError(r.error);
          });
        }}
      >
        Delete<span className="sr-only"> {name}</span>
      </PButton>
      {error && (
        <span className={s.hint} data-error="" role="alert">
          {error}
        </span>
      )}
    </span>
  );
}
