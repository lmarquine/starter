import { eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { user } from "@/db/schema";
import type { PrivilegedCandidate } from "../domain/privileged";

/** Read from the database: the cached session keeps the role it had at sign-in. */
export async function findPrivilegeFields(db: Db, id: string): Promise<PrivilegedCandidate | null> {
  const [row] = await db
    .select({ role: user.role, email: user.email, emailVerified: user.emailVerified })
    .from(user)
    .where(eq(user.id, id));
  return row ?? null;
}
