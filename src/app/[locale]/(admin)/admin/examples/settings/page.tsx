import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";
import { AdminPage } from "@/features/admin/ui/admin-page";
import { PageHeader } from "@/shared/ds/patterns";
import { Alert, Card, CardContent, CardDescription, CardHeader } from "@/shared/ds/ui";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: await rootLocale(), namespace: "admin" });
  return { title: t("menu.settings") };
}

export default function ExampleSettingsPage() {
  return <AdminPage content={content} />;
}

async function content() {
  const t = await getTranslations("admin");

  const sections = [
    { id: "notifications", options: ["email", "weekly"] },
    { id: "access", options: ["signups", "maintenance"] },
  ] as const;

  return (
    <div className="admin-stack">
      <PageHeader title={t("menu.settings")} description={t("settings.description")} />
      <Alert title={t("example")}>{t("exampleHint")}</Alert>
      {sections.map((section) => (
        <Card key={section.id}>
          <CardHeader>
            <div>
              <h2>{t(`settings.${section.id}`)}</h2>
              <CardDescription>{t(`settings.${section.id}Hint`)}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {section.options.map((option) => (
              <label className="admin-row admin-check" key={option}>
                <span>{t(`settings.${option}`)}</span>
                <input type="checkbox" name={option} />
              </label>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
