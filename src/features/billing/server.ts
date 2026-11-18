import "server-only";
import { db } from "@/db/client";
import { env, features } from "@/shared/config/env";
import { confirmPixCharge, createPixCheckout } from "./application/use-cases";
import { accessEnd, hasActivePlan, isActive, isPixGrant } from "./domain/access";
import { createBillingRepository } from "./infra/billing-repository";
import { createWooviGateway } from "./infra/woovi-gateway";

const repo = createBillingRepository(db);

function gateway() {
  if (!features.woovi) throw new Error("Woovi is not configured");
  return createWooviGateway({ baseUrl: env.WOOVI_API_URL, appId: env.WOOVI_APP_ID as string });
}

export const pixConfig = { priceCents: env.PRO_PIX_PRICE_CENTS, days: env.PRO_PIX_DAYS };

export const startPixCheckout = (userId: string) =>
  createPixCheckout(userId, { gateway: gateway(), repo, priceCents: pixConfig.priceCents });

export const confirmCharge = (correlationId: string) =>
  confirmPixCharge(correlationId, { gateway: gateway(), repo, days: pixConfig.days });

export const findPixCharge = (correlationId: string) => repo.findPixCharge(correlationId);

export interface BillingOverview {
  active: boolean;
  periodEnd: Date | null;
  /** A live Stripe subscription exists: manage it through the billing portal. */
  hasStripeSubscription: boolean;
  /** Access comes from Pix only (card checkout is hidden until it lapses). */
  pixOnly: boolean;
  cancelAtPeriodEnd: boolean;
}

export async function getBillingOverview(userId: string): Promise<BillingOverview> {
  const now = new Date();
  await repo.expireLapsedPixGrants(userId, now);
  const subs = await repo.listSubscriptions(userId);
  const live = subs.filter((s) => isActive(s, now));
  const stripeLive = subs.filter(
    (s) => s.stripeSubscriptionId && ["active", "trialing", "past_due"].includes(s.status),
  );
  return {
    active: hasActivePlan(subs, now),
    periodEnd: accessEnd(subs, now),
    hasStripeSubscription: stripeLive.length > 0,
    pixOnly: live.length > 0 && live.every(isPixGrant),
    cancelAtPeriodEnd: stripeLive.some((s) => s.cancelAtPeriodEnd),
  };
}
