/** Sign-in steps that prove something beyond the first factor (a passkey is one by itself). */
const CHALLENGE_PATHS: ReadonlySet<string> = new Set([
  "/two-factor/verify-totp",
  "/two-factor/verify-backup-code",
  "/passkey/verify-authentication",
]);

/** Actions that would let a first-factor session obtain or remove a second factor. */
const GUARDED_PATHS: ReadonlySet<string> = new Set([
  "/passkey/generate-register-options",
  "/passkey/verify-registration",
  "/two-factor/disable",
  "/two-factor/get-totp-uri",
  "/two-factor/generate-backup-codes",
]);

/**
 * The same endpoints also run while already signed in (enrolment), which proves nothing:
 * only a request without a live session is a challenge.
 */
export const isSecondFactorChallenge = (path: string | undefined, hasSession: boolean): boolean =>
  !hasSession && CHALLENGE_PATHS.has(path ?? "");

export const needsSecondFactorFirst = (path: string | undefined): boolean => GUARDED_PATHS.has(path ?? "");
