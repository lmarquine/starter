import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { account, pixCharge, session, subscription } from "@/db/schema";
import { createConsentRepository } from "@/features/legal/infra/consent-repository";
import { insertUser, startTestDb, type TestDb } from "@/test/pg";
import { exportUserData } from "../application/export-user-data";
import { createUserDataRepository } from "./user-data-repository";

describe("user data export (postgres)", () => {
  let t: TestDb;
  beforeAll(async () => {
    t = await startTestDb();
  });
  afterAll(() => t.stop());

  it("exports only the requesting user's data, without secrets", async () => {
    const userId = await insertUser(t.db);
    const otherId = await insertUser(t.db);
    await createConsentRepository(t.db).recordCurrent(userId);
    await t.db.insert(account).values({
      id: crypto.randomUUID(),
      accountId: userId,
      providerId: "credential",
      userId,
      password: "SECRET-hash",
      accessToken: "SECRET-access",
      updatedAt: new Date(),
    });
    await t.db.insert(session).values({
      id: crypto.randomUUID(),
      token: "SECRET-token",
      expiresAt: new Date(Date.now() + 60_000),
      updatedAt: new Date(),
      ipAddress: "10.0.0.1",
      userId,
    });
    await t.db.insert(subscription).values({ id: crypto.randomUUID(), plan: "pro", referenceId: userId });
    await t.db.insert(pixCharge).values([
      { correlationId: crypto.randomUUID(), userId, plan: "pro", valueCents: 2990, brCode: "br", qrCodeImage: "img" },
      {
        correlationId: crypto.randomUUID(),
        userId: otherId,
        plan: "pro",
        valueCents: 1,
        brCode: "x",
        qrCodeImage: "x",
      },
    ]);

    const data = await exportUserData(userId, createUserDataRepository(t.db));

    expect(data?.profile.email).toBe(`${userId}@test.dev`);
    expect(data?.accounts.map((a) => a.providerId)).toEqual(["credential"]);
    expect(data?.sessions.map((s) => s.ipAddress)).toEqual(["10.0.0.1"]);
    expect(data?.consents).toHaveLength(2);
    expect(data?.subscriptions.map((s) => s.plan)).toEqual(["pro"]);
    expect(data?.pixCharges.map((p) => p.valueCents)).toEqual([2990]);
    expect(JSON.stringify(data)).not.toMatch(/SECRET|password|token/i);
  });
});
