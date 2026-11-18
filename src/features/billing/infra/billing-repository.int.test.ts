import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { pixCharge, subscription } from "@/db/schema";
import { insertUser, startTestDb, type TestDb } from "@/test/pg";
import { fakeGateway } from "../application/fakes";
import { confirmPixCharge, createPixCheckout } from "../application/use-cases";
import { hasActivePlan } from "../domain/access";
import { createBillingRepository } from "./billing-repository";

const DAY = 86_400_000;

describe("billing repository + confirmPixCharge", () => {
  let t: TestDb;
  beforeAll(async () => {
    t = await startTestDb();
  });
  afterAll(() => t.stop());

  async function paidCharge(userId: string, paidAt: Date) {
    const repo = createBillingRepository(t.db);
    const gateway = fakeGateway();
    const { correlationId } = await createPixCheckout(userId, { gateway, repo, priceCents: 2990 });
    gateway.remote.set(correlationId, { status: "paid", paidAt });
    return { correlationId, deps: { gateway, repo, days: 30 }, repo };
  }

  it("stores a pending charge", async () => {
    const userId = await insertUser(t.db);
    const repo = createBillingRepository(t.db);
    const { correlationId } = await createPixCheckout(userId, { gateway: fakeGateway(), repo, priceCents: 2990 });
    expect(await repo.findPixCharge(correlationId)).toMatchObject({ userId, valueCents: 2990, status: "pending" });
    expect(await repo.findPixCharge("missing")).toBeNull();
  });

  it("grants exactly once when confirmed twice", async () => {
    const userId = await insertUser(t.db);
    const paidAt = new Date();
    const { correlationId, deps, repo } = await paidCharge(userId, paidAt);

    expect(await confirmPixCharge(correlationId, deps)).toBe("paid");
    expect(await confirmPixCharge(correlationId, deps)).toBe("paid");

    const subs = await repo.listSubscriptions(userId);
    expect(subs).toHaveLength(1);
    expect(subs[0]).toMatchObject({ plan: "pro", status: "active", stripeSubscriptionId: null });
    expect(subs[0].periodEnd?.getTime()).toBe(paidAt.getTime() + 30 * DAY);
    expect(hasActivePlan(subs, new Date())).toBe(true);
    const [charge] = await t.db.select().from(pixCharge).where(eq(pixCharge.correlationId, correlationId));
    expect(charge.status).toBe("paid");
  });

  it("grants exactly once under concurrent deliveries", async () => {
    const userId = await insertUser(t.db);
    const { correlationId, repo } = await paidCharge(userId, new Date());
    const results = await Promise.all(
      Array.from({ length: 5 }, () => repo.markPaidAndGrant(correlationId, new Date(), 30)),
    );
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await repo.listSubscriptions(userId)).toHaveLength(1);
  });

  it("stacks a second paid charge after the current access", async () => {
    const userId = await insertUser(t.db);
    const paidAt = new Date();
    const first = await paidCharge(userId, paidAt);
    await confirmPixCharge(first.correlationId, first.deps);
    const second = await paidCharge(userId, paidAt);
    await confirmPixCharge(second.correlationId, second.deps);

    const ends = (await first.repo.listSubscriptions(userId)).map((s) => s.periodEnd?.getTime()).sort();
    expect(ends).toEqual([paidAt.getTime() + 30 * DAY, paidAt.getTime() + 60 * DAY]);
  });

  it("expires only lapsed pix grants", async () => {
    const userId = await insertUser(t.db);
    const repo = createBillingRepository(t.db);
    const now = new Date();
    const base = { plan: "pro", referenceId: userId, status: "active" };
    await t.db.insert(subscription).values([
      { ...base, id: crypto.randomUUID(), periodEnd: new Date(now.getTime() - DAY) },
      { ...base, id: crypto.randomUUID(), periodEnd: new Date(now.getTime() + DAY) },
      { ...base, id: crypto.randomUUID(), periodEnd: new Date(now.getTime() - DAY), stripeCustomerId: "cus_1" },
    ]);
    await repo.expireLapsedPixGrants(userId, now);
    const statuses = (await repo.listSubscriptions(userId)).map((s) => s.status).sort();
    expect(statuses).toEqual(["active", "active", "expired"]);
  });
});
