import { describe, expect, it } from "vitest";
import { userQuerySchema } from "./user-query";

const base = { search: "", sorting: [], page: 1, pageSize: 10 };

describe("userQuerySchema", () => {
  it("accepts a grid request and ignores unknown keys", () => {
    expect(userQuerySchema.parse({ ...base, filters: {} })).toEqual(base);
  });
  it.each([
    { ...base, pageSize: 500 },
    { ...base, page: 0 },
    { ...base, search: "x".repeat(101) },
    { ...base, sorting: [{ id: "password", desc: false }] },
  ])("rejects %j", (input) => expect(userQuerySchema.safeParse(input).success).toBe(false));
});
