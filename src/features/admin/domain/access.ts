import { isPrivileged, type PrivilegedCandidate } from "@/features/auth/domain/privileged";

export type AdminAccess = "ok" | "forbidden" | "needs-second-factor";

export interface AdminAccessOptions {
  allowlist: ReadonlySet<string>;
  requireSecondFactor: boolean;
  /** Whether the current session was created with a second factor. */
  secondFactor: boolean;
}

export function adminAccess(user: PrivilegedCandidate, options: AdminAccessOptions): AdminAccess {
  if (!isPrivileged(user, options.allowlist)) return "forbidden";
  return options.requireSecondFactor && !options.secondFactor ? "needs-second-factor" : "ok";
}
