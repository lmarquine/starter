import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { BillingPanel } from "@/features/billing/ui/billing-panel";
import { Skeleton } from "@/shared/ui/skeleton";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: await rootLocale(), namespace: "billing" });
  return { title: t("title") };
}

export default async function BillingPage() {
  const locale = await rootLocale();
  const t = await getTranslations({ locale, namespace: "billing" });
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12">
      <header>
        <h1 className="font-semibold text-3xl tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </header>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <BillingPanel locale={locale} />
      </Suspense>
    </section>
  );
}
