import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { user } from "@/db/schema";
import { startTestDb, type TestDb } from "@/test/pg";
import { createAdminUserRepository } from "./user-repository";

let ctx: TestDb;
beforeAll(async () => {
  ctx = await startTestDb();
  await ctx.db.insert(user).values([
    { id: "1", name: "Ana", email: "ana@example.com", emailVerified: true, role: "admin" },
    { id: "2", name: "Bruno", email: "bruno@example.com" },
    { id: "3", name: "Carla 100%", email: "carla@example.com" },
  ]);
});
afterAll(async () => ctx.stop());

const query = { search: "", sorting: [{ id: "name" as const, desc: false }], page: 1, pageSize: 2 };

describe("admin user repository", () => {
  it("paginates and returns the total", async () => {
    const repo = createAdminUserRepository(ctx.db);
    const first = await repo.list(query);
    expect(first.total).toBe(3);
    expect(first.items.map((u) => u.name)).toEqual(["Ana", "Bruno"]);
    expect((await repo.list({ ...query, page: 2 })).items.map((u) => u.name)).toEqual(["Carla 100%"]);
  });
  it("sorts descending and searches name or e-mail", async () => {
    const repo = createAdminUserRepository(ctx.db);
    expect((await repo.list({ ...query, sorting: [{ id: "name", desc: true }] })).items[0]?.name).toBe("Carla 100%");
    expect((await repo.list({ ...query, search: "BRUNO@" })).total).toBe(1);
  });
  it("treats LIKE wildcards literally", async () => {
    const repo = createAdminUserRepository(ctx.db);
    expect((await repo.list({ ...query, search: "%" })).total).toBe(1);
    expect((await repo.list({ ...query, search: "_" })).total).toBe(0);
  });
  it("exposes only the listed fields", async () => {
    const { items } = await createAdminUserRepository(ctx.db).list(query);
    expect(Object.keys(items[0] ?? {}).sort()).toEqual(["createdAt", "email", "emailVerified", "id", "name", "role"]);
  });
});
