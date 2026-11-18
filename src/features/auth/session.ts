import { headers } from "next/headers";
import { cache } from "react";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { auth, type Session } from "./server";

/** Data Access Layer: the only place pages/actions read the session. Call inside <Suspense>. */
export const getSession = cache(async (): Promise<Session | null> => {
  return auth.api.getSession({ headers: await headers() });
});

export async function requireSession(locale: string = routing.defaultLocale): Promise<Session> {
  const session = await getSession();
  if (!session) return redirect({ href: "/sign-in", locale });
  return session;
}
