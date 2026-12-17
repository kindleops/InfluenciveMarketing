"use client";

import { useState } from "react";
import l from "../lower.module.css";
import s from "./feature.module.css";

/*
 * "What you own at handover": the repository as it is handed over, opened
 * in an editor. Choose a file to read what it holds. The code, the tests,
 * the pipeline, the infrastructure and the notes that explain them are
 * all in your account from the first commit.
 */

type File = { path: string; depth: number; dir?: boolean; lines?: string[]; lang?: "md" | "yml" | "ts" | "sql" };

const TREE: File[] = [
  { path: ".github/workflows", depth: 0, dir: true },
  {
    path: "ci.yml",
    depth: 1,
    lang: "yml",
    lines: ["on: [pull_request]", "jobs:", "  check:", "    runs-on: ubuntu-latest", "    steps:", "      - run: pnpm lint && pnpm typecheck", "      - run: pnpm test", "      - run: pnpm e2e --browsers chromium,webkit", "  preview:", "    needs: check", "    runs-on: ubuntu-latest"],
  },
  { path: "docs", depth: 0, dir: true },
  {
    path: "runbook.md",
    depth: 1,
    lang: "md",
    lines: ["# Runbook", "", "## The carrier API is down", "Bookings queue and retry for 6 hours.", "Alert goes to #portal-ops after 15 minutes.", "", "## Roll back a release", "Promote the previous build from the dashboard.", "Migrations are additive; no down-migration needed."],
  },
  {
    path: "decisions/0007-queue.md",
    depth: 1,
    lang: "md",
    lines: ["# 7. Appointment requests go through a queue", "", "Status: accepted, Nov 2026", "", "Docks confirm by email within hours, not seconds.", "A queue lets the portal answer at once and", "confirm when the dock does."],
  },
  { path: "src", depth: 0, dir: true },
  {
    path: "app/shipments/page.tsx",
    depth: 1,
    lang: "ts",
    lines: ["export default async function Shipments() {", "  const rows = await shipments.readyThisWeek();", "  return <ShipmentTable rows={rows} />;", "}"],
  },
  { path: "db", depth: 0, dir: true },
  {
    path: "0042_add_appointments.sql",
    depth: 1,
    lang: "sql",
    lines: ["create table appointments (", "  id uuid primary key,", "  shipment_id uuid not null references shipments,", "  dock text not null,", "  slot tstzrange not null,", "  exclude using gist (dock with =, slot with &&)", ");"],
  },
  { path: "tests", depth: 0, dir: true },
  {
    path: "e2e/book-appointment.spec.ts",
    depth: 1,
    lang: "ts",
    lines: ["test(\"a full slot can't be booked twice\", async () => {", "  await bookSlot(\"dock-3\", THU_10);", "  await expect(bookSlot(\"dock-3\", THU_10))", "    .rejects.toThrow(\"Slot taken\");", "});"],
  },
  {
    path: "README.md",
    depth: 0,
    lang: "md",
    lines: ["# Shipper portal", "", "pnpm install && pnpm dev", "", "Owner: Haddon engineering", "Hosting: Haddon cloud account", "Architecture: docs/decisions"],
  },
];

const FILES = TREE.filter((f) => !f.dir);

export function Handover() {
  const [open, setOpen] = useState("0042_add_appointments.sql");
  const file = FILES.find((f) => f.path === open)!;
  return (
    <section className={l.feature} id="handover" aria-labelledby="handover-title">
      <div className={`${l.wrap} ${l.featureGrid}`}>
        <div>
          <h2 id="handover-title" className={l.title}>
            What a handover looks like.
          </h2>
          <p className={l.featureLead}>The code, the tests, the pipeline and the notes that explain them, in one repository. Open a file.</p>
        </div>

        <div className={s.editor}>
          <nav className={s.tree} aria-label="Repository files">
            <p className={s.repo}>shipper-portal</p>
            <ul role="list">
              {TREE.map((f) =>
                f.dir ? (
                  <li key={f.path} className={s.dir} style={{ paddingLeft: 12 + f.depth * 14 }}>
                    {f.path}/
                  </li>
                ) : (
                  <li key={f.path}>
                    <button type="button" className={s.file} style={{ paddingLeft: 12 + f.depth * 14 }} aria-pressed={open === f.path} onClick={() => setOpen(f.path)}>
                      {f.path}
                    </button>
                  </li>
                ),
              )}
            </ul>
          </nav>
          <div className={s.pane}>
            <p className={s.tab}>{file.path.split("/").pop()}</p>
            <pre className={s.code} data-lang={file.lang} key={file.path}>
              {file.lines!.map((line, i) => (
                <span key={i} className={s.line}>
                  <i aria-hidden="true">{i + 1}</i>
                  <span>{line || " "}</span>
                </span>
              ))}
            </pre>
            <p className={s.status}>
              <span>haddon / shipper-portal</span>
              <span>main · 7c1e2a9</span>
              <span>{file.lines!.length} lines</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
