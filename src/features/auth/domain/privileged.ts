export interface PrivilegedCandidate {
  role: string | null;
  email: string;
  emailVerified: boolean;
}

export function parseAllowlist(raw: string | undefined): ReadonlySet<string> {
  return new Set((raw ?? "").split(",").flatMap((e) => (e.trim() ? [e.trim().toLowerCase()] : [])));
}

/** Accounts with access to more than their own data: they get the stricter authentication rules. */
export function isPrivileged(user: PrivilegedCandidate, allowlist: ReadonlySet<string>): boolean {
  return user.role === "admin" || (user.emailVerified && allowlist.has(user.email.toLowerCase()));
}
