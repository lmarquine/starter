import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";

// Developer credit; UTMs attribute referral traffic in Web2View's analytics (init.sh swaps the source slug).
const WEB2VIEW_URL =
  "https://web2view.com.br/?utm_source=starter&utm_medium=referral&utm_campaign=developer_credit&utm_content=footer";

export async function SiteFooter() {
  const t = await getTranslations("common.footer");
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-muted-foreground text-sm">
        <nav className="flex gap-4">
          <Link href="/legal/terms">{t("terms")}</Link>
          <Link href="/legal/privacy">{t("privacy")}</Link>
        </nav>
        <p className="text-xs">
          {t("developedBy")}{" "}
          <a
            href={WEB2VIEW_URL}
            target="_blank"
            rel="noopener"
            className="group inline-flex items-center gap-0.5 font-semibold text-foreground/90 hover:text-foreground"
          >
            Web2View
            <ArrowUpRight
              aria-hidden
              className="size-3 transition-transform group-hover:-translate-y-px group-hover:translate-x-px"
            />
            <span className="sr-only">{t("opensNewTab")}</span>
          </a>
        </p>
        <LocaleSwitcher />
      </div>
    </footer>
  );
}
