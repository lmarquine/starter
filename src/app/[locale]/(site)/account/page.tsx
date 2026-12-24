import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AvatarUpload } from "@/features/account/ui/avatar-upload";
import { DeleteAccountDialog } from "@/features/account/ui/delete-account-dialog";
import { ProfileForm } from "@/features/account/ui/profile-form";
import { requireSession } from "@/features/auth/session";
import { SecuritySettings } from "@/features/auth/ui/security-settings";
import { Link } from "@/i18n/navigation";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: await rootLocale(), namespace: "account" });
  return { title: t("title") };
}

export default async function AccountPage() {
  const t = await getTranslations("account");
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <h1 className="font-semibold text-2xl tracking-tight">{t("title")}</h1>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <AccountSections />
      </Suspense>
    </section>
  );
}

async function AccountSections() {
  const locale = await rootLocale();
  const [{ user }, t] = await Promise.all([requireSession(locale), getTranslations("account")]);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{t("profile.title")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <AvatarUpload name={user.name} image={user.image ?? null} />
          <ProfileForm name={user.name} email={user.email} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("security.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <SecuritySettings />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("billing.title")}</CardTitle>
          <CardDescription>{t("billing.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" nativeButton={false} render={<Link href="/billing" />}>
            {t("billing.link")}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("privacy.title")}</CardTitle>
          <CardDescription>{t("privacy.description")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-sm">{t("privacy.export.body")}</p>
            {/* Plain anchor: the route handler answers with Content-Disposition: attachment. */}
            <a
              href="/api/account/export"
              download
              className={buttonVariants({ variant: "outline", className: "self-start" })}
            >
              {t("privacy.export.button")}
            </a>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm">{t("privacy.delete.description")}</p>
            <DeleteAccountDialog />
          </div>
        </CardContent>
      </Card>
    </>
  );
}
