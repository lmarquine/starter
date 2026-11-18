"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const linkClass = "underline underline-offset-4 hover:text-foreground";

/** LGPD: passwordless and social sign-in can create an account, so state what continuing implies. */
export function LegalNotice() {
  const t = useTranslations("auth.signIn");
  return (
    <p className="text-center text-muted-foreground text-xs">
      {t.rich("legalNotice", {
        terms: (chunks) => (
          <Link href="/legal/terms" className={linkClass}>
            {chunks}
          </Link>
        ),
        privacy: (chunks) => (
          <Link href="/legal/privacy" className={linkClass}>
            {chunks}
          </Link>
        ),
      })}
    </p>
  );
}
