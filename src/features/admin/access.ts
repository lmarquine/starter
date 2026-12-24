import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/db/client";
import { parseAllowlist } from "@/features/auth/domain/privileged";
import { findPrivilegeFields } from "@/features/auth/infra/access-repository";
import { getSession, requireSession } from "@/features/auth/session";
import { env } from "@/shared/config/env";
import { type AdminAccess, adminAccess } from "./domain/access";

/**
 * Role and e-mail come from the database, not from the cached session, so revoking an admin
 * takes effect on their next request.
 */
export const getAdminAccess = cache(async (): Promise<AdminAccess> => {
  const session = await getSession();
  if (!session) return "forbidden";
  const user = await findPrivilegeFields(db, session.user.id);
  if (!user) return "forbidden";
  return adminAccess(user, {
    allowlist: parseAllowlist(env.ADMIN_EMAILS),
    requireSecondFactor: process.env.NODE_ENV === "production",
    secondFactor: session.session.secondFactor === true,
  });
});

/** Call in every admin page (inside <Suspense>): layouts do not re-run on navigation. */
export async function requireAdmin(locale: string) {
  const session = await requireSession(locale);
  if ((await getAdminAccess()) !== "ok") notFound();
  return session;
}
