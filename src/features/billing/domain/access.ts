export const PRO_PLAN = "pro";

const DAY_MS = 86_400_000;
const STRIPE_ACTIVE = new Set(["active", "trialing"]);

/** The subset of a `subscription` row the access rules need. */
export interface SubscriptionLike {
  plan: string;
  status: string;
  periodEnd: Date | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
}

/** Pix grants are the only rows written without any Stripe id (the plugin always sets the customer). */
export const isPixGrant = (sub: SubscriptionLike) => !sub.stripeCustomerId && !sub.stripeSubscriptionId;

export function isActive(sub: SubscriptionLike, now: Date): boolean {
  if (sub.plan !== PRO_PLAN) return false;
  if (isPixGrant(sub)) return sub.status === "active" && sub.periodEnd !== null && sub.periodEnd > now;
  return STRIPE_ACTIVE.has(sub.status);
}

export const hasActivePlan = (subs: readonly SubscriptionLike[], now: Date) => subs.some((s) => isActive(s, now));

/** Latest period end among rows that currently grant access, or null. */
export function accessEnd(subs: readonly SubscriptionLike[], now: Date): Date | null {
  const ends = subs.filter((s) => isActive(s, now) && s.periodEnd).map((s) => (s.periodEnd as Date).getTime());
  return ends.length ? new Date(Math.max(...ends)) : null;
}

/** A paid Pix charge grants `days` from paidAt, or stacked after the access the user already has. */
export function nextPixPeriod(currentActiveEnd: Date | null, paidAt: Date, days: number) {
  const base = currentActiveEnd && currentActiveEnd > paidAt ? currentActiveEnd : paidAt;
  return { periodStart: paidAt, periodEnd: new Date(base.getTime() + days * DAY_MS) };
}

/**
 * The Stripe plugin reuses any row whose status is active/trialing as the checkout row, so a card
 * upgrade must not start while a Pix row still has status "active" (expire lapsed ones first).
 */
export const canStartCardSubscription = (subs: readonly SubscriptionLike[], _now: Date) =>
  !subs.some((s) => isPixGrant(s) && s.status === "active");
