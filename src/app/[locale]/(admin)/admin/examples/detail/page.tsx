import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";
import { AdminPage } from "@/features/admin/ui/admin-page";
import { DetailPage } from "@/shared/ds/patterns";
import { Alert, Badge, Button } from "@/shared/ds/ui";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: await rootLocale(), namespace: "admin" });
  return { title: t("menu.detail") };
}

export default function ExampleDetailPage() {
  return <AdminPage content={content} />;
}

async function content() {
  const t = await getTranslations("admin");

  const fields = [
    { id: "name", value: "Studio Norte" },
    { id: "email", value: "financeiro@studionorte.example" },
    { id: "plan", value: "Pro" },
    { id: "since", value: "2026" },
  ] as const;

  return (
    <div className="admin-stack">
      <Alert title={t("example")}>{t("exampleHint")}</Alert>
      <DetailPage
        title="Studio Norte"
        description="CL-1084"
        actions={<Button variant="outline">{t("detail.edit")}</Button>}
        summary={<Badge tone="success">{t("detail.active")}</Badge>}
        aside={
          <>
            <h2>{t("detail.history")}</h2>
            <p className="w2v-muted">{t("detail.historyText")}</p>
          </>
        }
      >
        <dl className="admin-dl">
          {fields.map((field) => (
            <div key={field.id}>
              <dt>{t(`detail.${field.id}`)}</dt>
              <dd>{field.value}</dd>
            </div>
          ))}
        </dl>
      </DetailPage>
    </div>
  );
}
