import { describe, expect, it } from "vitest";
import {
  accessEnd,
  canStartCardSubscription,
  hasActivePlan,
  isPixGrant,
  nextPixPeriod,
  type SubscriptionLike,
} from "./access";

const now = new Date("2026-06-15T12:00:00Z");
const DAY = 86_400_000;
const at = (offsetDays: number) => new Date(now.getTime() + offsetDays * DAY);

const stripeSub = (status: string, periodEnd: Date | null = at(10)): SubscriptionLike => ({
  plan: "pro",
  status,
  periodEnd,
  stripeCustomerId: "cus_1",
  stripeSubscriptionId: "sub_1",
});
const pixSub = (periodEnd: Date | null, status = "active"): SubscriptionLike => ({
  plan: "pro",
  status,
  periodEnd,
  stripeCustomerId: null,
  stripeSubscriptionId: null,
});

describe("hasActivePlan", () => {
  it("is false without subscriptions", () => {
    expect(hasActivePlan([], now)).toBe(false);
  });

  it.each(["active", "trialing"])("treats stripe status %s as active", (status) => {
    expect(hasActivePlan([stripeSub(status)], now)).toBe(true);
  });

  it.each(["incomplete", "canceled", "past_due", "unpaid"])("treats stripe status %s as inactive", (status) => {
    expect(hasActivePlan([stripeSub(status)], now)).toBe(false);
  });

  it("uses periodEnd for pix grants", () => {
    expect(hasActivePlan([pixSub(at(1))], now)).toBe(true);
    expect(hasActivePlan([pixSub(at(-1))], now)).toBe(false);
    expect(hasActivePlan([pixSub(null)], now)).toBe(false);
    expect(hasActivePlan([pixSub(at(1), "expired")], now)).toBe(false);
  });

  it("ignores other plans", () => {
    expect(hasActivePlan([{ ...pixSub(at(1)), plan: "other" }], now)).toBe(false);
  });
});

describe("isPixGrant", () => {
  it("is a row without any stripe id", () => {
    expect(isPixGrant(pixSub(at(1)))).toBe(true);
    expect(isPixGrant(stripeSub("active"))).toBe(false);
    expect(isPixGrant({ ...pixSub(at(1)), stripeCustomerId: "cus_1" })).toBe(false);
  });
});

describe("accessEnd", () => {
  it("returns the latest end among active rows", () => {
    expect(accessEnd([pixSub(at(3)), pixSub(at(9)), pixSub(at(-2)), stripeSub("canceled", at(20))], now)).toEqual(
      at(9),
    );
  });

  it("returns null without active access", () => {
    expect(accessEnd([pixSub(at(-1))], now)).toBeNull();
  });
});

describe("nextPixPeriod", () => {
  it("starts at paidAt when there is no active access", () => {
    expect(nextPixPeriod(null, now, 30)).toEqual({ periodStart: now, periodEnd: at(30) });
  });

  it("extends from the current active end", () => {
    expect(nextPixPeriod(at(5), now, 30)).toEqual({ periodStart: now, periodEnd: at(35) });
  });

  it("ignores a current end already in the past", () => {
    expect(nextPixPeriod(at(-5), now, 30)).toEqual({ periodStart: now, periodEnd: at(30) });
  });
});

describe("canStartCardSubscription", () => {
  it("allows a user without access or with only lapsed Pix", () => {
    expect(canStartCardSubscription([], now)).toBe(true);
    expect(canStartCardSubscription([pixSub(at(-1), "expired")], now)).toBe(true);
  });

  it("refuses while any active-status Pix grant exists (the Stripe plugin would overwrite it)", () => {
    expect(canStartCardSubscription([pixSub(at(5))], now)).toBe(false);
    expect(canStartCardSubscription([pixSub(at(-1))], now)).toBe(false);
  });
});
