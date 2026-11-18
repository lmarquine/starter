import { captureException } from "@sentry/nextjs";
import { auth } from "@/features/auth/server";
import { confirmCharge, findPixCharge } from "@/features/billing/server";
import { features } from "@/shared/config/env";

// Status polling for the Pix checkout. Also confirms with Woovi, so access is granted even if the webhook is late.
export async function GET(request: Request, ctx: RouteContext<"/api/billing/pix/[correlationId]">) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "unauthorized" }, { status: 401 });
  const { correlationId } = await ctx.params;
  const charge = await findPixCharge(correlationId);
  // Same 404 for missing and foreign charges: no enumeration of other users' charges.
  if (!charge || charge.userId !== session.user.id) return Response.json({ error: "not_found" }, { status: 404 });
  if (charge.status !== "pending" || !features.woovi) return Response.json({ status: charge.status });
  try {
    const result = await confirmCharge(correlationId);
    return Response.json({ status: result === "unknown" ? "pending" : result });
  } catch (error) {
    captureException(error);
    return Response.json({ status: "pending" });
  }
}
