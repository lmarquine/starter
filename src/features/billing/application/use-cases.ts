import { PRO_PLAN } from "../domain/access";
import type { BillingRepository, PixGateway } from "./ports";

export interface PixCheckout {
  correlationId: string;
  brCode: string;
  qrCodeImage: string;
  valueCents: number;
}

export async function createPixCheckout(
  userId: string,
  deps: { gateway: PixGateway; repo: BillingRepository; priceCents: number; newId?: () => string },
): Promise<PixCheckout> {
  const correlationId = deps.newId ? deps.newId() : crypto.randomUUID();
  const valueCents = deps.priceCents;
  const { brCode, qrCodeImage } = await deps.gateway.createCharge({
    correlationId,
    valueCents,
    comment: `Plano ${PRO_PLAN}`,
  });
  await deps.repo.insertPixCharge({ correlationId, userId, plan: PRO_PLAN, valueCents, brCode, qrCodeImage });
  return { correlationId, brCode, qrCodeImage, valueCents };
}

export type ConfirmResult = "unknown" | "pending" | "paid" | "expired";

/**
 * Source of truth is the provider, never the caller: the webhook and the polling route
 * only hand us a correlationId and we re-read the charge from Woovi. Idempotent.
 */
export async function confirmPixCharge(
  correlationId: string,
  deps: { gateway: PixGateway; repo: BillingRepository; days: number; now?: () => Date },
): Promise<ConfirmResult> {
  const local = await deps.repo.findPixCharge(correlationId);
  if (!local) return "unknown";
  if (local.status === "paid") return "paid";

  const remote = await deps.gateway.getCharge(correlationId);
  if (remote?.status === "paid") {
    await deps.repo.markPaidAndGrant(correlationId, remote.paidAt ?? (deps.now ?? (() => new Date()))(), deps.days);
    return "paid";
  }
  if (remote?.status === "expired") {
    await deps.repo.markExpired(correlationId);
    return "expired";
  }
  return "pending";
}
