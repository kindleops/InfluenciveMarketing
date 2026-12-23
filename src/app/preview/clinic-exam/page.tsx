import type { Metadata } from "next";
import { ExamSection } from "@/components/decisions/flagship/exam/Agents";
import { CLINIC } from "@/components/decisions/flagship/exam/exam-clinic";

/*
 * The pediatric practice's agent exam, held back from the public site until a
 * qualified clinician has reviewed its cases. Behind the preview gate
 * (../layout.tsx): production answers 404.
 */
export const metadata: Metadata = { title: "Clinic agent exam, awaiting clinical review" };

export default function ClinicExamPreview() {
  return (
    <main id="main">
      <h1 className="sr-only">Clinic agent exam, awaiting clinical review</h1>
      <ExamSection exam={CLINIC} />
    </main>
  );
}
