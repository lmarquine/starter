import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";
import { AdminPage } from "@/features/admin/ui/admin-page";
import { UsersGrid } from "@/features/admin/ui/users-grid";
import { ListPage } from "@/shared/ds/patterns";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: await rootLocale(), namespace: "admin" });
  return { title: t("menu.users") };
}

export default function AdminUsersPage() {
  return <AdminPage content={content} />;
}

async function content() {
  const t = await getTranslations("admin");

  return (
    <ListPage title={t("users.title")} description={t("users.description")}>
      <UsersGrid />
    </ListPage>
  );
}
