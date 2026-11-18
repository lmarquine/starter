import { avatarKey, userFilesPrefix, validateAvatarUpload } from "./domain/avatar";
import { deletePrefix, getObjectBytes, presignGet, presignPut } from "./infra/s3";

export { getObjectBytes, presignGet };

export async function createAvatarUpload(userId: string, file: { contentType: string; size: number }) {
  const check = validateAvatarUpload(file);
  if (!check.ok) return check;
  const key = avatarKey(userId);
  return { ok: true as const, key, uploadUrl: await presignPut(key, file.contentType, file.size) };
}

export function deleteUserFiles(userId: string): Promise<void> {
  return deletePrefix(userFilesPrefix(userId));
}
