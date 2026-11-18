import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { account, consent, passkey, pixCharge, session, subscription, user } from "@/db/schema";
import type { UserDataRepository } from "../application/export-user-data";

// biome-ignore lint/suspicious/noExplicitAny: accepts any drizzle pg db (app client or test container)
type AnyPgDb = PgDatabase<PgQueryResultHKT, any>;

export function createUserDataRepository(db: AnyPgDb): UserDataRepository {
  return {
    findUser: async (id) => (await db.select().from(user).where(eq(user.id, id)).limit(1))[0],
    listAccounts: (id) => db.select().from(account).where(eq(account.userId, id)),
    listSessions: (id) => db.select().from(session).where(eq(session.userId, id)),
    listPasskeys: (id) => db.select().from(passkey).where(eq(passkey.userId, id)),
    listConsents: (id) => db.select().from(consent).where(eq(consent.userId, id)),
    // Better Auth's Stripe plugin uses referenceId = userId for personal subscriptions.
    listSubscriptions: (id) => db.select().from(subscription).where(eq(subscription.referenceId, id)),
    listPixCharges: (id) => db.select().from(pixCharge).where(eq(pixCharge.userId, id)),
  };
}
