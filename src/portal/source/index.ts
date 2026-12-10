import "server-only";
import { isProductionDeployment } from "@/server/env-guard";
import { cache } from "react";
import { cookies } from "next/headers";
import type { ClientRole } from "../model";
import type { Portal } from "./types";
import { SESSION_COOKIE } from "@/server/next/auth";

export type { Portal, PortalSource, Person, CommentTarget } from "./types";

export const CLIENT_COOKIE = "portal-client";
export const ROLE_COOKIE = "portal-demo-role";

/**
 * Where portal data comes from.
 *
 *   fixtures     developer-only demo world. On automatically in `next dev`;
 *                elsewhere only with PORTAL_DATA=fixtures, and never on a
 *                production deployment. Every screen shows a
 *                "Demo data" marker while it is on.
 *   unconnected  no operating backend is wired yet: the portal renders its
 *                access screen and no client data at all.
 */
export function portalMode(): "fixtures" | "unconnected" {
  if (isProductionDeployment()) return "unconnected";
  const flag = process.env.PORTAL_DATA;
  if (flag === "fixtures") return "fixtures";
  if (flag === "off") return "unconnected";
  return process.env.NODE_ENV === "development" ? "fixtures" : "unconnected";
}

const ROLES: ClientRole[] = ["owner", "admin", "member", "viewer"];

/**
 * The signed-in client's portal from the operating database, or null. Only
 * the session decides who this is and which company they see (the company
 * cookie only picks among the user's own memberships).
 */
async function openRealPortal(): Promise<Portal | null> {
  try {
    const { currentActor } = await import("@/server/next/auth");
    const actor = await currentActor();
    if (actor?.kind !== "client") return null;
    const { getDb } = await import("@/server/db");
    const db = await getDb();
    if (!db) return null;
    const { openDbPortal } = await import("./db");
    return await openDbPortal(db, actor);
  } catch (e) {
    console.error("[portal] could not open the client portal from the database", e);
    return null;
  }
}

/**
 * The signed-in portal for this request, or null when none is available.
 * A real client session always wins; developer fixtures are only a fallback
 * when nobody is signed in as a client.
 */
export const getPortal = cache(async (): Promise<Portal | null> => {
  // Read the request first: the portal is always rendered per request, never
  // prerendered, whichever source is active.
  const jar = await cookies();
  if (jar.get(SESSION_COOKIE)?.value) {
    const real = await openRealPortal();
    if (real) return real;
  }
  if (portalMode() !== "fixtures") return null;
  const clientId = jar.get(CLIENT_COOKIE)?.value;
  const roleCookie = jar.get(ROLE_COOKIE)?.value as ClientRole | undefined;
  const role = roleCookie && ROLES.includes(roleCookie) ? roleCookie : undefined;
  const { openFixturePortal } = await import("./fixture");
  return openFixturePortal(clientId, role);
});
