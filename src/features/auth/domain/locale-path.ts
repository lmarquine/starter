import { routing } from "@/i18n/routing";

/** Locale prefix of a pathname ("" for the default, unprefixed locale). */
function localePrefix(pathname: string): string {
  const locale = routing.locales.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  return locale && locale !== routing.defaultLocale ? `/${locale}` : "";
}

/** Where the 2FA step lives for the page the user signed in from (keeps locale and ?next=). */
export function twoFactorPath(pathname: string, search: string): string {
  return `${localePrefix(pathname)}/two-factor${search}`;
}
