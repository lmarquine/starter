import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { insertUser, startTestDb, type TestDb } from "@/test/pg";
import { findPrivilegeFields } from "./access-repository";

let ctx: TestDb;
beforeAll(async () => {
  ctx = await startTestDb();
});
afterAll(async () => ctx.stop());

describe("findPrivilegeFields", () => {
  it("returns the current role, e-mail and verification of one user", async () => {
    await insertUser(ctx.db, "u1");
    expect(await findPrivilegeFields(ctx.db, "u1")).toEqual({
      role: "user",
      email: "u1@test.dev",
      emailVerified: true,
    });
    expect(await findPrivilegeFields(ctx.db, "404")).toBeNull();
  });
});
