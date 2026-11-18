import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { getSession } from "../session";
import { SignOutButton } from "./sign-out-button";

export async function UserMenu() {
  const [session, t] = await Promise.all([getSession(), getTranslations("common.nav")]);

  if (!session) {
    return (
      <nav className="flex gap-2">
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/sign-in" />}>
          {t("signIn")}
        </Button>
        <Button size="sm" nativeButton={false} render={<Link href="/sign-up" />}>
          {t("signUp")}
        </Button>
      </nav>
    );
  }

  return (
    <nav className="flex items-center gap-2">
      <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/account" />}>
        {t("account")}
      </Button>
      <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/billing" />}>
        {t("billing")}
      </Button>
      <SignOutButton label={t("signOut")} />
    </nav>
  );
}
