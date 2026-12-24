import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";
import { AdminPage } from "@/features/admin/ui/admin-page";
import { ExampleForm } from "@/features/admin/ui/example-form";
import { PageHeader } from "@/shared/ds/patterns";
import { Alert, Card, CardContent, CardHeader } from "@/shared/ds/ui";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: await rootLocale(), namespace: "admin" });
  return { title: t("menu.form") };
}

export default function ExampleFormPage() {
  return <AdminPage content={content} />;
}

async function content() {
  const t = await getTranslations("admin");

  return (
    <div className="admin-stack">
      <PageHeader title={t("menu.form")} description={t("form.description")} />
      <Alert title={t("example")}>{t("exampleHint")}</Alert>
      <Card>
        <CardHeader>
          <h2>{t("form.section")}</h2>
        </CardHeader>
        <CardContent>
          <ExampleForm />
        </CardContent>
      </Card>
    </div>
  );
}
