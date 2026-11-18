import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { ConfirmResult } from "../application/use-cases";

const bodySchema = z.object({ charge: z.object({ correlationID: z.string().min(1).max(200) }) });

export interface WebhookResponse {
  status: number;
  body: { ok: boolean; result?: ConfirmResult | "ignored"; error?: string };
}

const sameSecret = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * Only the correlationID is read from the payload; the status is re-fetched from Woovi by `confirm`,
 * so forged payloads cannot grant access. Unknown charges and non-charge events (e.g. Woovi's
 * "teste_webhook" ping) answer 200 so Woovi does not retry them.
 */
export async function handleWooviWebhook(
  input: { body: unknown; providedSecret: string | null },
  deps: { expectedSecret?: string; confirm: (correlationId: string) => Promise<ConfirmResult> },
): Promise<WebhookResponse> {
  if (deps.expectedSecret && !sameSecret(input.providedSecret ?? "", deps.expectedSecret)) {
    return { status: 401, body: { ok: false, error: "unauthorized" } };
  }
  const parsed = bodySchema.safeParse(input.body);
  if (!parsed.success) return { status: 200, body: { ok: true, result: "ignored" } };
  return { status: 200, body: { ok: true, result: await deps.confirm(parsed.data.charge.correlationID) } };
}
