"use client";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { useCookieConsent } from "./cookie-consent-store";

export function CookieConsent() {
  const t = useTranslations("common.cookies");
  const { choice, decide } = useCookieConsent();
  // Store hydrates from localStorage on the client; avoid flashing the banner during SSR.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  if (!hydrated || choice) return null;

  return (
    <div
      role="dialog"
      aria-label={t("message")}
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-lg border bg-background p-4 shadow-lg"
    >
      <p className="text-sm">
        {t("message")}{" "}
        <Link href="/legal/privacy" className="underline">
          {t("learnMore")}
        </Link>
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => decide("essential")}>
          {t("essentialOnly")}
        </Button>
        <Button size="sm" onClick={() => decide("all")}>
          {t("acceptAll")}
        </Button>
      </div>
    </div>
  );
}
