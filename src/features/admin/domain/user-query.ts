import { z } from "zod";

export const USER_SORT_FIELDS = ["name", "email", "createdAt"] as const;

export const userQuerySchema = z.object({
  search: z.string().max(100),
  sorting: z.array(z.object({ id: z.enum(USER_SORT_FIELDS), desc: z.boolean() })).max(1),
  page: z.number().int().min(1).max(10_000),
  pageSize: z.number().int().min(1).max(50),
});

export type UserQuery = z.infer<typeof userQuerySchema>;

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: string | null;
  createdAt: Date;
}
