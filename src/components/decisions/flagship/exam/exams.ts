import { STORE } from "./exam-store";
import type { Exam } from "./types";

/**
 * The exam each page sets. A pediatric practice's exam (./exam-clinic.ts) is
 * written but not public: it waits for review by a qualified clinician and is
 * only shown at /preview/clinic-exam, which production refuses to serve.
 */
export const EXAMS: Record<string, Exam> = { service: STORE };
