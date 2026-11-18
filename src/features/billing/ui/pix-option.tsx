"use client";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import type { PixCheckout } from "../application/use-cases";
import { createPixCheckoutAction } from "./actions";

const POLL_MS = 4000;
type Status = "pending" | "paid" | "expired";

interface PixOptionProps {
  enabled: boolean;
}

export function PixOption({ enabled }: PixOptionProps) {
  const t = useTranslations("billing");
  const locale = useLocale();
  const router = useRouter();
  const [checkout, setCheckout] = useState<PixCheckout | null>(null);
  const [status, setStatus] = useState<Status>("pending");
  const [creating, startTransition] = useTransition();

  useEffect(() => {
    if (!checkout || status !== "pending") return;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/billing/pix/${encodeURIComponent(checkout.correlationId)}`).catch(() => null);
      const data: { status?: unknown } | null = res?.ok ? await res.json() : null;
      if (data?.status === "paid" || data?.status === "expired") setStatus(data.status);
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [checkout, status]);

  useEffect(() => {
    if (status !== "paid") return;
    toast.success(t("pix.paid"));
    router.refresh();
  }, [status, router, t]);

  if (!enabled) return <p className="text-muted-foreground">{t("unavailable")}</p>;

  const create = () =>
    startTransition(async () => {
      const result = await createPixCheckoutAction(locale);
      if (!result.ok) return void toast.error(result.error);
      setStatus("pending");
      setCheckout(result.checkout);
    });

  if (!checkout || status === "expired") {
    return (
      <div className="flex flex-col gap-2">
        {status === "expired" && <p className="text-destructive">{t("pix.expired")}</p>}
        <Button onClick={create} disabled={creating}>
          {t("pix.pay")}
        </Button>
      </div>
    );
  }

  if (status === "paid") return <output className="block">{t("pix.paid")}</output>;

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-muted-foreground">{t("pix.scan")}</p>
      {/* biome-ignore lint/performance/noImgElement: Woovi returns a data URI or a remote URL; no optimization needed */}
      <img src={checkout.qrCodeImage} alt={t("pix.qrAlt")} width={220} height={220} />
      <div className="flex w-full gap-2">
        <Input readOnly value={checkout.brCode} aria-label={t("pix.copyLabel")} onFocus={(e) => e.target.select()} />
        <Button
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(checkout.brCode);
            toast.success(t("pix.copied"));
          }}
        >
          {t("pix.copy")}
        </Button>
      </div>
      <output className="block text-muted-foreground">{t("pix.waiting")}</output>
    </div>
  );
}
