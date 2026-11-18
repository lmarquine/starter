"use server";
import { captureException } from "@sentry/nextjs";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/features/auth/session";
import { routing } from "@/i18n/routing";
import { features } from "@/shared/config/env";
import type { PixCheckout } from "../application/use-cases";
import { startPixCheckout } from "../server";

export type PixCheckoutResult = { ok: true; checkout: PixCheckout } | { ok: false; error: string };

export async function createPixCheckoutAction(locale: string): Promise<PixCheckoutResult> {
  const t = await getTranslations({
    locale: routing.locales.includes(locale as never) ? locale : routing.defaultLocale,
    namespace: "billing",
  });
  const session = await getSession();
  if (!session) return { ok: false, error: t("errors.unauthorized") };
  if (!features.woovi) return { ok: false, error: t("unavailable") };
  try {
    return { ok: true, checkout: await startPixCheckout(session.user.id) };
  } catch (error) {
    // Never echo provider errors to the client.
    captureException(error);
    return { ok: false, error: t("errors.pixCreate") };
  }
}
