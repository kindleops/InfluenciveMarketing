import { requireStaff } from "@/server/next/auth";
import { Forbidden } from "@/server/auth/roles";
import { isTemplateName, previewTemplate } from "@/server/email";

/**
 * The HTML part of one email template, as a standalone document, for staff
 * with `communication.send`. Rendered from fictional sample data only.
 * Served top-level (the workspace never frames content) with a policy that
 * allows inline styles and nothing else.
 */
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await requireStaff("communication.send");
  } catch (e) {
    if (e instanceof Forbidden) return new Response("Not available for your role.", { status: 403 });
    throw e; // sign-in redirects
  }
  const t = new URL(req.url).searchParams.get("t") ?? "";
  if (!isTemplateName(t)) return new Response("Unknown template.", { status: 404 });
  return new Response(previewTemplate(t).html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    },
  });
}
