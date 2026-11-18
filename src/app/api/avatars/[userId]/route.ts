import { sniffImageType } from "@/features/account/domain/image-type";
import { auth } from "@/features/auth/server";
import { getObjectBytes } from "@/features/storage";
import { avatarKey } from "@/features/storage/domain/avatar";

// Streams from our origin (not a presigned redirect) so the bytes can be type-checked before serving.
export async function GET(request: Request, ctx: RouteContext<"/api/avatars/[userId]">) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return new Response(null, { status: 401 });

  const { userId } = await ctx.params;
  const bytes = await getObjectBytes(avatarKey(userId));
  const type = bytes && sniffImageType(bytes);
  if (!bytes || !type) return new Response(null, { status: 404 });

  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "private, max-age=86400", // URL carries ?v=<timestamp>, new uploads bust it
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
