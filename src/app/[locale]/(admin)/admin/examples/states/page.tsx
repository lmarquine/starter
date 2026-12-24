import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";
import { AdminPage } from "@/features/admin/ui/admin-page";
import { ExampleStates } from "@/features/admin/ui/example-states";
import { PageHeader } from "@/shared/ds/patterns";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: await rootLocale(), namespace: "admin" });
  return { title: t("menu.states") };
}

export default function ExampleStatesPage() {
  return <AdminPage content={content} />;
}

async function content() {
  const t = await getTranslations("admin");

  return (
    <div className="admin-stack">
      <PageHeader title={t("menu.states")} description={t("states.description")} />
      <ExampleStates />
    </div>
  );
}
