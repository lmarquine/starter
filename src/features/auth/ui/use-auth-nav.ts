"use client";
import { useLocale } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { safeNext } from "../domain/safe-next";

/** Read query params at event time, so auth pages need no Suspense and prerender fully. */
export const searchParam = (name: string) => new URLSearchParams(window.location.search).get(name);

/** Locale-aware URLs for better-auth callbacks and the post-login redirect (guarded by safeNext). */
export function useAuthNav() {
  const locale = useLocale();
  const localized = (href: string) => getPathname({ href, locale });
  const nextURL = () => localized(safeNext(searchParam("next")));
  return {
    localized,
    nextURL,
    // Full navigation so server components (header, session) re-render with the new cookie.
    goNext: () => window.location.assign(nextURL()),
  };
}
