import { describe, expect, it } from "vitest";
import { signUpSchema } from "./schemas";

const valid = { name: "Ana", email: "ana@example.com", password: "0123456789", acceptTerms: true };

describe("signUpSchema", () => {
  it("accepts a complete sign-up", () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true);
  });

  it("requires a password of at least 10 characters", () => {
    expect(signUpSchema.safeParse({ ...valid, password: "123456789" }).success).toBe(false);
  });

  it("requires the terms to be accepted", () => {
    expect(signUpSchema.safeParse({ ...valid, acceptTerms: false }).success).toBe(false);
  });

  it("rejects invalid emails and blank names", () => {
    expect(signUpSchema.safeParse({ ...valid, email: "nope" }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...valid, name: "  " }).success).toBe(false);
  });
});
