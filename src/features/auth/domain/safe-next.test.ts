import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps same-origin relative paths", () => {
    expect(safeNext("/billing?tab=pix")).toBe("/billing?tab=pix");
  });
  it.each([
    null,
    "",
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "javascript:alert(1)",
    "/\t/evil.com",
    "/\n/evil.com",
    "/ /evil.com",
  ])("falls back to /account for %s", (value) => {
    expect(safeNext(value)).toBe("/account");
  });
});
