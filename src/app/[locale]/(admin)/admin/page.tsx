import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";
import { AdminPage } from "@/features/admin/ui/admin-page";
import { PageHeader } from "@/shared/ds/patterns";
import { Alert, Badge, Card, CardContent, CardHeader } from "@/shared/ds/ui";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: await rootLocale(), namespace: "admin" });
  return { title: t("menu.overview") };
}

export default function AdminOverviewPage() {
  return <AdminPage content={content} />;
}

async function content() {
  const t = await getTranslations("admin");

  // Example data: replace with queries from your own features.
  const kpis = [
    { id: "revenue", value: "R$ 12.480" },
    { id: "customers", value: "384" },
    { id: "orders", value: "57" },
    { id: "churn", value: "2,1%" },
  ] as const;
  const activity = [
    { id: "signup", tone: "success" },
    { id: "payment", tone: "warning" },
    { id: "cancel", tone: "danger" },
  ] as const;

  return (
    <div className="admin-stack">
      <PageHeader title={t("menu.overview")} description={t("overview.description")} />
      <Alert title={t("example")}>{t("exampleHint")}</Alert>
      <div className="admin-kpis">
        {kpis.map((kpi) => (
          <Card key={kpi.id}>
            <CardContent>
              <span className="w2v-muted">{t(`overview.${kpi.id}`)}</span>
              <strong>{kpi.value}</strong>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <h2>{t("overview.activity")}</h2>
        </CardHeader>
        <CardContent>
          {activity.map((item) => (
            <div className="admin-row" key={item.id}>
              <span>{t(`overview.${item.id}`)}</span>
              <Badge tone={item.tone}>{t(`overview.${item.id}Status`)}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
