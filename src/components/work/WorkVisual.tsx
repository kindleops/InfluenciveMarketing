import type { StaticImageData } from "next/image";
import type { WorkVisual as Kind } from "@/content/work";
import relaunch from "@/assets/plates/relaunch.jpg";
import growth from "@/assets/plates/growth.jpg";
import operations from "@/assets/plates/operations.jpg";
import product from "@/assets/plates/product.jpg";
import horizon from "@/assets/plates/horizon.jpg";

/** The abstract photographs that the header's previews (layout/HeroVisuals.tsx) set behind each kind of work. */
export const workPlates: Record<Kind, StaticImageData> = { identity: relaunch, growth, operations, product, codebase: horizon };
