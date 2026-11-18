import { describe, expect, it } from "vitest";
import { twoFactorPath } from "./locale-path";

describe("twoFactorPath", () => {
  it("keeps the default locale unprefixed", () => {
    expect(twoFactorPath("/sign-in", "")).toBe("/two-factor");
  });

  it("keeps the /en prefix and the query string", () => {
    expect(twoFactorPath("/en/sign-in", "?next=%2Fbilling")).toBe("/en/two-factor?next=%2Fbilling");
    expect(twoFactorPath("/en", "")).toBe("/en/two-factor");
  });

  it("does not treat look-alike segments as a locale", () => {
    expect(twoFactorPath("/enterprise/sign-in", "")).toBe("/two-factor");
  });
});
