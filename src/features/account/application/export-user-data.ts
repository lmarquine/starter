import type { account, consent, passkey, pixCharge, session, subscription, user } from "@/db/schema";

export interface UserDataRepository {
  findUser(userId: string): Promise<typeof user.$inferSelect | undefined>;
  listAccounts(userId: string): Promise<(typeof account.$inferSelect)[]>;
  listSessions(userId: string): Promise<(typeof session.$inferSelect)[]>;
  listPasskeys(userId: string): Promise<(typeof passkey.$inferSelect)[]>;
  listConsents(userId: string): Promise<(typeof consent.$inferSelect)[]>;
  listSubscriptions(userId: string): Promise<(typeof subscription.$inferSelect)[]>;
  listPixCharges(userId: string): Promise<(typeof pixCharge.$inferSelect)[]>;
}

export type UserDataExport = NonNullable<Awaited<ReturnType<typeof exportUserData>>>;

/** LGPD art. 18 (access/portability). Allowlists fields: never tokens, password hashes or key material. */
export async function exportUserData(userId: string, repo: UserDataRepository) {
  const profile = await repo.findUser(userId);
  if (!profile) return null;
  const [accounts, sessions, passkeys, consents, subscriptions, pixCharges] = await Promise.all([
    repo.listAccounts(userId),
    repo.listSessions(userId),
    repo.listPasskeys(userId),
    repo.listConsents(userId),
    repo.listSubscriptions(userId),
    repo.listPixCharges(userId),
  ]);
  return {
    exportedAt: new Date(),
    profile: {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      emailVerified: profile.emailVerified,
      image: profile.image,
      twoFactorEnabled: profile.twoFactorEnabled,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    },
    accounts: accounts.map((a) => ({ providerId: a.providerId, createdAt: a.createdAt })),
    sessions: sessions.map((s) => ({
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
      ipAddress: s.ipAddress,
      userAgent: s.userAgent,
    })),
    passkeys: passkeys.map((p) => ({ name: p.name, deviceType: p.deviceType, createdAt: p.createdAt })),
    consents: consents.map((c) => ({ document: c.document, version: c.version, acceptedAt: c.acceptedAt })),
    subscriptions: subscriptions.map((s) => ({
      plan: s.plan,
      status: s.status,
      periodStart: s.periodStart,
      periodEnd: s.periodEnd,
      cancelAtPeriodEnd: s.cancelAtPeriodEnd,
      canceledAt: s.canceledAt,
      endedAt: s.endedAt,
    })),
    pixCharges: pixCharges.map((p) => ({
      correlationId: p.correlationId,
      plan: p.plan,
      valueCents: p.valueCents,
      status: p.status,
      createdAt: p.createdAt,
      paidAt: p.paidAt,
    })),
  };
}
