import type { Metadata } from "next";
import { Stage3Nav } from "@/components/stage3/nav";
import { Stage3Footer } from "@/components/stage3/footer";
import { BackendFlagship } from "@/components/stage3/backend-engineering/BackendFlagship";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Back-end engineering",
  description: "Back-end and API engineering: contract-first APIs, Postgres data models, auth, background jobs and integrations, traced, tested and documented for handover.",
};

export default function BackendEngineeringPage() {
  return (
    <div className={s.page}>
      <Stage3Nav tone="dark" current="backend" />
      <BackendFlagship />
      <Stage3Footer tone="dark" />
    </div>
  );
}
