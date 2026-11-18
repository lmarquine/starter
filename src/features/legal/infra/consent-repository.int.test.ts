import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { insertUser, startTestDb, type TestDb } from "@/test/pg";
import { LEGAL_VERSIONS } from "../domain/legal-versions";
import { createConsentRepository } from "./consent-repository";

describe("consent repository", () => {
  let t: TestDb;
  beforeAll(async () => {
    t = await startTestDb();
  });
  afterAll(() => t.stop());

  it("records current terms and privacy versions idempotently", async () => {
    const repo = createConsentRepository(t.db);
    const userId = await insertUser(t.db);
    await repo.recordCurrent(userId);
    await repo.recordCurrent(userId);
    const rows = await repo.listForUser(userId);
    expect(rows.map((r) => [r.document, r.version]).sort()).toEqual([
      ["privacy", LEGAL_VERSIONS.privacy],
      ["terms", LEGAL_VERSIONS.terms],
    ]);
  });
});
