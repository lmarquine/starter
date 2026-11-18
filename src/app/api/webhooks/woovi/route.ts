import { captureException } from "@sentry/nextjs";
import { handleWooviWebhook } from "@/features/billing/infra/woovi-webhook";
import { confirmCharge } from "@/features/billing/server";
import { env, features } from "@/shared/config/env";

// Configure the Woovi webhook URL as {APP_URL}/api/webhooks/woovi?secret=<WOOVI_WEBHOOK_SECRET>.
export async function POST(request: Request) {
  if (!features.woovi) return Response.json({ ok: false, error: "disabled" }, { status: 404 });
  const body: unknown = await request.json().catch(() => null);
  try {
    const res = await handleWooviWebhook(
      { body, providedSecret: new URL(request.url).searchParams.get("secret") },
      { expectedSecret: env.WOOVI_WEBHOOK_SECRET, confirm: confirmCharge },
    );
    return Response.json(res.body, { status: res.status });
  } catch (error) {
    // 5xx makes Woovi retry later; confirmation is idempotent.
    captureException(error);
    return Response.json({ ok: false, error: "retry" }, { status: 502 });
  }
}
