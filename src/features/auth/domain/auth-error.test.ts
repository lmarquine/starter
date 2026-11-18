import { describe, expect, it } from "vitest";
import { authErrorKey } from "./auth-error";

describe("authErrorKey", () => {
  it("maps known better-auth codes to message keys", () => {
    expect(authErrorKey({ code: "INVALID_EMAIL_OR_PASSWORD", status: 401 })).toBe("invalidCredentials");
    expect(authErrorKey({ code: "EMAIL_NOT_VERIFIED", status: 403 })).toBe("emailNotVerified");
    expect(authErrorKey({ code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL", status: 422 })).toBe("userExists");
    expect(authErrorKey({ code: "INVALID_CODE", status: 401 })).toBe("invalidCode");
  });

  it("maps rate limiting by status", () => {
    expect(authErrorKey({ status: 429 })).toBe("tooManyRequests");
  });

  it("falls back to generic for unknown errors", () => {
    expect(authErrorKey({ code: "SOMETHING_NEW", status: 500 })).toBe("generic");
    expect(authErrorKey(null)).toBe("generic");
  });
});
