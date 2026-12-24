import { describe, expect, it } from "vitest";
import { isSecondFactorChallenge, needsSecondFactorFirst } from "./second-factor";

describe("isSecondFactorChallenge", () => {
  it.each([
    "/two-factor/verify-totp",
    "/two-factor/verify-backup-code",
    "/passkey/verify-authentication",
  ])("accepts %s from a signed-out request", (path) => expect(isSecondFactorChallenge(path, false)).toBe(true));

  it.each([
    "/two-factor/verify-totp",
    "/two-factor/verify-backup-code",
    "/passkey/verify-authentication",
  ])("rejects %s from a live session (enrolment is not a challenge)", (path) =>
    expect(isSecondFactorChallenge(path, true)).toBe(false));

  // E-mail codes reach the same mailbox that resets the password: not an independent factor.
  it.each([
    "/two-factor/verify-otp",
    "/sign-in/email",
    "/magic-link/verify",
    "/callback/:id",
    undefined,
  ])("rejects %s", (path) => expect(isSecondFactorChallenge(path, false)).toBe(false));
});

describe("needsSecondFactorFirst", () => {
  it.each([
    "/passkey/generate-register-options",
    "/passkey/verify-registration",
    "/two-factor/disable",
    "/two-factor/get-totp-uri",
    "/two-factor/generate-backup-codes",
  ])("guards %s", (path) => expect(needsSecondFactorFirst(path)).toBe(true));

  it.each(["/two-factor/enable", "/two-factor/verify-totp", "/sign-in/email", undefined])("lets %s through", (path) =>
    expect(needsSecondFactorFirst(path)).toBe(false));
});
