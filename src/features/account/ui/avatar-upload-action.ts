"use server";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/features/auth/server";
import { createAvatarUpload } from "@/features/storage";

const inputSchema = z.object({ contentType: z.string().max(100), size: z.number().int().nonnegative() });

export type AvatarUploadResult =
  | { ok: true; uploadUrl: string; image: string }
  | { ok: false; error: "unauthorized" | "type" | "size" };

/** Returns a presigned PUT URL for the caller's avatar plus the `user.image` value to save afterwards. */
export async function requestAvatarUpload(input: z.input<typeof inputSchema>): Promise<AvatarUploadResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "unauthorized" };
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "type" };

  const upload = await createAvatarUpload(session.user.id, parsed.data);
  if (!upload.ok) return upload;
  return { ok: true, uploadUrl: upload.uploadUrl, image: `/api/avatars/${session.user.id}?v=${Date.now()}` };
}
