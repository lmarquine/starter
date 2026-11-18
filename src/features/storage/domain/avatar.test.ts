import { describe, expect, it } from "vitest";
import { avatarKey, MAX_AVATAR_BYTES, validateAvatarUpload } from "./avatar";

describe("validateAvatarUpload", () => {
  it("accepts png/jpeg/webp within size", () => {
    for (const contentType of ["image/png", "image/jpeg", "image/webp"]) {
      expect(validateAvatarUpload({ contentType, size: 1000 })).toEqual({ ok: true });
    }
  });

  it("rejects svg (script injection) and other types", () => {
    expect(validateAvatarUpload({ contentType: "image/svg+xml", size: 10 })).toEqual({ ok: false, error: "type" });
    expect(validateAvatarUpload({ contentType: "text/html", size: 10 })).toEqual({ ok: false, error: "type" });
  });

  it("rejects empty and oversized files", () => {
    expect(validateAvatarUpload({ contentType: "image/png", size: 0 })).toEqual({ ok: false, error: "size" });
    expect(validateAvatarUpload({ contentType: "image/png", size: MAX_AVATAR_BYTES + 1 })).toEqual({
      ok: false,
      error: "size",
    });
  });
});

describe("avatarKey", () => {
  it("scopes the key under the user prefix", () => {
    expect(avatarKey("u1")).toBe("users/u1/avatar");
  });
});
