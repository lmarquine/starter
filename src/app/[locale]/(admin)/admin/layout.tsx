import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { getAdminAccess } from "@/features/admin/access";
import { AdminShell } from "@/features/admin/ui/admin-shell";
import { requireSession } from "@/features/auth/session";
import { Link } from "@/i18n/navigation";
import { env } from "@/shared/config/env";
import { OperationalState } from "@/shared/ds/patterns";
import { buttonVariants, ThemeRoot } from "@/shared/ds/ui";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  const { user } = await requireSession(await rootLocale());
  const access = await getAdminAccess();
  if (access === "forbidden") notFound();
  if (access === "needs-second-factor") {
    const t = await getTranslations("admin.secondFactor");
    return (
      <ThemeRoot mode="system" className="admin-center">
        <OperationalState
          status="forbidden"
          title={t("title")}
          description={t("description")}
          secondary={
            <Link href="/account" className={buttonVariants()}>
              {t("action")}
            </Link>
          }
        />
      </ThemeRoot>
    );
  }
  return (
    <AdminShell appName={env.NEXT_PUBLIC_APP_NAME} user={{ id: user.id, name: user.name, email: user.email }}>
      {children}
    </AdminShell>
  );
}
