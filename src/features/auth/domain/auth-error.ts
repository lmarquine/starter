export type AuthErrorKey =
  | "invalidCredentials"
  | "emailNotVerified"
  | "userExists"
  | "invalidCode"
  | "invalidToken"
  | "invalidPassword"
  | "passwordTooShort"
  | "tooManyRequests"
  | "generic";

const BY_CODE: Record<string, AuthErrorKey> = {
  INVALID_EMAIL_OR_PASSWORD: "invalidCredentials",
  EMAIL_NOT_VERIFIED: "emailNotVerified",
  USER_ALREADY_EXISTS: "userExists",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "userExists",
  INVALID_CODE: "invalidCode",
  INVALID_OTP: "invalidCode",
  OTP_EXPIRED: "invalidCode",
  OTP_HAS_EXPIRED: "invalidCode",
  INVALID_BACKUP_CODE: "invalidCode",
  INVALID_TWO_FACTOR_COOKIE: "invalidCode",
  TOO_MANY_ATTEMPTS: "tooManyRequests",
  TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE: "tooManyRequests",
  INVALID_TOKEN: "invalidToken",
  TOKEN_EXPIRED: "invalidToken",
  INVALID_PASSWORD: "invalidPassword",
  PASSWORD_TOO_SHORT: "passwordTooShort",
};

/** Maps a better-auth client error to an `auth.errors.*` message key. */
export function authErrorKey(error: { code?: string; status?: number } | null | undefined): AuthErrorKey {
  if (error?.code && BY_CODE[error.code]) return BY_CODE[error.code];
  if (error?.status === 429) return "tooManyRequests";
  return "generic";
}
