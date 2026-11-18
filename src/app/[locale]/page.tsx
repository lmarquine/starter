import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/ui/button";

export default async function HomePage() {
  const t = await getTranslations("common");
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <h1 className="font-semibold text-4xl tracking-tight">{t("home.title")}</h1>
      <p className="text-lg text-muted-foreground">{t("home.subtitle")}</p>
      <Button render={<Link href="/sign-up" />}>{t("home.cta")}</Button>
    </section>
  );
}
