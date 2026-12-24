import { describe, expect, it } from "vitest";
import { parseAllowlist } from "@/features/auth/domain/privileged";
import { adminAccess } from "./access";

const user = { role: "user", email: "ana@example.com", emailVerified: true };
const opts = { allowlist: parseAllowlist(""), requireSecondFactor: false, secondFactor: false };

describe("adminAccess", () => {
  it("forbids a regular user", () => expect(adminAccess(user, opts)).toBe("forbidden"));
  it("allows the admin role", () => expect(adminAccess({ ...user, role: "admin" }, opts)).toBe("ok"));
  it("allows a verified allowlisted e-mail, ignoring case and spaces", () => {
    const allowlist = parseAllowlist(" Ana@Example.com , bia@example.com");
    expect(adminAccess(user, { ...opts, allowlist })).toBe("ok");
  });
  it("forbids an unverified allowlisted e-mail", () => {
    const allowlist = parseAllowlist("ana@example.com");
    expect(adminAccess({ ...user, emailVerified: false }, { ...opts, allowlist })).toBe("forbidden");
  });
  it("requires a second factor when configured", () => {
    const admin = { ...user, role: "admin" };
    expect(adminAccess(admin, { ...opts, requireSecondFactor: true })).toBe("needs-second-factor");
    expect(adminAccess(admin, { ...opts, requireSecondFactor: true, secondFactor: true })).toBe("ok");
  });
  it("never reveals the 2FA requirement to non-admins", () => {
    expect(adminAccess(user, { ...opts, requireSecondFactor: true })).toBe("forbidden");
  });
  it("parses an empty allowlist", () => expect(parseAllowlist(undefined).size).toBe(0));
});
