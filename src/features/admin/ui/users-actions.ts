"use server";

import { db } from "@/db/client";
import { getAdminAccess } from "../access";
import { type AdminUserRow, userQuerySchema } from "../domain/user-query";
import { createAdminUserRepository } from "../infra/user-repository";

const users = createAdminUserRepository(db);

export async function listUsers(input: unknown): Promise<{ items: AdminUserRow[]; total: number }> {
  if ((await getAdminAccess()) !== "ok") throw new Error("Forbidden");
  return users.list(userQuerySchema.parse(input));
}
