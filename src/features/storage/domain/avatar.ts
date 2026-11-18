export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
// No SVG: it can carry scripts.
export const AVATAR_CONTENT_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;

export type AvatarValidation = { ok: true } | { ok: false; error: "type" | "size" };

export function validateAvatarUpload(file: { contentType: string; size: number }): AvatarValidation {
  if (!(AVATAR_CONTENT_TYPES as readonly string[]).includes(file.contentType)) return { ok: false, error: "type" };
  if (file.size <= 0 || file.size > MAX_AVATAR_BYTES) return { ok: false, error: "size" };
  return { ok: true };
}

// Single key per user: a new upload overwrites the previous avatar.
export function avatarKey(userId: string): string {
  return `${userFilesPrefix(userId)}avatar`;
}

export function userFilesPrefix(userId: string): string {
  return `users/${userId}/`;
}
