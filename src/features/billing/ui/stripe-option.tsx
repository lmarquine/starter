"use client";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { toast } from "sonner";
import { authClient } from "@/features/auth/client";
import { Button } from "@/shared/ui/button";

interface StripeOptionProps {
  enabled: boolean;
  hasSubscription: boolean;
  /** Pix access is running: the plugin would reuse that row, so card checkout waits until it lapses. */
  blockedByPix: boolean;
}

export function StripeOption({ enabled, hasSubscription, blockedByPix }: StripeOptionProps) {
  const t = useTranslations("billing");
  const [pending, startTransition] = useTransition();

  if (!enabled) return <p className="text-muted-foreground">{t("unavailable")}</p>;
  if (blockedByPix && !hasSubscription) return <p className="text-muted-foreground">{t("card.pixActive")}</p>;

  const run = () =>
    startTransition(async () => {
      const here = window.location.href;
      const { error } = hasSubscription
        ? await authClient.subscription.billingPortal({ returnUrl: here })
        : await authClient.subscription.upgrade({ plan: "pro", successUrl: here, cancelUrl: here });
      if (error) toast.error(t("errors.stripe"));
    });

  return (
    <Button onClick={run} disabled={pending}>
      {hasSubscription ? t("card.manage") : t("card.subscribe")}
    </Button>
  );
}
