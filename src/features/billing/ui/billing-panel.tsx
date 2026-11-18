import { getFormatter, getTranslations } from "next-intl/server";
import { requireSession } from "@/features/auth/session";
import { features } from "@/shared/config/env";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { getBillingOverview, pixConfig } from "../server";
import { PixOption } from "./pix-option";
import { StripeOption } from "./stripe-option";

/** Reads the session: render inside <Suspense>. */
export async function BillingPanel({ locale }: { locale: string }) {
  const session = await requireSession(locale);
  const [overview, t, format] = await Promise.all([
    getBillingOverview(session.user.id),
    getTranslations({ locale, namespace: "billing" }),
    getFormatter({ locale }),
  ]);
  const date = overview.periodEnd ? format.dateTime(overview.periodEnd, { dateStyle: "long" }) : null;
  const periodLine = !date
    ? null
    : overview.hasStripeSubscription
      ? t(overview.cancelAtPeriodEnd ? "status.cancelsOn" : "status.renewsOn", { date })
      : t("status.activeUntil", { date });

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {t("status.title")}
            <Badge variant={overview.active ? "default" : "secondary"} data-testid="plan-badge">
              {overview.active ? t("status.pro") : t("status.free")}
            </Badge>
          </CardTitle>
          {overview.active && periodLine && <CardDescription>{periodLine}</CardDescription>}
        </CardHeader>
      </Card>

      <section className="flex flex-col gap-3" aria-labelledby="billing-upgrade">
        <div>
          <h2 id="billing-upgrade" className="font-medium text-lg">
            {t("upgrade.title")}
          </h2>
          <p className="text-muted-foreground text-sm">{t("upgrade.description")}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("card.title")}</CardTitle>
              <CardDescription>{t("card.description")}</CardDescription>
            </CardHeader>
            <CardContent>
              <StripeOption
                enabled={features.stripe}
                hasSubscription={overview.hasStripeSubscription}
                blockedByPix={overview.pixOnly}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>{t("pix.title")}</CardTitle>
              <CardDescription>
                {t("pix.description", {
                  price: format.number(pixConfig.priceCents / 100, { style: "currency", currency: "BRL" }),
                  days: pixConfig.days,
                })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PixOption enabled={features.woovi} />
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
