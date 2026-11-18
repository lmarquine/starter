import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { UserMenu } from "@/features/auth/ui/user-menu";
import { Link } from "@/i18n/navigation";
import { Skeleton } from "@/shared/ui/skeleton";

export async function SiteHeader() {
  const t = await getTranslations("common");
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-semibold">
          {t("appName")}
        </Link>
        <Suspense fallback={<Skeleton className="h-8 w-24" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
