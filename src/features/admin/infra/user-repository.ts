import { asc, count, desc, ilike, or } from "drizzle-orm";
import type { Db } from "@/db/client";
import { user } from "@/db/schema";
import type { AdminUserRow, UserQuery } from "../domain/user-query";

const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

export function createAdminUserRepository(db: Db) {
  return {
    async list({ search, sorting, page, pageSize }: UserQuery): Promise<{ items: AdminUserRow[]; total: number }> {
      const term = `%${escapeLike(search.trim())}%`;
      const where = search.trim() ? or(ilike(user.name, term), ilike(user.email, term)) : undefined;
      const sort = sorting[0] ?? { id: "createdAt" as const, desc: true };
      const order = (sort.desc ? desc : asc)(user[sort.id]);
      const [items, [totals]] = await Promise.all([
        db
          .select({
            id: user.id,
            name: user.name,
            email: user.email,
            emailVerified: user.emailVerified,
            role: user.role,
            createdAt: user.createdAt,
          })
          .from(user)
          .where(where)
          .orderBy(order, asc(user.id))
          .limit(pageSize)
          .offset((page - 1) * pageSize),
        db.select({ total: count() }).from(user).where(where),
      ]);
      return { items, total: totals?.total ?? 0 };
    },
  };
}
