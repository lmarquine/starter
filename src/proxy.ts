import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

const PROTECTED = [
  "/account",
  "/billing",
  // admin:start
  "/admin",
  // admin:end
];
const GUEST_ONLY = ["/sign-in", "/sign-up"];

function stripLocale(pathname: string): { prefix: string; path: string } {
  const locale = routing.locales.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  return locale
    ? { prefix: `/${locale}`, path: pathname.slice(locale.length + 1) || "/" }
    : { prefix: "", path: pathname };
}

const matches = (path: string, list: string[]) => list.some((p) => path === p || path.startsWith(`${p}/`));

// Optimistic check only (cookie presence). Real authorization happens in the DAL (features/auth/session.ts).
export default function proxy(request: NextRequest) {
  const { prefix, path } = stripLocale(request.nextUrl.pathname);
  const hasSession = Boolean(getSessionCookie(request));

  if (!hasSession && matches(path, PROTECTED)) {
    const url = new URL(`${prefix}/sign-in`, request.url);
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  if (hasSession && matches(path, GUEST_ONLY)) {
    return NextResponse.redirect(new URL(`${prefix}/account`, request.url));
  }
  return intl(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|monitoring|.*\\..*).*)"],
};
