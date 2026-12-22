import { CLINIC } from "./exam-clinic";
import { STORE } from "./exam-store";
import type { Exam } from "./types";

/** The exam each page sets: the service page's own, then its industries'. */
export const EXAMS: Record<string, Exam> = { service: STORE, healthcare: CLINIC };
