import { and, eq, isNull, lt, ne, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { pixCharge, subscription } from "@/db/schema";
import type { BillingRepository, PixChargeRecord } from "../application/ports";
import { accessEnd, nextPixPeriod, PRO_PLAN } from "../domain/access";

// biome-ignore lint/suspicious/noExplicitAny: accepts any drizzle pg db (app client or test container)
type AnyPgDb = PgDatabase<PgQueryResultHKT, any>;

const pixGrantRows = and(isNull(subscription.stripeCustomerId), isNull(subscription.stripeSubscriptionId));

export function createBillingRepository(db: AnyPgDb) {
  return {
    async insertPixCharge(charge) {
      await db.insert(pixCharge).values(charge);
    },

    async findPixCharge(correlationId) {
      const [row] = await db.select().from(pixCharge).where(eq(pixCharge.correlationId, correlationId));
      return (row as PixChargeRecord | undefined) ?? null;
    },

    markPaidAndGrant(correlationId, paidAt, days) {
      return db.transaction(async (tx) => {
        // Row lock + status guard: a second (or concurrent) delivery updates nothing.
        const [charge] = await tx
          .update(pixCharge)
          .set({ status: "paid", paidAt })
          .where(and(eq(pixCharge.correlationId, correlationId), ne(pixCharge.status, "paid")))
          .returning();
        if (!charge) return false;
        // Serialize grants per user so two different paid charges stack instead of overlapping.
        await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${charge.userId}))`);
        const subs = await tx.select().from(subscription).where(eq(subscription.referenceId, charge.userId));
        const period = nextPixPeriod(accessEnd(subs, paidAt), paidAt, days);
        await tx.insert(subscription).values({
          id: crypto.randomUUID(),
          plan: charge.plan,
          referenceId: charge.userId,
          status: "active",
          ...period,
        });
        return true;
      });
    },

    async markExpired(correlationId) {
      await db
        .update(pixCharge)
        .set({ status: "expired" })
        .where(and(eq(pixCharge.correlationId, correlationId), eq(pixCharge.status, "pending")));
    },

    listSubscriptions(userId: string) {
      return db.select().from(subscription).where(eq(subscription.referenceId, userId));
    },

    /**
     * Lapsed Pix grants keep status "active" otherwise, and the Stripe plugin's upgrade would pick
     * such a row (it only looks at status) and overwrite it with the card subscription.
     */
    async expireLapsedPixGrants(userId: string, now: Date) {
      await db
        .update(subscription)
        .set({ status: "expired", endedAt: now })
        .where(
          and(
            eq(subscription.referenceId, userId),
            eq(subscription.plan, PRO_PLAN),
            eq(subscription.status, "active"),
            pixGrantRows,
            lt(subscription.periodEnd, now),
          ),
        );
    },
  } satisfies BillingRepository & Record<string, unknown>;
}

export type DrizzleBillingRepository = ReturnType<typeof createBillingRepository>;
