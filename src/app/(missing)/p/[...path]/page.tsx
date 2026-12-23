import type { Metadata } from "next";
import { NOT_FOUND_TITLE } from "@/components/layout/NotFoundBody";

export const metadata: Metadata = { title: NOT_FOUND_TITLE };
export { PrivateMissing as default } from "@/components/layout/PrivateMissing";
