import { locale as rootLocale } from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

// One JSON per feature namespace keeps parallel feature work conflict-free.
export const NAMESPACES = [
  "common",
  "auth",
  "account",
  "billing",
  "legal",
  // admin:start
  "admin",
  // admin:end
] as const;

async function loadMessages(locale: string) {
  const entries = await Promise.all(
    NAMESPACES.map(async (ns) => [ns, (await import(`../../messages/${locale}/${ns}.json`)).default] as const),
  );
  return Object.fromEntries(entries);
}

// root-params instead of requestLocale: no headers() read, so pages stay prerenderable.
// Server Actions / route handlers can't read root params: pass `locale` explicitly there.
export default getRequestConfig(async ({ locale: explicit }) => {
  const requested = explicit ?? (await rootLocale().catch(() => undefined));
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return { locale, messages: await loadMessages(locale), timeZone: "America/Sao_Paulo" };
});
