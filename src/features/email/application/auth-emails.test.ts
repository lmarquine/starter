import { describe, expect, it } from "vitest";
import { buildAuthEmail } from "./auth-emails";

describe("buildAuthEmail", () => {
  it("builds a verification email with the action link in html and text", async () => {
    const email = await buildAuthEmail({
      kind: "verify-email",
      appName: "Starter",
      url: "https://app.test/verify?token=abc",
    });
    expect(email.subject).toContain("Starter");
    expect(email.html).toContain("https://app.test/verify?token=abc");
    expect(email.text).toContain("https://app.test/verify?token=abc");
  });

  it("builds an OTP email showing the code and no link", async () => {
    const email = await buildAuthEmail({
      kind: "otp",
      appName: "Starter",
      code: "123456",
    });
    expect(email.html).toContain("123456");
    expect(email.text).toContain("123456");
    expect(email.html).not.toContain('href="undefined"');
  });

  it.each([
    "reset-password",
    "magic-link",
    "delete-account",
  ] as const)("has a distinct subject for %s", async (kind) => {
    const email = await buildAuthEmail({ kind, appName: "X", url: "https://x" });
    const verify = await buildAuthEmail({ kind: "verify-email", appName: "X", url: "https://x" });
    expect(email.subject).not.toBe(verify.subject);
  });
});
